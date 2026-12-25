import Task from '../models/Task.js';
import Expense from '../models/Expense.js';
import Reminder from '../models/Reminder.js';
import { ALLOWED_INTENTS } from './gemini-service.js';
import { isValidObjectId } from '../utils/validate-id.js';
import { escapeRegex } from '../utils/escape-regex.js';
import { parseDateTime, extractReminderTitle, formatDateTimeKolkata } from '../utils/date-parser.js';

/**
 * Format currency in Indian Rupees.
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}



/**
 * Validates and executes an AI-proposed action against the database.
 * Never executes raw AI-generated queries.
 *
 * @param {object} proposal - Structured intent from Gemini
 * @returns {Promise<object>} Action execution result and user reply
 */
export async function executeAction(proposal, userMessage = '', userId = null) {
  if (!userId || typeof userId !== 'string' || !userId.trim()) {
    throw new Error('Authenticated userId is required to execute assistant actions.');
  }

  const { intent, parameters = {}, needsClarification, clarificationQuestion, requiresConfirmation, confirmationMessage, reply } = proposal;

  // 1. Strict intent allowlist validation
  if (!ALLOWED_INTENTS.includes(intent)) {
    return {
      intent: 'unknown',
      action: 'unsupported',
      reply: "I'm sorry, I don't know how to handle that request yet. I can manage tasks, track expenses, and set reminders.",
      result: null,
    };
  }

  // 2. Handle clarification requests
  if (needsClarification) {
    // Override if create_reminder and userMessage already contains full date/time
    if (intent === 'create_reminder' && userMessage) {
      const dt = parseDateTime(userMessage);
      if (dt && dt.isComplete && dt.dateObj) {
        parameters.reminderDateTime = dt.isoString;
        if (!parameters.reminderTitle) {
          parameters.reminderTitle = extractReminderTitle(userMessage);
        }
        // Proceed without returning early!
      } else {
        const titleHint = parameters.reminderTitle || extractReminderTitle(userMessage);
        const question = dt && dt.hasDate && !dt.hasTime
          ? `What time would you like to be reminded to ${titleHint || 'do this'}?`
          : clarificationQuestion || `When and what time would you like to be reminded to ${titleHint || 'do this'}?`;

        return {
          intent,
          needsClarification: true,
          clarificationQuestion: question,
          reply: question,
          result: null,
          pendingAction: {
            intent: 'create_reminder',
            parameters: {
              reminderTitle: titleHint,
              reminderDateTime: dt && dt.hasDate ? dt.isoString : null,
            },
            missingFields: dt && dt.hasDate ? ['time'] : ['reminderDateTime'],
          },
        };
      }
    } else {
      return {
        intent,
        needsClarification: true,
        clarificationQuestion: clarificationQuestion || reply || 'Could you please provide more details?',
        reply: clarificationQuestion || reply || 'Could you please provide more details?',
        result: null,
      };
    }
  }

  // 3. Handle confirmation-required actions (e.g., delete_task)
  if (requiresConfirmation || intent === 'delete_task') {
    const titleQuery = parameters.taskTitle || parameters.searchQuery;
    if (!titleQuery) {
      return {
        intent: 'delete_task',
        needsClarification: true,
        clarificationQuestion: 'Which task would you like me to delete?',
        reply: 'Which task would you like me to delete?',
        result: null,
      };
    }

    // Find candidate task owned by THIS user only (never leak other users' tasks)
    const candidate = await Task.findOne({
      userId,
      title: { $regex: escapeRegex(titleQuery.trim()), $options: 'i' },
    }).sort({ createdAt: -1 });

    if (!candidate) {
      return {
        intent: 'delete_task',
        requiresConfirmation: false,
        reply: `I couldn't find any task matching "${titleQuery}" to delete.`,
        result: null,
      };
    }

    return {
      intent: 'delete_task',
      requiresConfirmation: true,
      confirmationMessage: confirmationMessage || `Are you sure you want to delete the task: "${candidate.title}"?`,
      reply: `Are you sure you want to delete the task "${candidate.title}"? Please confirm.`,
      targetId: candidate._id.toString(),
      task: {
        id: candidate._id.toString(),
        title: candidate.title,
        priority: candidate.priority,
        status: candidate.status,
      },
    };
  }

  // 4. Action Execution
  switch (intent) {
    // -------------------------------------------------------------------------
    // TASKS
    // -------------------------------------------------------------------------
    case 'create_task': {
      const title = parameters.taskTitle || parameters.searchQuery;
      if (!title || typeof title !== 'string' || !title.trim()) {
        return {
          intent: 'create_task',
          needsClarification: true,
          clarificationQuestion: 'What should be the title of this task?',
          reply: 'What should be the title of this task?',
          result: null,
        };
      }

      const taskData = {
        userId,
        title: title.trim().slice(0, 200),
        description: parameters.taskDescription ? String(parameters.taskDescription).trim() : '',
        priority: ['low', 'medium', 'high'].includes(parameters.taskPriority) ? parameters.taskPriority : 'medium',
        category: parameters.taskCategory ? String(parameters.taskCategory).trim() : 'General',
      };

      if (parameters.taskDueDate) {
        const d = new Date(parameters.taskDueDate);
        if (!isNaN(d.getTime())) taskData.dueDate = d;
      }

      const created = await Task.create(taskData);
      const friendlyReply = reply || `I've added the task "${created.title}".`;

      return {
        intent: 'create_task',
        action: 'create_task',
        reply: friendlyReply,
        result: created,
      };
    }

    case 'list_tasks': {
      const filter = { userId };
      const statusParam = parameters.filterStatus;
      if (statusParam && ['pending', 'completed'].includes(statusParam.toLowerCase())) {
        filter.status = statusParam.toLowerCase();
      } else {
        // By default show pending tasks if user says "what are my tasks"
        filter.status = 'pending';
      }

      if (parameters.filterPriority && ['low', 'medium', 'high'].includes(parameters.filterPriority.toLowerCase())) {
        filter.priority = parameters.filterPriority.toLowerCase();
      }

      if (parameters.searchQuery && parameters.searchQuery.trim()) {
        filter.title = { $regex: escapeRegex(parameters.searchQuery.trim()), $options: 'i' };
      }

      const tasks = await Task.find(filter).sort({ priority: -1, createdAt: -1 }).limit(10);

      let spokenReply;
      if (tasks.length === 0) {
        spokenReply = filter.status === 'pending'
          ? "You don't have any pending tasks right now. Great job!"
          : 'No tasks found matching your request.';
      } else {
        const titles = tasks.slice(0, 3).map((t) => t.title).join(', ');
        spokenReply = `You have ${tasks.length} ${filter.status} task${tasks.length > 1 ? 's' : ''}: ${titles}${tasks.length > 3 ? ' and more.' : '.'}`;
      }

      return {
        intent: 'list_tasks',
        action: 'list_tasks',
        reply: reply || spokenReply,
        result: tasks,
      };
    }

    case 'complete_task': {
      const query = parameters.taskTitle || parameters.searchQuery;
      if (!query || !query.trim()) {
        return {
          intent: 'complete_task',
          needsClarification: true,
          clarificationQuestion: 'Which task would you like to mark as completed?',
          reply: 'Which task would you like to mark as completed?',
          result: null,
        };
      }

      // Try finding pending task owned by THIS user first
      let task = await Task.findOne({
        userId,
        title: { $regex: escapeRegex(query.trim()), $options: 'i' },
        status: 'pending',
      }).sort({ createdAt: -1 });

      if (!task) {
        // Fallback to any task owned by THIS user matching
        task = await Task.findOne({
          userId,
          title: { $regex: escapeRegex(query.trim()), $options: 'i' },
        });
      }

      if (!task) {
        return {
          intent: 'complete_task',
          action: 'complete_task',
          reply: `I couldn't find an open task matching "${query}".`,
          result: null,
        };
      }

      task.status = 'completed';
      await task.save();

      return {
        intent: 'complete_task',
        action: 'complete_task',
        reply: reply || `I've marked the task "${task.title}" as completed.`,
        result: task,
      };
    }

    // -------------------------------------------------------------------------
    // EXPENSES
    // -------------------------------------------------------------------------
    case 'create_expense': {
      let title = parameters.expenseTitle || parameters.searchQuery;
      let amount = Number(parameters.expenseAmount);

      if ((isNaN(amount) || amount <= 0) && userMessage) {
        const amtMatch = userMessage.match(/(?:rs\.?|inr|₹|\$)\s*(\d+(?:\.\d{1,2})?)|(\d+(?:\.\d{1,2})?)\s*(?:rs\.?|inr|₹|rupees?|bucks|dollars?)/i);
        if (amtMatch) {
          const parsedVal = parseFloat(amtMatch[1] || amtMatch[2]);
          if (!isNaN(parsedVal) && parsedVal > 0) amount = parsedVal;
        }
      }

      if (!title || typeof title !== 'string' || !title.trim()) {
        return {
          intent: 'create_expense',
          needsClarification: true,
          clarificationQuestion: 'What did you spend this money on?',
          reply: 'What did you spend this money on?',
          result: null,
        };
      }

      if (isNaN(amount) || amount <= 0) {
        return {
          intent: 'create_expense',
          needsClarification: true,
          clarificationQuestion: `How much did you spend on ${title}?`,
          reply: `How much did you spend on ${title}?`,
          result: null,
        };
      }

      const category = parameters.expenseCategory && parameters.expenseCategory.trim()
        ? parameters.expenseCategory.trim()
        : 'Other';

      const expenseData = {
        userId,
        title: title.trim(),
        amount: Math.round(amount * 100) / 100,
        category,
      };

      if (parameters.expenseDate) {
        const d = new Date(parameters.expenseDate);
        if (!isNaN(d.getTime())) expenseData.date = d;
      }

      if (parameters.expenseDescription) {
        expenseData.description = String(parameters.expenseDescription).trim();
      }

      const created = await Expense.create(expenseData);
      const friendlyReply = reply || `I've recorded an expense of ${formatCurrency(created.amount)} for ${created.title} under ${created.category}.`;

      return {
        intent: 'create_expense',
        action: 'create_expense',
        reply: friendlyReply,
        result: created,
      };
    }

    case 'list_expenses': {
      const filter = { userId };
      if (parameters.filterCategory && parameters.filterCategory.toLowerCase() !== 'all') {
        filter.category = parameters.filterCategory.trim();
      }

      if (parameters.searchQuery && parameters.searchQuery.trim()) {
        filter.title = { $regex: escapeRegex(parameters.searchQuery.trim()), $options: 'i' };
      }

      const expenses = await Expense.find(filter).sort({ date: -1 }).limit(10);
      let spokenReply;
      if (expenses.length === 0) {
        spokenReply = 'No expenses found matching your query.';
      } else {
        const total = expenses.reduce((acc, curr) => acc + curr.amount, 0);
        spokenReply = `Found ${expenses.length} recent expenses totaling ${formatCurrency(total)}.`;
      }

      return {
        intent: 'list_expenses',
        action: 'list_expenses',
        reply: reply || spokenReply,
        result: expenses,
      };
    }

    case 'get_expense_summary': {
      const filter = { userId };
      if (parameters.startDate || parameters.endDate) {
        filter.date = {};
        if (parameters.startDate) {
          const s = new Date(parameters.startDate);
          if (!isNaN(s.getTime())) filter.date.$gte = s;
        }
        if (parameters.endDate) {
          const e = new Date(parameters.endDate);
          if (!isNaN(e.getTime())) {
            e.setHours(23, 59, 59, 999);
            filter.date.$lte = e;
          }
        }
      }

      const matchStage = [{ $match: filter }];

      const totals = await Expense.aggregate([
        ...matchStage,
        {
          $group: {
            _id: null,
            totalSpending: { $sum: '$amount' },
            averageExpense: { $avg: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]);

      const categoryTotals = await Expense.aggregate([
        ...matchStage,
        {
          $group: {
            _id: '$category',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
        {
          $project: {
            _id: 0,
            category: '$_id',
            total: { $round: ['$total', 2] },
            count: 1,
          },
        },
      ]);

      const stats = totals[0] || { totalSpending: 0, averageExpense: 0, count: 0 };
      const summaryData = {
        totalSpending: Math.round(stats.totalSpending * 100) / 100,
        averageExpense: Math.round(stats.averageExpense * 100) / 100,
        totalCount: stats.count,
        categories: categoryTotals,
      };

      const topCategory = categoryTotals[0];
      const spokenReply = stats.count > 0
        ? `Your total recorded spending is ${formatCurrency(summaryData.totalSpending)} across ${stats.count} transactions${topCategory ? `, with the highest in ${topCategory.category} (${formatCurrency(topCategory.total)})` : ''}.`
        : 'You have not recorded any expenses yet.';

      return {
        intent: 'get_expense_summary',
        action: 'get_expense_summary',
        reply: spokenReply,
        result: summaryData,
      };
    }

    // -------------------------------------------------------------------------
    // REMINDERS
    // -------------------------------------------------------------------------
    case 'create_reminder': {
      let title = parameters.reminderTitle || parameters.searchQuery;
      if (!title || typeof title !== 'string' || !title.trim()) {
        title = extractReminderTitle(userMessage);
      }

      let reminderDate = null;
      if (parameters.reminderDateTime) {
        const d = new Date(parameters.reminderDateTime);
        if (!isNaN(d.getTime())) reminderDate = d;
      }
      if (!reminderDate && userMessage) {
        const dt = parseDateTime(userMessage);
        if (dt && dt.dateObj) {
          reminderDate = dt.dateObj;
        }
      }

      if (!title || typeof title !== 'string' || !title.trim()) {
        return {
          intent: 'create_reminder',
          needsClarification: true,
          clarificationQuestion: 'What would you like to be reminded about?',
          reply: 'What would you like to be reminded about?',
          result: null,
          pendingAction: {
            intent: 'create_reminder',
            parameters: { reminderDateTime: reminderDate ? reminderDate.toISOString() : null },
            missingFields: ['reminderTitle'],
          },
        };
      }

      if (!reminderDate) {
        const dt = userMessage ? parseDateTime(userMessage) : null;
        const question = dt && dt.hasDate && !dt.hasTime
          ? `What time would you like to be reminded to ${title.trim()}?`
          : `When and what time would you like to be reminded to ${title.trim()}?`;

        return {
          intent: 'create_reminder',
          needsClarification: true,
          clarificationQuestion: question,
          reply: question,
          result: null,
          pendingAction: {
            intent: 'create_reminder',
            parameters: {
              reminderTitle: title.trim(),
              reminderDateTime: dt && dt.hasDate ? dt.isoString : null,
            },
            missingFields: dt && dt.hasDate ? ['time'] : ['reminderDateTime'],
          },
        };
      }

      const reminder = await Reminder.create({
        userId,
        title: title.trim(),
        dateTime: reminderDate,
        category: parameters.reminderCategory ? String(parameters.reminderCategory).trim() : 'Personal',
        description: parameters.reminderDescription ? String(parameters.reminderDescription).trim() : '',
      });

      const formatted = formatDateTimeKolkata(reminderDate);
      const friendlyReply = reply || `I've scheduled a reminder for "${reminder.title}" on ${formatted}.`;

      return {
        intent: 'create_reminder',
        action: 'create_reminder',
        reply: friendlyReply,
        result: reminder,
        pendingAction: null,
      };
    }

    case 'list_reminders': {
      const filter = { userId };
      const status = parameters.filterStatus;
      if (status && ['upcoming', 'completed'].includes(status.toLowerCase())) {
        filter.status = status.toLowerCase();
      } else {
        filter.status = 'upcoming';
      }

      const reminders = await Reminder.find(filter).sort({ dateTime: 1 }).limit(10);
      let spokenReply;
      if (reminders.length === 0) {
        spokenReply = filter.status === 'upcoming'
          ? "You don't have any upcoming reminders scheduled."
          : 'No completed reminders found.';
      } else {
        const next = reminders[0];
        spokenReply = `You have ${reminders.length} upcoming reminder${reminders.length > 1 ? 's' : ''}. Next is "${next.title}" on ${formatDateTimeKolkata(next.dateTime)}.`;
      }

      return {
        intent: 'list_reminders',
        action: 'list_reminders',
        reply: reply || spokenReply,
        result: reminders,
      };
    }

    case 'complete_reminder': {
      const query = parameters.reminderTitle || parameters.searchQuery;
      if (!query || !query.trim()) {
        return {
          intent: 'complete_reminder',
          needsClarification: true,
          clarificationQuestion: 'Which reminder would you like to mark as completed?',
          reply: 'Which reminder would you like to mark as completed?',
          result: null,
        };
      }

      const reminder = await Reminder.findOne({
        userId,
        title: { $regex: escapeRegex(query.trim()), $options: 'i' },
        status: 'upcoming',
      }).sort({ dateTime: 1 });

      if (!reminder) {
        return {
          intent: 'complete_reminder',
          action: 'complete_reminder',
          reply: `I couldn't find an upcoming reminder matching "${query}".`,
          result: null,
        };
      }

      reminder.status = 'completed';
      await reminder.save();

      return {
        intent: 'complete_reminder',
        action: 'complete_reminder',
        reply: reply || `I've marked the reminder "${reminder.title}" as completed.`,
        result: reminder,
      };
    }

    // -------------------------------------------------------------------------
    // UNKNOWN / FALLBACK
    // -------------------------------------------------------------------------
    default:
      return {
        intent: 'unknown',
        action: 'unsupported',
        reply: "I'm LifeOS! I can help you add tasks, record expenses, or set reminders. For example, say 'Add 500 rupees for groceries' or 'Remind me to study at 8 PM'.",
        result: null,
      };
  }
}

/**
 * Executes an explicitly confirmed destructive action.
 *
 * @param {object} params
 * @param {string} params.action - e.g. 'delete_task'
 * @param {string} params.targetId - MongoDB ObjectId of target
 * @param {boolean} params.confirmed - User confirmation
 */
export async function executeConfirmedAction({ action, targetId, confirmed, userId }) {
  if (!userId || typeof userId !== 'string' || !userId.trim()) {
    return {
      success: false,
      message: 'Authentication required.',
      statusCode: 401,
    };
  }

  if (action !== 'delete_task') {
    return {
      success: false,
      message: `Action "${action}" does not support confirmation execution.`,
      statusCode: 400,
    };
  }

  if (!confirmed) {
    return {
      success: true,
      message: 'Action was cancelled by user.',
      data: { cancelled: true, action },
      statusCode: 200,
    };
  }

  if (!targetId || !isValidObjectId(targetId)) {
    return {
      success: false,
      message: 'Invalid target ID for confirmation.',
      statusCode: 400,
    };
  }

  const deleted = await Task.findOneAndDelete({ _id: targetId, userId });
  if (!deleted) {
    return {
      success: false,
      message: 'Task not found or already deleted.',
      statusCode: 404,
    };
  }

  return {
    success: true,
    message: `Task "${deleted.title}" has been deleted.`,
    data: {
      deleted: true,
      action: 'delete_task',
      task: { id: deleted._id.toString(), title: deleted.title },
    },
    statusCode: 200,
  };
}

export default { executeAction, executeConfirmedAction };

