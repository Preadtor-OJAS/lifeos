import './config/env.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import { clerkMiddleware } from '@clerk/express';
import healthRoutes from './routes/health.js';
import taskRoutes from './routes/tasks.js';
import expenseRoutes from './routes/expenses.js';
import reminderRoutes from './routes/reminders.js';
import assistantRoutes from './routes/assistant.js';
import { requireApiAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/error-handler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../client/dist');

const app = express();

// ---------------------------------------------------------------------------
// Security middleware
// ---------------------------------------------------------------------------
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);

app.use(
  cors({
    origin: process.env.CLIENT_URL || true,
    credentials: true,
  })
);

// ---------------------------------------------------------------------------
// Rate limiting (applied to /api routes)
// ---------------------------------------------------------------------------
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,                  // limit each IP to 300 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
    error: {
      message: 'Too many requests. Please try again later.',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  },
});

app.use('/api', limiter);

// ---------------------------------------------------------------------------
// Body parsing
// ---------------------------------------------------------------------------
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ---------------------------------------------------------------------------
// Static file serving for client production build
// ---------------------------------------------------------------------------
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
}

// ---------------------------------------------------------------------------
// API Routes
// ---------------------------------------------------------------------------
// Public health endpoint (used by uptime & Render checks)
app.use('/api', healthRoutes);

// Attach Clerk session context and protect domain API routes (fail closed if misconfigured)
if (process.env.CLERK_SECRET_KEY) {
  app.use('/api', clerkMiddleware());
  app.use('/api/tasks', requireApiAuth, taskRoutes);
  app.use('/api/expenses', requireApiAuth, expenseRoutes);
  app.use('/api/reminders', requireApiAuth, reminderRoutes);
  app.use('/api/assistant', requireApiAuth, assistantRoutes);
} else {
  const authNotConfigured = (_req, res) =>
    res.status(503).json({
      success: false,
      message: 'Authentication service is not configured on the server.',
      error: {
        message: 'CLERK_SECRET_KEY is missing',
        code: 'AUTH_NOT_CONFIGURED',
      },
    });
  app.use('/api/tasks', authNotConfigured);
  app.use('/api/expenses', authNotConfigured);
  app.use('/api/reminders', authNotConfigured);
  app.use('/api/assistant', authNotConfigured);
}

// Catch-all 404 handler for unmatched /api routes (returns JSON, never HTML)
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Not found: ${req.method} ${req.originalUrl}`,
    error: {
      message: `Not found: ${req.method} ${req.originalUrl}`,
      code: 'NOT_FOUND',
    },
  });
});

// ---------------------------------------------------------------------------
// SPA Fallback: serve index.html for any client GET request
// ---------------------------------------------------------------------------
if (fs.existsSync(clientDistPath)) {
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(clientDistPath, 'index.html'));
    }
    next();
  });
}

// ---------------------------------------------------------------------------
// Error handling
// ---------------------------------------------------------------------------
app.use(notFound);
app.use(errorHandler);

export default app;
