import { useState } from 'react';
import { ArrowRight, Check, FileText, Layers, MessageSquare, Target } from 'lucide-react';

interface LandingPageProps {
  profileName: string;
  onProfileNameChange: (name: string) => void;
  onLaunchDemo: (preloadSample?: boolean) => void;
  savedSessionCount: number;
  onOpenHistory: () => void;
}

export function LandingPage({
  profileName,
  onProfileNameChange,
  onLaunchDemo,
  savedSessionCount,
  onOpenHistory,
}: LandingPageProps) {
  const [heroImageError, setHeroImageError] = useState(false);
  const [studioImageError, setStudioImageError] = useState(false);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#27272A]/80 bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            PrepLens AI
          </a>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A1A1AA]"
          >
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#gap-analysis"
              className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Gap Analysis
            </a>
            <a
              href="#mock-interview"
              className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Mock Interview
            </a>
            <button
              type="button"
              onClick={onOpenHistory}
              className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Saved History
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onLaunchDemo(false)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#3B82F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Launch Demo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="border-b border-[#27272A]/80">
          <div className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-medium tracking-wide text-[#A1A1AA]">
                  Resume Diagnostics · Bullet Rewrites · Tailored Mock Interviews
                </p>

                <h1
                  className="mt-4 font-display font-bold tracking-tight text-white [text-wrap:balance]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
                >
                  Spot every resume gap before the hiring panel does.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A1A1AA]">
                  Paste or upload your resume alongside any target job description. PrepLens AI
                  scores role alignment, identifies missing technical skills and tooling, rewrites
                  three weak bullets, and runs a 5-question mock interview with instant rubric
                  feedback.
                </p>

                {/* Instant One-Click Access Controls */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onLaunchDemo(false);
                  }}
                  className="mt-8 space-y-4 max-w-md"
                >
                  <div>
                    <label
                      htmlFor="landing-profile-name"
                      className="block text-xs font-medium text-[#A1A1AA] mb-2"
                    >
                      Your Name (optional)
                    </label>
                    <input
                      id="landing-profile-name"
                      type="text"
                      value={profileName}
                      onChange={(e) => onProfileNameChange(e.target.value)}
                      placeholder="e.g. Alex Rivera — used to personalize your workspace"
                      maxLength={60}
                      className="w-full rounded-lg border border-[#27272A] bg-[#111114] px-4 py-2.5 text-sm text-white placeholder:text-[#52525B] focus:border-[#3B82F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/40 transition-colors"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3B82F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Launch App / One-Click Demo
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onLaunchDemo(true)}
                      className="inline-flex items-center justify-center rounded-lg border border-[#27272A] bg-[#111114] px-4 py-3 text-sm font-medium text-[#E4E4E7] hover:border-[#3F3F46] hover:bg-[#18181B] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Try Sample Analysis
                    </button>
                  </div>
                </form>

                <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#71717A]">
                  <span>No sign-up required</span>
                  <span aria-hidden="true">·</span>
                  <span>PDF &amp; TXT upload supported</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {savedSessionCount > 0
                      ? `${savedSessionCount} saved session${savedSessionCount === 1 ? '' : 's'} on this device`
                      : 'Saved locally in your browser'}
                  </span>
                </div>
              </div>

              {/* Right Column Hero Visual */}
              <div className="lg:col-span-6 flex">
                <div className="relative w-full overflow-hidden rounded-xl border border-[#27272A] bg-[#111114] min-h-[320px] lg:min-h-[440px]">
                  {!heroImageError ? (
                    <img
                      src="/src/assets/images/preplens_obsidian_studio_1797090239707.jpg"
                      alt="Obsidian workspace desk with laptop and printed resume ready for role analysis"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImageError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#111114] via-[#18181B] to-[#09090B] p-8 text-center">
                      <Target className="h-10 w-10 text-[#3B82F6] mb-3" aria-hidden="true" />
                      <p className="font-display text-base font-semibold text-white">
                        PrepLens AI Diagnostic Studio
                      </p>
                      <p className="mt-1 text-sm text-[#A1A1AA]">
                        Structured Resume-to-JD Gap Analysis &amp; Mock Interviews
                      </p>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/60 to-transparent p-6 pt-16">
                    <div className="flex items-end justify-between gap-4 border-t border-white/10 pt-4">
                      <div>
                        <p className="text-xs font-medium text-[#A1A1AA]">
                          Structured Gemini Analysis
                        </p>
                        <p className="mt-1 font-display text-sm font-semibold text-white">
                          Match Score · Missing Skills &amp; Tools · 3 Bullet Rewrites
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[#93C5FD] whitespace-nowrap shrink-0">
                        5-Q Mock Loop
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width Quantitative Strip Below Hero Split */}
            <div className="mt-14 grid grid-cols-2 gap-6 border-t border-[#27272A] pt-8 md:grid-cols-4">
              <div>
                <p className="font-mono text-2xl font-semibold tabular-nums text-white">3 Tracks</p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Engineering, Product, and AI/ML demo presets ready in one click
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold tabular-nums text-white">0–100%</p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Calibrated match gauge separating technical skills and tools
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold tabular-nums text-white">5 Questions</p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  One-by-one interview drill targeting your specific resume gaps
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold tabular-nums text-white">10-Pt Rubric</p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Instant score, strengths, coaching note, and ideal sample answer
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Bento — Asymmetric Hierarchy */}
        <section id="how-it-works" className="border-b border-[#27272A]/80">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#3B82F6]">Workflow Architecture</p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                From raw resume to calibrated interview rehearsal in four steps.
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12">
              <article
                id="gap-analysis"
                className="md:col-span-7 rounded-xl border border-[#27272A] bg-[#111114] p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-lg font-semibold text-white">
                      01. Resume-to-JD Gap Diagnostics
                    </h3>
                    <FileText className="h-5 w-5 text-[#71717A] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                    Upload a PDF or TXT resume—or paste text directly—alongside your target job
                    description. PrepLens AI produces a structured JSON breakdown showing your exact
                    match score, verified strengths, and missing requirements separated cleanly into
                    Technical Skills and Tools &amp; Frameworks.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#27272A] pt-4 text-xs text-[#A1A1AA]">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#3B82F6]" aria-hidden="true" />
                    PDF &amp; TXT text extraction
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#3B82F6]" aria-hidden="true" />
                    Priority-ranked gap list
                  </span>
                </div>
              </article>

              <article className="md:col-span-5 rounded-xl border border-[#27272A] bg-[#111114] p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-lg font-semibold text-white">
                      02. Concrete Bullet Rewrites
                    </h3>
                    <Layers className="h-5 w-5 text-[#71717A] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                    Receive three targeted rewrites of your existing resume bullets aligned directly
                    to the job description’s impact criteria—each ready to copy into your resume
                    with one click.
                  </p>
                </div>
                <div className="mt-6 border-t border-[#27272A] pt-4 text-xs text-[#A1A1AA]">
                  Grounded in your actual experience · Zero fabricated roles
                </div>
              </article>

              <article
                id="mock-interview"
                className="md:col-span-5 rounded-xl border border-[#27272A] bg-[#111114] p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-lg font-semibold text-white">
                      03. Adaptive Mock Interview
                    </h3>
                    <MessageSquare className="h-5 w-5 text-[#71717A] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                    Choose Balanced, Technical, or Behavioral focus. Answer five tailored questions
                    one by one and receive an instant score out of 10, clear praise, a specific
                    improvement cue, and an ideal sample answer.
                  </p>
                </div>
                <div className="mt-6 border-t border-[#27272A] pt-4 text-xs text-[#A1A1AA]">
                  Balanced · Technical · Behavioral focus selector
                </div>
              </article>

              <article className="md:col-span-7 rounded-xl border border-[#27272A] bg-[#111114] p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-lg font-semibold text-white">
                      04. Local Session History &amp; Score Tracking
                    </h3>
                    <Target className="h-5 w-5 text-[#71717A] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                    Every resume gap analysis and mock interview transcript is stored locally on
                    your device. Re-open previous roles to review bullet rewrites, compare match
                    scores across applications, or delete sessions whenever you choose.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#27272A] pt-4 text-xs text-[#A1A1AA]">
                  <span>Instant browser persistence</span>
                  <span aria-hidden="true">·</span>
                  <span>Searchable session archive</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Focused Preparation Editorial Band & Final Conversion */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-7 overflow-hidden rounded-xl border border-[#27272A] bg-[#111114] min-h-[280px]">
              {!studioImageError ? (
                <img
                  src="/src/assets/images/preplens_interview_workspace_1797090241150.jpg"
                  alt="Candidate reviewing structured notes in a calm dark modern study room"
                  referrerPolicy="no-referrer"
                  onError={() => setStudioImageError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#111114] p-8">
                  <p className="font-display text-base font-medium text-[#A1A1AA]">
                    Focused Interview Preparation Workspace
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#3B82F6]">Built for Immediate Testing</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white [text-wrap:balance]">
                Test the complete workflow in under sixty seconds.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
                No account creation or paywall stands between you and the analyzer. Load a
                realistic Full-Stack Engineering, Product Management, or AI/ML preset with a single
                click, or upload your own resume PDF right away.
              </p>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => onLaunchDemo(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3B82F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Workspace with Sample Data
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#27272A]/80 bg-[#09090B]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-display font-semibold text-white">PrepLens AI</span>
            <span className="text-[#52525B]" aria-hidden="true">·</span>
            <span className="text-xs text-[#71717A]">
              Resume Gap Analysis &amp; Mock Interview Studio
            </span>
          </div>

          <div className="flex items-center gap-6 text-xs text-[#71717A]">
            <button
              type="button"
              onClick={() => onLaunchDemo(false)}
              className="hover:text-[#E4E4E7] transition-colors cursor-pointer"
            >
              New Analysis
            </button>
            <button
              type="button"
              onClick={onOpenHistory}
              className="hover:text-[#E4E4E7] transition-colors cursor-pointer"
            >
              Saved History
            </button>
            <span>© {new Date().getFullYear()} PrepLens AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
