# LifeOS — Known Issues

> Last updated: 2026-11-04

---

## Issue Format

| Field | Description |
|---|---|
| **Issue** | Description of the problem |
| **Severity** | `CRITICAL` / `HIGH` / `MEDIUM` / `LOW` / `INFO` |
| **Evidence** | How the issue was discovered |
| **Affected area** | Which part of the system is impacted |
| **Current behavior** | What happens now |
| **Expected behavior** | What should happen (if known) |
| **Possible impact** | What could go wrong if not addressed |
| **Status** | `OPEN` / `INVESTIGATING` / `RESOLVED` / `DEFERRED` |
| **Recommended investigation** | Suggested next steps |

---

## Current Issues

### ISS-001: No Project Scaffolding Exists

| Field | Value |
|---|---|
| **Status** | **RESOLVED** |
| **Resolution** | Project scaffolded with React+Vite frontend and Express backend on 2026-11-04 |

---

### ISS-002: Environment Credentials Pending

| Field | Value |
|---|---|
| **Status** | **RESOLVED** |
| **Resolution** | User populated `server/.env` with valid MongoDB Atlas connection URI and Gemini API key. Connection to MongoDB Atlas verified live on 2026-11-04. |

---

### ISS-003: No Git Repository Initialized

| Field | Value |
|---|---|
| **Status** | **RESOLVED** |
| **Resolution** | `git init` executed on 2026-11-04; `.gitignore` configured |

---

### ISS-004: Vite Scaffolded TypeScript Template Instead of React

| Field | Value |
|---|---|
| **Status** | **RESOLVED** |
| **Resolution** | TypeScript artifacts removed and React 19 dependencies configured properly |

---

### ISS-005: Server Exits When MONGODB_URI Not Set

| Field | Value |
|---|---|
| **Status** | **RESOLVED** |
| **Resolution** | `server/.env` configured with valid MongoDB connection string; database connection succeeds on startup without error. |

---

### ISS-006: Vite Bundle Chunk Size Warning

| Field | Value |
|---|---|
| **Issue** | Vite build outputs a chunk size warning (`dist/assets/index-ByyjWVf8.js` is 652 kB uncompressed, 194 kB gzipped) |
| **Severity** | INFO / LOW |
| **Evidence** | Output from `npm run build` |
| **Affected area** | Frontend production bundle |
| **Current behavior** | Single bundled vendor chunk including Recharts, React 19, and Lucide React |
| **Expected behavior** | Functional and fast in modern browsers (194 kB gzip), but can be code-split if desired |
| **Possible impact** | Minor initial load time impact in slow mobile networks |
| **Status** | DEFERRED |
| **Recommended investigation** | Optional: configure `build.rollupOptions.output.manualChunks` if production optimization is required after MVP |

---

### ISS-007: Gemini Free Tier 20 Requests-Per-Day Limit on 2.5/3.5-flash

| Field | Value |
|---|---|
| **Issue** | Gemini free tier API limits `gemini-2.5-flash` and `gemini-3.5-flash` to 20 requests per day per project. |
| **Severity** | MEDIUM |
| **Evidence** | `429 RESOURCE_EXHAUSTED` encountered during bulk test suite runs. |
| **Affected area** | `server/services/gemini-service.js` |
| **Current behavior** | Automatically handled via multi-model fallback chain prioritizing `gemini-3.1-flash-lite` and `gemini-flash-lite-latest` with exponential backoff on retries. |
| **Expected behavior** | Continuous assistant availability across all prompts. |
| **Possible impact** | Downtime if single-model binding without fallback was used. |
| **Status** | **RESOLVED** via multi-model fallback and parameter extraction safety nets. |
| **Recommended investigation** | Keep monitoring model performance; upgrade to Tier 1 pay-as-you-go key if production traffic increases. |

---

### ISS-008: Render Dynamic IP Whitelisting in MongoDB Atlas

| Field | Value |
|---|---|
| **Issue** | Render Free Web Services use dynamically assigned outbound IP addresses from a large cloud pool. If MongoDB Atlas has an IP access list restricted to only the developer's local IP, Render will be unable to establish a database connection and the deployment will fail on startup. |
| **Severity** | HIGH (Deployment blocker if not configured) |
| **Evidence** | Standard MongoDB Atlas network security requirement for dynamic cloud hosts |
| **Affected area** | Render deployment to MongoDB Atlas connection (`server/config/db.js`) |
| **Current behavior** | Local IP is whitelisted and functioning. Render deployment requires `0.0.0.0/0` (allow from anywhere) or Render static outbound IP (paid add-on). |
| **Expected behavior** | Render web service successfully connects to MongoDB Atlas cluster on startup. |
| **Possible impact** | Application startup failure (`[DB] Failed to connect to MongoDB Atlas`) when deployed to Render. |
| **Status** | **DOCUMENTED WITH GUIDANCE** |
| **Recommended investigation** | Add `0.0.0.0/0` (Allow Access from Anywhere) in MongoDB Atlas Network Access with a comment "Render Hackathon Deployment", protected by strong MongoDB user credentials. |

---

### ISS-009: Reminder Conversation Flow and Follow-Up Broken Due to Stateless API

| Field | Value |
|---|---|
| **Issue** | Reminders with explicit dates/times (e.g., "remind me to study at 8:00 p.m.") were triggering clarification, and subsequent follow-ups (e.g., "today at 8:00 p.m.", "at 2:00 p.m.") returned the generic fallback message. |
| **Severity** | HIGH |
| **Evidence** | Live conversation reports on Render deployment |
| **Affected area** | `server/controllers/assistant-controller.js`, `server/services/action-executor.js`, `gemini-service.js`, `client/src/pages/AssistantPage.jsx` |
| **Current behavior** | Resolved. Created `server/utils/date-parser.js` for deterministic `Asia/Kolkata` date/time extraction on turn 1. Added dual-layer `pendingAction` state (in request payload + server session cache) that captures clarification context and merges follow-up responses seamlessly. |
| **Expected behavior** | Reminders with date/time execute immediately on turn 1; missing fields prompt for clarification, and follow-ups merge and execute without generic fallback. |
| **Possible impact** | None. Fully verified with 100% test pass rate across Tests A, B, C, and D. |
| **Status** | **RESOLVED** on 2026-11-04 |
| **Resolution** | Implemented DEC-018; all integration tests passing against live database. |
