import { useState, useEffect, useCallback } from 'react';
import type { AnalysisSession, MockInterviewState } from '../types';

const SESSIONS_STORAGE_KEY = 'preplens_ai_sessions_v1';
const PROFILE_STORAGE_KEY = 'preplens_ai_profile_name_v1';

function readSessionsFromStorage(): AnalysisSession[] {
  try {
    const raw = window.localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AnalysisSession[]) : [];
  } catch {
    return [];
  }
}

function readProfileNameFromStorage(): string {
  try {
    return window.localStorage.getItem(PROFILE_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function usePrepLensStore() {
  const [sessions, setSessions] = useState<AnalysisSession[]>(() => readSessionsFromStorage());
  const [profileName, setProfileNameState] = useState<string>(() => readProfileNameFromStorage());
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    const initial = readSessionsFromStorage();
    return initial.length > 0 ? initial[0].id : null;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [sessions]);

  const setProfileName = useCallback((name: string) => {
    setProfileNameState(name);
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, name);
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, []);

  const addSession = useCallback((session: AnalysisSession) => {
    setSessions((prev) => [session, ...prev]);
    setActiveSessionId(session.id);
  }, []);

  const updateSessionInterview = useCallback(
    (sessionId: string, interview: MockInterviewState) => {
      setSessions((prev) =>
        prev.map((session) =>
          session.id === sessionId ? { ...session, interview } : session
        )
      );
    },
    []
  );

  const deleteSession = useCallback((sessionId: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== sessionId);
      setActiveSessionId((currentActive) => {
        if (currentActive !== sessionId) return currentActive;
        return next.length > 0 ? next[0].id : null;
      });
      return next;
    });
  }, []);

  const clearAllSessions = useCallback(() => {
    setSessions([]);
    setActiveSessionId(null);
  }, []);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;

  return {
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
  };
}
