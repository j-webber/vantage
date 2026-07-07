import { useState, useEffect } from 'react';

// Each phase message maps to a real step in the backend pipeline.
// The timing is cosmetic — Claude processes in parallel — but the messages
// signal that something domain-specific is happening, not just "loading."
// This is the difference between a coaching platform and a chatbot wrapper.

const PHASES = [
  'Reading conversation flow…',
  'Identifying discovery moments…',
  'Evaluating business value articulation…',
  'Analyzing objection handling…',
  'Scoring technical credibility…',
  'Generating coaching recommendations…',
  'Preparing 1:1 brief…',
];

const PHASE_DURATION_MS = 2600;

export default function LoadingScreen() {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      // Fade out, advance phase, fade in
      setVisible(false);
      setTimeout(() => {
        setPhaseIndex((i) => (i + 1) % PHASES.length);
        setVisible(true);
      }, 300);
    }, PHASE_DURATION_MS);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-32 gap-8">

      {/* Pulsing ring */}
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
        <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
      </div>

      {/* Phase message */}
      <div className="text-center space-y-2">
        <p
          className="text-slate-700 font-medium text-base transition-opacity duration-300"
          style={{ opacity: visible ? 1 : 0 }}
        >
          {PHASES[phaseIndex]}
        </p>
        <p className="text-slate-400 text-xs">
          This typically takes 15–20 seconds
        </p>
      </div>

      {/* Phase dots */}
      <div className="flex gap-1.5">
        {PHASES.map((_, i) => (
          <div
            key={i}
            className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
              i <= phaseIndex ? 'bg-blue-500' : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

    </div>
  );
}
