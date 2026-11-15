# HRMS

An AI-powered recruitment management platform designed for HR teams conducting systematic candidate evaluation at scale. HRMS provides intelligent resume screening, semantic job matching, structured candidate pipelines, communication workflows, and hiring analytics in a single, locally-deployable product.

---

## Architecture

```
Client (Browser)
  |
  |-- Next.js App Router (Server Components + Client Components)
  |     |-- /app/page.js           (Overview Dashboard)
  |     |-- /app/jobs/             (Job Management)
  |     |-- /app/resumes/          (Resume Upload & Parsing)
  |     |-- /app/screening/        (AI Screening & Ranking)
  |     |-- /app/candidates/       (Candidate Profiles)
  |     |-- /app/communications/   (Email Workflow)
  |     |-- /app/analytics/        (Hiring Analytics)
  |     |-- /app/settings/         (Weights & Configuration)
  |     |-- /app/landing/          (Product Landing Page)
  |
  |-- Next.js API Routes (Server Only)
        |-- /api/ai/status          (GET — AI availability check)
        |-- /api/ai/extract-resume  (POST — Gemini resume extraction)
        |-- /api/ai/match-job       (POST — Gemini job matching)

AI Service Layer (Server Only — lib/ai/)
  |-- gemini.js            (Gemini client, availability check, structured generation)
  |-- resumeExtraction.js  (Extraction orchestration, schema mapping)
  |-- jobMatching.js       (Semantic matching evidence generation)
  |-- prompts.js           (System prompts and prompt builders)
  |-- validators.js        (Data validators, phone/email normalization)

Document Parsing Layer (Browser — lib/parser/)
  |-- pdfParser.js         (PDF.js text extraction, runs in browser only)
  |-- docxParser.js        (Mammoth.js DOCX extraction, runs in browser only)
  |-- resumeExtractor.js   (Heuristic entity extraction — name, email, skills)

Scoring Engine (lib/screening/)
  |-- screeningEngine.js   (Deterministic 4-factor weighted scoring)

State Management
  |-- lib/store/useAppStore.js  (Zustand persistent store)
```

---

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14.2 (App Router) |
| Language | JavaScript / JSX |
| Styling | Tailwind CSS |
| State | Zustand 4.5 with localStorage persistence |
| AI Integration | Google Gemini 1.5 Flash via @google/generative-ai |
| PDF Parsing | pdfjs-dist 3.11 (browser-side) |
| DOCX Parsing | Mammoth.js 1.8 (browser-side) |
| Charts | Recharts 2.13 |
| Forms | React Hook Form + Zod |
| Animations | GSAP 3.12 |
| Icons | Lucide React |
| Testing | Vitest 2.1 + Playwright 1.48 |

---

## AI Integration

HRMS integrates Gemini AI for two server-side operations:

**Resume Extraction:** After the browser parses a PDF or DOCX file into plain text, the text is sent to `/api/ai/extract-resume`. The server uses Gemini to extract structured candidate data (name, email, phone, skills, work history, education, projects, certifications) according to a strict JSON schema. Fabricated or hallucinated data is prevented by system-level instructions requiring null for all missing fields.

**Job Matching:** When evaluating a candidate against a job, `/api/ai/match-job` sends the candidate profile and job requisition to Gemini, which returns semantic matching evidence — matched skills, missing skills, experience alignment, domain relevance, and an executive explanation. This evidence feeds the deterministic scoring engine.

**Scoring Engine:** The final match score is always calculated by the local deterministic engine using configurable weights (Skills: 40%, Experience: 30%, Domain: 20%, Education: 10% by default). AI provides evidence and context; it does not set scores.

**Demo Mode (Fallback):** When `GEMINI_API_KEY` is not configured, the application falls back to the local heuristic extraction engine and rule-based scoring. All features remain functional. The UI displays a "Demo Mode" indicator. This is the default behavior without configuration.

---

## Configuration

### Required Environment Variables

Create a `.env` file in the project root (see `.env.example` for a template):

