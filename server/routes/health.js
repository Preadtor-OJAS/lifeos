import { Router } from 'express';

const router = Router();

/**
 * GET /api/health
 * Returns server status and uptime.
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

export default router;
