import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { extractText } from 'unpdf';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const MAX_TEXT_LENGTH = 40_000;
const MAX_ANSWER_LENGTH = 8_000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add your key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 500, message: raw };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API access was denied. Please check your API key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 502,
    message: 'Unable to complete the Gemini request right now. Please try again.',
  };
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB ceiling
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isPdf = ext === '.pdf' || file.mimetype === 'application/pdf';
    const isTxt = ext === '.txt' || file.mimetype === 'text/plain';
    if (isPdf || isTxt) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Please upload a PDF (.pdf) or plain text (.txt) resume.'));
    }
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // 1. Extract text from uploaded PDF or TXT resume
  app.post('/api/extract-resume', (req: Request, res: Response, next: NextFunction) => {
    upload.single('file')(req, res, (uploadErr: unknown) => {
      if (uploadErr) {
        const message =
          uploadErr instanceof multer.MulterError && uploadErr.code === 'LIMIT_FILE_SIZE'
            ? 'Resume file exceeds the 5 MB size limit.'
            : uploadErr instanceof Error
              ? uploadErr.message
              : 'Failed to read uploaded file.';
        res.status(400).json({ error: message });
        return;
      }
      next();
    });
  }, async (req: Request, res: Response) => {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'No resume file was uploaded.' });
        return;
      }

      const ext = path.extname(file.originalname || '').toLowerCase();
      const isTxt = ext === '.txt' || file.mimetype === 'text/plain';

      if (isTxt) {
        const text = file.buffer.toString('utf-8').replace(/\r\n/g, '\n').trim();
        if (!text) {
          res.status(400).json({ error: 'The uploaded text file is empty.' });
          return;
        }
        res.json({
          text: text.slice(0, MAX_TEXT_LENGTH),
          fileName: file.originalname,
          method: 'text',
        });
        return;
      }

      // Extract text from PDF using unpdf first
      let extracted = '';
      try {
        const result = await extractText(new Uint8Array(file.buffer), { mergePages: true });
        extracted = (result.text ?? '').trim();
      } catch {
        extracted = '';
      }

      // If PDF appears scanned/image-based (< 60 chars), fallback to Gemini multimodal PDF reading
      if (extracted.length < 60) {
        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: 'application/pdf',
                  data: file.buffer.toString('base64'),
                },
              },
              {
                text: 'Extract all readable text from this resume PDF verbatim in clean plain text preserving section headings and bullet points. Do not add commentary or markdown code fences.',
              },
            ],
          },
        });
        extracted = (response.text ?? '').trim();
        if (!extracted) {
          res.status(422).json({
            error: 'Could not extract readable text from this PDF. Try pasting your resume text directly.',
          });
          return;
        }
        res.json({
          text: extracted.slice(0, MAX_TEXT_LENGTH),
          fileName: file.originalname,
          method: 'gemini-pdf',
        });
        return;
      }

      res.json({
        text: extracted.slice(0, MAX_TEXT_LENGTH),
        fileName: file.originalname,
        method: 'pdf-text',
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 2. Structured Resume-to-JD Gap Analysis
  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const resumeText = typeof req.body?.resumeText === 'string' ? req.body.resumeText.trim() : '';
      const jobDescription =
        typeof req.body?.jobDescription === 'string' ? req.body.jobDescription.trim() : '';

      if (resumeText.length < 40 || jobDescription.length < 40) {
        res.status(400).json({
          error: 'Please provide both a resume and a target job description (at least 40 characters each).',
        });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Analyze this candidate resume against the target job description.

--- CANDIDATE RESUME ---
${resumeText.slice(0, MAX_TEXT_LENGTH)}

--- TARGET JOB DESCRIPTION ---
${jobDescription.slice(0, MAX_TEXT_LENGTH)}`,
        config: {
          systemInstruction:
            'You are a principal hiring manager and technical recruiter. Evaluate the candidate resume honestly and specifically against the job description. Never invent experience the candidate does not have; when rewriting resume bullets, strengthen framing, clarity, and JD alignment based on their real background while noting where quantified metrics should be emphasized. Return strict JSON matching the schema. Always provide exactly 3 concrete bullet rewrites.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              roleTitle: {
                type: Type.STRING,
                description: 'Concise target role title inferred from the job description.',
              },
              companyHint: {
                type: Type.STRING,
                description: 'Company name from the JD, or "Target Company" if unnamed.',
              },
              matchScore: {
                type: Type.INTEGER,
                description: 'Calibrated match percentage from 0 to 100 based on skills, experience depth, and tooling alignment.',
              },
              readinessLabel: {
                type: Type.STRING,
                description: 'One of: "Strong Alignment", "Competitive Fit", or "Needs Targeted Alignment".',
              },
              executiveSummary: {
                type: Type.STRING,
                description: 'Two crisp sentences summarizing overall fit and the highest-leverage gaps to close.',
              },
              matchedStrengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 5 verified skills or experiences on the resume that align strongly with the JD.',
              },
              missingTechnicalSkills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING, description: 'Core technical, domain, or methodological skill missing or under-evidenced.' },
                    priority: { type: Type.STRING, description: '"High" or "Medium"' },
                    reason: { type: Type.STRING, description: 'One concise sentence explaining why the JD emphasizes this skill.' },
                  },
                  required: ['skill', 'priority', 'reason'],
                },
                description: '3 to 6 missing technical or domain skills required by the JD.',
              },
              missingToolsAndFrameworks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    tool: { type: Type.STRING, description: 'Specific tool, framework, cloud platform, or library mentioned in the JD but absent from the resume.' },
                    priority: { type: Type.STRING, description: '"High" or "Medium"' },
                    reason: { type: Type.STRING, description: 'One concise sentence on how this tool is used in the target role.' },
                  },
                  required: ['tool', 'priority', 'reason'],
                },
                description: '3 to 6 missing tools, frameworks, or platforms required by the JD.',
              },
              bulletRewrites: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    focusArea: { type: Type.STRING, description: 'Short label for which experience or competency this bullet targets.' },
                    originalContext: { type: Type.STRING, description: 'The original weak or generic bullet line from the resume.' },
                    rewrittenBullet: { type: Type.STRING, description: 'A sharp, action-oriented, copy-ready resume bullet tailored to the target JD.' },
                    rationale: { type: Type.STRING, description: 'One concise sentence explaining why this rewrite improves recruiter signal.' },
                  },
                  required: ['focusArea', 'originalContext', 'rewrittenBullet', 'rationale'],
                },
                description: 'Exactly 3 concrete resume bullet rewrites tailored to the pasted JD.',
              },
            },
            required: [
              'roleTitle',
              'companyHint',
              'matchScore',
              'readinessLabel',
              'executiveSummary',
              'matchedStrengths',
              'missingTechnicalSkills',
              'missingToolsAndFrameworks',
              'bulletRewrites',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      parsed.matchScore = Math.max(0, Math.min(100, Math.round(Number(parsed.matchScore) || 0)));
      if (Array.isArray(parsed.bulletRewrites) && parsed.bulletRewrites.length > 3) {
        parsed.bulletRewrites = parsed.bulletRewrites.slice(0, 3);
      }

      res.json({ analysis: parsed });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 3. Generate 5 Tailored Mock Interview Questions
  app.post('/api/interview/start', async (req: Request, res: Response) => {
    try {
      const resumeText = typeof req.body?.resumeText === 'string' ? req.body.resumeText.trim() : '';
      const jobDescription =
        typeof req.body?.jobDescription === 'string' ? req.body.jobDescription.trim() : '';
      const focusModeRaw = typeof req.body?.focusMode === 'string' ? req.body.focusMode : 'Balanced';
      const focusMode =
        focusModeRaw === 'Technical' || focusModeRaw === 'Behavioral' ? focusModeRaw : 'Balanced';

      const missingSkills = Array.isArray(req.body?.missingSkills)
        ? req.body.missingSkills.filter((s: unknown) => typeof s === 'string').slice(0, 12)
        : [];
      const missingTools = Array.isArray(req.body?.missingTools)
        ? req.body.missingTools.filter((s: unknown) => typeof s === 'string').slice(0, 12)
        : [];

      if (resumeText.length < 40 || jobDescription.length < 40) {
        res.status(400).json({ error: 'Resume and job description context are required to start an interview.' });
        return;
      }

      const focusDirective =
        focusMode === 'Technical'
          ? 'Generate 4 deep technical / domain-execution questions and 1 technical leadership behavioral question.'
          : focusMode === 'Behavioral'
            ? 'Generate 4 structured behavioral / situational leadership questions (STAR-friendly) and 1 role-alignment technical judgment question.'
            : 'Generate a balanced mix of 3 technical / role-execution questions and 2 behavioral / cross-functional leadership questions.';

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate 5 tailored interview questions for this candidate based on their resume gaps and the target job description.

Focus Mode: ${focusMode}
${focusDirective}

Identified Missing Technical Skills: ${missingSkills.join(', ') || 'See resume vs JD'}
Identified Missing Tools/Frameworks: ${missingTools.join(', ') || 'See resume vs JD'}

--- CANDIDATE RESUME ---
${resumeText.slice(0, MAX_TEXT_LENGTH)}

--- TARGET JOB DESCRIPTION ---
${jobDescription.slice(0, MAX_TEXT_LENGTH)}`,
        config: {
          systemInstruction:
            'You are a calibrated senior hiring interviewer. Craft exactly 5 sharp, realistic interview questions that probe the candidate’s real gaps relative to the JD without being trick questions. Each question should be concise, specific, and answerable in 2-4 minutes. Return strict JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.INTEGER, description: 'Sequential 1 to 5.' },
                    type: { type: Type.STRING, description: 'Question category such as "Technical", "Behavioral", "Architecture", or "Strategy".' },
                    targetGap: { type: Type.STRING, description: 'Specific skill, tool, or JD requirement this question probes.' },
                    prompt: { type: Type.STRING, description: 'The clear, direct interview question to ask the candidate.' },
                    rubricFocus: { type: Type.STRING, description: 'Short note on what a strong answer demonstrates (1 sentence).' },
                  },
                  required: ['id', 'type', 'targetGap', 'prompt', 'rubricFocus'],
                },
                description: 'Exactly 5 tailored interview questions.',
              },
            },
            required: ['questions'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const questions = Array.isArray(parsed.questions)
        ? parsed.questions.slice(0, 5).map((q: Record<string, unknown>, idx: number) => ({
            id: idx + 1,
            type: String(q.type || 'Technical'),
            targetGap: String(q.targetGap || 'Role Alignment'),
            prompt: String(q.prompt || ''),
            rubricFocus: String(q.rubricFocus || ''),
          }))
        : [];

      if (questions.length === 0) {
        res.status(502).json({ error: 'No interview questions were returned. Please try again.' });
        return;
      }

      res.json({ questions });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 4. Evaluate a Mock Interview Answer
  app.post('/api/interview/evaluate', async (req: Request, res: Response) => {
    try {
      const userAnswer = typeof req.body?.userAnswer === 'string' ? req.body.userAnswer.trim() : '';
      const jobDescription =
        typeof req.body?.jobDescription === 'string' ? req.body.jobDescription.trim() : '';
      const question = req.body?.question;

      if (!question || typeof question.prompt !== 'string' || !question.prompt.trim()) {
        res.status(400).json({ error: 'Interview question context is missing.' });
        return;
      }
      if (userAnswer.length < 10) {
        res.status(400).json({ error: 'Please write a fuller answer (at least 10 characters) before submitting.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Evaluate this candidate's interview response fairly and constructively.

Target Role / JD Excerpt:
${jobDescription.slice(0, 8000)}

Interview Question (${String(question.type || 'Interview')} — Target Gap: ${String(question.targetGap || 'Core Skill')}):
${String(question.prompt)}

Evaluation Rubric Focus:
${String(question.rubricFocus || 'Clarity, technical/strategic depth, trade-offs, and measurable impact.')}

Candidate's Answer:
${userAnswer.slice(0, MAX_ANSWER_LENGTH)}`,
        config: {
          systemInstruction:
            'You are an experienced hiring committee interviewer. Grade the candidate response honestly on a 1–10 scale. Give concrete praise for what worked, a specific actionable coaching tip for what was missing, and write a crisp, realistic ideal sample answer (4–6 sentences) tailored to the target role. Return strict JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scoreOutOf10: {
                type: Type.INTEGER,
                description: 'Integer score from 1 to 10.',
              },
              verdictLabel: {
                type: Type.STRING,
                description: 'One of: "Strong Hire Signal", "Solid Response", "Developing", or "Needs Depth".',
              },
              whatWasGood: {
                type: Type.STRING,
                description: '2-3 specific sentences highlighting strengths in the candidate’s actual answer.',
              },
              improvementTip: {
                type: Type.STRING,
                description: '1-2 concrete sentences explaining the highest-impact thing to add or sharpen.',
              },
              idealSampleAnswer: {
                type: Type.STRING,
                description: 'A high-bar, natural first-person sample answer (4-6 sentences) showing concrete depth, trade-offs, and impact.',
              },
            },
            required: [
              'scoreOutOf10',
              'verdictLabel',
              'whatWasGood',
              'improvementTip',
              'idealSampleAnswer',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      parsed.scoreOutOf10 = Math.max(1, Math.min(10, Math.round(Number(parsed.scoreOutOf10) || 5)));

      res.json({ feedback: parsed });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Frontend serving: Vite dev middleware in dev, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PrepLens AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PrepLens AI server:', err);
  process.exit(1);
});
