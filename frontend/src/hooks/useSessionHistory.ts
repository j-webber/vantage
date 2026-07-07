import { useState } from 'react';
import type { StoredSession, CoachingReport, SessionMetadata } from '../types';

const STORAGE_KEY = 'vantage_sessions';
const MAX_SESSIONS = 20;

// ---------------------------------------------------------------------------
// Storage helpers — isolated so the hook logic stays readable.
// Both are wrapped in try/catch because localStorage can be unavailable
// (private browsing, storage quota exceeded, browser restrictions).
// Session history is a convenience feature — failures are silent.
// ---------------------------------------------------------------------------

function readFromStorage(): StoredSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredSession[]) : [];
  } catch {
    return [];
  }
}

function writeToStorage(sessions: StoredSession[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Quota exceeded or storage unavailable — degrade gracefully.
  }
}

// ---------------------------------------------------------------------------
// useSessionHistory
//
// Returns sessions (newest first), a save function, and a remove function.
// State is initialized once from localStorage; every mutation writes back.
// ---------------------------------------------------------------------------

export function useSessionHistory() {
  const [sessions, setSessions] = useState<StoredSession[]>(readFromStorage);

  function save(metadata: SessionMetadata, report: CoachingReport, analyzedAt: string) {
    const newSession: StoredSession = {
      id: crypto.randomUUID(),
      metadata,
      report,
      analyzedAt,
    };
    // Prepend and cap — oldest sessions fall off automatically.
    const updated = [newSession, ...sessions].slice(0, MAX_SESSIONS);
    setSessions(updated);
    writeToStorage(updated);
  }

  function remove(id: string) {
    const updated = sessions.filter((s) => s.id !== id);
    setSessions(updated);
    writeToStorage(updated);
  }

  return { sessions, save, remove };
}
