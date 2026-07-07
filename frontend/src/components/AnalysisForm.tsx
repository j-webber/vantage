import { useState } from 'react';
import type { SessionMetadata, MeetingType, DealStage, AnalysisRequest } from '../types';

interface Props {
  onSubmit: (request: AnalysisRequest) => void;
  isLoading: boolean;
}

const MEETING_TYPES: MeetingType[] = [
  'Discovery',
  'Technical Deep Dive',
  'Executive Presentation',
  'POC Review',
  'QBR',
  'Other',
];

const DEAL_STAGES: DealStage[] = [
  'Prospecting',
  'Discovery',
  'Technical Evaluation',
  'Proposal',
  'Negotiation',
  'Closed Lost',
];

// Minimum character count before Analyze is enabled.
// Matches the backend validation in routes/analyze.js.
const MIN_TRANSCRIPT_LENGTH = 200;

export default function AnalysisForm({ onSubmit, isLoading }: Props) {
  const [metadata, setMetadata] = useState<SessionMetadata>({
    repName: '',
    account: '',
    meetingType: 'Discovery',
    dealStage: '',
    notes: '',
  });
  const [transcript, setTranscript] = useState('');
  const [tipsOpen, setTipsOpen] = useState(false);

  const transcriptLength = transcript.trim().length;
  const canSubmit = transcriptLength >= MIN_TRANSCRIPT_LENGTH && !isLoading;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit({ metadata, transcript });
  }

  function setField<K extends keyof SessionMetadata>(key: K, value: SessionMetadata[K]) {
    setMetadata((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto">

      {/* ── Session metadata ───────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-4">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">
          Session Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Rep Name
            </label>
            <input
              type="text"
              placeholder="e.g. Marcus Chen"
              value={metadata.repName}
              onChange={(e) => setField('repName', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Account
            </label>
            <input
              type="text"
              placeholder="e.g. Acme Corp"
              value={metadata.account}
              onChange={(e) => setField('account', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Meeting Type
            </label>
            <select
              value={metadata.meetingType}
              onChange={(e) => setField('meetingType', e.target.value as MeetingType)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {MEETING_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Deal Stage
              <span className="ml-1 text-slate-400 font-normal">(optional)</span>
            </label>
            <select
              value={metadata.dealStage}
              onChange={(e) => setField('dealStage', e.target.value as DealStage)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">— Select —</option>
              {DEAL_STAGES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Context for Claude
              <span className="ml-1 text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. First meeting with the CFO, rep was demoing the analytics module"
              value={metadata.notes}
              onChange={(e) => setField('notes', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

        </div>
      </div>

      {/* ── Transcript input ───────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
            Otter Transcript
          </h2>
          <button
            type="button"
            onClick={() => setTipsOpen((o) => !o)}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium focus:outline-none"
          >
            {tipsOpen ? 'Hide tips' : 'Tips for better coaching'}
          </button>
        </div>

        {tipsOpen && (
          <div className="mb-3 rounded-lg bg-blue-50 border border-blue-100 px-4 py-3 text-xs text-blue-800 space-y-1">
            <p>• Export the transcript from Otter as plain text (not PDF).</p>
            <p>• Fill in the session details above — more context produces more specific coaching.</p>
            <p>• Longer calls produce more evidence. Short check-ins may return limited feedback.</p>
            <p>• Do not paste transcripts containing customer PII or NDA-protected information.</p>
          </div>
        )}

        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="Paste your Otter transcript here..."
          rows={14}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
        />

        {/* ── Footer: char count + submit ───────────────────────────────── */}
        <div className="mt-3 flex items-center justify-between">
          <span className={`text-xs ${transcriptLength < MIN_TRANSCRIPT_LENGTH ? 'text-slate-400' : 'text-green-600'}`}>
            {transcriptLength < MIN_TRANSCRIPT_LENGTH
              ? `${MIN_TRANSCRIPT_LENGTH - transcriptLength} more characters needed`
              : `${transcriptLength.toLocaleString()} characters`}
          </span>

          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Analyzing…' : 'Analyze'}
          </button>
        </div>
      </div>

    </form>
  );
}
