import type { BusinessValueMoment, BusinessValueAssessment } from '../../types';

// This section is the product's core differentiator — it maps the stated
// business problem directly: reps explain features without connecting them
// to business outcomes. Every missed moment is visible evidence for the 1:1.

const ASSESSMENT_STYLES: Record<BusinessValueAssessment, { badge: string; border: string; dot: string }> = {
  'Capitalized':          { badge: 'bg-green-100 text-green-800', border: 'border-green-200', dot: 'bg-green-500' },
  'Partially Capitalized':{ badge: 'bg-amber-100 text-amber-800', border: 'border-amber-200', dot: 'bg-amber-400' },
  'Missed':               { badge: 'bg-red-100   text-red-800',   border: 'border-red-200',   dot: 'bg-red-500'   },
};

interface Props {
  moments: BusinessValueMoment[];
}

export default function BusinessValueMoments({ moments }: Props) {
  if (moments.length === 0) {
    return (
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <SectionHeading />
        <p className="text-sm text-slate-400 italic">
          No distinct business value moments were identified in this transcript.
        </p>
      </section>
    );
  }

  const missed = moments.filter((m) => m.assessment === 'Missed').length;
  const partial = moments.filter((m) => m.assessment === 'Partially Capitalized').length;

  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-1">
        <SectionHeading />
        <div className="flex gap-2 text-xs">
          {missed > 0 && (
            <span className="rounded-full bg-red-100 text-red-700 px-2 py-0.5 font-medium">
              {missed} missed
            </span>
          )}
          {partial > 0 && (
            <span className="rounded-full bg-amber-100 text-amber-700 px-2 py-0.5 font-medium">
              {partial} partial
            </span>
          )}
        </div>
      </div>
      <p className="text-xs text-slate-400 mb-5">
        Every moment the prospect signaled business pain or strategic priority — and whether the SE acted on it.
      </p>

      <div className="space-y-4">
        {moments.map((moment, i) => {
          const styles = ASSESSMENT_STYLES[moment.assessment] ?? ASSESSMENT_STYLES['Missed'];
          return (
            <div key={i} className={`rounded-lg border p-4 ${styles.border} bg-white`}>
              {/* Assessment badge */}
              <div className="flex items-center gap-2 mb-3">
                <span className={`w-2 h-2 rounded-full shrink-0 ${styles.dot}`} />
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${styles.badge}`}>
                  {moment.assessment}
                </span>
              </div>

              {/* Quote pair */}
              <div className="space-y-2">
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Prospect
                  </p>
                  <blockquote className="text-sm text-slate-700 italic border-l-2 border-slate-300 pl-3 leading-relaxed">
                    "{moment.prospectStatement}"
                  </blockquote>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    SE Response
                  </p>
                  <blockquote className="text-sm text-slate-600 italic border-l-2 border-slate-200 pl-3 leading-relaxed">
                    "{moment.seResponse}"
                  </blockquote>
                </div>
              </div>

              {/* Coaching note for partial/missed */}
              {moment.note && moment.assessment !== 'Capitalized' && (
                <div className="mt-3 rounded-md bg-slate-50 border border-slate-200 px-3 py-2">
                  <p className="text-xs text-slate-600 leading-relaxed">{moment.note}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function SectionHeading() {
  return (
    <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
      Business Value Moments
    </h2>
  );
}
