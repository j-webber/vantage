import { useState } from 'react';
import AnalysisForm from './components/AnalysisForm';
import LoadingScreen from './components/LoadingScreen';
import CoachingReport from './components/CoachingReport';
import SessionHistory from './components/SessionHistory';
import { useSessionHistory } from './hooks/useSessionHistory';
import type { AnalysisRequest, CoachingReport as CoachingReportType, SessionMetadata, StoredSession } from './types';

type View = 'form' | 'loading' | 'report';

export default function App() {
  const [view, setView] = useState<View>('form');
  const [report, setReport] = useState<CoachingReportType | null>(null);
  const [sessionMetadata, setSessionMetadata] = useState<SessionMetadata | null>(null);
  const [analyzedAt, setAnalyzedAt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { sessions, save, remove } = useSessionHistory();

  // ── New analysis ──────────────────────────────────────────────────────────

  async function handleAnalyze(request: AnalysisRequest) {
    setError(null);
    setSessionMetadata(request.metadata);
    setView('loading');

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Analysis failed.');
      }

      const date = new Date().toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
      });

      setReport(data.coachingReport);
      setSessionMetadata(request.metadata);
      setAnalyzedAt(date);
      setView('report');

      // Auto-save — manager can return to this report without re-analyzing.
      save(request.metadata, data.coachingReport, date);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setView('form');
    }
  }

  // ── Load a saved session (no API call) ────────────────────────────────────

  function handleLoadSession(session: StoredSession) {
    setReport(session.report);
    setSessionMetadata(session.metadata);
    setAnalyzedAt(session.analyzedAt);
    setError(null);
    setView('report');
  }

  // ── Reset to form ─────────────────────────────────────────────────────────

  function handleReset() {
    setView('form');
    setReport(null);
    setSessionMetadata(null);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-white font-bold text-lg tracking-tight">Vantage</span>
            <span className="text-slate-500 text-sm hidden sm:block">
              by Otter.ai Solutions Consulting
            </span>
          </div>
          {view !== 'form' && (
            <button
              onClick={handleReset}
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              ← New Analysis
            </button>
          )}
        </div>
      </header>

      {/* ── Main ────────────────────────────────────────────────────────── */}
      <main className="max-w-5xl mx-auto px-6 py-10">

        {view === 'form' && (
          <>
            {/* Session history sits above the form.
                Returns null when empty — no empty state noise on first use. */}
            <SessionHistory
              sessions={sessions}
              onLoad={handleLoadSession}
              onDelete={remove}
            />

            <div className="mb-8 text-center">
              <h1 className="text-2xl font-bold text-slate-800">New Analysis</h1>
              <p className="mt-1 text-slate-500 text-sm">
                Paste an Otter transcript to generate a structured coaching report.
              </p>
            </div>

            {error && (
              <div className="mb-6 max-w-3xl mx-auto rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <AnalysisForm onSubmit={handleAnalyze} isLoading={false} />
          </>
        )}

        {view === 'loading' && <LoadingScreen />}

        {view === 'report' && report && (
          <CoachingReport
            report={report}
            metadata={sessionMetadata}
            analyzedAt={analyzedAt}
          />
        )}

      </main>
    </div>
  );
}
