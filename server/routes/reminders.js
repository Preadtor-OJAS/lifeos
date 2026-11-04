import { Router } from 'express';
import {
  getReminders,
  getReminderById,
  createReminder,
  updateReminder,
  completeReminder,
  deleteReminder,
} from '../controllers/reminder-controller.js';
import { validateObjectIdParam } from '../utils/validate-id.js';

const router = Router();

router.get('/', getReminders);
router.post('/', createReminder);
router.get('/:id', validateObjectIdParam, getReminderById);
router.put('/:id', validateObjectIdParam, updateReminder);
router.patch('/:id/complete', validateObjectIdParam, completeReminder);
router.delete('/:id', validateObjectIdParam, deleteReminder);

export default router;

