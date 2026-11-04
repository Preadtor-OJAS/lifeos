# LifeOS

AI-powered voice personal assistant that converts natural voice commands into real actions.

Built for a 6-hour hackathon.

## Tech Stack

- **Frontend:** React + Vite, Tailwind CSS, Lucide React, Recharts
- **Backend:** Node.js + Express.js
- **Database:** MongoDB Atlas + Mongoose
- **AI:** Google Gemini API (`@google/genai`)
- **Voice:** Browser Web Speech API + SpeechSynthesis API

## Getting Started

### Prerequisites

- Node.js v23+
- npm 10+
- MongoDB Atlas account with a configured cluster
- Google Gemini API key

### Setup

```bash
# Install all dependencies (root, client, server)
npm install

# Copy environment templates
cp server/.env.example server/.env
# Then edit server/.env with your actual credentials

# Start both frontend and backend in development mode
npm run dev
```

### Environment Variables

**Server (`server/.env`):**

| Variable | Description |
|---|---|
| `PORT` | Express server port (default: 5000) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `GEMINI_API_KEY` | Google Gemini API key |
| `CLIENT_URL` | Frontend URL for CORS (default: http://localhost:5173) |

**Client (`client/.env`):**

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | API base URL (default: /api) |

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start frontend and backend concurrently |
| `npm run dev:client` | Start frontend only |
| `npm run dev:server` | Start backend only |
| `npm run build` | Build frontend for production |

## Project Structure

```
├── ai/          # AI agent documentation
├── client/      # React + Vite frontend
├── server/      # Node.js + Express backend
├── .gitignore
└── README.md
```

