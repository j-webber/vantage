// ---------------------------------------------------------------------------
// ResponseValidator
//
// Two failure modes this defends against:
//
//   1. Claude wraps JSON in markdown fences (```json ... ```) despite being
//      told not to. Stripping fences and retrying catches this reliably.
//
//   2. Claude omits optional fields (note on businessValueMoments, etc.).
//      fillDefaults ensures the frontend never crashes on a missing key.
//
// What this does NOT do: verify that quotes exist verbatim in the transcript.
// That check is a meaningful quality signal but requires the original
// transcript to be passed through. Worth adding in a later iteration.
// ---------------------------------------------------------------------------

function validate(rawText) {
  let parsed;

  try {
    parsed = JSON.parse(rawText);
  } catch {
    // Claude occasionally wraps output in ```json ... ``` despite instructions.
    // Strip fences and retry once before giving up.
    const stripped = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();

    try {
      parsed = JSON.parse(stripped);
    } catch {
      console.error('Raw Claude response (failed to parse):\n', rawText);
      throw new Error('Claude returned a response that could not be parsed as JSON. Please try again.');
    }
  }

  // Claude may return { coachingReport: { ... } } or just { executiveSummary: ... }.
  // Normalize to always return the inner report object.
  const report = parsed.coachingReport ?? parsed;

  return fillDefaults(report);
}

// ---------------------------------------------------------------------------
// fillDefaults
//
// Ensures every field the frontend expects is present.
// Avoids crashing the report view if Claude omits an optional field.
// ---------------------------------------------------------------------------

function fillDefaults(report) {
  return {
    executiveSummary: report.executiveSummary ?? '',
    scorecard: {
      discoveryQuality:          scoreDimension(report.scorecard?.discoveryQuality),
      businessValueArticulation: scoreDimension(report.scorecard?.businessValueArticulation),
      technicalCredibility:      scoreDimension(report.scorecard?.technicalCredibility),
      objectionHandling:         scoreDimension(report.scorecard?.objectionHandling),
      dealAdvancement:           scoreDimension(report.scorecard?.dealAdvancement),
      overallScore:              report.scorecard?.overallScore ?? 0,
    },
    strengths: (report.strengths ?? []).map((s) => ({
      headline:      s.headline ?? '',
      quote:         s.quote ?? '',
      whyItMatters:  s.whyItMatters ?? '',
    })),
    coachingOpportunities: (report.coachingOpportunities ?? []).map((o) => ({
      headline: o.headline ?? '',
      quote:    o.quote ?? '',
      impact:   o.impact ?? '',
      reframe:  o.reframe ?? '',
    })),
    businessValueMoments: (report.businessValueMoments ?? []).map((m) => ({
      prospectStatement: m.prospectStatement ?? '',
      seResponse:        m.seResponse ?? '',
      assessment:        m.assessment ?? 'Missed',
      note:              m.note ?? '',
    })),
    suggestedNextSteps: report.suggestedNextSteps ?? [],
    oneLinerBrief:      report.oneLinerBrief ?? '',
  };
}

function scoreDimension(dim) {
  return {
    score:     dim?.score ?? 0,
    rationale: dim?.rationale ?? '',
  };
}

module.exports = { validate };
