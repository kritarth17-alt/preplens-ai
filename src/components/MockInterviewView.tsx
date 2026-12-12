import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Loader2,
  MessageSquare,
  Plus,
  RotateCcw,
  Send,
} from 'lucide-react';
import { evaluateInterviewAnswer, startMockInterview } from '../lib/api';
import type {
  AnalysisSession,
  InterviewFocusMode,
  MockInterviewState,
} from '../types';

interface MockInterviewViewProps {
  session: AnalysisSession | null;
  onUpdateInterview: (sessionId: string, interview: MockInterviewState) => void;
  onStartNewAnalysis: () => void;
  onOpenHistory: () => void;
}

const FOCUS_OPTIONS: Array<{
  mode: InterviewFocusMode;
  description: string;
}> = [
  {
    mode: 'Balanced',
    description: '3 technical & execution questions + 2 behavioral leadership questions.',
  },
  {
    mode: 'Technical',
    description: '4 deep technical & architecture questions + 1 engineering leadership question.',
  },
  {
    mode: 'Behavioral',
    description: '4 structured STAR behavioral questions + 1 role-alignment judgment question.',
  },
];

function getScoreTone(score: number): { text: string; bar: string } {
  if (score >= 8) return { text: 'text-emerald-400', bar: 'bg-emerald-500' };
  if (score >= 6) return { text: 'text-[#60A5FA]', bar: 'bg-[#3B82F6]' };
  return { text: 'text-amber-400', bar: 'bg-amber-500' };
}

