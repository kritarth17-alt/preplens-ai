export type SampleTrackId = 'engineering' | 'pm' | 'ai';

export type InterviewFocusMode = 'Balanced' | 'Technical' | 'Behavioral';

export type WorkspaceTab = 'analyze' | 'results' | 'interview' | 'history';

export interface MissingSkillItem {
  skill: string;
  priority: 'High' | 'Medium';
  reason: string;
}

export interface MissingToolItem {
  tool: string;
  priority: 'High' | 'Medium';
  reason: string;
}

export interface BulletRewrite {
  focusArea: string;
  originalContext: string;
  rewrittenBullet: string;
  rationale: string;
}

export interface GapAnalysisResult {
  roleTitle: string;
  companyHint: string;
  matchScore: number;
  readinessLabel: string;
  executiveSummary: string;
  matchedStrengths: string[];
  missingTechnicalSkills: MissingSkillItem[];
  missingToolsAndFrameworks: MissingToolItem[];
  bulletRewrites: BulletRewrite[];
}

export interface InterviewQuestion {
  id: number;
  type: string;
  targetGap: string;
  prompt: string;
  rubricFocus: string;
}

export interface InterviewFeedback {
  userAnswer: string;
  scoreOutOf10: number;
  verdictLabel: string;
  whatWasGood: string;
  improvementTip: string;
  idealSampleAnswer: string;
  answeredAt: string;
}

export interface MockInterviewState {
  focusMode: InterviewFocusMode;
  questions: InterviewQuestion[];
  answers: Record<number, InterviewFeedback>;
  currentIndex: number;
  completedAt?: string;
  averageScore?: number;
}

export interface AnalysisSession {
  id: string;
  createdAt: string;
  candidateName?: string;
  resumeText: string;
  jobDescription: string;
  analysis: GapAnalysisResult;
  interview?: MockInterviewState;
}
