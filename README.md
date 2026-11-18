# HRMS

An AI-powered recruitment automation and talent intelligence platform designed for HR teams conducting systematic candidate evaluation at scale. HRMS delivers client-side document extraction, Google Gemini structured entity parsing, deterministic 4-factor candidate scoring, real-time pipeline management, automated email communications, and hiring analytics.

---

## System Architecture

![HRMS System Architecture Diagram](public/architecture.png)

```
Client (Browser)
  |
  |-- Next.js 14 App Router (Server & Client Components)
  |     |-- /app/page.js           (Product Landing Page & Creative Showcase)
  |     |-- /app/dashboard/        (Recruitment Overview Command Center)
  |     |-- /app/jobs/             (Requisition Management & Job Detail)
  |     |-- /app/resumes/          (Multi-Resume Upload & Client-Side Ingestion)
  |     |-- /app/screening/        (Automated AI Screening & Candidate Leaderboard)
  |     |-- /app/candidates/       (Candidate Dossiers, Timeline & Audit Notes)
  |     |-- /app/communications/   (Automated Candidate Email Dispatch & Templates)
  |     |-- /app/analytics/        (Funnel Metrics, Quality Distribution & Velocity)
  |     |-- /app/settings/         (Customizable 4-Factor Weights & Config)
  |
  |-- Next.js Serverless API Layer (Node.js Server Runtime)
        |-- /api/ai/status          (GET  — AI health & model availability check)
        |-- /api/ai/extract-resume  (POST — Google Gemini structured candidate extraction)
        |-- /api/ai/match-job       (POST — Semantic evidence generation against job specs)

Service & Processing Layers:
  |-- Document Parsing Layer (Browser Memory)
  |     |-- pdfParser.js         (pdfjs-dist 3.11 text extraction)
  |     |-- docxParser.js        (Mammoth.js 1.8 document extraction)
  |     |-- resumeExtractor.js   (Fallback heuristic regex & keyword extractor)
  |
  |-- AI Service Layer (Server Only — lib/ai/)
  |     |-- gemini.js            (Multi-model Gemini client with fallback)
  |     |-- resumeExtraction.js  (Extraction orchestration & schema mapping)
  |     |-- jobMatching.js       (Semantic alignment & discrepancy evidence)
  |     |-- prompts.js           (System prompts with anti-hallucination rules)
  |     |-- validators.js        (Zod schemas, +91 phone & email normalization)
  |
  |-- Scoring Engine (lib/screening/)
  |     |-- screeningEngine.js   (Auditable, deterministic 4-factor scoring algorithm)
  |
  |-- State & Storage
        |-- lib/store/useAppStore.js (Zustand store with persistent local storage)
```

---

## End-to-End Processing Pipeline

The platform uses a five-stage hybrid architecture that pairs client-side document processing with server-side AI and deterministic algorithmic scoring:

```
[HR Uploads Resumes] (PDF / DOCX)
         │
         ▼
[Stage 1: Browser Ingestion] ────► In-memory text extraction via PDF.js / Mammoth.js
         │                        (Zero unencrypted cloud storage exposure)
         ▼
[Stage 2: Gemini AI Parsing] ───► POST /api/ai/extract-resume
         │                        Strict JSON Schema, null for unknowns, phone/email clean
         ▼
[Stage 3: Semantic Alignment] ──► POST /api/ai/match-job
         │                        Compares Candidate Fact Sheet vs Job Requisition
         ▼
[Stage 4: 4-Factor Engine] ─────► Deterministic mathematical rubric (Skills 40%, Exp 30%, Domain 20%, Edu 10%)
         │                        Generates reproducible 0-100 score + Recommendation
         ▼
[Stage 5: Recruiter Actions] ───► Leaderboard, 1-Click Shortlist, Dossiers, Email Automations
```

### Stage 1: Document Ingestion & In-Memory Parsing (Browser)
- **Technology:** `pdfjs-dist` (3.11) & `Mammoth.js` (1.8) running directly in the client browser.
- **Workflow:** When an HR user drops 1 to 50+ resume files (PDF or DOCX), raw files are read into client memory via `FileReader` and parsed into clean plain text strings.
- **Security & Privacy:** Raw binary files are processed locally on the client machine; no sensitive resume documents are uploaded to third-party file storage buckets or exposed across the wire unencrypted.

### Stage 2: Structured Entity Extraction (Google Gemini AI)
- **Technology:** Google Gemini 1.5 Flash (`@google/generative-ai`) via Next.js server route `/api/ai/extract-resume`.
- **Workflow:** Cleaned resume text is sent to the server. Gemini extracts structured candidate entities against a strict JSON schema:
  - Full Name & Contact Info (Phone normalized to `+91 XXXXX XXXXX`, email validated)
  - Chronological Work Experience (Companies, titles, start/end dates, total years computed)
  - Hard & Soft Technical Skills (Normalized vocabulary)
  - Formal Education & Degree Tiers (B.Tech, M.Tech, MCA, etc.)
  - Certifications, Projects, and Professional Summary