export function MockInterviewView({
  session,
  onUpdateInterview,
  onStartNewAnalysis,
  onOpenHistory,
}: MockInterviewViewProps) {
  const [selectedFocus, setSelectedFocus] = useState<InterviewFocusMode>(
    session?.interview?.focusMode ?? 'Balanced'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [draftAnswer, setDraftAnswer] = useState('');
  const [showSummary, setShowSummary] = useState(false);

  const interview = session?.interview;
  const activeQuestion =
    interview && interview.questions[interview.currentIndex]
      ? interview.questions[interview.currentIndex]
      : null;
  const activeFeedback =
    interview && activeQuestion ? interview.answers[activeQuestion.id] : undefined;

  useEffect(() => {
    setErrorMessage(null);
    if (session?.interview) {
      setSelectedFocus(session.interview.focusMode);
      const q = session.interview.questions[session.interview.currentIndex];
      const existing = q ? session.interview.answers[q.id] : undefined;
      setDraftAnswer(existing?.userAnswer ?? '');
      const answeredCount = Object.keys(session.interview.answers).length;
      setShowSummary(
        Boolean(session.interview.completedAt) &&
          answeredCount === session.interview.questions.length &&
          session.interview.currentIndex >= session.interview.questions.length - 1
      );
    } else {
      setDraftAnswer('');
      setShowSummary(false);
    }
  }, [session?.id]);

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#27272A] bg-[#111114] px-6 py-20 text-center">
        <MessageSquare className="h-10 w-10 text-[#52525B]" aria-hidden="true" />
        <h2 className="mt-4 font-display text-lg font-semibold text-white">
          Run a gap analysis before starting a mock interview
        </h2>
        <p className="mt-2 max-w-md text-sm text-[#A1A1AA]">
          PrepLens AI builds your 5 tailored interview questions directly from the missing skills
          and job requirements uncovered in your resume analysis.
        </p>
        <button
          type="button"
          onClick={onStartNewAnalysis}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3B82F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Gap Analysis
        </button>
      </div>
    );
  }

  async function handleGenerateQuestions(focusOverride?: InterviewFocusMode) {
    if (!session) return;
    const focusMode = focusOverride ?? selectedFocus;
    setErrorMessage(null);
    setIsGenerating(true);

    try {
      const questions = await startMockInterview({
        resumeText: session.resumeText,
        jobDescription: session.jobDescription,
        missingSkills: session.analysis.missingTechnicalSkills.map((s) => s.skill),
        missingTools: session.analysis.missingToolsAndFrameworks.map((t) => t.tool),
        focusMode,
      });

      const nextInterview: MockInterviewState = {
        focusMode,
        questions,
        answers: {},
        currentIndex: 0,
      };
      onUpdateInterview(session.id, nextInterview);
      setDraftAnswer('');
      setShowSummary(false);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate interview questions right now.'
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function handleNavigateQuestion(nextIndex: number) {
    if (!session || !interview) return;
    const bounded = Math.max(0, Math.min(interview.questions.length - 1, nextIndex));
    const targetQuestion = interview.questions[bounded];
    onUpdateInterview(session.id, {
      ...interview,
      currentIndex: bounded,
    });
    setDraftAnswer(interview.answers[targetQuestion.id]?.userAnswer ?? '');
    setShowSummary(false);
    setErrorMessage(null);
  }

  async function handleSubmitAnswer() {
    if (!session || !interview || !activeQuestion) return;
    const cleaned = draftAnswer.trim();
    if (cleaned.length < 10) {
      setErrorMessage('Write a bit more detail (at least 10 characters) so Gemini can grade it accurately.');
      return;
    }

    setErrorMessage(null);
    setIsEvaluating(true);

    try {
      const evaluated = await evaluateInterviewAnswer({
        jobDescription: session.jobDescription,
        question: activeQuestion,
        userAnswer: cleaned,
      });

      const updatedAnswers = {
        ...interview.answers,
        [activeQuestion.id]: {
          ...evaluated,
          userAnswer: cleaned,
          answeredAt: new Date().toISOString(),
        },
      };

      const answeredList = Object.values(updatedAnswers);
      const averageScore =
        answeredList.length > 0
          ? Number(
              (
                answeredList.reduce((acc, item) => acc + item.scoreOutOf10, 0) /
                answeredList.length
              ).toFixed(1)
            )
          : undefined;

      const allAnswered = answeredList.length >= interview.questions.length;

      onUpdateInterview(session.id, {
        ...interview,
        answers: updatedAnswers,
        averageScore,
        completedAt: allAnswered ? interview.completedAt ?? new Date().toISOString() : undefined,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to evaluate your answer right now.'
      );
    } finally {
      setIsEvaluating(false);
    }
  }

  // Setup state: choose Balanced / Technical / Behavioral focus before generating 5 questions
  if (!interview || interview.questions.length === 0) {
    const gapPreview = [
      ...session.analysis.missingTechnicalSkills.map((s) => s.skill),
      ...session.analysis.missingToolsAndFrameworks.map((t) => t.tool),
    ].slice(0, 6);

    return (
      <div className="space-y-6">
        <div className="border-b border-[#27272A] pb-6">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA]">
            <span>{session.analysis.companyHint}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{session.analysis.matchScore}% Match</span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white">
            Interactive Mock Interview
          </h1>
          <p className="mt-1.5 text-sm text-[#A1A1AA]">
            Practice 5 tailored interview questions built around your resume gaps for{' '}
            <span className="text-white font-medium">{session.analysis.roleTitle}</span>.
          </p>
        </div>

        <div className="rounded-xl border border-[#27272A] bg-[#111114] p-6 sm:p-8 space-y-8">
          {/* Targeted Gaps Preview */}
          {gapPreview.length > 0 && (
            <div className="border-b border-[#27272A] pb-6">
              <p className="text-xs font-medium text-[#A1A1AA]">Gaps This Session Will Probe</p>
              <p className="mt-2 text-sm leading-relaxed text-[#E4E4E7]">
                {gapPreview.join(' · ')}
              </p>
            </div>
          )}

          {/* Interview Focus Selector */}
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Select Interview Focus
            </h2>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Choose how Gemini balances technical execution versus behavioral leadership questions.
            </p>

            <div
              role="radiogroup"
              aria-label="Interview focus mode"
              className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3"
            >
              {FOCUS_OPTIONS.map((option) => {
                const isSelected = selectedFocus === option.mode;
                return (
                  <button
                    key={option.mode}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedFocus(option.mode)}
                    disabled={isGenerating}
                    className={`rounded-xl border p-5 text-left transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-[#3B82F6] bg-[#2563EB]/10'
                        : 'border-[#27272A] bg-[#18181B]/60 hover:border-[#3F3F46]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-white">
                        {option.mode}
                      </span>
                      {isSelected && (
                        <Check className="h-4 w-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-[#27272A] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#A1A1AA]">
              Questions are delivered one by one with instant 10-point Gemini feedback and sample
              answers.
            </p>
            <button
              type="button"
              onClick={() => handleGenerateQuestions()}
              disabled={isGenerating}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3B82F6] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Generating 5 Questions...
                </>
              ) : (
                <>
                  Generate 5 Tailored Questions
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const answeredCount = Object.keys(interview.answers).length;
  const allAnswered = answeredCount >= interview.questions.length;

  // Completion Summary View
  if (showSummary && allAnswered) {
    const avg = interview.averageScore ?? 0;
    const avgTone = getScoreTone(avg);

    return (
      <div className="space-y-8">
        <div className="flex flex-col gap-4 border-b border-[#27272A] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#A1A1AA]">
              <span>{session.analysis.roleTitle}</span>
              <span aria-hidden="true">·</span>
              <span>{interview.focusMode} Focus</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">5 of 5 Answered</span>
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white">
              Mock Interview Complete
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleGenerateQuestions(interview.focusMode)}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#111114] px-3.5 py-2 text-xs font-medium text-[#E4E4E7] hover:bg-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isGenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              New 5-Question Drill
            </button>

            <button
              type="button"
              onClick={onOpenHistory}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Saved History
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Summary Score Strip */}
        <section className="rounded-xl border border-[#27272A] bg-[#111114] p-6 sm:p-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#27272A] bg-[#18181B]">
              <Award className={`h-7 w-7 ${avgTone.text}`} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#A1A1AA]">Overall Interview Score</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className={`font-mono text-3xl font-semibold tabular-nums ${avgTone.text}`}>
                  {avg.toFixed(1)}
                </span>
                <span className="font-mono text-sm text-[#71717A] tabular-nums">/ 10</span>
              </div>
            </div>
          </div>

          <p className="max-w-md text-sm text-[#A1A1AA]">
            Your full transcript and individual scores have been saved automatically to your local
            history so you can revisit ideal answers anytime.
          </p>
        </section>

        {/* Full 5-Question Transcript Review */}
        <section className="rounded-xl border border-[#27272A] bg-[#111114] divide-y divide-[#27272A]">
          {interview.questions.map((q, idx) => {
            const fb = interview.answers[q.id];
            const scoreTone = fb ? getScoreTone(fb.scoreOutOf10) : { text: 'text-[#A1A1AA]', bar: '' };
            return (
              <article key={q.id} className="p-6 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#A1A1AA]">
                    <span className="font-mono font-semibold text-[#60A5FA] tabular-nums">
                      Q{idx + 1}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{q.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>Target gap: {q.targetGap}</span>
                  </div>
                  {fb && (
                    <div className="flex items-baseline gap-2">
                      <span className={`font-mono text-sm font-semibold tabular-nums ${scoreTone.text}`}>
                        {fb.scoreOutOf10}/10
                      </span>
                      <span className="text-xs text-[#A1A1AA]">{fb.verdictLabel}</span>
                    </div>
                  )}
                </div>

                <h3 className="font-display text-base font-semibold text-white">{q.prompt}</h3>

                {fb && (
                  <div className="grid grid-cols-1 gap-4 pt-2 lg:grid-cols-2">
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-medium text-[#A1A1AA]">Your Answer</p>
                        <p className="mt-1 text-sm leading-relaxed text-[#D4D4D8] whitespace-pre-wrap">
                          {fb.userAnswer}
                        </p>
                      </div>
                      <div className="border-t border-[#27272A] pt-3">
                        <p className="text-xs font-medium text-emerald-400">What Was Good</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#D4D4D8]">
                          {fb.whatWasGood}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-amber-400">Area to Strengthen</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#D4D4D8]">
                          {fb.improvementTip}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-[#27272A] pt-3 lg:border-t-0 lg:border-l lg:pl-5 lg:pt-0">
                      <p className="text-xs font-medium text-[#60A5FA]">Ideal Sample Answer</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#E4E4E7]">
                        {fb.idealSampleAnswer}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </div>
    );
  }

  // Active Question-by-Question Interview Flow
  const isLastQuestion = interview.currentIndex === interview.questions.length - 1;
  const progressPercent = ((interview.currentIndex + 1) / interview.questions.length) * 100;

  return (
    <div className="space-y-6">
      {/* Header & Question Navigator */}
      <div className="flex flex-col gap-4 border-b border-[#27272A] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA]">
            <span>{session.analysis.roleTitle}</span>
            <span aria-hidden="true">·</span>
            <span>{interview.focusMode} Focus</span>
            {interview.averageScore !== undefined && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#60A5FA]">
                  Current Avg {interview.averageScore.toFixed(1)}/10
                </span>
              </>
            )}
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white">
            Question{' '}
            <span className="font-mono tabular-nums">
              {interview.currentIndex + 1} of {interview.questions.length}
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Interactive Question Step Selector */}
          <div
            role="tablist"
            aria-label="Interview questions"
            className="inline-flex items-center gap-1 rounded-lg border border-[#27272A] bg-[#111114] p-1"
          >
            {interview.questions.map((q, idx) => {
              const isCurrent = idx === interview.currentIndex;
              const isDone = Boolean(interview.answers[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => handleNavigateQuestion(idx)}
                  disabled={isEvaluating}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-md font-mono text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#2563EB] text-white'
                      : isDone
                        ? 'bg-[#18181B] text-emerald-400 hover:bg-[#27272A]'
                        : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              if (!session) return;
              onUpdateInterview(session.id, {
                focusMode: interview.focusMode,
                questions: [],
                answers: {},
                currentIndex: 0,
              });
            }}
            disabled={isEvaluating || isGenerating}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#111114] px-3 py-2 text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Change Focus
          </button>
        </div>
      </div>

      {/* Slim Progress Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#18181B]">
        <div
          className="h-full bg-[#2563EB]"
          style={{
            width: `${progressPercent}%`,
            transition: 'width 300ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </div>

      {/* Current Question Card */}
      {activeQuestion && (
        <section className="rounded-xl border border-[#27272A] bg-[#111114] p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA]">
              <span className="font-medium text-[#60A5FA]">{activeQuestion.type}</span>
              <span aria-hidden="true">·</span>
              <span>Probes: {activeQuestion.targetGap}</span>
            </div>

            <h2 className="font-display text-lg sm:text-xl font-semibold leading-snug text-white">
              {activeQuestion.prompt}
            </h2>

            {activeQuestion.rubricFocus && (
              <p className="text-xs text-[#71717A]">
                <span className="text-[#A1A1AA]">What a strong answer covers: </span>
                {activeQuestion.rubricFocus}
              </p>
            )}
          </div>

          {/* Answer Composer */}
          <div className="border-t border-[#27272A] pt-6">
            <label
              htmlFor="interview-answer-input"
              className="block text-xs font-medium text-[#A1A1AA] mb-2"
            >
              Your Response
            </label>
            <textarea
              id="interview-answer-input"
              value={draftAnswer}
              onChange={(e) => setDraftAnswer(e.target.value)}
              disabled={isEvaluating}
              rows={6}
              placeholder="Type your response as you would speak it in an interview—include specific actions, architecture trade-offs, or measurable outcomes..."
              className="w-full resize-y rounded-lg border border-[#27272A] bg-[#09090B] p-4 text-sm leading-relaxed text-[#E4E4E7] placeholder:text-[#52525B] focus:border-[#3B82F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/30 disabled:opacity-60"
            />

            {errorMessage && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs tabular-nums text-[#71717A]">
                {draftAnswer.trim() ? draftAnswer.trim().split(/\s+/).length : 0} words
              </span>

              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={isEvaluating || draftAnswer.trim().length < 10}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3B82F6] disabled:cursor-not-allowed disabled:bg-[#27272A] disabled:text-[#71717A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Evaluating Answer...
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    {activeFeedback ? 'Re-Evaluate Answer' : 'Submit Answer'}
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Instant Gemini Feedback Section */}
      {activeFeedback && (
        <section
          aria-live="polite"
          className="rounded-xl border border-[#27272A] bg-[#111114] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col gap-4 border-b border-[#27272A] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#A1A1AA]">Instant Gemini Evaluation</p>
              <div className="mt-1 flex items-baseline gap-3">
                <span
                  className={`font-mono text-3xl font-semibold tabular-nums ${
                    getScoreTone(activeFeedback.scoreOutOf10).text
                  }`}
                >
                  {activeFeedback.scoreOutOf10} / 10
                </span>
                <span className="text-sm font-medium text-white">
                  {activeFeedback.verdictLabel}
                </span>
              </div>
            </div>

            <div className="w-full sm:w-44">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#18181B]">
                <div
                  className={`h-full ${getScoreTone(activeFeedback.scoreOutOf10).bar}`}
                  style={{ width: `${activeFeedback.scoreOutOf10 * 10}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-5">
              <div>
                <h3 className="text-xs font-semibold text-emerald-400">What Was Good</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#E4E4E7]">
                  {activeFeedback.whatWasGood}
                </p>
              </div>

              <div className="border-t border-[#27272A] pt-5">
                <h3 className="text-xs font-semibold text-amber-400">How to Make It Stronger</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                  {activeFeedback.improvementTip}
                </p>
              </div>
            </div>

            <div className="border-t border-[#27272A] pt-5 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
              <h3 className="text-xs font-semibold text-[#60A5FA]">Ideal Sample Answer</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#E4E4E7]">
                {activeFeedback.idealSampleAnswer}
              </p>
            </div>
          </div>

          {/* Step Footer Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A] pt-5">
            <button
              type="button"
              onClick={() => handleNavigateQuestion(interview.currentIndex - 1)}
              disabled={interview.currentIndex === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#18181B] px-3.5 py-2 text-xs font-medium text-[#E4E4E7] hover:bg-[#27272A] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Previous
            </button>

            {!isLastQuestion ? (
              <button
                type="button"
                onClick={() => handleNavigateQuestion(interview.currentIndex + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Next Question
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : allAnswered ? (
              <button
                type="button"
                onClick={() => setShowSummary(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                View Interview Summary
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <span className="text-xs text-[#A1A1AA]">
                Answer all 5 questions to unlock the final summary.
              </span>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
