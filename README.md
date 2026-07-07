# Vantage — AI Coaching Platform for Solutions Consulting

Vantage turns Otter.ai meeting transcripts into structured coaching reports. A Solutions Consulting manager pastes a transcript, clicks Analyze, and receives scored feedback — with direct evidence from the conversation — ready to use in a 1:1.

Built as an internal tool for Otter.ai Solutions Consulting.

---

## What it does

1. Manager fills in session context (rep name, account, meeting type, deal stage)
2. Pastes an exported Otter transcript
3. Claude evaluates the conversation across five coaching dimensions
4. The application returns a structured report with scores, verbatim evidence, and specific reframe suggestions
5. Manager copies a 1:1 brief to clipboard and opens the coaching conversation

### Coaching dimensions

| Dimension | Weight |
|---|---|
| Discovery Quality | 1× |
| Business Value Articulation | 1.5× |
| Technical Credibility | 1× |
| Objection Handling | 1× |
| Deal Advancement | 1× |

Business Value Articulation is weighted 1.5× because it maps directly to the core problem: SEs explain features without connecting them to business outcomes.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Tailwind CSS, Vite |
| Backend | Node.js, Express |
| AI | Claude API (`claude-sonnet-4-6`) via Anthropic SDK |
| Persistence | Browser localStorage (no database) |

---

## Prerequisites

- Node.js 18 or later
- An Anthropic API key — get one at [console.anthropic.com](https://console.anthropic.com)

---

## Setup

**1. Clone and install dependencies**

```bash
git clone <repo-url>
cd otter
npm run install:all
```

This installs dependencies for the root, frontend, and backend in one command.

**2. Configure the API key**

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and add your key:

```
ANTHROPIC_API_KEY=sk-ant-...
PORT=3001
```

**3. Start the development servers**

```bash
npm run dev
```

This starts both servers concurrently:
- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend: [http://localhost:3001](http://localhost:3001)

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Usage

### Running an analysis

1. Open the app and fill in the session details — rep name, account, meeting type, and optionally deal stage and context notes. More context produces more targeted coaching.

2. Export your Otter transcript as plain text (not PDF) and paste it into the transcript field.

3. Click **Analyze**. The analysis typically takes 15–20 seconds.

4. Review the coaching report:
   - **Summary** — 3–4 sentence briefing written for a manager
   - **Scorecard** — five dimensions, each scored 1–5 with a rationale
   - **What Went Well** — strengths with verbatim transcript evidence
   - **Coaching Opportunities** — specific moments with reframe suggestions
   - **Business Value Moments** — every time the prospect signaled pain or priority, and whether the SE acted on it
   - **Suggested Next Steps** — concrete actions to take into the 1:1

5. Click **Copy 1:1 Brief** to copy a plain-text summary to your clipboard for pasting into Notion, Google Docs, or your 1:1 template.

### Session history

Completed analyses are automatically saved to your browser's localStorage. Recent sessions appear above the form on the home screen. Click any session to reload the report without re-analyzing. Delete sessions with the × button (appears on hover).

---

## Project structure

```
otter/
├── package.json                    # Root — runs both servers with concurrently
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx                 # View state machine: form → loading → report
│   │   ├── types/index.ts          # Shared TypeScript types
│   │   ├── hooks/
│   │   │   └── useSessionHistory.ts  # localStorage read/write/delete
│   │   └── components/
│   │       ├── AnalysisForm.tsx    # Metadata fields + transcript input
│   │       ├── LoadingScreen.tsx   # Purposeful phase messages during analysis
│   │       ├── SessionHistory.tsx  # Recent sessions list
│   │       ├── CoachingReport.tsx  # Full report + 1:1 brief export
│   │       └── report/
│   │           ├── Scorecard.tsx           # Five dimension cards
│   │           └── BusinessValueMoments.tsx # BVM section
│   └── vite.config.ts              # Proxies /api/* to localhost:3001
│
└── backend/
    ├── server.js                   # Express, port 3001
    ├── routes/analyze.js           # POST /api/analyze
    ├── config/rubric.js            # Dimension definitions and weights
    └── services/
        ├── transcriptIngestion.js  # Transcript normalization (swap here for API integration)
        ├── promptBuilder.js        # Assembles Claude system prompt + user message
        ├── claudeService.js        # Anthropic SDK wrapper
        └── responseValidator.js   # JSON parsing, fence stripping, field defaults
```

---

## Architecture notes

### Transcript ingestion is abstracted

`transcriptIngestion.js` is the only file that changes when the transcript source changes. In the current version it accepts pasted plain text. Future versions can swap in:

- Otter Enterprise API responses
- MCP tool results
- File uploads (txt, pdf)

The route, prompt builder, Claude service, and validator never need to know where the transcript came from.

### The prompt is domain logic

`promptBuilder.js` encodes Solutions Consulting coaching expertise. The system prompt defines the scoring rubric, demands verbatim evidence, specifies what a useful reframe looks like, and instructs Claude to return structured JSON. Prompt quality is product quality — treat it like business logic.

### Rubric weights are externalized

`backend/config/rubric.js` defines dimension keys, labels, and weights. `promptBuilder.js` generates the evaluation framework section of the system prompt from this config. Adding or reweighting a dimension changes it everywhere automatically.

---

## Adding a transcript source (future)

To connect the Otter Enterprise API instead of paste input:

1. Update `backend/services/transcriptIngestion.js` — add a `parseFromApi(apiResponse)` function that returns a normalized string
2. Update `backend/routes/analyze.js` — call `transcriptIngestion.parseFromApi()` instead of `transcriptIngestion.parse()`
3. Update the frontend form to fetch from the API instead of rendering a textarea

Nothing else in the pipeline changes.

---

## Important notes

**Data privacy:** Transcripts are sent to the Claude API for analysis. Do not paste transcripts containing customer PII, financial data, or information your customers have shared under NDA. Review your company's AI usage policy before use.

**No authentication:** This tool is designed for internal, trusted use. Do not expose it to the public internet without adding authentication.

**No database:** All session history lives in the browser's localStorage. Clearing browser data will remove saved sessions. Sessions are not shared between browsers or devices.
