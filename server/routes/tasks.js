import { Router } from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  toggleTaskComplete,
  deleteTask,
} from '../controllers/task-controller.js';
import { validateObjectIdParam } from '../utils/validate-id.js';

const router = Router();

router.get('/', getTasks);
router.post('/', createTask);
router.get('/:id', validateObjectIdParam, getTaskById);
router.put('/:id', validateObjectIdParam, updateTask);
router.patch('/:id/complete', validateObjectIdParam, toggleTaskComplete);
router.delete('/:id', validateObjectIdParam, deleteTask);

export default router;

