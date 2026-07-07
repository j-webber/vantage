import type { Scorecard as ScorecardType } from '../../types';

// Mirrors rubric.js key order. Labels are duplicated here intentionally —
// the backend and frontend have different runtimes. If the rubric changes,
// update both files. A future API response could return these labels directly.
const DIMENSIONS: { key: keyof Omit<ScorecardType, 'overallScore'>; label: string; weighted?: boolean }[] = [
  { key: 'discoveryQuality',          label: 'Discovery Quality' },
  { key: 'businessValueArticulation', label: 'Business Value Articulation', weighted: true },
  { key: 'technicalCredibility',      label: 'Technical Credibility' },
  { key: 'objectionHandling',         label: 'Objection Handling' },
  { key: 'dealAdvancement',           label: 'Deal Advancement' },
];

function scoreTheme(score: number) {
  if (score >= 4) return { ring: 'ring-green-500',  bg: 'bg-green-50',  text: 'text-green-700',  badge: 'bg-green-100 text-green-800'  };
  if (score >= 3) return { ring: 'ring-amber-400',  bg: 'bg-amber-50',  text: 'text-amber-700',  badge: 'bg-amber-100 text-amber-800'  };
  return           { ring: 'ring-red-400',    bg: 'bg-red-50',    text: 'text-red-700',    badge: 'bg-red-100   text-red-800'    };
}

function scoreLabel(score: number) {
  if (score >= 5) return 'Exemplary';
  if (score >= 4) return 'Strong';
  if (score >= 3) return 'Adequate';
  if (score >= 2) return 'Developing';
  return 'Not Demonstrated';
}

interface Props {
  scorecard: ScorecardType;
}

export default function Scorecard({ scorecard }: Props) {
  const overall = scorecard.overallScore ?? 0;
  const overallTheme = scoreTheme(overall);

  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
          Scorecard
        </h2>
        {/* Overall score badge */}
        <div className={`flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ring-2 ${overallTheme.ring} ${overallTheme.bg} ${overallTheme.text}`}>
          <span>{overall.toFixed(1)}</span>
          <span className="font-normal opacity-70">/ 5.0 overall</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {DIMENSIONS.map(({ key, label, weighted }) => {
          const dim = scorecard[key];
          const theme = scoreTheme(dim.score);
          return (
            <div key={key} className={`rounded-lg border p-4 ${theme.bg} border-slate-200`}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <p className="text-xs font-semibold text-slate-700 leading-tight">{label}</p>
                  {weighted && (
                    <p className="text-[10px] text-slate-400 mt-0.5">1.5× weighted</p>
                  )}
                </div>
                <span className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${theme.badge}`}>
                  {dim.score}/5
                </span>
              </div>
              <p className={`text-[11px] font-medium mb-1 ${theme.text}`}>{scoreLabel(dim.score)}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{dim.rationale}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
