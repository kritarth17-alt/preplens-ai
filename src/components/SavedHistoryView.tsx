import { useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  MessageSquare,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { AnalysisSession } from '../types';

interface SavedHistoryViewProps {
  sessions: AnalysisSession[];
  activeSessionId: string | null;
  onOpenSession: (sessionId: string, destination: 'results' | 'interview') => void;
  onDeleteSession: (sessionId: string) => void;
  onClearAll: () => void;
  onStartNewAnalysis: () => void;
}

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function SavedHistoryView({
  sessions,
  activeSessionId,
  onOpenSession,
  onDeleteSession,
  onClearAll,
  onStartNewAnalysis,
}: SavedHistoryViewProps) {
  const [query, setQuery] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filteredSessions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter((s) => {
      const hay = [
        s.analysis.roleTitle,
        s.analysis.companyHint,
        ...s.analysis.missingTechnicalSkills.map((item) => item.skill),
        ...s.analysis.missingToolsAndFrameworks.map((item) => item.tool),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [sessions, query]);

  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#27272A] bg-[#111114] px-6 py-20 text-center">
        <Clock className="h-10 w-10 text-[#52525B]" aria-hidden="true" />
        <h2 className="mt-4 font-display text-lg font-semibold text-white">
          No saved sessions yet
        </h2>
        <p className="mt-2 max-w-md text-sm text-[#A1A1AA]">
          Every resume gap analysis and mock interview you run is saved locally in your browser so
          you can revisit scores, bullet rewrites, and ideal answers anytime.
        </p>
        <button
          type="button"
          onClick={onStartNewAnalysis}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3B82F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Start First Analysis
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#27272A] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            Saved History
          </h1>
          <p className="mt-1.5 text-sm text-[#A1A1AA]">
            <span className="font-mono tabular-nums text-white">{sessions.length}</span> locally
            stored session{sessions.length === 1 ? '' : 's'}. Review past gap reports or mock
            interview transcripts anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!confirmClearAll ? (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#111114] px-3.5 py-2 text-xs font-medium text-[#A1A1AA] hover:border-rose-500/40 hover:text-rose-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear All
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs">
              <span className="text-rose-200">Delete all {sessions.length}?</span>
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClearAll(false);
                }}
                className="font-semibold text-rose-300 hover:text-white cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Analysis
          </button>
        </div>
      </div>

      {/* Live Search */}
      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by role, company, or skill..."
          aria-label="Filter saved sessions"
          className="w-full rounded-lg border border-[#27272A] bg-[#111114] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-[#52525B] focus:border-[#3B82F6] focus:outline-none"
        />
      </div>

      {/* High-Density Session Table */}
      <div className="overflow-hidden rounded-xl border border-[#27272A] bg-[#111114]">
        {filteredSessions.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#A1A1AA]">
            No saved sessions match &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#27272A] text-xs font-medium text-[#A1A1AA]">
                  <th className="px-5 py-3.5">Target Role</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5 text-right">Match Score</th>
                  <th className="px-4 py-3.5 text-right">Mock Interview</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A]">
                {filteredSessions.map((session) => {
                  const isActive = session.id === activeSessionId;
                  const answeredCount = session.interview
                    ? Object.keys(session.interview.answers).length
                    : 0;
                  const totalQ = session.interview?.questions.length ?? 0;

                  const scoreClass =
                    session.analysis.matchScore >= 75
                      ? 'text-emerald-400'
                      : session.analysis.matchScore >= 55
                        ? 'text-[#60A5FA]'
                        : 'text-amber-400';

                  return (
                    <tr
                      key={session.id}
                      className={`transition-colors hover:bg-[#18181B]/70 ${
                        isActive ? 'bg-[#18181B]/40' : ''
                      }`}
                    >
                      <td className="px-5 py-4">
                        <div className="font-medium text-white">{session.analysis.roleTitle}</div>
                        <div className="mt-0.5 text-xs text-[#71717A]">
                          {session.analysis.companyHint}
                          {isActive ? ' · Active session' : ''}
                        </div>
                      </td>

                      <td className="px-4 py-4 font-mono text-xs tabular-nums text-[#A1A1AA] whitespace-nowrap">
                        {formatShortDate(session.createdAt)}
                      </td>

                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        <span className={`font-mono font-semibold tabular-nums ${scoreClass}`}>
                          {session.analysis.matchScore}%
                        </span>
                      </td>

                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        {session.interview && session.interview.averageScore !== undefined ? (
                          <div>
                            <span className="font-mono font-semibold tabular-nums text-white">
                              {session.interview.averageScore.toFixed(1)}/10
                            </span>
                            <span className="ml-2 font-mono text-xs tabular-nums text-[#71717A]">
                              ({answeredCount}/{totalQ})
                            </span>
                          </div>
                        ) : totalQ > 0 ? (
                          <span className="text-xs text-[#A1A1AA]">In progress (0/{totalQ})</span>
                        ) : (
                          <span className="text-xs text-[#71717A]">Not started</span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenSession(session.id, 'results')}
                            className="inline-flex items-center gap-1 rounded-md border border-[#27272A] bg-[#18181B] px-2.5 py-1.5 text-xs font-medium text-[#E4E4E7] hover:border-[#3B82F6]/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            Results
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenSession(session.id, 'interview')}
                            className="inline-flex items-center gap-1 rounded-md border border-[#27272A] bg-[#18181B] px-2.5 py-1.5 text-xs font-medium text-[#E4E4E7] hover:border-[#3B82F6]/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            Interview
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteSession(session.id)}
                            aria-label={`Delete session for ${session.analysis.roleTitle}`}
                            title="Delete session"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#71717A] hover:bg-rose-500/10 hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
