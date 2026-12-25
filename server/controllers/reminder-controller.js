import Reminder from '../models/Reminder.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { escapeRegex } from '../utils/escape-regex.js';

/**
 * Helper to parse date and time strings into a unified Date object.
 */
function parseDateTimeInput(dateTime, date, time) {
  if (dateTime) {
    const d = new Date(dateTime);
    return isNaN(d.getTime()) ? null : d;
  }

  if (date) {
    const dateStr = String(date).split('T')[0];
    const timeStr = time ? String(time).trim() : '09:00';
    const combined = new Date(`${dateStr}T${timeStr.length === 5 ? timeStr + ':00' : timeStr}`);
    return isNaN(combined.getTime()) ? null : combined;
  }

  return null;
}

/**
 * List all reminders with optional upcoming/completed filtering.
 */
export async function getReminders(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const { status, search, category } = req.query;
    const filter = { userId };

    if (status && ['upcoming', 'completed'].includes(status.toLowerCase())) {
      filter.status = status.toLowerCase();
    }

    if (category) {
      filter.category = String(category).trim();
    }

    if (search && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    // Sort by dateTime ascending so nearest reminders come first
    const reminders = await Reminder.find(filter).sort({ dateTime: 1, createdAt: -1 });
    return sendSuccess(res, 'Reminders retrieved successfully', reminders);
  } catch (error) {
    next(error);
  }
}

/**
 * Get a single reminder by ID.
 */
export async function getReminderById(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const reminder = await Reminder.findOne({ _id: req.params.id, userId });
    if (!reminder) {
      return sendError(res, 'Reminder not found', 404, 'NOT_FOUND');
    }
    return sendSuccess(res, 'Reminder retrieved successfully', reminder);
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new reminder.
 */
export async function createReminder(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const { title, description, dateTime, date, time, category, status } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return sendError(res, 'Reminder title is required', 400, 'VALIDATION_ERROR');
    }

    const parsedDateTime = parseDateTimeInput(dateTime, date, time);
    if (!parsedDateTime) {
      return sendError(res, 'A valid date and time is required', 400, 'VALIDATION_ERROR');
    }

    const reminderData = {
      userId,
      title: title.trim(),
      dateTime: parsedDateTime,
    };

    if (description !== undefined) reminderData.description = String(description).trim();
    if (category !== undefined) reminderData.category = String(category).trim();

    if (status !== undefined) {
      const s = String(status).toLowerCase().trim();
      if (!['upcoming', 'completed'].includes(s)) {
        return sendError(res, 'Status must be upcoming or completed', 400, 'VALIDATION_ERROR');
      }
      reminderData.status = s;
    }

    const reminder = await Reminder.create(reminderData);
    return sendSuccess(res, 'Reminder created successfully', reminder, 201);
  } catch (error) {
    next(error);
  }
}

/**
 * Update an existing reminder.
 */
export async function updateReminder(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const { title, description, dateTime, date, time, category, status, completed } = req.body;
    const updateData = {};

    if (title !== undefined) {
      if (!title || typeof title !== 'string' || !title.trim()) {
        return sendError(res, 'Reminder title cannot be empty', 400, 'VALIDATION_ERROR');
      }
      updateData.title = title.trim();
    }

    if (description !== undefined) updateData.description = String(description).trim();
    if (category !== undefined) updateData.category = String(category).trim();

    if (dateTime !== undefined || date !== undefined) {
      const parsed = parseDateTimeInput(dateTime, date, time);
      if (!parsed) {
        return sendError(res, 'Invalid date/time format', 400, 'VALIDATION_ERROR');
      }
      updateData.dateTime = parsed;
    }

    if (status !== undefined) {
      const s = String(status).toLowerCase().trim();
      if (!['upcoming', 'completed'].includes(s)) {
        return sendError(res, 'Status must be upcoming or completed', 400, 'VALIDATION_ERROR');
      }
      updateData.status = s;
    } else if (completed !== undefined) {
      updateData.status = completed ? 'completed' : 'upcoming';
    }

    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId },
      { $set: updateData },
      {
        returnDocument: 'after',
        runValidators: true,
      }
    );

    if (!reminder) {
      return sendError(res, 'Reminder not found', 404, 'NOT_FOUND');
    }

    return sendSuccess(res, 'Reminder updated successfully', reminder);
  } catch (error) {
    next(error);
  }
}

/**
 * Mark a reminder as completed or toggle completion.
 * PATCH /api/reminders/:id/complete
 */
export async function completeReminder(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const reminder = await Reminder.findOne({ _id: req.params.id, userId });
    if (!reminder) {
      return sendError(res, 'Reminder not found', 404, 'NOT_FOUND');
    }

    if (req.body && req.body.status) {
      const s = String(req.body.status).toLowerCase().trim();
      if (!['upcoming', 'completed'].includes(s)) {
        return sendError(res, 'Status must be upcoming or completed', 400, 'VALIDATION_ERROR');
      }
      reminder.status = s;
    } else if (req.body && typeof req.body.completed === 'boolean') {
      reminder.status = req.body.completed ? 'completed' : 'upcoming';
    } else {
      reminder.status = reminder.status === 'completed' ? 'upcoming' : 'completed';
    }

    await reminder.save();
    return sendSuccess(res, `Reminder marked as ${reminder.status}`, reminder);
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a reminder by ID.
 */
export async function deleteReminder(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');

    const reminder = await Reminder.findOneAndDelete({ _id: req.params.id, userId });
    if (!reminder) {
      return sendError(res, 'Reminder not found', 404, 'NOT_FOUND');
    }
    return sendSuccess(res, 'Reminder deleted successfully', { id: req.params.id });
  } catch (error) {
    next(error);
  }
}
