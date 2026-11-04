# LifeOS — Decision Log

> Chronological record of all architectural and technology decisions.
> Last updated: 2026-11-04

---

## Decision Format

| Field | Description |
|---|---|
| **Decision** | What was decided |
| **Reason** | Why this decision was made |
| **Affected areas** | Which parts of the system are impacted |
| **Trade-offs** | What was gained and what was sacrificed |
| **Evidence** | Source of truth |
| **Status** | `PLANNED` / `IMPLEMENTED` / `VERIFIED` |
| **Reasoning** | `CONFIRMED` (stated by user) or `INFERRED` (deduced by agent) |

---

## Decisions

### DEC-001: Technology Stack Selection

| Field | Value |
|---|---|
| **Decision** | Use React+Vite, Tailwind CSS v3, Node.js+Express, MongoDB Atlas, Mongoose, @google/genai SDK, Browser Web Speech API, Browser SpeechSynthesis API, Lucide React, Recharts |
| **Reason** | Specified by the project owner for the hackathon |
| **Affected areas** | Entire application |
| **Trade-offs** | Full-stack JS simplifies development; MongoDB provides flexibility; browser speech APIs limit browser compatibility |
| **Evidence** | User-provided project specification |
| **Status** | IMPLEMENTED (dependencies installed) |
| **Reasoning** | CONFIRMED |

---

### DEC-002: Monorepo with client/server Split

| Field | Value |
|---|---|
| **Decision** | Single workspace with `client/` (React+Vite) and `server/` (Express) directories |
| **Reason** | User-specified structure; simplifies hackathon workflow |
| **Affected areas** | Project structure, build process |
| **Trade-offs** | Simpler setup vs. less separation |
| **Evidence** | User-provided project specification |
| **Status** | IMPLEMENTED |
| **Reasoning** | CONFIRMED |

---

### DEC-003: AI Documentation System

| Field | Value |
|---|---|
| **Decision** | `ai/` directory with `instructions.md`, `decisions.md`, `known-issues.md`, `current-state.md` |
| **Reason** | Reliable knowledge base for AI agents |
| **Affected areas** | Development workflow, agent coordination |
| **Trade-offs** | Documentation overhead vs. preventing assumption drift |
| **Evidence** | User-provided specification |
| **Status** | VERIFIED |
| **Reasoning** | CONFIRMED |

---

### DEC-004: Hackathon Time Constraint

| Field | Value |
|---|---|
| **Decision** | Prioritize working features over architectural sophistication; 6-hour target |
| **Reason** | Fixed time budget |
| **Affected areas** | All implementation decisions |
| **Trade-offs** | Speed vs. code quality |
| **Evidence** | User specification |
| **Status** | PLANNED |
| **Reasoning** | CONFIRMED |

---

### DEC-005: JavaScript (not TypeScript) for All Code

| Field | Value |
|---|---|
| **Decision** | Use JavaScript ES modules throughout; removed TypeScript from Vite scaffold |
| **Reason** | User specified "JavaScript (ES modules)" in the tech stack; simpler for hackathon |
| **Affected areas** | All source files, build configuration |
| **Trade-offs** | Faster development, no compilation; lose static type checking |
| **Evidence** | User specification: "JavaScript (ES modules)" in both frontend and backend |
| **Status** | IMPLEMENTED |
| **Reasoning** | CONFIRMED |

---

### DEC-006: Native fetch for Frontend HTTP

| Field | Value |
|---|---|
| **Decision** | Use native `fetch` for all frontend API calls via `client/src/services/api.js`; no axios |
| **Reason** | User explicitly specified "Use native fetch for frontend HTTP requests. Avoid unnecessary dependencies." |
| **Affected areas** | Frontend API layer |
| **Trade-offs** | No extra dependency; slightly more boilerplate for interceptors |
| **Evidence** | User specification |
| **Status** | IMPLEMENTED |
| **Reasoning** | CONFIRMED |

---

### DEC-007: Vite Proxy for API Requests

| Field | Value |
|---|---|
| **Decision** | Configure Vite dev server to proxy `/api` → `http://localhost:5000` |
| **Reason** | User requirement: "Configure Vite to proxy /api requests to the Express backend" |
| **Affected areas** | Frontend development workflow, API requests |
| **Trade-offs** | Simple dev setup; only works in dev mode (production needs separate proxy) |
| **Evidence** | User specification |
| **Status** | IMPLEMENTED |
| **Reasoning** | CONFIRMED |

---

### DEC-008: Express App/Server Separation

