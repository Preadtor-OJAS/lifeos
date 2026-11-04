# LifeOS — AI Agent Instructions

> Last updated: 2026-11-04
> Status: PRODUCTION READY — Full-stack LifeOS (Vite client + Express API + Gemini engine + MongoDB Atlas) configured and verified for single-service Render deployment.

---

## 1. Project Purpose and Scope

**LifeOS** is an AI-powered voice personal assistant built during a 6-hour hackathon.
Tagline: "Your life, one conversation away."

**Core goal:** Convert natural voice commands into real actions — managing tasks, expenses, and reminders through conversational AI.

**Scope constraints:**
- This is a hackathon project. Prefer simple, working implementations over sophisticated abstractions.
- The full stack must be demonstrable within 6 hours of development time.
- Prioritize working features over architectural purity.

---

## 2. Technology Constraints

| Layer | Technology | Version | Status |
|---|---|---|---|
| Frontend framework | React | ^19.3.1 | INSTALLED & VERIFIED |
| Build tool | Vite | ^8.3.5 | INSTALLED & VERIFIED |
| Language | JavaScript (ES modules) | — | IMPLEMENTED & VERIFIED |
| Styling | Tailwind CSS | ^3.4.19 | INSTALLED & CONFIGURED |
| PostCSS | PostCSS + Autoprefixer | ^8.5.32 | INSTALLED & CONFIGURED |
| Routing | React Router DOM | ^7.18.5 | INSTALLED & VERIFIED |
| Icons | Lucide React | ^1.67.0 | INSTALLED & VERIFIED |
| Charts | Recharts | ^3.10.1 | INSTALLED & VERIFIED |
| Backend | Express.js | ^4.21.2 | INSTALLED & CONFIGURED |
| ODM | Mongoose | ^8.8.4 | INSTALLED & VERIFIED |
| AI SDK | @google/genai | ^0.1.1 | INSTALLED & VERIFIED |
| Security | helmet | ^8.0.0 | INSTALLED & CONFIGURED |
| Security | cors | ^2.8.5 | INSTALLED & CONFIGURED |
| Rate limiting | express-rate-limit | ^7.4.1 | INSTALLED & CONFIGURED |
| Env config | dotenv | ^16.4.5 | INSTALLED & VERIFIED |
| Database | MongoDB Atlas | Cloud DB | CONNECTED & VERIFIED |
| AI | Google Gemini API | Official SDK | CONNECTED & VERIFIED |
| Speech-to-text | Browser Web Speech API | Native Browser | IMPLEMENTED & INTEGRATED |
| Text-to-speech | Browser SpeechSynthesis API | Native Browser | IMPLEMENTED & INTEGRATED |

**Verified runtime environment (host machine):**
- Node.js v23.0.0
- npm 10.9.0
- Git 2.46.2

---

## 3. Established Project Facts

1. Git repository initialized; root `.gitignore` properly excludes `.env`, `node_modules`, and build artifacts.
2. Complete dark-mode SaaS UI implemented across 6 routes: `/`, `/assistant`, `/tasks`, `/expenses`, `/reminders`, `/settings`.
3. Reusable UI library established in `client/src/components/common/` (`Button`, `Card`, `Modal`, `Input`, `Select`, `Badge`, `PageHeader`, `EmptyState`, `StatCard`, `LoadingState`, `ErrorState`).
4. Recharts integrated for expense category visualization (`ExpenseChart.jsx`).
5. Native `fetch` API service established at `client/src/services/api.js`.
6. Frontend build verified (`vite build` succeeds with zero errors, output in `dist/`).
7. Backend Express foundation configured (`app.js`, `server.js`, `health.js`), returning `{ "status": "ok" }`.
8. No backend database operations or Gemini calls are faked; frontend uses local UI state until backend routes are implemented.

---

## 4. Conventions (ENFORCED)

### 4.1 Design System & Theme Conventions

- **Theme:** Dark mode only. Deep navy/charcoal background (`bg-dark-950`), card surfaces (`bg-dark-800/60`), border accents (`border-dark-700/50`).
- **Accent:** Indigo / Violet (`#6366f1` / `accent-500`).
- **Typography:** Sans-serif, high contrast (`text-gray-100` headings, `text-gray-400` secondary).
- **Glassmorphism:** Use `.glass-surface` (`bg-dark-800/60 backdrop-blur-sm border border-dark-700/50 rounded-2xl`).
- **Icons:** Lucide React exclusively. Never use raw emoji as UI icons.

### 4.2 Naming Conventions

- **Files and folders:** `kebab-case` for backend/utils; `PascalCase` for React components.
- **React components:** `PascalCase` filenames and exports (e.g., `TaskItem.jsx`).
- **Variables and functions:** `camelCase`.
- **Constants:** `UPPER_SNAKE_CASE`.
- **Database collections:** `lowercase plural` (e.g., `tasks`, `expenses`, `reminders`).
- **API routes:** `/api/<resource>` with standard REST verbs.
- **Environment variables:** `UPPER_SNAKE_CASE` (e.g., `MONGODB_URI`, `GEMINI_API_KEY`).

### 4.3 Separation of Concerns

- Frontend components must never call MongoDB directly.
- Frontend components must never bundle AI API keys.
- All backend calls route through `client/src/services/api.js`.
- Feature components (`features/tasks/`, etc.) handle display and local interaction; page components coordinate state.

### 4.4 Error-Handling & Security

- Never log or display sensitive database connection strings or Gemini API keys.
- Input validation on both client modals and server controllers.
- Consistent error format: `{ "error": { "message": "...", "code": "..." } }`.

---

## 5. Files That Must Not Be Changed Without Approval

| File | Reason |
|---|---|
| `.env` / `server/.env` | Contains secret connection strings |
| `ai/*.md` | Central project brain |
| `package.json` (all) | Workspace scripts and dependencies |
| `client/src/services/api.js` | Central API abstraction |
| `server/config/db.js` | Database connection management |

---

## 6. Review Requirements

Before completing any implementation task:
1. Verify all four `ai/` documentation files are consistent with changes.
2. Update `ai/decisions.md` for any architectural or technology choice.
3. Update `ai/current-state.md` to reflect the new state.
4. Log any new issues in `ai/known-issues.md`.
5. Run `npm run build` to confirm no regressions.