- **Anti-Hallucination Guardrails:** System prompts instruct the LLM to output `null` for any missing field rather than inferring or fabricating details.

### Stage 3: Semantic Job Matching & Evidence Generation
- **Technology:** Server Route `/api/ai/match-job` with Google Gemini.
- **Workflow:** For a selected job requisition, the candidate's structured fact sheet and the job specification (required skills, optional skills, experience bounds, domain requirements) are submitted.
- **Output:** AI acts strictly as an objective evidence evaluator, returning:
  - Matched Required Skills and Matched Bonus Skills
  - Missing Skills and Skills Gap Analysis
  - Experience Alignment (Years deficit or surplus)
  - Domain Relevance Assessment (Contextual keyword & project overlap)
  - Executive Screening Justification (Reasoning summary)

### Stage 4: Deterministic 4-Factor Scoring Engine
- **Technology:** Algorithmic JavaScript engine (`lib/screening/screeningEngine.js`).
- **Why Deterministic?** Large language models are prone to temperature variance and prompt drift. By separating qualitative evidence extraction (AI) from quantitative score calculation (deterministic math), candidate evaluations are **100% reproducible, objective, and legally auditable**.
- **Scoring Rubric (Default Weights):**
  1. **Skills Match (40%):** Proportional ratio of required job skills possessed by the applicant, plus weighted bonus for secondary skills.
  2. **Experience Proximity (30%):** Compares total verified work experience against job bounds `[minExp, maxExp]`. Penalty curves apply for under-experience; moderate taper for over-qualification.
  3. **Domain Relevance (20%):** Evaluates candidate's past industry, product, and tech stack alignment with requisition keywords.
  4. **Education Tier (10%):** Matches highest attained degree and field of study against requisition requirements.
- **Recommendation Thresholds:**
  - `88 – 100`: **Strong Hire** (Immediate interview fast-track)
  - `75 – 87`: **Hire** (Proceed to technical screening)
  - `65 – 74`: **Potential Hire** (Hold for hiring manager review)
  - `< 65`: **Do Not Proceed** (Automated respectful rejection)

### Stage 5: Recruiter Command & Workflow Automation
- **Technology:** `Zustand` with `localStorage` persistent caching, Lucide React, and Tailwind CSS.
- **Workflow:** Candidates are instantly ranked in the leaderboard table with score badges, skill pills, and recommendation indicators. HR recruiters can:
  - Inspect full candidate dossiers with side-by-side gap analysis.
  - Advance candidates through hiring stages: `Applied` ➔ `Screening` ➔ `Interview` ➔ `Offered` ➔ `Rejected`.
  - Trigger one-click automated email communications using dynamic candidate merge tags (`{{candidate_name}}`, `{{job_title}}`).
  - View talent funnel metrics and score distributions in `/app/analytics`.

---

## How the Engine Filters Similar Resumes for Different Jobs

When recruiters ask: *"How will the platform filter similar CVs across different job requisitions?"*

The system employs **Requisition-Specific Semantic Disambiguation**:

1. **Job-Specific Skill Weighting:** Two candidates with similar full-stack profiles will score differently when evaluated against a **Backend Engineer** role vs a **Frontend Engineer** role:
   - For a *Backend (Node/Go/PostgreSQL)* role, Candidate A with heavy relational database and microservice experience receives full 40% skills weight and 20% domain weight.
   - Candidate B with React/Tailwind/CSS focus will be penalized in the missing skills breakdown, dropping their score below the threshold.
2. **Experience Delta Penalization:** A 6-year experienced developer evaluated for an Entry-Level role (0–2 years) vs a Staff/Lead role (8+ years) receives calibrated experience scores:
   - For Junior roles: Mild overqualification dampener.
   - For Lead roles: Experience deficit penalty is calculated proportionally `(candidateYears / minYears) * 30`.
3. **Domain & Industry Context Overlap:** The engine evaluates semantic industry context (e.g. Fintech, Healthcare, E-Commerce, DevTools). A candidate with payments gateway experience scores higher for a Banking Tech job than an identical-years candidate from Gaming.
4. **Transparent Audit Trail:** Every candidate profile includes an explicit breakdown table showing exactly which required skills were matched, which were missing, and the mathematical contribution of each factor.

---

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
NEXT_PUBLIC_APP_NAME=HRMS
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

The application starts at http://localhost:3000 (Creative Landing Page).
The main recruiter dashboard workspace is at http://localhost:3000/dashboard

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
