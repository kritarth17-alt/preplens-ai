import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  FileSearch,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { MatchScoreGauge } from './MatchScoreGauge';
import type { AnalysisSession } from '../types';

interface AnalysisResultsViewProps {
  session: AnalysisSession | null;
  onStartInterview: () => void;
  onStartNewAnalysis: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AnalysisResultsView({
  session,
  onStartInterview,
  onStartNewAnalysis,
}: AnalysisResultsViewProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#27272A] bg-[#111114] px-6 py-20 text-center">
        <FileSearch className="h-10 w-10 text-[#52525B]" aria-hidden="true" />
        <h2 className="mt-4 font-display text-lg font-semibold text-white">
          No active gap analysis yet
        </h2>
        <p className="mt-2 max-w-md text-sm text-[#A1A1AA]">
          Run an analysis on your resume and target job description—or load one of the 3 built-in
          samples—to view your match score, missing skills, and rewritten bullets.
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

  const { analysis } = session;

  async function handleCopyBullet(text: string, index: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      window.setTimeout(() => {
        setCopiedIndex((current) => (current === index ? null : current));
      }, 2000);
    } catch {
      // Fallback copy for restricted iframe clipboard permissions
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      setCopiedIndex(index);
      window.setTimeout(() => {
        setCopiedIndex((current) => (current === index ? null : current));
      }, 2000);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col gap-4 border-b border-[#27272A] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA]">
            <span>{analysis.companyHint}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formatDate(session.createdAt)}</span>
            {session.interview?.averageScore !== undefined && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#60A5FA]">
                  Mock Avg {session.interview.averageScore.toFixed(1)}/10
                </span>
              </>
            )}
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white">
            {analysis.roleTitle}
          </h1>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#111114] px-3.5 py-2 text-xs font-medium text-[#E4E4E7] hover:bg-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Analysis
          </button>
          <button
            type="button"
            onClick={onStartInterview}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            {session.interview ? 'Resume Mock Interview' : 'Start Mock Interview'}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Match Score & Executive Overview */}
      <section className="rounded-xl border border-[#27272A] bg-[#111114] p-6 sm:p-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center">
          <div className="lg:pr-8 lg:border-r lg:border-[#27272A]">
            <MatchScoreGauge score={analysis.matchScore} label={analysis.readinessLabel} />
          </div>

          <div className="flex-1 space-y-5">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Executive Fit Summary
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                {analysis.executiveSummary}
              </p>
            </div>

            {analysis.matchedStrengths.length > 0 && (
              <div className="border-t border-[#27272A] pt-5">
                <h3 className="text-xs font-medium text-[#A1A1AA]">
                  Verified Strengths Already on Your Resume
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {analysis.matchedStrengths.map((strength, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-[#E4E4E7]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Missing Keywords & Skills — Categorized */}
      <section aria-labelledby="missing-skills-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h2
              id="missing-skills-heading"
              className="font-display text-lg font-semibold text-white"
            >
              Missing Keywords &amp; Skills
            </h2>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Key requirements highlighted in the job description that are missing or under-evidenced
              in your current resume.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#71717A] whitespace-nowrap shrink-0">
            {analysis.missingTechnicalSkills.length + analysis.missingToolsAndFrameworks.length}{' '}
            gaps identified
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Category 1: Technical Skills */}
          <div className="rounded-xl border border-[#27272A] bg-[#111114] p-6">
            <div className="flex items-center justify-between border-b border-[#27272A] pb-3.5">
              <h3 className="font-display text-sm font-semibold text-white">Technical Skills</h3>
              <span className="font-mono text-xs tabular-nums text-[#A1A1AA]">
                {analysis.missingTechnicalSkills.length} items
              </span>
            </div>

            {analysis.missingTechnicalSkills.length === 0 ? (
              <p className="py-6 text-sm text-[#A1A1AA]">
                No major missing technical skills detected for this role.
              </p>
            ) : (
              <ul className="divide-y divide-[#27272A]">
                {analysis.missingTechnicalSkills.map((item, idx) => (
                  <li key={idx} className="py-4 first:pt-4 last:pb-0">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-sm font-semibold text-white">{item.skill}</span>
                      <span
                        className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                          item.priority === 'High' ? 'text-amber-400' : 'text-[#A1A1AA]'
                        }`}
                      >
                        {item.priority === 'High' ? 'High priority' : 'Medium priority'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">{item.reason}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Category 2: Tools & Frameworks */}
          <div className="rounded-xl border border-[#27272A] bg-[#111114] p-6">
            <div className="flex items-center justify-between border-b border-[#27272A] pb-3.5">
              <h3 className="font-display text-sm font-semibold text-white">
                Tools &amp; Frameworks
              </h3>
              <span className="font-mono text-xs tabular-nums text-[#A1A1AA]">
                {analysis.missingToolsAndFrameworks.length} items
              </span>
            </div>

            {analysis.missingToolsAndFrameworks.length === 0 ? (
              <p className="py-6 text-sm text-[#A1A1AA]">
                No major missing tools or frameworks detected for this role.
              </p>
            ) : (
              <ul className="divide-y divide-[#27272A]">
                {analysis.missingToolsAndFrameworks.map((item, idx) => (
                  <li key={idx} className="py-4 first:pt-4 last:pb-0">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-sm font-semibold text-white">{item.tool}</span>
                      <span
                        className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                          item.priority === 'High' ? 'text-amber-400' : 'text-[#A1A1AA]'
                        }`}
                      >
                        {item.priority === 'High' ? 'High priority' : 'Medium priority'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">{item.reason}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Resume Bullet Rewrites (3 Concrete Improvements + One-Click Copy) */}
      <section aria-labelledby="bullet-rewrites-heading" className="space-y-4">
        <div>
          <h2
            id="bullet-rewrites-heading"
            className="font-display text-lg font-semibold text-white"
          >
            Tailored Resume Bullet Rewrites
          </h2>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Three concrete bullet upgrades calibrated to this job description. Copy any bullet
            directly into your resume.
          </p>
        </div>

        <div className="rounded-xl border border-[#27272A] bg-[#111114] divide-y divide-[#27272A]">
          {analysis.bulletRewrites.map((rewrite, idx) => {
            const isCopied = copiedIndex === idx;
            return (
              <article key={idx} className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs text-[#A1A1AA]">
                    <span className="font-mono font-semibold text-[#60A5FA] tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="font-medium text-white">{rewrite.focusArea}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyBullet(rewrite.rewrittenBullet, idx)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      isCopied
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                        : 'border-[#27272A] bg-[#18181B] text-[#E4E4E7] hover:border-[#3B82F6]/60 hover:text-white'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy Bullet
                      </>
                    )}
                  </button>
                </div>

                {rewrite.originalContext && (
                  <p className="mt-3 text-xs leading-relaxed text-[#71717A]">
                    <span className="font-medium text-[#A1A1AA]">Original context: </span>
                    {rewrite.originalContext}
                  </p>
                )}

                <p className="mt-3 text-sm sm:text-base font-medium leading-relaxed text-white">
                  &bull; {rewrite.rewrittenBullet}
                </p>

                <p className="mt-2.5 text-xs leading-relaxed text-[#A1A1AA]">
                  <span className="text-[#71717A]">Why it works: </span>
                  {rewrite.rationale}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
