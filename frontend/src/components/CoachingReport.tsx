import { useState } from 'react';
import type { CoachingReport as CoachingReportType, SessionMetadata } from '../types';
import Scorecard from './report/Scorecard';
import BusinessValueMoments from './report/BusinessValueMoments';

interface Props {
  report: CoachingReportType;
  metadata: SessionMetadata | null;
  analyzedAt: string;
}

// ---------------------------------------------------------------------------
// formatBrief
//
// Produces the plain-text 1:1 brief the manager pastes into Notion / Docs.
// Keeping this as a pure function (no React) makes it easy to test.
// ---------------------------------------------------------------------------

function formatBrief(report: CoachingReportType, metadata: SessionMetadata | null, analyzedAt: string): string {
  const lines: string[] = [];
  const divider = '─'.repeat(48);

  lines.push('VANTAGE — 1:1 COACHING BRIEF');
  lines.push(divider);
  if (metadata?.repName)    lines.push(`Rep:          ${metadata.repName}`);
  if (metadata?.account)    lines.push(`Account:      ${metadata.account}`);
  if (metadata?.meetingType) lines.push(`Meeting Type: ${metadata.meetingType}`);
  if (metadata?.dealStage)  lines.push(`Deal Stage:   ${metadata.dealStage}`);
  lines.push(`Analyzed:     ${analyzedAt}`);
  lines.push('');

  lines.push(divider);
  lines.push('COACHING FOCUS');
  lines.push(divider);
  lines.push(report.oneLinerBrief);
  lines.push(`Overall Score: ${report.scorecard.overallScore.toFixed(1)} / 5.0`);
  lines.push('');

  if (report.strengths.length > 0) {
    lines.push(divider);
    lines.push('WHAT WENT WELL');
    lines.push(divider);
    report.strengths.forEach((s, i) => {
      lines.push(`${i + 1}. ${s.headline}`);
      lines.push(`   "${s.quote}"`);
      lines.push(`   Why it matters: ${s.whyItMatters}`);
      lines.push('');
    });
  }

  if (report.coachingOpportunities.length > 0) {
    lines.push(divider);
    lines.push('COACHING OPPORTUNITIES');
    lines.push(divider);
    report.coachingOpportunities.forEach((o, i) => {
      lines.push(`${i + 1}. ${o.headline}`);
      lines.push(`   They said: "${o.quote}"`);
      lines.push(`   Impact: ${o.impact}`);
      lines.push(`   Instead try: ${o.reframe}`);
      lines.push('');
    });
  }

  if (report.suggestedNextSteps.length > 0) {
    lines.push(divider);
    lines.push('SUGGESTED NEXT STEPS');
    lines.push(divider);
    report.suggestedNextSteps.forEach((step, i) => {
      lines.push(`${i + 1}. ${step}`);
    });
  }

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// CoachingReport
// ---------------------------------------------------------------------------

export default function CoachingReport({ report, metadata, analyzedAt }: Props) {
  // Opportunities start expanded — they are the primary coaching content.
  // Strengths start collapsed — managers scan the headline first.
  const [expandedStrengths, setExpandedStrengths] = useState<Set<number>>(new Set());
  const [expandedOpportunities, setExpandedOpportunities] = useState<Set<number>>(
    new Set(report.coachingOpportunities.map((_, i) => i))
  );
  const [copied, setCopied] = useState(false);

  function toggleStrength(i: number) {
    setExpandedStrengths((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }

  function toggleOpportunity(i: number) {
    setExpandedOpportunities((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }

  async function handleCopyBrief() {
    const text = formatBrief(report, metadata, analyzedAt);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-16">

      {/* ── Report header ─────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-800">
              {metadata?.repName || 'Coaching Report'}
              {metadata?.account && (
                <span className="font-normal text-slate-400"> · {metadata.account}</span>
              )}
            </h1>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
              {metadata?.meetingType && (
                <span className="text-xs text-slate-500">{metadata.meetingType}</span>
              )}
              {metadata?.dealStage && (
                <span className="text-xs text-slate-500">{metadata.dealStage}</span>
              )}
              <span className="text-xs text-slate-400">{analyzedAt}</span>
            </div>
          </div>

          {/* Copy 1:1 Brief — prominent, always visible at top of report */}
          <button
            onClick={handleCopyBrief}
            className="shrink-0 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-colors"
          >
            {copied ? (
              <>
                <CheckIcon />
                Copied
              </>
            ) : (
              <>
                <ClipboardIcon />
                Copy 1:1 Brief
              </>
            )}
          </button>
        </div>

        {/* One-liner coaching focus */}
        {report.oneLinerBrief && (
          <div className="mt-4 rounded-lg bg-blue-50 border border-blue-100 px-4 py-3">
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
              Coaching Focus
            </p>
            <p className="text-sm text-blue-900 font-medium leading-relaxed">
              {report.oneLinerBrief}
            </p>
          </div>
        )}
      </div>

      {/* ── Executive summary ─────────────────────────────────────────── */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Summary
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">{report.executiveSummary}</p>
      </section>

      {/* ── Scorecard ─────────────────────────────────────────────────── */}
      <Scorecard scorecard={report.scorecard} />

      {/* ── Strengths ─────────────────────────────────────────────────── */}
      {report.strengths.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">
            What Went Well
          </h2>
          <div className="space-y-3">
            {report.strengths.map((s, i) => {
              const isOpen = expandedStrengths.has(i);
              return (
                <div key={i} className="rounded-lg border border-slate-200 overflow-hidden">
                  <button
                    onClick={() => toggleStrength(i)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-5 h-5 rounded-full bg-green-100 text-green-700 text-xs font-bold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span className="text-sm font-medium text-slate-800">{s.headline}</span>
                    </div>
                    <Chevron open={isOpen} />
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 border-t border-slate-100 pt-3 space-y-3">
                      <blockquote className="border-l-2 border-green-400 pl-3 text-sm text-slate-600 italic leading-relaxed">
                        "{s.quote}"
                      </blockquote>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        <span className="font-semibold text-slate-600">Why it matters: </span>
                        {s.whyItMatters}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Coaching opportunities ────────────────────────────────────── */}
      {report.coachingOpportunities.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Coaching Opportunities
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            Specific moments with evidence and suggested reframes.
          </p>
          <div className="space-y-3">
            {report.coachingOpportunities.map((o, i) => {
              const isOpen = expandedOpportunities.has(i);
              return (
                <div key={i} className="rounded-lg border border-amber-200 overflow-hidden">
                  <button
                    onClick={() => toggleOpportunity(i)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-amber-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span className="text-sm font-medium text-slate-800">{o.headline}</span>
                    </div>
                    <Chevron open={isOpen} />
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 border-t border-amber-100 pt-3 space-y-3">
                      {/* What was said */}
                      <blockquote className="border-l-2 border-amber-400 pl-3 text-sm text-slate-600 italic leading-relaxed">
                        "{o.quote}"
                      </blockquote>

                      {/* Impact */}
                      <p className="text-xs text-slate-500 leading-relaxed">
                        <span className="font-semibold text-slate-600">Impact: </span>
                        {o.impact}
                      </p>

                      {/* Reframe — the highest-value field in the report.
                          Styled as a distinct callout so it's impossible to miss. */}
                      <div className="rounded-lg bg-blue-50 border border-blue-200 px-4 py-3">
                        <p className="text-[10px] font-semibold text-blue-500 uppercase tracking-wider mb-1">
                          Consider saying instead
                        </p>
                        <p className="text-sm text-blue-900 leading-relaxed">{o.reframe}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Business value moments ────────────────────────────────────── */}
      <BusinessValueMoments moments={report.businessValueMoments} />

      {/* ── Suggested next steps ──────────────────────────────────────── */}
      {report.suggestedNextSteps.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">
            Suggested Next Steps
          </h2>
          <ol className="space-y-3">
            {report.suggestedNextSteps.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm text-slate-700">
                <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

    </div>
  );
}

// ── Small icon components ──────────────────────────────────────────────────

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function ClipboardIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}
