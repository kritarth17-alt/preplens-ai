import type {
  GapAnalysisResult,
  InterviewFeedback,
  InterviewFocusMode,
  InterviewQuestion,
} from '../types';

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string' && data.error.trim()
        ? data.error
        : `Request failed with status ${res.status}.`;
    throw new Error(message);
  }
  return data as T;
}

export async function extractResumeFile(
  file: File
): Promise<{ text: string; fileName: string; method: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/extract-resume', {
    method: 'POST',
    body: formData,
  });

  return parseJsonResponse<{ text: string; fileName: string; method: string }>(res);
}

export async function runGapAnalysis(
  resumeText: string,
  jobDescription: string
): Promise<GapAnalysisResult> {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resumeText, jobDescription }),
  });

  const data = await parseJsonResponse<{ analysis: GapAnalysisResult }>(res);
  return data.analysis;
}

export async function startMockInterview(params: {
  resumeText: string;
  jobDescription: string;
  missingSkills: string[];
  missingTools: string[];
  focusMode: InterviewFocusMode;
}): Promise<InterviewQuestion[]> {
  const res = await fetch('/api/interview/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await parseJsonResponse<{ questions: InterviewQuestion[] }>(res);
  return data.questions;
}

export async function evaluateInterviewAnswer(params: {
  jobDescription: string;
  question: InterviewQuestion;
  userAnswer: string;
}): Promise<Omit<InterviewFeedback, 'userAnswer' | 'answeredAt'>> {
  const res = await fetch('/api/interview/evaluate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await parseJsonResponse<{
    feedback: Omit<InterviewFeedback, 'userAnswer' | 'answeredAt'>;
  }>(res);
  return data.feedback;
}
