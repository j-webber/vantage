const Anthropic = require('@anthropic-ai/sdk');

// Client is instantiated once at module load.
// The SDK reads ANTHROPIC_API_KEY from process.env automatically.
const client = new Anthropic();

// ---------------------------------------------------------------------------
// analyze
//
// Takes { systemPrompt, userMessage } from promptBuilder.
// Returns the raw text content of Claude's response.
// JSON parsing and validation happen in responseValidator — not here.
// This keeps claudeService focused on a single responsibility.
//
// Model: claude-sonnet-4-6 — strong instruction-following, fast enough for
// interactive use. Upgrade to claude-opus-4-6 if scoring accuracy needs
// improvement after testing with real transcripts.
//
// Temperature: 0.3 — low enough for consistent, structured output; high
// enough for natural language in summaries and reframe suggestions.
//
// max_tokens: 8000 — a full report with 3 strengths, 3 opportunities, and
// verbatim quotes typically runs 900–1500 tokens. 8000 provides headroom
// for longer transcripts that produce more evidence. 3000 was insufficient
// for detailed calls with long quotes and reframe suggestions.
// ---------------------------------------------------------------------------

async function analyze({ systemPrompt, userMessage }) {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      'ANTHROPIC_API_KEY is not set. Copy backend/.env.example to backend/.env and add your key.'
    );
  }

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 8000,
    temperature: 0.3,
    system: systemPrompt,
    messages: [
      { role: 'user', content: userMessage },
    ],
  });

  return response.content[0].text;
}

module.exports = { analyze };