| Field | Value |
|---|---|
| **Decision** | Separate `app.js` (Express config, middleware, routes) from `server.js` (startup, DB connect, listen) |
| **Reason** | User requirement: "Separate application configuration from server startup" |
| **Affected areas** | Backend architecture, testing |
| **Trade-offs** | Cleaner separation; enables testing app without starting server |
| **Evidence** | User specification |
| **Status** | VERIFIED |
| **Reasoning** | CONFIRMED |

---

### DEC-009: Concurrently for Root Dev Script

| Field | Value |
|---|---|
| **Decision** | Use `concurrently` package in root to run frontend and backend together via `npm run dev` |
| **Reason** | User requirement: "Provide convenient scripts to run frontend and backend together using concurrently" |
| **Affected areas** | Development workflow |
| **Trade-offs** | One extra devDependency; much simpler dev workflow |
| **Evidence** | User specification |
| **Status** | VERIFIED |
| **Reasoning** | CONFIRMED |

---

### DEC-010: Node --watch for Backend Dev

| Field | Value |
|---|---|
| **Decision** | Use `node --watch` for backend auto-reload instead of nodemon |
| **Reason** | Available natively in Node v23; avoids unnecessary dependency |
| **Affected areas** | Backend development workflow |
| **Trade-offs** | No extra dependency; `--watch` is stable in Node 23 |
| **Evidence** | Node.js v23.0.0 supports `--watch` natively |
| **Status** | IMPLEMENTED |
| **Reasoning** | INFERRED |

---

### DEC-011: Premium Dark-Mode Theme Architecture

| Field | Value |
|---|---|
| **Decision** | Implement deep navy/charcoal dark-mode theme (`#090c16` to `#161b2e`) with indigo accent (`#6366f1`) and frosted glass cards (`.glass-surface`) |
| **Reason** | User requirement in Master Prompt 03: "Create a premium, modern dark-mode interface... commercial SaaS product, not a generic student dashboard" |
| **Affected areas** | `tailwind.config.js`, `index.css`, layout, and all page components |
| **Trade-offs** | Strict dark-mode focus ensures aesthetic quality within the 6-hour hackathon time limit |
| **Evidence** | Master Prompt 03 Design Direction |
| **Status** | VERIFIED (`npm run build` succeeds) |
| **Reasoning** | CONFIRMED |

---

### DEC-012: Local React State for Frontend Prototype Phase

| Field | Value |
|---|---|
| **Decision** | Maintain UI data (tasks, expenses, reminders, assistant messages) in React local state (`useState`) without faking API calls or claiming database persistence |
| **Reason** | Master Prompt 03 Strict Scope: "Do not create fake backend integration. Do not claim voice recognition or Gemini integration works yet." |
| **Affected areas** | `DashboardPage`, `AssistantPage`, `TasksPage`, `ExpensesPage`, `RemindersPage` |
| **Trade-offs** | Data resets on page refresh during this phase, but keeps clean boundary until real API endpoints are built |
| **Evidence** | Master Prompt 03 Strict Scope rules |
| **Status** | VERIFIED |
| **Reasoning** | CONFIRMED |

---

### DEC-013: Mongoose Data Layer & Unified REST API Response Envelope

| Field | Value |
|---|---|
| **Decision** | Structure backend into `models/`, `controllers/`, `routes/`, and `utils/`. Return standardized JSON response envelopes `{ success: boolean, message: string, data?: any }` for success and `{ success: false, message: string, error?: { message, code } }` for errors. Validate MongoDB ObjectIds upfront before queries. |
| **Reason** | Master Prompt 04 explicit API requirements and architectural cleanliness |
| **Affected areas** | `server/models/`, `server/controllers/`, `server/routes/`, `server/utils/`, `server/middleware/` |
| **Trade-offs** | Consistent payload contract across all endpoints simplifies frontend consumption and voice action execution |
| **Evidence** | Master Prompt 04 Section 3, 4, 5, 6 |
| **Status** | VERIFIED (11/11 automated tests passed against live MongoDB Atlas cluster) |
| **Reasoning** | CONFIRMED |

---

### DEC-014: Gemini Structured Action Engine & Flash-Lite Multi-Model Fallback

| Field | Value |
|---|---|
| **Decision** | Use `@google/genai` with `gemini-3.1-flash-lite`, `gemini-flash-lite-latest`, and preview models as fallback chain with structured JSON schema (`responseMimeType: 'application/json'`). Disallow direct DB queries from Gemini; route all actions through `action-executor.js` invoking Mongoose models. |
| **Reason** | Strict separation of concern, deterministic data mutations, and resilient fallback across free-tier quota limits (20 RPD on 2.5/3.5 standard flash). |
| **Affected areas** | `server/services/gemini-service.js`, `server/services/action-executor.js`, `server/controllers/assistant-controller.js` |
| **Trade-offs** | Additional server-side validation and fallback parameter extractors ensure robustness against model omissions. |
| **Evidence** | Master Prompt 05 specifications and live controlled validation results |
| **Status** | VERIFIED |
| **Reasoning** | CONFIRMED |

