import { useState } from 'react';
import {
  BarChart3,
  Clock,
  FileText,
  Home,
  MessageSquare,
  Plus,
  User,
} from 'lucide-react';
import { LandingPage } from './components/LandingPage';
import { NewAnalysisView } from './components/NewAnalysisView';
import { AnalysisResultsView } from './components/AnalysisResultsView';
import { MockInterviewView } from './components/MockInterviewView';
import { SavedHistoryView } from './components/SavedHistoryView';
import { SAMPLE_PRESETS } from './data/samples';
import { usePrepLensStore } from './hooks/usePrepLensStore';
import { runGapAnalysis } from './lib/api';
import type { AnalysisSession, SampleTrackId, WorkspaceTab } from './types';

function createSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

const TAB_LABELS: Record<WorkspaceTab, string> = {
  analyze: 'New Analysis',
  results: 'Analysis Results',
  interview: 'Mock Interview',
  history: 'Saved History',
};

export default function App() {
  const {
    sessions,
    activeSession,
    activeSessionId,
    setActiveSessionId,
    profileName,
    setProfileName,
    addSession,
    updateSessionInterview,
    deleteSession,
    clearAllSessions,
  } = usePrepLensStore();

  const [inWorkspace, setInWorkspace] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('analyze');
  const [selectedSampleTrack, setSelectedSampleTrack] = useState<SampleTrackId>('engineering');
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);

  function handleLoadSample(track: SampleTrackId) {
    const preset = SAMPLE_PRESETS[track];
    setSelectedSampleTrack(track);
    setResumeText(preset.resumeText);
    setJobDescription(preset.jobDescription);
    setAnalysisError(null);
  }

  function handleLaunchDemo(preloadSample = false) {
    if (preloadSample && (!resumeText.trim() || !jobDescription.trim())) {
      handleLoadSample(selectedSampleTrack);
    }
    setActiveTab('analyze');
    setInWorkspace(true);
  }

  function handleOpenHistoryFromLanding() {
    setActiveTab('history');
    setInWorkspace(true);
  }

  async function handleRunAnalysis() {
    setAnalysisError(null);
    setIsAnalyzing(true);
    try {
      const analysis = await runGapAnalysis(resumeText, jobDescription);
      const newSession: AnalysisSession = {
        id: createSessionId(),
        createdAt: new Date().toISOString(),
        candidateName: profileName.trim() || undefined,
        resumeText,
        jobDescription,
        analysis,
      };
      addSession(newSession);
      setActiveTab('results');
    } catch (err) {
      setAnalysisError(
        err instanceof Error ? err.message : 'Unable to run gap analysis right now.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleOpenSavedSession(sessionId: string, destination: 'results' | 'interview') {
    setActiveSessionId(sessionId);
    setActiveTab(destination);
  }

  if (!inWorkspace) {
    return (
      <LandingPage
        profileName={profileName}
        onProfileNameChange={setProfileName}
        onLaunchDemo={handleLaunchDemo}
        savedSessionCount={sessions.length}
        onOpenHistory={handleOpenHistoryFromLanding}
      />
    );
  }

  const navItems: Array<{
    id: WorkspaceTab;
    label: string;
    icon: typeof FileText;
    count?: number;
  }> = [
    { id: 'analyze', label: 'New Analysis', icon: FileText },
    { id: 'results', label: 'Analysis Results', icon: BarChart3 },
    { id: 'interview', label: 'Mock Interview', icon: MessageSquare },
    { id: 'history', label: 'Saved History', icon: Clock, count: sessions.length },
  ];

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-[#27272A] bg-[#0B0B0E]">
        <div className="flex h-16 items-center justify-between border-b border-[#27272A] px-6">
          <button
            type="button"
            onClick={() => setInWorkspace(false)}
            className="font-display text-lg font-bold tracking-tight text-white hover:text-[#93C5FD] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            PrepLens AI
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 space-y-1 px-3 py-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isCurrent = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer ${
                  isCurrent
                    ? 'bg-[#2563EB]/15 text-white'
                    : 'text-[#A1A1AA] hover:bg-[#18181B] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isCurrent ? 'text-[#60A5FA]' : 'text-[#71717A]'}`}
                    aria-hidden="true"
                  />
                  {item.label}
                </span>
                {item.count !== undefined && item.count > 0 && (
                  <span className="font-mono text-xs tabular-nums text-[#71717A]">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active Session & Profile Footer */}
        <div className="border-t border-[#27272A] p-4 space-y-4">
          {activeSession && (
            <div className="space-y-1">
              <p className="text-xs text-[#71717A]">Active Session</p>
              <button
                type="button"
                onClick={() => setActiveTab('results')}
                className="block w-full truncate text-left text-xs font-medium text-[#E4E4E7] hover:text-[#60A5FA] transition-colors cursor-pointer"
                title={activeSession.analysis.roleTitle}
              >
                {activeSession.analysis.roleTitle}
              </button>
              <p className="font-mono text-xs tabular-nums text-[#A1A1AA]">
                {activeSession.analysis.matchScore}% match
                {activeSession.interview?.averageScore !== undefined
                  ? ` · ${activeSession.interview.averageScore.toFixed(1)}/10 mock`
                  : ''}
              </p>
            </div>
          )}

          <div className="border-t border-[#27272A] pt-3">
            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setEditingName(false);
                }}
                className="space-y-2"
              >
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Enter display name"
                  maxLength={60}
                  autoFocus
                  onBlur={() => setEditingName(false)}
                  className="w-full rounded-md border border-[#3B82F6] bg-[#111114] px-2.5 py-1.5 text-xs text-white focus:outline-none"
                />
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setEditingName(true)}
                className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-xs text-[#A1A1AA] hover:bg-[#18181B] hover:text-white transition-colors cursor-pointer"
              >
                <User className="h-3.5 w-3.5 shrink-0 text-[#71717A]" aria-hidden="true" />
                <span className="truncate">{profileName.trim() || 'Guest Workspace (Set name)'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setInWorkspace(false)}
              className="mt-1 flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-xs text-[#71717A] hover:bg-[#18181B] hover:text-[#E4E4E7] transition-colors cursor-pointer"
            >
              <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Back to Overview
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Workspace Contextual Top Bar */}
        <header className="sticky top-0 z-20 border-b border-[#27272A] bg-[#09090B]/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-5 sm:px-8">
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => setInWorkspace(false)}
                className="lg:hidden font-display font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                PrepLens AI
              </button>
              <span className="hidden lg:inline text-[#71717A]">Workspace</span>
              <span className="text-[#52525B]" aria-hidden="true">/</span>
              <span className="font-medium text-white truncate">{TAB_LABELS[activeTab]}</span>
              {activeSession && (activeTab === 'results' || activeTab === 'interview') && (
                <>
                  <span className="hidden sm:inline text-[#52525B]" aria-hidden="true">/</span>
                  <span className="hidden sm:inline truncate text-[#A1A1AA] max-w-[260px]">
                    {activeSession.analysis.roleTitle}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-4 shrink-0">
              {profileName.trim() && (
                <span className="hidden md:inline text-xs text-[#A1A1AA] truncate max-w-[160px]">
                  {profileName.trim()}
                </span>
              )}
              {activeTab !== 'analyze' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('analyze')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  New Analysis
                </button>
              )}
            </div>
          </div>

          {/* Mobile Navigation Bar (Compact single row, stays well within 15% mobile sticky cap) */}
          <nav
            aria-label="Mobile workspace navigation"
            className="flex lg:hidden items-center gap-1 overflow-x-auto border-t border-[#27272A] px-3 py-1.5"
          >
            {navItems.map((item) => {
              const isCurrent = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCurrent ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {item.label}
                  {item.count !== undefined && item.count > 0 ? ` (${item.count})` : ''}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Scrollable Workspace Viewport */}
        <main className="flex-1 mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
          {activeTab === 'analyze' && (
            <NewAnalysisView
              resumeText={resumeText}
              jobDescription={jobDescription}
              selectedSampleTrack={selectedSampleTrack}
              onResumeChange={setResumeText}
              onJobDescriptionChange={setJobDescription}
              onSelectSampleTrack={setSelectedSampleTrack}
              onLoadSample={handleLoadSample}
              onRunAnalysis={handleRunAnalysis}
              isAnalyzing={isAnalyzing}
              errorMessage={analysisError}
            />
          )}

          {activeTab === 'results' && (
            <AnalysisResultsView
              session={activeSession}
              onStartInterview={() => setActiveTab('interview')}
              onStartNewAnalysis={() => setActiveTab('analyze')}
            />
          )}

          {activeTab === 'interview' && (
            <MockInterviewView
              session={activeSession}
              onUpdateInterview={updateSessionInterview}
              onStartNewAnalysis={() => setActiveTab('analyze')}
              onOpenHistory={() => setActiveTab('history')}
            />
          )}

          {activeTab === 'history' && (
            <SavedHistoryView
              sessions={sessions}
              activeSessionId={activeSessionId}
              onOpenSession={handleOpenSavedSession}
              onDeleteSession={deleteSession}
              onClearAll={clearAllSessions}
              onStartNewAnalysis={() => setActiveTab('analyze')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
