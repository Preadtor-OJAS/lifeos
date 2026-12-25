import Task from '../models/Task.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { escapeRegex } from '../utils/escape-regex.js';

/**
 * List all tasks belonging to the authenticated user.
 */
export async function getTasks(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const { status, priority, search, category } = req.query;
    const filter = { userId };

    if (status && ['pending', 'completed'].includes(status.toLowerCase())) {
      filter.status = status.toLowerCase();
    }

    if (priority && ['low', 'medium', 'high'].includes(priority.toLowerCase())) {
      filter.priority = priority.toLowerCase();
    }

    if (category) {
      filter.category = String(category).trim();
    }

    if (search && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    return sendSuccess(res, 'Tasks retrieved successfully', tasks);
  } catch (error) {
    next(error);
  }
}

/**
 * Get a single task by ID (scoped to owner — returns 404 for another user's ID).
 */
export async function getTaskById(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const task = await Task.findOne({ _id: req.params.id, userId });
    if (!task) {
      return sendError(res, 'Task not found', 404, 'NOT_FOUND');
    }
    return sendSuccess(res, 'Task retrieved successfully', task);
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new task owned by the authenticated user.
 */
export async function createTask(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const { title, description, priority, status, category, dueDate } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return sendError(res, 'Task title is required and cannot be empty', 400, 'VALIDATION_ERROR');
    }

    const taskData = {
      userId,
      title: title.trim(),
    };

    if (description !== undefined) taskData.description = String(description).trim();
    if (priority !== undefined) {
      const p = String(priority).toLowerCase().trim();
      if (!['low', 'medium', 'high'].includes(p)) {
        return sendError(res, 'Priority must be low, medium, or high', 400, 'VALIDATION_ERROR');
      }
      taskData.priority = p;
    }
    if (status !== undefined) {
      const s = String(status).toLowerCase().trim();
      if (!['pending', 'completed'].includes(s)) {
        return sendError(res, 'Status must be pending or completed', 400, 'VALIDATION_ERROR');
      }
      taskData.status = s;
    }
    if (category !== undefined) taskData.category = String(category).trim();
    if (dueDate) {
      const parsedDate = new Date(dueDate);
      if (isNaN(parsedDate.getTime())) {
        return sendError(res, 'Invalid due date format', 400, 'VALIDATION_ERROR');
      }
      taskData.dueDate = parsedDate;
    }

    const task = await Task.create(taskData);
    return sendSuccess(res, 'Task created successfully', task, 201);
  } catch (error) {
    next(error);
  }
}

/**
 * Update an existing task.
 */
export async function updateTask(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const { title, description, priority, status, category, dueDate, completed } = req.body;
    const updateData = {};

    if (title !== undefined) {
      if (!title || typeof title !== 'string' || !title.trim()) {
        return sendError(res, 'Task title cannot be empty', 400, 'VALIDATION_ERROR');
      }
      updateData.title = title.trim();
    }

    if (description !== undefined) updateData.description = String(description).trim();

    if (priority !== undefined) {
      const p = String(priority).toLowerCase().trim();
      if (!['low', 'medium', 'high'].includes(p)) {
        return sendError(res, 'Priority must be low, medium, or high', 400, 'VALIDATION_ERROR');
      }
      updateData.priority = p;
    }

    if (status !== undefined) {
      const s = String(status).toLowerCase().trim();
      if (!['pending', 'completed'].includes(s)) {
        return sendError(res, 'Status must be pending or completed', 400, 'VALIDATION_ERROR');
      }
      updateData.status = s;
    } else if (completed !== undefined) {
      updateData.status = completed ? 'completed' : 'pending';
    }

    if (category !== undefined) updateData.category = String(category).trim();

    if (dueDate !== undefined) {
      if (dueDate === null || dueDate === '') {
        updateData.dueDate = null;
      } else {
        const parsedDate = new Date(dueDate);
        if (isNaN(parsedDate.getTime())) {
          return sendError(res, 'Invalid due date format', 400, 'VALIDATION_ERROR');
        }
        updateData.dueDate = parsedDate;
      }
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId },
      { $set: updateData },
      {
        returnDocument: 'after',
        runValidators: true,
      }
    );

    if (!task) {
      return sendError(res, 'Task not found', 404, 'NOT_FOUND');
    }

    return sendSuccess(res, 'Task updated successfully', task);
  } catch (error) {
    next(error);
  }
}

/**
 * Toggle or mark task completion.
 * PATCH /api/tasks/:id/complete
 */
export async function toggleTaskComplete(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const task = await Task.findOne({ _id: req.params.id, userId });
    if (!task) {
      return sendError(res, 'Task not found', 404, 'NOT_FOUND');
    }

    if (req.body && req.body.status) {
      const s = String(req.body.status).toLowerCase().trim();
      if (!['pending', 'completed'].includes(s)) {
        return sendError(res, 'Status must be pending or completed', 400, 'VALIDATION_ERROR');
      }
      task.status = s;
    } else if (req.body && typeof req.body.completed === 'boolean') {
      task.status = req.body.completed ? 'completed' : 'pending';
    } else {
      // Toggle
      task.status = task.status === 'completed' ? 'pending' : 'completed';
    }

    await task.save();
    return sendSuccess(res, `Task marked as ${task.status}`, task);
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a task by ID.
 */
export async function deleteTask(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const task = await Task.findOneAndDelete({ _id: req.params.id, userId });
    if (!task) {
      return sendError(res, 'Task not found', 404, 'NOT_FOUND');
    }
    return sendSuccess(res, 'Task deleted successfully', { id: req.params.id });
  } catch (error) {
    next(error);
  }
}
