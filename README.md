# Aftiq

Aftiq is an AI sales recovery agent for stale CRM pipeline.

It ingests old leads, closed-lost deals, and deferred opportunities, evaluates whether the original "no" may have expired, and classifies each lead as:

- `CONTACT_NOW`
- `NURTURE`
- `SKIP`

Instead of generating more outbound for everyone, Aftiq rejects weak leads and surfaces the few stale opportunities that are actually worth revisiting.

## What it does

Aftiq takes a stale CRM export and runs a revival workflow:

1. Parse the lead batch from CSV
2. Match each lead to cached business signals or conservative fallback logic
3. Score each lead across:
   - objection reversal
   - trigger strength
   - product fit
   - evidence quality
   - timing
4. Decide whether the lead should be contacted now, nurtured, or skipped
5. Generate a revival dossier with:
   - what changed
   - why now
   - outreach angle
   - email draft
   - CRM note
   - do-not-say warnings
   - risk flags

## Why it is different

Most AI sales demos generate outreach for every lead.

Aftiq is built around judgment:

- it rejects weak leads
- it keeps the verdict deterministic
- it makes the reasoning visible
- it ties decisions to evidence

The result feels less like a spam tool and more like a pipeline recovery agent.

## Live AI layer

The core decision engine is deterministic.

TokenRouter is used as an optional live model layer to regenerate dossier reasoning and outreach copy for a selected lead while keeping the underlying decision fixed.

Known-good hackathon configuration:

- Base URL: `https://api.tokenrouter.com/v1`
- Model: `anthropic/claude-opus-4.7`

## Demo flow

1. Load a stale CRM batch
2. Run the batch
3. Watch the agent trace:
   - parsing stale CRM export
   - matching cached trigger signals
   - scoring objection reversal
   - drafting revival dossier
4. Review the classified queue
5. Open the top lead dossier
6. Optionally regenerate the dossier live with TokenRouter

## Tech stack

- React
- TypeScript
- Vite
- Tailwind CSS
- TokenRouter (optional live dossier regeneration)

## Local development

Install dependencies:

```bash
npm install
```

Run the app:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Environment

Local AI regeneration can be preloaded through `.env.local`:

```env
VITE_TOKENROUTER_API_KEY=...
VITE_TOKENROUTER_MODEL=anthropic/claude-opus-4.7
VITE_TOKENROUTER_BASE_URL=https://api.tokenrouter.com/v1
```

Note: this is a client-side demo app, so browser-exposed env vars are only appropriate for hackathon/demo use.

## Project framing

> Aftiq finds stale CRM leads whose original no may have expired.
