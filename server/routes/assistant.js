import { Router } from 'express';
import {
  handleAssistantMessage,
  handleAssistantConfirm,
} from '../controllers/assistant-controller.js';

const router = Router();

router.post('/message', handleAssistantMessage);
router.post('/confirm', handleAssistantConfirm);

export default router;

