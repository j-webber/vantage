import type { StoredSession } from '../types';

interface Props {
  sessions: StoredSession[];
  onLoad: (session: StoredSession) => void;
  onDelete: (id: string) => void;
}

// ScoreBar renders the overall score as a compact colored pill.
// Using the score label (not raw number) avoids implying false precision.
function ScorePill({ score }: { score: number }) {
  const color =
    score >= 4 ? 'bg-green-100 text-green-700' :
    score >= 3 ? 'bg-amber-100 text-amber-700' :
                 'bg-red-100 text-red-700';
  return (
    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${color}`}>
      {score.toFixed(1)} / 5.0
    </span>
  );
}

export default function SessionHistory({ sessions, onLoad, onDelete }: Props) {
  if (sessions.length === 0) return null;

  return (
    <div className="max-w-3xl mx-auto mb-10">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
          Recent Sessions
        </h2>
        <span className="text-xs text-slate-400">{sessions.length} saved</span>
      </div>

      <div className="space-y-2">
        {sessions.map((session) => (
          <div
            key={session.id}
            className="group relative bg-white rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
            onClick={() => onLoad(session)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onLoad(session)}
          >
            <div className="px-5 py-4 pr-10">
              {/* Primary line: rep name + score */}
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-slate-800">
                  {session.metadata.repName || 'Unnamed Rep'}
                </span>
                {session.metadata.account && (
                  <>
                    <span className="text-slate-300">·</span>
                    <span className="text-sm text-slate-600">{session.metadata.account}</span>
                  </>
                )}
                <ScorePill score={session.report.scorecard.overallScore} />
              </div>

              {/* Secondary line: meeting context + date */}
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                <span>{session.metadata.meetingType}</span>
                {session.metadata.dealStage && (
                  <>
                    <span>·</span>
                    <span>{session.metadata.dealStage}</span>
                  </>
                )}
                <span className="ml-auto">{session.analyzedAt}</span>
              </div>

              {/* One-liner brief — the hook for why this session matters */}
              {session.report.oneLinerBrief && (
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-1 italic">
                  "{session.report.oneLinerBrief}"
                </p>
              )}
            </div>

            {/* Delete button — visible on hover so it doesn't clutter the list */}
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(session.id); }}
              aria-label="Delete session"
              className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center rounded-full text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
