# LifeOS — AI Voice Personal Assistant

> **"Your life, one conversation away."**  
> A full-stack, voice-enabled personal productivity assistant that converts natural spoken commands into deterministic tasks, categorized expenses, and scheduled reminders.

[![GitHub Repository](https://img.shields.io/badge/GitHub-Preadtor--OJAS%2Flifeos-blue?logo=github)](https://github.com/Preadtor-OJAS/lifeos)
[![Node.js](https://img.shields.io/badge/Node.js-v23.0.0-green.svg?logo=node.js)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-61dafb.svg?logo=react)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-5.3.0-lightgrey.svg?logo=express)](https://expressjs.com/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB%20Atlas-Cloud%20Database-47A248.svg?logo=mongodb)](https://www.mongodb.com/atlas)
[![Google Gemini API](https://img.shields.io/badge/Google%20Gemini-%40google%2Fgenai-8E75C2.svg?logo=google)](https://ai.google.dev/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

---

## Submission & Project Links

| Resource | Link / Value |
|---|---|
| **GitHub Repository** | [https://github.com/Preadtor-OJAS/lifeos](https://github.com/Preadtor-OJAS/lifeos) |
| **Live Application URL** | `[Deploying on Render — Instructions in Section 11]` |
| **Hackathon Demo Video** | `[Demo Video Link Placeholder]` |

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [How It Works & Architecture](#2-how-it-works--architecture)
3. [Key Features](#3-key-features)
4. [Technology Stack](#4-technology-stack)
5. [Developer Contribution & Work Done](#5-developer-contribution--work-done)
6. [Technical Decisions – What & Why](#6-technical-decisions--what--why)
7. [Challenges Faced & Solutions](#7-challenges-faced--solutions)
8. [Installation & Local Setup](#8-installation--local-setup)
9. [API Documentation](#9-api-documentation)
10. [Project Structure](#10-project-structure)
11. [Deployment Architecture](#11-deployment-architecture)
12. [Future Improvements](#12-future-improvements)

---

## 1. Project Overview

### What LifeOS Is
**LifeOS** is an intelligent personal operating system designed to manage your daily productivity through conversation. Rather than forcing users to navigate complex forms, manage distinct apps, or manually categorize spreadsheets, LifeOS pairs browser-native speech recognition with Google's Gemini models and a MongoDB Atlas data layer to turn spoken words into verified actions.

### The Problem It Solves
Modern productivity workflows are plagued by friction:
- **Scattered tooling:** Users juggle one app for task management, another for expense tracking, and another for calendar alarms.
- **Data-entry fatigue:** Logging a \$15 lunch or setting a 4:30 PM reminder takes 5–8 taps, screen switches, and date pickers.
- **Chatbots that only chat:** Traditional conversational chatbots can answer trivia or write essays, but they cannot reliably update your personal database, calculate your monthly spending breakdown, or safely delete an outdated task without hallucinations.

### Why I Built It
Built during a focused 6-hour hackathon, LifeOS demonstrates how large language models (LLMs) can be safely constrained as **intent classifiers and parameter extractors**, while letting deterministic backend logic execute database transactions. The objective was to create a commercial-grade, dark-mode SaaS web app where a user can say *"Paid 450 for team snacks today"* or *"Remind me to call the doctor tomorrow at 3 PM"* and have it instantly reflected across persistent database records, analytical charts, and spoken voice confirmation.

### Who Benefits
- **Busy professionals and freelancers** who need to capture tasks and expenses friction-free between meetings.
- **Voice-first and accessibility-conscious users** who prefer spoken interaction over continuous typing.
- **Everyday organizers** who want a unified productivity dashboard without vendor bloat.

### What Makes It Different from Conventional Chatbots
| Feature | Conventional AI Chatbot | LifeOS Voice Assistant |
|---|---|---|
| **Action Execution** | Generates text answers; cannot perform real DB operations | Executes validated Mongoose CRUD actions against MongoDB |
| **Data Integrity** | Prone to arithmetic and schema hallucinations | Backend calculates sums/averages via MongoDB aggregation pipelines |
| **Destructive Safety** | May simulate deletion or delete silently | Enforces a two-step confirmation handshake (`requiresConfirmation`) |
| **Voice Loop** | Requires expensive external speech APIs or lacks audio | Zero-cost, zero-latency Web Speech API + SpeechSynthesis integration |
| **Context Awareness** | Stateless or generic server time | Injects live localized timezone context (`Asia/Kolkata` IST) into prompt |

---

## 2. How It Works & Architecture

### Complete End-to-End Workflow

```
[1. User Voice Command]
        │
        ▼
[2. Browser Web Speech Recognition] ─── (Speech to Text in real-time)
        │
        ▼
[3. Client Service (api.js)] ────────── (POST /api/assistant/message)
        │
        ▼
[4. Express Server & Time Context] ──── (Injects Asia/Kolkata date context)
        │
        ▼
[5. Google Gemini AI Engine] ────────── (Classifies intent into JSON schema)
        │
        ▼
[6. Action Validation & Safety Engine]
   ├── Destructive Action? ────────────► Return targetId + Ask Confirmation
   └── Standard Action? ───────────────► Continue to Step 7
        │
        ▼
[7. Action Executor (Mongoose)] ─────── (Executes Task, Expense, or Reminder operation)
        │
        ▼
[8. MongoDB Atlas Cloud DB] ─────────── (Data persisted / aggregated)
        │
        ▼
[9. Standardized API Response] ──────── (JSON response envelope returned)
        │
        ▼
[10. Frontend UI & Speech Synthesis] ── (Bubble rendered + Voice speaks confirmation)
```

### System Architecture Diagram

```mermaid
flowchart TD
    subgraph Client["Client Tier (React 19 + Vite 8 SPA)"]
        VoiceInput["Microphone Input\n(Web Speech Recognition)"]
        UI["Dark-Mode SaaS UI\n(Dashboard, Tasks, Expenses, Reminders, Settings)"]
        VoiceOutput["Speaker Output\n(Browser SpeechSynthesis TTS)"]
        APIService["Client API Service\n(client/src/services/api.js)"]
    end

    subgraph Server["Server Tier (Node.js v23 + Express 5)"]
        StaticServe["Static File & SPA Fallback Handler\n(Serves client/dist & index.html)"]
        Router["Express API Router\n(/api/tasks, /api/expenses, /api/reminders, /api/assistant)"]
        TimeContext["Timezone Engine\n(Asia/Kolkata UTC+05:30 Context)"]
        GeminiService["Gemini AI Service\n(server/services/gemini-service.js)"]
        ActionExecutor["Action Executor & Validator\n(server/services/action-executor.js)"]
    end

    subgraph External["External Cloud Services"]
        GeminiCloud["Google Gemini Cloud API\n(@google/genai SDK)"]
        AtlasDB[("MongoDB Atlas Cloud Database\n(Mongoose Models: Task, Expense, Reminder)")]
    end

    VoiceInput -->|"Transcript"| UI
    UI -->|"HTTP Requests"| APIService
    APIService -->|"Relative /api calls"| Router
    Router -->|"Natural Language"| GeminiService
    TimeContext -->|"Current Time Context"| GeminiService
    GeminiService -->|"Strict JSON Prompt"| GeminiCloud
    GeminiCloud -->|"Structured Intent & Parameters"| GeminiService
    GeminiService -->|"Parsed Proposal"| ActionExecutor
    ActionExecutor -->|"Validated CRUD Operations"| AtlasDB
    AtlasDB -->|"Persisted Documents & Aggregations"| ActionExecutor
    ActionExecutor -->|"Structured Response Envelope"| Router
    Router -->|"JSON { success, intent, reply, data }"| APIService
    APIService -->|"State Update"| UI
    UI -->|"Spoken Confirmation"| VoiceOutput
    StaticServe -->|"Serves Frontend Assets"| UI
```

---

## 3. Key Features

### 🎙️ 1. Voice-First AI Assistant (`/assistant`)
- **Real-time Voice Recognition:** Continuous listening toggle via browser Web Speech API with automatic speech endpoint detection.
- **4-State Visualizer:** Real-time pulse animation reflecting `idle`, `listening`, `processing`, and `speaking` states.
- **Speech Synthesis (TTS):** Spoken audio feedback with configurable voice selection, rate slider, and auto-speak toggle.
- **Manual Stop Control:** Interrupt and silence speech synthesis at any point with a single click.
- **Text Input Fallback:** Full keyboard input bar for noisy environments or browsers lacking microphone access.

### 📋 2. Natural Language Task Management (`/tasks`)
- **Intent Recognition:** Understands commands like *"Add high priority task finish slide deck due tomorrow"*.
- **Priority & Due Date Parsing:** Extracts priority (`low`, `medium`, `high`) and calculates relative dates (`tomorrow`, `next Monday`).
- **Full REST Management:** Create, filter by status (`pending`/`completed`) and priority, search by keyword, toggle completion, and delete.

### 💰 3. Expense Tracking & Category Analytics (`/expenses`)
- **Conversational Expense Logging:** Parses commands like *"Spent 1200 on groceries today"* into numeric amounts and categories.
- **Aggregation Summary:** Computes total monthly spending and average expense amount via backend MongoDB aggregation pipelines.
- **Visual Analytics:** Interactive Recharts category distribution breakdown (Food & Dining, Transportation, Utilities, Shopping, Entertainment, Health, Other).
- **Date Range & Category Filtering:** Search and slice financial records by keyword, category, and date boundaries.

### ⏰ 4. Reminder Scheduling (`/reminders`)
- **Timezone-Aware Scheduling:** Localized to `Asia/Kolkata` (`IST, UTC+05:30`) to prevent UTC offset shifts.
- **Contextual Time Parsing:** Translates phrases like *"Remind me to call Mom tomorrow at 7 PM"* into ISO 8601 timestamps with offset.
- **Status Tabs:** Switch between upcoming reminders and completed items, with mark-complete and delete capabilities.

### 📊 5. Comprehensive SaaS Dashboard (`/`)
- **Live Metrics:** Real-time stat cards for Pending Tasks, Monthly Expenses, and Upcoming Reminders.
- **Recent Activities:** Priority-sorted pending tasks and upcoming scheduled reminders at a glance.
- **Embedded Spending Distribution:** Visual pie/donut breakdown of expense categories.
- **Quick-Action Modals:** Direct manual creation modals for tasks, expenses, and reminders.

### 🛡️ 6. Two-Step Destructive Action Confirmation
- **Accidental Deletion Prevention:** If a user says *"Delete the slide deck task"*, Gemini sets `requiresConfirmation: true`.
- **Target Verification:** The backend queries the candidate task ID without modifying the database.
- **Interactive UI Handshake:** The frontend renders interactive **Confirm Delete** and **Cancel** buttons in the chat bubble. Only when the user clicks confirm or calls `POST /api/assistant/confirm` with `confirmed: true` is the record deleted.

---

## 4. Technology Stack

| Layer | Technology | Version | Purpose & Rationale |
|---|---|---|---|
| **Frontend Framework** | **React** | `^19.3.1` | Modern declarative UI component model with high-performance concurrent rendering. |
| **Build Tool** | **Vite** | `^8.3.5` | Instant HMR development server and optimized Rollup production asset bundling. |
| **Language** | **JavaScript (ES Modules)** | ES2023 | Native ES module support across both client and server; no build-time transpile bottlenecks. |
| **Styling** | **Tailwind CSS** | `^3.4.19` | Utility-first styling for crafting a custom dark-mode design system with zero CSS bloat. |
| **Routing** | **React Router DOM** | `^7.18.5` | Client-side routing with clean URL navigation and SPA fallback support. |
| **Charts** | **Recharts** | `^3.10.1` | Composable, responsive SVG charting for financial category distributions. |
| **Icons** | **Lucide React** | `^1.67.0` | Consistent, clean icon set matching the SaaS interface design. |
| **Backend Framework** | **Express.js** | `^5.3.0` | High-performance, lightweight REST API server routing and middleware pipeline. |
| **Database ODM** | **Mongoose** | `^9.11.4` | Strict schema validation, type casting, and aggregation pipeline abstractions for MongoDB. |
| **Cloud Database** | **MongoDB Atlas** | Cloud DB | Resilient managed cloud document database with high availability and JSON document alignment. |
| **AI SDK** | **@google/genai** | `^2.32.0` | Official Google GenAI SDK for Gemini structured output generation and intent classification. |
| **Speech-to-Text** | **Web Speech API** | Browser Native | Native browser speech recognition (`webkitSpeechRecognition`); zero server cost and zero audio latency. |
| **Text-to-Speech** | **SpeechSynthesis API** | Browser Native | Native browser voice synthesis with local rate and voice pitch control. |
| **Security** | **Helmet** | `^8.3.0` | Sets secure HTTP response headers (XSS, MIME sniffing, clickjacking protection). |
| **CORS** | **cors** | `^2.8.6` | Configures Cross-Origin Resource Sharing for dev mode and production same-origin requests. |
| **Rate Limiting** | **express-rate-limit** | `^8.7.3` | Protects backend and AI endpoints against abuse (300 requests / 15 min window). |
| **Dev Coordination**| **concurrently** | `^9.0.0` | Runs frontend Vite and backend Express servers concurrently via `npm run dev`. |

---

## 5. Developer Contribution & Work Done

This project was conceived, designed, engineered, and verified as a single-developer hackathon submission within a strict 6-hour constraint:

### 1. Frontend Architecture & Design System
- Built a custom **deep-navy dark-mode SaaS UI** (`bg-dark-950` to `bg-dark-800` with indigo accents `#6366f1` and frosted glass surfaces).
- Implemented **11 reusable component primitives**: `Button`, `Card`, `Modal`, `Input`, `Select`, `Badge`, `PageHeader`, `EmptyState`, `StatCard`, `LoadingState`, and `ErrorState`.
- Created 6 complete page views: `DashboardPage`, `AssistantPage`, `TasksPage`, `ExpensesPage`, `RemindersPage`, and `SettingsPage`.

### 2. Backend REST API Engineering
- Built an Express backend organized into controllers, routes, models, and middleware.
- Implemented standard RESTful CRUD endpoints for tasks, expenses, and reminders with full filtering and query parameter support.
- Built MongoDB aggregation pipelines for expense total calculations and category sums (`GET /api/expenses/summary`).
- Standardized response envelopes across all endpoints: `{ success: boolean, message: string, data?: any, error?: any }`.

### 3. Database Modeling & Integrity
- Designed Mongoose schemas for `Task`, `Expense`, and `Reminder` with strict validation rules (required titles, positive numbers, valid priorities, and ISO dates).
- Implemented ObjectId validation utilities (`isValidObjectId`) to prevent cast errors and 500 crashes on malformed queries.

### 4. Gemini Action Engine & Structured Extraction
- Configured `@google/genai` with a strict JSON schema contract (`responseMimeType: 'application/json'`) and low temperature (`0.2`).
- Engineered a system prompt with live localized server time context (`Asia/Kolkata` IST) so relative voice commands ("tomorrow", "in 2 hours") are accurately translated into calendar timestamps.
- Created fallback extractors (regex heuristics) for amounts and priorities if the model generated ambiguous tokens.

### 5. Action Execution & Safety Engine
- Separated AI intent classification from database mutation logic: **Gemini proposes, Action Executor validates and performs**.
- Built an explicit intent allowlist (`ALLOWED_INTENTS`). Any unrecognized or unpermitted command is safely redirected to the `unknown` intent.
- Implemented two-step confirmation for destructive operations (`delete_task`), ensuring records are never deleted without explicit confirmation.

### 6. Voice Integration & Accessibility
- Created `client/src/services/speech.js` encapsulating `webkitSpeechRecognition` and `SpeechSynthesis`.
- Built the interactive `VoiceVisualizer` with 4 dynamic animation states.
- Implemented voice settings persistence in browser `localStorage` (speech rate, voice selection, auto-speak toggle).

### 7. Production Hardening & Deployment Setup
- Configured Express to serve the built Vite client (`client/dist`) as static assets with an SPA wildcard fallback to `index.html`.
- Configured `render.yaml` Blueprint for 1-click cloud deployment on Render.
- Documented all architectural decisions (`DEC-001` through `DEC-017`) and verified system state in the `ai/` project brain documents.

---

## 6. Technical Decisions – What & Why

### DEC-A: Gemini as an Intent Classifier, NOT a Direct Database Actor
- **Decision:** Gemini never executes database queries directly and has zero knowledge of database credentials or connection strings. It outputs structured JSON action proposals which the backend validates before executing via Mongoose.
- **Why:** Giving an LLM direct SQL or NoSQL execution capabilities introduces severe prompt injection vulnerabilities, hallucinated query syntax, and untracked mutations. Decoupling understanding from execution ensures 100% deterministic database integrity.

### DEC-B: Separation of Parsing (`gemini-service.js`) from Execution (`action-executor.js`)
- **Decision:** All AI prompt handling and JSON parsing live in `gemini-service.js`. All database mutations live in `action-executor.js`.
- **Why:** Clear separation of concerns makes the codebase testable and modular. If the AI provider is changed or mocked during unit testing, the database execution engine remains unchanged.

### DEC-C: MongoDB Atlas Cloud Cluster + Mongoose
- **Decision:** Used MongoDB Atlas with Mongoose schemas rather than an in-memory or SQLite database.
- **Why:** Real cloud persistence allows the hackathon application to be demonstrated across devices. Mongoose provides robust validation, middleware, and aggregation pipelines needed for category summaries.

### DEC-D: Native Browser Speech APIs vs. Cloud Audio APIs
- **Decision:** Used the browser-native Web Speech API (`SpeechRecognition`) and `SpeechSynthesis` rather than server-side audio transcription services (e.g. OpenAI Whisper or Google Cloud Speech-to-Text).
- **Why:** Zero cost, zero audio upload latency, and zero dependency on audio file multipart uploads. Speech is transcribed directly in the browser and transmitted as lightweight JSON text.
- **Trade-off:** The Web Speech API is supported primarily in Chromium and WebKit browsers (Chrome, Edge, Safari); non-supported browsers gracefully fall back to the text input bar.

### DEC-E: Two-Step Handshake for Destructive Operations
- **Decision:** Commands like *"Delete my report task"* cannot delete a document in a single request. They return `requiresConfirmation: true` and a `targetId`. Deletion requires a second explicit call to `POST /api/assistant/confirm`.
- **Why:** Voice commands in ambient environments can be misheard or ambiguous. Requiring confirmation prevents accidental permanent data loss.

### DEC-F: Single Render Web Service Architecture
- **Decision:** Package both the Vite React frontend and the Express backend into a single Render Web Service where Express statically serves `client/dist`.
- **Why:** Eliminates cross-origin CORS latency in production, operates within Render's free tier, and provides a single public URL for hackathon judges without synchronizing multiple deployment pipelines.

---

## 7. Challenges Faced & Solutions

### 1. Converting Unstructured Natural Language to Deterministic Database Operations
- **The Problem:** Users express commands in countless variations (*"bought coffee 150"*, *"paid Rs 150 for coffee"*, *"coffee cost me 150 rupees"*). Early model responses sometimes placed the amount in the title or omitted it from parameters.
- **Why It Was Difficult:** If the amount is null or placed in a text field, Mongoose schema validation fails (`ValidationError: Path 'amount' is required`).
- **How It Was Addressed:** Implemented a two-layer defense:
  1. Strict JSON schema configuration (`responseSchema: intentSchema`) with detailed parameter descriptions.
  2. Fallback heuristic extractors in `gemini-service.js` (`extractFallbackAmount`) that run regular expressions against the raw user message if the model omits `expenseAmount`.
- **Outcome:** 100% reliable parameter population across diverse colloquial phrases in Indian English.

### 2. Gemini Free-Tier Quota & Transient Network Errors
- **The Problem:** Free-tier Gemini keys have strict request-per-minute (RPM) and requests-per-day (RPD) limits on standard flash models (`gemini-2.5-flash`), occasionally throwing `429 RESOURCE_EXHAUSTED` during rapid testing.
- **Why It Was Difficult:** An unhandled 429 breaks the assistant and leaves the user hanging.
- **How It Was Addressed:** Engineered a resilient fallback chain:
  - Configured candidate models: `gemini-3.1-flash-lite`, `gemini-flash-lite-latest`, and preview models.
  - Implemented exponential backoff retries (3 attempts per model) and a 15-second promise timeout per request.
- **Outcome:** The assistant automatically switches model candidates upon rate limit or transient failure, ensuring continuous uptime.

### 3. Timezone Discrepancies in Voice Scheduling
- **The Problem:** Reminders set via voice commands like *"Remind me tomorrow at 5 PM"* defaulted to UTC on cloud servers, resulting in reminders scheduled 5 hours and 30 minutes off from Indian Standard Time (IST).
- **Why It Was Difficult:** LLMs have no inherent awareness of server time or user locale unless explicitly primed.
- **How It Was Addressed:** Created `getKolkataDateTimeContext()` in `gemini-service.js`. Every request calculates the exact localized timestamp, weekday, today's ISO date, and timezone offset (`Asia/Kolkata, UTC+05:30`) and injects it into the Gemini system instruction.
- **Outcome:** Gemini accurately computes relative dates and times with exact timezone offsets.

### 4. Browser Speech Synthesis Audio Overlaps
- **The Problem:** Rapid voice commands or multiple messages caused speech synthesis utterances to queue up and speak over each other or continue speaking after navigating away from the page.
- **Why It Was Difficult:** The browser's native `window.speechSynthesis` queue persists across React component remounts unless manually cancelled.
- **How It Was Addressed:** Implemented a singleton speech controller in `speech.js` with an explicit `stopSpeaking()` function that calls `window.speechSynthesis.cancel()`. Hooked `stopSpeaking` into component cleanup effects and exposed a manual "Stop" button in the UI.
- **Outcome:** Clean, controllable audio output with zero overlapping utterances.

### 5. Express 5 `path-to-regexp` Breaking Change in Single-Service SPA Routing
- **The Problem:** When configuring Express to serve `client/dist` and handle SPA routing via `app.get('*', ...)`, Express 5 crashed on startup with `PathError: Missing parameter name at index 6: /api/*`.
- **Why It Was Difficult:** Express 5 upgraded `path-to-regexp` to v8, which disallows unparenthesized wildcards like `*` without a parameter name.
- **How It Was Addressed:** Replaced route regex wildcards with standard Express middleware:
  - `app.use('/api', (req, res) => res.status(404).json(...))` for unmatched API endpoints.
  - `app.use((req, res, next) => { if (req.method === 'GET' && !req.path.startsWith('/api')) res.sendFile(...); next(); })` for SPA fallback.
- **Outcome:** Rock-solid routing compatible across Express 4 and Express 5, serving both API JSON errors and client SPA routes without syntax errors.

---

## 8. Installation & Local Setup

### Prerequisites
- **Node.js:** v20+ (tested on Node.js v23.0.0)
- **npm:** v10+ (tested on npm 10.9.0)
- **Git:** v2.40+
- **MongoDB Atlas Account:** A free cluster with an access user and connection string.
- **Google Gemini API Key:** An API key from [Google AI Studio](https://aistudio.google.com/).

### Step 1: Clone the Repository
```bash
git clone https://github.com/Preadtor-OJAS/lifeos.git
cd lifeos
```

### Step 2: Install All Dependencies
The root project includes an `install:all` script that installs dependencies across the root, `server/`, and `client/`:
```bash
npm run install:all
```

### Step 3: Configure Environment Variables
1. Copy the server environment template:
   ```bash
   cp server/.env.example server/.env
   ```
2. Open `server/.env` and fill in your actual credentials:
   ```ini
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/lifeos?retryWrites=true&w=majority
   GEMINI_API_KEY=AIzaSy...your_gemini_api_key_here
   CLIENT_URL=http://localhost:5173
   ```
   *(Note: Never commit `server/.env`. It is strictly ignored by Git).*

### Step 4: Run the Application in Development Mode
Start both the Express API server and the Vite client concurrently:
```bash
npm run dev
```
- **Client running on:** `http://localhost:5173`
- **Server API running on:** `http://localhost:5000`
- Vite automatically proxies `/api` calls to `http://localhost:5000`.

### Step 5: Build and Run for Production Locally
```bash
# 1. Build the frontend client
npm run build

# 2. Start the production Express server
npm start
```
Visit `http://localhost:5000` to interact with the production build.

---

## 9. API Documentation

All API endpoints follow a standardized JSON envelope contract.

### Common Response Formats

**Success Response (HTTP 200 / 201):**
```json
{
  "success": true,
  "message": "Resource created successfully",
  "data": { ... }
}
```

**Error Response (HTTP 400 / 404 / 500):**
```json
{
  "success": false,
  "message": "Detailed error description",
  "error": {
    "message": "Detailed error description",
    "code": "VALIDATION_ERROR"
  }
}
```

---

### Endpoints Overview

#### 1. System Health
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server uptime, status, and current timestamp. |

**Sample Response (`GET /api/health`):**
```json
{
  "success": true,
  "status": "ok",
  "timestamp": "2026-11-04T07:54:54.205Z",
  "uptime": 142.5
}
```

---

#### 2. AI Assistant Engine
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/assistant/message` | Natural language voice/text intent understanding and action execution. |
| `POST` | `/api/assistant/confirm` | Two-step confirmation handshake for destructive actions (e.g. `delete_task`). |

**Sample Request (`POST /api/assistant/message`):**
```json
{
  "message": "Paid 350 for lunch today"
}
```

**Sample Response (Created Action):**
```json
{
  "success": true,
  "intent": "create_expense",
  "reply": "Added expense of ₹350 for lunch under Food & Dining.",
  "data": {
    "expense": {
      "_id": "6728c...",
      "title": "lunch",
      "amount": 350,
      "category": "Food & Dining",
      "date": "2026-11-04T00:00:00.000Z"
    }
  },
  "requiresConfirmation": false
}
```

**Sample Response (Destructive Action Requiring Confirmation):**
```json
{
  "success": true,
  "intent": "delete_task",
  "reply": "Are you sure you want to delete the task \"Prepare presentation\"? Please confirm.",
  "requiresConfirmation": true,
  "targetId": "6728e...",
  "confirmationMessage": "Are you sure you want to delete the task \"Prepare presentation\"?"
}
```

**Sample Request (`POST /api/assistant/confirm`):**
```json
{
  "action": "delete_task",
  "targetId": "6728e...",
  "confirmed": true
}
```

---

#### 3. Tasks API
| Method | Endpoint | Query Parameters | Description |
|---|---|---|---|
| `GET` | `/api/tasks` | `status`, `priority`, `category`, `search` | List tasks with filters and search. |
| `GET` | `/api/tasks/:id` | — | Get single task details. |
| `POST` | `/api/tasks` | — | Create new task. |
| `PUT` | `/api/tasks/:id` | — | Update task details. |
| `PATCH`| `/api/tasks/:id/complete` | — | Toggle task completion status. |
| `DELETE`| `/api/tasks/:id` | — | Delete a task. |

**Sample Create Task Request Body (`POST /api/tasks`):**
```json
{
  "title": "Review hackathon submission guidelines",
  "priority": "high",
  "category": "Work",
  "dueDate": "2026-11-05"
}
```

---

#### 4. Expenses API
| Method | Endpoint | Query Parameters | Description |
|---|---|---|---|
| `GET` | `/api/expenses` | `category`, `startDate`, `endDate`, `search` | List expenses with filters. |
| `GET` | `/api/expenses/summary`| `startDate`, `endDate` | Aggregate spending metrics and category totals. |
| `GET` | `/api/expenses/:id` | — | Get single expense details. |
| `POST` | `/api/expenses` | — | Log a new expense. |
| `PUT` | `/api/expenses/:id` | — | Update an expense record. |
| `DELETE`| `/api/expenses/:id` | — | Delete an expense record. |

**Sample Expense Summary Response (`GET /api/expenses/summary`):**
```json
{
  "success": true,
  "data": {
    "totalAmount": 14500,
    "totalCount": 24,
    "averageAmount": 604.17,
    "byCategory": [
      { "_id": "Food & Dining", "total": 6200, "count": 12 },
      { "_id": "Transportation", "total": 2300, "count": 5 },
      { "_id": "Shopping", "total": 4500, "count": 4 },
      { "_id": "Utilities", "total": 1500, "count": 3 }
    ]
  }
}
```

---

#### 5. Reminders API
| Method | Endpoint | Query Parameters | Description |
|---|---|---|---|
| `GET` | `/api/reminders` | `status`, `upcoming=true` | List reminders sorted by time. |
| `GET` | `/api/reminders/:id` | — | Get single reminder details. |
| `POST` | `/api/reminders` | — | Create new reminder. |
| `PUT` | `/api/reminders/:id` | — | Update reminder. |
| `PATCH`| `/api/reminders/:id/complete`| — | Toggle reminder completion status. |
| `DELETE`| `/api/reminders/:id` | — | Delete reminder. |

**Sample Create Reminder Body (`POST /api/reminders`):**
```json
{
  "title": "Hackathon submission deadline",
  "dateTime": "2026-11-04T17:00:00+05:30",
  "category": "Work"
}
```

---

## 10. Project Structure

```
hackathon(LifeOs)/
├── client/                               # Frontend Application (React 19 + Vite 8)
│   ├── public/                           # Static public assets (favicon.svg, icons)
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/                   # Reusable UI Primitives
│   │   │   │   ├── Badge.jsx             # Status and priority badges
│   │   │   │   ├── Button.jsx            # Themed button with loading states
│   │   │   │   ├── Card.jsx              # Frosted glass card surfaces
│   │   │   │   ├── EmptyState.jsx        # Illustrated empty states
│   │   │   │   ├── ErrorState.jsx        # Error feedback display
│   │   │   │   ├── Input.jsx             # Text input primitive
│   │   │   │   ├── LoadingState.jsx      # Animated spinner placeholder
│   │   │   │   ├── Modal.jsx             # Accessible overlay modal
│   │   │   │   ├── PageHeader.jsx        # Standardized page title & actions
│   │   │   │   ├── Select.jsx            # Styled dropdown select
│   │   │   │   └── StatCard.jsx          # Dashboard metric KPI card
│   │   │   └── layout/                   # App Shell Components
│   │   │       ├── Header.jsx            # Top navbar with quick actions
│   │   │       ├── MainLayout.jsx        # Responsive sidebar + main layout
│   │   │       └── Sidebar.jsx           # Nav menu (Dashboard, Assistant, etc.)
│   │   ├── features/                     # Domain-Specific Feature Modules
│   │   │   ├── assistant/                # Voice Assistant components
│   │   │   │   ├── MessageBubble.jsx     # Chat bubbles with action preview & confirm
│   │   │   │   └── VoiceVisualizer.jsx   # 4-state dynamic audio pulse animation
│   │   │   ├── expenses/                 # Expense feature components
│   │   │   │   ├── ExpenseChart.jsx      # Recharts category distribution chart
│   │   │   │   ├── ExpenseItem.jsx       # Expense row item
│   │   │   │   └── ExpenseModal.jsx      # Manual expense creation modal
│   │   │   ├── reminders/                # Reminder feature components
│   │   │   │   ├── ReminderItem.jsx      # Reminder card with time formatting
│   │   │   │   └── ReminderModal.jsx     # Manual reminder creation modal
│   │   │   └── tasks/                    # Task feature components
│   │   │       ├── TaskItem.jsx          # Task row with checkbox toggle
│   │   │       └── TaskModal.jsx         # Manual task creation modal
│   │   ├── pages/                        # Route Pages
│   │   │   ├── AssistantPage.jsx         # Live Voice/Text Assistant view
│   │   │   ├── DashboardPage.jsx         # Overview KPI & charts dashboard
│   │   │   ├── ExpensesPage.jsx          # Expense management & analytics
│   │   │   ├── RemindersPage.jsx         # Upcoming & completed reminders
│   │   │   ├── SettingsPage.jsx          # Voice preferences & speech test
│   │   │   └── TasksPage.jsx             # Task list with filters
│   │   ├── services/                     # Client Infrastructure Services
│   │   │   ├── api.js                    # Centralized fetch wrapper
│   │   │   └── speech.js                 # Web Speech & SpeechSynthesis service
│   │   ├── utils/                        # Formatting helpers
│   │   │   └── formatters.js             # Currency (INR) and date formatters
│   │   ├── App.jsx                       # Route provider configuration
│   │   ├── index.css                     # Tailwind CSS & custom design tokens
│   │   └── main.jsx                      # React 19 entry point
│   ├── package.json                      # Client dependencies & scripts
│   ├── tailwind.config.js                # Custom dark theme configuration
│   └── vite.config.js                    # Vite build & proxy configuration
│
├── server/                               # Backend Application (Node.js + Express 5)
│   ├── config/
│   │   ├── db.js                         # Mongoose MongoDB Atlas connection
│   │   └── env.js                        # Multi-directory environment resolver
│   ├── controllers/                      # HTTP Request Handlers
│   │   ├── assistant-controller.js       # AI message & confirmation endpoints
│   │   ├── expense-controller.js         # Expense CRUD & summary calculations
│   │   ├── reminder-controller.js        # Reminder CRUD operations
│   │   └── task-controller.js            # Task CRUD operations
│   ├── middleware/
│   │   └── error-handler.js              # Centralized error & 404 middleware
│   ├── models/                           # Mongoose Database Schemas
│   │   ├── Expense.js                    # Expense schema (amount, category, date)
│   │   ├── Reminder.js                   # Reminder schema (dateTime, status)
│   │   └── Task.js                       # Task schema (priority, status, dueDate)
│   ├── routes/                           # Express Route Definitions
│   │   ├── assistant.js                  # POST /api/assistant/message & confirm
│   │   ├── expenses.js                   # /api/expenses endpoints
│   │   ├── health.js                     # GET /api/health endpoint
│   │   ├── reminders.js                  # /api/reminders endpoints
│   │   └── tasks.js                      # /api/tasks endpoints
│   ├── services/                         # Business & AI Services
│   │   ├── action-executor.js            # Validates & executes DB actions
│   │   └── gemini-service.js             # Gemini SDK setup, intent parser & fallbacks
│   ├── utils/
│   │   ├── response.js                   # Standardized response envelopes
│   │   └── validate-id.js                # MongoDB ObjectId validator
│   ├── .env.example                      # Server environment template
│   ├── app.js                            # Express application setup & static serving
│   ├── package.json                      # Server dependencies & scripts
│   └── server.js                         # Server entry point & startup listener
│
├── ai/                                   # Persistent AI Agent Project Brain
│   ├── current-state.md                  # Verified factual project status
│   ├── decisions.md                      # Architectural decision log (DEC-001 to DEC-017)
│   ├── instructions.md                   # Strict developer instructions & conventions
│   └── known-issues.md                   # Known issues & mitigation log
│
├── .gitignore                            # Root git exclusion rules (secrets, node_modules)
├── package.json                          # Monorepo scripts (build, dev, install:all)
├── render.yaml                           # Render Blueprint Infrastructure-as-Code
└── README.md                             # Comprehensive project documentation
```

---

## 11. Deployment Architecture

LifeOS is architected for production deployment on **Render** as a **single unified Web Service**.

### Why Single-Service?
- **Unified Domain:** Express serves both the prebuilt React static files (`client/dist`) and the `/api/*` endpoints.
- **Zero Cross-Origin Hassle:** Eliminates CORS preflights in production because API requests are same-origin (`/api/...`).
- **Free-Tier Friendly:** Runs within a single 512 MB RAM free instance without spinning up multiple cloud dynos.

```
                  ┌───────────────────────────────────────────────┐
                  │            Render Web Service                 │
                  │                                               │
   User Browser ──┼──► [Express 5 Server (Port 10000)]            │
                  │      │                                        │
                  │      ├──► Static Assets: client/dist/*        │
                  │      ├──► SPA Fallback: client/dist/index.html│
                  │      └──► API Routes: /api/*                  │
                  │                │                              │
                  └────────────────┼──────────────────────────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    ▼                             ▼
         [MongoDB Atlas Cloud]          [Google Gemini Cloud]
          (Cluster IP: 0.0.0.0/0)         (@google/genai SDK)
```

### Deployment Instructions

#### Step 1: Push Code to GitHub
```bash
git push -u origin main
```

#### Step 2: Whitelist Render in MongoDB Atlas
1. Open the [MongoDB Atlas Console](https://cloud.mongodb.com/).
2. Navigate to **Security** → **Network Access**.
3. Click **Add IP Address** → **Allow Access from Anywhere** (`0.0.0.0/0`).
4. Set description to `Render Deployment` and confirm. *(Your database remains secured by your strong username and password).*

#### Step 3: Deploy on Render
1. Go to [dashboard.render.com](https://dashboard.render.com/) and click **New +** → **Blueprint**.
2. Connect your repository (`https://github.com/Preadtor-OJAS/lifeos`).
3. Render automatically detects [`render.yaml`](file:///c:/Users/Ojas%20Sharma/Desktop/hackathon(LifeOs)/render.yaml) and configures:
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
4. When prompted, enter your environment secrets:
   - `MONGODB_URI`: *Your MongoDB Atlas connection URI*
   - `GEMINI_API_KEY`: *Your Google Gemini API key*
   - `NODE_ENV`: `production`
5. Click **Apply** to launch your live production web service.

---

## 12. Future Improvements

While LifeOS is fully functional as a single-user productivity assistant, the following enhancements are planned for post-hackathon development:

- **🔐 Multi-User Authentication:** Introduce JWT / OAuth 2.0 (Google Sign-In) to support private, multi-tenant user accounts.
- **🎙️ Universal Server-Side Voice:** Integrate Google Gemini Live API or Whisper on the backend for native speech recognition on browsers lacking Web Speech API support.
- **🔁 Recurring Tasks & Subscriptions:** Support recurring schedules (*"Remind me every Monday at 9 AM"* or recurring monthly Netflix expense tracking).
- **📅 Calendar Synchronization:** Two-way integration with Google Calendar and Apple iCal via CalDAV.
- **📱 Progressive Web App (PWA):** Offline service workers and mobile home screen installation.

---

## 13. License

This project is licensed under the **ISC License**.

---

<div align="center">
  <sub>Built with ❤️ during a 6-hour hackathon by <b>Ojas Sharma</b>.</sub>
</div>
