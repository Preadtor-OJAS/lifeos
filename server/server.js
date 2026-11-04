import './config/env.js';
import app from './app.js';
import { connectDB } from './config/db.js';
import { initGemini } from './services/gemini-service.js';

const PORT = process.env.PORT || 5000;

async function start() {
  // Initialize Gemini client (does not connect or make API calls)
  initGemini();

  // Connect to MongoDB Atlas
  await connectDB();

  // Start the Express server
  app.listen(PORT, () => {
    console.log(`[Server] LifeOS API running on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error('[Server] Failed to start:', error.message);
  process.exit(1);
});

