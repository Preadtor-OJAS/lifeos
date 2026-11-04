import { Router } from 'express';
import {
  getExpenses,
  getExpenseSummary,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
} from '../controllers/expense-controller.js';
import { validateObjectIdParam } from '../utils/validate-id.js';

const router = Router();

// /summary must be registered before /:id route
router.get('/summary', getExpenseSummary);
router.get('/', getExpenses);
router.post('/', createExpense);
router.get('/:id', validateObjectIdParam, getExpenseById);
router.put('/:id', validateObjectIdParam, updateExpense);
router.delete('/:id', validateObjectIdParam, deleteExpense);

export default router;

