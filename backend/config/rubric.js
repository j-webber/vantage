// Rubric dimension definitions.
//
// Externalizing these serves two purposes:
//   1. promptBuilder uses DIMENSIONS to generate the scoring section of the
//      system prompt programmatically — adding a dimension here adds it everywhere.
//   2. The frontend scorecard (Step 4) can import display labels from the same
//      source rather than hardcoding them separately.
//
// weight: used to compute overallScore. businessValueArticulation is 1.5x
// because it maps directly to the core business problem: reps demo features
// without connecting them to outcomes.

const DIMENSIONS = [
  {
    key: 'discoveryQuality',
    label: 'Discovery Quality',
    weight: 1,
    description:
      'Did the SE uncover business pain, strategic priorities, success metrics, and ' +
      'decision criteria through deliberate questioning? Look for open-ended questions, ' +
      'active listening, and follow-through on what the prospect reveals.',
  },
  {
    key: 'businessValueArticulation',
    label: 'Business Value Articulation',
    weight: 1.5,
    description:
      'Did the SE connect product capabilities to the prospect\'s specific business ' +
      'outcomes — revenue, cost reduction, risk mitigation, or competitive advantage? ' +
      'Generic feature demos score low. Quantified, prospect-specific value stories score high.',
  },
  {
    key: 'technicalCredibility',
    label: 'Technical Credibility',
    weight: 1,
    description:
      'Did the SE demonstrate confident, precise product knowledge? Did they avoid ' +
      'over-promising? Did they handle technical questions without deferring unnecessarily?',
  },
  {
    key: 'objectionHandling',
    label: 'Objection Handling',
    weight: 1,
    description:
      'When the prospect raised concerns, did the SE acknowledge them, reframe them, ' +
      'and advance the deal? Did they use evidence such as customer stories or data? ' +
      'Defending or deflecting scores lower than genuinely addressing.',
  },
  {
    key: 'dealAdvancement',
    label: 'Deal Advancement',
    weight: 1,
    description:
      'Did the SE establish clear next steps with explicit prospect commitment? ' +
      'Did they identify the right stakeholders and align on timeline?',
  },
];

module.exports = { DIMENSIONS };
