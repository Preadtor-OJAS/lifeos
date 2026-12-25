import Expense from '../models/Expense.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { escapeRegex } from '../utils/escape-regex.js';

/**
 * List all expenses belonging to the authenticated user.
 */
export async function getExpenses(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const { category, search, startDate, endDate } = req.query;
    const filter = { userId };

    if (category && category.trim() && category.toLowerCase() !== 'all') {
      filter.category = String(category).trim();
    }

    if (search && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        const start = new Date(startDate);
        if (!isNaN(start.getTime())) filter.date.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        if (!isNaN(end.getTime())) {
          // Set to end of day if only date supplied
          end.setHours(23, 59, 59, 999);
          filter.date.$lte = end;
        }
      }
    }

    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });
    return sendSuccess(res, 'Expenses retrieved successfully', expenses);
  } catch (error) {
    next(error);
  }
}

/**
 * Get spending summary metrics: total, average, category breakdown, and count.
 * GET /api/expenses/summary
 */
export async function getExpenseSummary(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const summaryAggregation = await Expense.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: null,
          totalSpending: { $sum: '$amount' },
          averageExpense: { $avg: '$amount' },
          totalCount: { $sum: 1 },
        },
      },
    ]);

    const categoryAggregation = await Expense.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { total: -1 },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          total: { $round: ['$total', 2] },
          count: 1,
        },
      },
    ]);

    const stats = summaryAggregation[0] || {
      totalSpending: 0,
      averageExpense: 0,
      totalCount: 0,
    };

    const summaryData = {
      totalSpending: Math.round(stats.totalSpending * 100) / 100,
      averageExpense: Math.round(stats.averageExpense * 100) / 100,
      totalCount: stats.totalCount,
      categories: categoryAggregation,
    };

    return sendSuccess(res, 'Expense summary calculated successfully', summaryData);
  } catch (error) {
    next(error);
  }
}

/**
 * Get a single expense by ID.
 */
export async function getExpenseById(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const expense = await Expense.findOne({ _id: req.params.id, userId });
    if (!expense) {
      return sendError(res, 'Expense not found', 404, 'NOT_FOUND');
    }
    return sendSuccess(res, 'Expense retrieved successfully', expense);
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new expense record.
 */
export async function createExpense(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const { title, amount, category, date, description } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return sendError(res, 'Expense title is required', 400, 'VALIDATION_ERROR');
    }

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return sendError(res, 'Amount must be a positive number greater than zero', 400, 'VALIDATION_ERROR');
    }

    if (!category || typeof category !== 'string' || !category.trim()) {
      return sendError(res, 'Category is required', 400, 'VALIDATION_ERROR');
    }

    const expenseData = {
      userId,
      title: title.trim(),
      amount: Math.round(numericAmount * 100) / 100,
      category: category.trim(),
    };

    if (date) {
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return sendError(res, 'Invalid date format', 400, 'VALIDATION_ERROR');
      }
      expenseData.date = parsedDate;
    }

    if (description !== undefined) {
      expenseData.description = String(description).trim();
    }

    const expense = await Expense.create(expenseData);
    return sendSuccess(res, 'Expense created successfully', expense, 201);
  } catch (error) {
    next(error);
  }
}

/**
 * Update an existing expense.
 */
export async function updateExpense(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const { title, amount, category, date, description } = req.body;
    const updateData = {};

    if (title !== undefined) {
      if (!title || typeof title !== 'string' || !title.trim()) {
        return sendError(res, 'Expense title cannot be empty', 400, 'VALIDATION_ERROR');
      }
      updateData.title = title.trim();
    }

    if (amount !== undefined) {
      const numericAmount = Number(amount);
      if (isNaN(numericAmount) || numericAmount <= 0) {
        return sendError(res, 'Amount must be a positive number greater than zero', 400, 'VALIDATION_ERROR');
      }
      updateData.amount = Math.round(numericAmount * 100) / 100;
    }

    if (category !== undefined) {
      if (!category || typeof category !== 'string' || !category.trim()) {
        return sendError(res, 'Category cannot be empty', 400, 'VALIDATION_ERROR');
      }
      updateData.category = category.trim();
    }

    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return sendError(res, 'Invalid date format', 400, 'VALIDATION_ERROR');
      }
      updateData.date = parsedDate;
    }

    if (description !== undefined) {
      updateData.description = String(description).trim();
    }

    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId },
      { $set: updateData },
      {
        returnDocument: 'after',
        runValidators: true,
      }
    );

    if (!expense) {
      return sendError(res, 'Expense not found', 404, 'NOT_FOUND');
    }

    return sendSuccess(res, 'Expense updated successfully', expense);
  } catch (error) {
    next(error);
  }
}

/**
 * Delete an expense by ID.
 */
export async function deleteExpense(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId });
    if (!expense) {
      return sendError(res, 'Expense not found', 404, 'NOT_FOUND');
    }
    return sendSuccess(res, 'Expense deleted successfully', { id: req.params.id });
  } catch (error) {
    next(error);
  }
}