---

### DEC-015: Two-Step Confirmation Mechanism for Destructive Actions

| Field | Value |
|---|---|
| **Decision** | `delete_task` and other destructive operations return `requiresConfirmation: true` and a `targetId`, requiring an explicit secondary call to `POST /api/assistant/confirm` with `confirmed: true` before executing deletion. |
| **Reason** | Prevents unintended deletions via ambiguous voice inputs or conversational misunderstanding. |
| **Affected areas** | `server/services/action-executor.js`, `server/controllers/assistant-controller.js`, `server/routes/assistant.js` |
| **Trade-offs** | Requires 2-round interaction for deletion, drastically increasing user safety and system reliability. |
| **Evidence** | Master Prompt 05 Section 2 & 6 |
| **Status** | VERIFIED (Verified in runtime testing that no deletion occurs before confirm endpoint call) |
| **Reasoning** | CONFIRMED |

---

### DEC-016: Web Speech Recognition and SpeechSynthesis Frontend Architecture

| Field | Value |
|---|---|
| **Decision** | Implement client-side speech recognition with `SpeechRecognition` / `webkitSpeechRecognition` using `en-IN` as default locale. Implement speech output via `SpeechSynthesis` with rate/voice preferences stored in `localStorage` and a manual stop-speaking toggle. Text input remains active as a primary or fallback entrypoint. |
| **Reason** | Enables pure browser-native voice interactions with no external audio transmission latency or audio transcription service charges. |
| **Affected areas** | `client/src/services/speech.js`, `client/src/pages/AssistantPage.jsx`, `client/src/pages/SettingsPage.jsx`, `client/src/features/assistant/VoiceVisualizer.jsx` |
| **Trade-offs** | Requires modern Chromium/WebKit browsers for voice recognition; non-supported browsers use text input fallback gracefully. |
| **Evidence** | Master Prompt 06 Specifications |
| **Status** | VERIFIED |
| **Reasoning** | CONFIRMED |

---

### DEC-017: Single Render Web Service Production Architecture

| Field | Value |
|---|---|
| **Decision** | Deploy LifeOS as a single Render Web Service where the Express backend serves `client/dist` static assets, exposes all `/api/*` endpoints, provides a JSON 404 catch-all for unmatched API routes, and serves `index.html` for client-side SPA routing (`/`, `/tasks`, `/expenses`, `/reminders`, `/assistant`, `/settings`). |
| **Reason** | Minimizes deployment complexity, eliminates cross-origin issues between frontend and backend in production, operates within Render's free tier, and provides a single unified URL for hackathon submission. |
| **Affected areas** | `package.json`, `server/app.js`, `server/server.js`, `server/config/env.js`, `render.yaml` |
| **Trade-offs** | Frontend and backend share the same Node.js process resources, which is ideal for hackathon evaluation and low operational overhead. |
| **Evidence** | Master Prompt 07 Requirements & verified local production simulation (all 5 checks passed) |
| **Status** | VERIFIED |
| **Reasoning** | CONFIRMED |

---

### DEC-018: Conversational Pending Action State & Deterministic Multi-Turn Date Parser

| Field | Value |
|---|---|
| **Decision** | Implement client-tracked (`pendingAction` in React state and API request envelope) and server-cached (in-memory map with 10-minute TTL) conversational state for multi-turn clarification questions. Complement Gemini with a deterministic, timezone-aware date/time and title parser (`server/utils/date-parser.js`) localized to `Asia/Kolkata` (UTC+05:30). |
| **Reason** | Resolves bug where stateless assistant turns caused follow-up time responses (e.g., "at 2:00 p.m.", "today at 8 PM") to be classified as unknown intent and return generic fallback. Also ensures commands with complete date/time are scheduled immediately on the first turn without redundant clarification. |
| **Affected areas** | `server/utils/date-parser.js`, `server/controllers/assistant-controller.js`, `server/services/gemini-service.js`, `server/services/action-executor.js`, `client/src/services/api.js`, `client/src/pages/AssistantPage.jsx` |
| **Trade-offs** | Dual-layer tracking (request envelope + server session cache) guarantees state preservation regardless of whether client sends `pendingAction` explicitly. |
| **Evidence** | Integration test suite passing 100% across all 4 mandatory reminder turns (Tests A, B, C, D) |
| **Status** | VERIFIED |
| **Reasoning** | CONFIRMED |