```
GEMINI_API_KEY=your_gemini_api_key_here
```

Obtain a Gemini API key from: https://aistudio.google.com/app/apikey

The `GEMINI_API_KEY` variable is consumed exclusively by server-side Next.js API routes. It is never exposed to the browser, never prefixed with `NEXT_PUBLIC_`, and must not be committed to version control.

If the key is absent or set to the placeholder value, the application runs in Demo Mode using local heuristics.

### .env.example

```
# Gemini AI — Google AI Studio
# Obtain from: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key_here

# Application metadata (optional)
NEXT_PUBLIC_APP_NAME=Orbit HR
PORT=3000
```

---

## Local Development

### Prerequisites

- Node.js 18 or later
- npm 9 or later

### Setup

```bash
# 1. Clone or download the project
cd hr_automation

# 2. Install dependencies
npm install

# 3. Configure environment (optional — application runs in Demo Mode without it)
cp .env.example .env
# Edit .env and set GEMINI_API_KEY

# 4. Start development server
npm run dev
```

The application starts at http://localhost:3000

The landing page is at http://localhost:3000/landing

---

## Testing

### Unit Tests

```bash
npm run test
```

Runs all unit tests with Vitest. Test files are located in `__tests__/unit/`.

Coverage includes:
- Phone and email normalization (validators.js)
- Resume extraction schema validation (validators.js)
- Job matching validation (validators.js)
- Screening engine scoring, recommendations, and edge cases (screeningEngine.js)
- Heuristic resume entity extraction (resumeExtractor.js)

### Integration Tests

```bash
npm run test
```

Integration tests are colocated in `__tests__/integration/` and test the AI service layer functions with mocked Gemini, covering both fallback and AI-available modes.

### End-to-End Tests

```bash
# Start the dev server first (in one terminal)
npm run dev

# Run E2E tests in another terminal
npm run test:e2e
```

Playwright tests are in `__tests__/e2e/`. They cover navigation, page loads, API route responses, and upload flow presence.

---

## Scoring System

Match scores are calculated using four weighted factors:

| Factor | Default Weight | Description |
|---|---|---|
| Skills | 40% | Ratio of required skills matched, with optional skill bonus |
| Experience | 30% | Proximity to job experience range (penalizes deficit, mild penalty for over-qualification) |
| Domain Relevance | 20% | Keyword overlap between candidate background and job context |
| Education | 10% | Degree and institution tier heuristic |

Weights are configurable per-session on the Settings page (must sum to 100%).

Recommendation thresholds:

| Score | Recommendation |
|---|---|
| 88 and above | Strong Hire |
| 75 to 87 | Hire |
| 65 to 74 | Potential Hire |
| Below 65 | Do Not Proceed |

---

## API Routes

### GET /api/ai/status

Returns whether Gemini AI is available.

Response:
```json
{ "available": false, "mode": "demo", "message": "..." }
```

### POST /api/ai/extract-resume

Body: `{ "resumeText": string, "fileName": string }`

Returns structured candidate extraction or fallback indicator.

### POST /api/ai/match-job

Body: `{ "candidate": object, "job": object }`

Returns semantic matching evidence for the scoring engine.

---

## Demo Mode

HRMS is designed for live product demonstrations without requiring a production backend.

All data is stored in browser localStorage via Zustand persist middleware. Seed data is loaded on first run. Resume parsing runs entirely in the browser using PDF.js and Mammoth.js. The scoring engine runs locally. No external services are required.

For demonstration with AI features enabled, configure `GEMINI_API_KEY` in `.env` and restart the dev server.

---

## Known Limitations

- Resume data persists in browser localStorage. Clearing localStorage resets all data.
- PDF parsing quality depends on the PDF's text layer. Scanned-only PDFs yield no extractable text.
- The heuristic skill extractor matches against a fixed vocabulary list; Gemini mode extracts skills more comprehensively.
- No server-side session management or authentication. This is a demonstration application.
- Bulk operations exceeding approximately 50 candidates may cause localStorage quota pressure.
