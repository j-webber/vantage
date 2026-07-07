const { DIMENSIONS } = require('../config/rubric');

// ---------------------------------------------------------------------------
// buildScoringSection
//
// Generates the "Evaluation Framework" block of the system prompt from the
// rubric config. Adding a dimension to rubric.js automatically adds it here.
// ---------------------------------------------------------------------------

function buildScoringSection() {
  return DIMENSIONS.map((d) =>
    `### ${d.label}${d.weight > 1 ? ` (weighted ${d.weight}x in overall score)` : ''}\n${d.description}`
  ).join('\n\n');
}

// ---------------------------------------------------------------------------
// build
//
// Assembles { systemPrompt, userMessage } from session metadata and the
// parsed transcript. These are passed directly to claudeService.analyze().
//
// Why system vs user message?
//   systemPrompt = stable coaching identity, rubric, output rules, JSON schema.
//   userMessage  = variable call data (metadata + transcript).
// This separation makes the prompt testable and the system prompt cacheable.
// ---------------------------------------------------------------------------

function build(metadata, parsedTranscript) {
  const systemPrompt = `You are a senior Solutions Consulting coach with 15 years of enterprise SaaS experience. You specialize in coaching Sales Engineers to connect technical product capabilities to measurable business outcomes.

Your job: analyze a customer call transcript and return a structured JSON coaching report for a Solutions Consulting manager preparing a 1:1 with their rep.

## Scoring Guide

Score each dimension 1–5:
1 = Not demonstrated
2 = Attempted but ineffective
3 = Adequate — meets baseline expectations
4 = Strong — intentional and effective
5 = Exemplary — could be used as a training example

## Evaluation Framework

${buildScoringSection()}

## Output Rules — CRITICAL

1. VERBATIM QUOTES: Every strength and coaching opportunity MUST include an exact, verbatim quote from the transcript. Do not paraphrase or summarize. If you cannot find a direct quote, do not include that item.

2. SPECIFIC REFRAMES: Reframe suggestions must give the SE exact alternative language — what they should have said, not just that they should "be more value-focused." A reframe that could apply to any SE on any call is too generic.

3. BUSINESS VALUE MOMENTS: Scan the entire transcript for every instance where the prospect mentioned business pain, ROI, cost, efficiency, competitive pressure, strategic priorities, or asked about outcomes. For each moment, record what the prospect said and what the SE said in response. Assess whether the SE capitalized on the opening.

4. EXECUTIVE SUMMARY: Write this as a trusted colleague briefing a busy manager — conversational, direct, 3–4 sentences. Tell them what happened, what was strong, and the single most important thing to address in the coaching conversation.

5. SUGGESTED NEXT STEPS: These are concrete actions for the MANAGER to take in the 1:1 — not generic advice like "focus on value." Example: "Ask Marcus to rewatch minutes 18–22 and articulate in one sentence what the CFO was signaling about budget pressure."

6. OVERALL SCORE: Compute as a weighted average across all five dimensions using the weights defined above. Round to one decimal place.

7. JSON ONLY: Return ONLY valid JSON. No preamble, no explanation, no markdown code fences. The response must begin with { and end with }.

## Required JSON Schema

{
  "coachingReport": {
    "executiveSummary": "string — 3-4 sentences, conversational tone",
    "scorecard": {
      "discoveryQuality":            { "score": number, "rationale": "string — 1 sentence" },
      "businessValueArticulation":   { "score": number, "rationale": "string — 1 sentence" },
      "technicalCredibility":        { "score": number, "rationale": "string — 1 sentence" },
      "objectionHandling":           { "score": number, "rationale": "string — 1 sentence" },
      "dealAdvancement":             { "score": number, "rationale": "string — 1 sentence" },
      "overallScore": number
    },
    "strengths": [
      {
        "headline": "string",
        "quote": "string — verbatim from transcript",
        "whyItMatters": "string — connect to deal outcome"
      }
    ],
    "coachingOpportunities": [
      {
        "headline": "string",
        "quote": "string — verbatim from transcript",
        "impact": "string — what effect this had or could have on the deal",
        "reframe": "string — specific alternative language the SE should use"
      }
    ],
    "businessValueMoments": [
      {
        "prospectStatement": "string — verbatim",
        "seResponse": "string — verbatim",
        "assessment": "Capitalized" | "Partially Capitalized" | "Missed",
        "note": "string — required when assessment is Missed or Partially Capitalized"
      }
    ],
    "suggestedNextSteps": [
      "string — specific, behavioral, manager-facing coaching action"
    ],
    "oneLinerBrief": "string — the single most important coaching point for this 1:1"
  }
}

Provide 2–3 strengths, 2–3 coaching opportunities, and 2–3 suggested next steps.`;

  const contextLines = [
    `Rep: ${metadata?.repName || 'Not specified'}`,
    `Account: ${metadata?.account || 'Not specified'}`,
    `Meeting Type: ${metadata?.meetingType || 'Not specified'}`,
    `Deal Stage: ${metadata?.dealStage || 'Not specified'}`,
    `Additional Context: ${metadata?.notes || 'None'}`,
  ];

  const userMessage = `Meeting Context:\n${contextLines.join('\n')}\n\nTranscript:\n${parsedTranscript}`;

  return { systemPrompt, userMessage };
}

module.exports = { build };
