import { parseUserIntent } from '../services/gemini-service.js';
import { executeAction, executeConfirmedAction } from '../services/action-executor.js';
import { sendSuccess, sendError } from '../utils/response.js';
import Reminder from '../models/Reminder.js';
import { parseDateTime, formatDateTimeKolkata, extractReminderTitle } from '../utils/date-parser.js';

// In-memory store for pending conversational actions (10 minute TTL)
const pendingActionCache = new Map();
const PENDING_TTL_MS = 10 * 60 * 1000;

function getUserCacheKey(userId) {
  return `user:${userId}`;
}

function getActivePendingAction(userId, clientPendingAction) {
  if (clientPendingAction && typeof clientPendingAction === 'object' && clientPendingAction.intent) {
    return clientPendingAction;
  }
  const key = getUserCacheKey(userId);
  const cached = pendingActionCache.get(key);
  if (cached && Date.now() - cached.timestamp < PENDING_TTL_MS) {
    return cached.action;
  }
  return null;
}

function savePendingAction(userId, action) {
  const key = getUserCacheKey(userId);
  if (!action) {
    pendingActionCache.delete(key);
  } else {
    pendingActionCache.set(key, { action, timestamp: Date.now() });
  }
}

/**
 * Handle natural language message sent to the assistant.
 * POST /api/assistant/message
 */
export async function handleAssistantMessage(req, res, next) {
  const reqStart = performance.now();
  try {
    const userId = req.userId;
    if (!userId) {
      return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
    }

    const { message, pendingAction: clientPendingAction } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return sendError(res, 'A non-empty message string is required', 400, 'VALIDATION_ERROR');
    }

    const trimmedMsg = message.trim();
    const activePending = getActivePendingAction(userId, clientPendingAction);

    // -------------------------------------------------------------------------
    // 1. Check for cancellation of pending clarification
    // -------------------------------------------------------------------------
    if (activePending && /^(?:cancel|never\s*mind|stop|forget\s*it|abort|no\s*thanks|don't|dont)\b/i.test(trimmedMsg)) {
      savePendingAction(userId, null);
      const totalMs = Math.round(performance.now() - reqStart);
      return sendSuccess(res, 'Action cancelled', {
        intent: activePending.intent,
        action: 'cancelled',
        reply: 'Cancelled the previous request. How else can I help you?',
        pendingAction: null,
        timing: { geminiMs: 0, dbMs: 0, totalMs },
      }, 200);
    }

    // -------------------------------------------------------------------------
    // 2. Check if this is a follow-up to a pending create_reminder
    // -------------------------------------------------------------------------
    if (activePending && activePending.intent === 'create_reminder') {
      const dt = parseDateTime(trimmedMsg);

      // If the message contains date or time information, merge it!
      if (dt && dt.dateObj) {
        if (dt.isComplete) {
          const dbStart = performance.now();
          const title = activePending.parameters?.reminderTitle || extractReminderTitle(trimmedMsg) || 'Reminder';
          const reminder = await Reminder.create({
            userId,
            title: title.trim(),
            dateTime: dt.dateObj,
            category: activePending.parameters?.reminderCategory || 'Personal',
            description: activePending.parameters?.reminderDescription || '',
          });
          const dbMs = Math.round(performance.now() - dbStart);
          const totalMs = Math.round(performance.now() - reqStart);

          savePendingAction(userId, null);
          const formatted = formatDateTimeKolkata(dt.dateObj);
          const reply = `I've scheduled a reminder for "${reminder.title}" on ${formatted}.`;
          console.log(`[Perf] Follow-up Reminder: Total: ${totalMs}ms | Gemini: 0ms | DB: ${dbMs}ms`);

          return sendSuccess(res, 'Reminder created successfully', {
            intent: 'create_reminder',
            action: 'create_reminder',
            reply,
            result: reminder,
            pendingAction: null,
            timing: { geminiMs: 0, dbMs, totalMs },
          }, 200);
        } else if (dt.hasDate && !dt.hasTime) {
          // Date provided, but time is still needed
          const updatedPending = {
            ...activePending,
            parameters: {
              ...activePending.parameters,
              tempDateObj: dt.dateObj.toISOString(),
            },
            missingFields: ['time'],
          };
          savePendingAction(userId, updatedPending);
          const title = updatedPending.parameters?.reminderTitle || 'this';
          const reply = `What time would you like to be reminded to ${title}?`;
          const totalMs = Math.round(performance.now() - reqStart);

          return sendSuccess(res, 'More information is required', {
            intent: 'create_reminder',
            needsClarification: true,
            clarificationQuestion: reply,
            reply,
            pendingAction: updatedPending,
            timing: { geminiMs: 0, dbMs: 0, totalMs },
          }, 200);
        }
      }
    }

    // -------------------------------------------------------------------------
    // 3. Parse intent via Gemini (or pre-parse create_reminder if explicit)
    // -------------------------------------------------------------------------
    let proposal;
    let aiMs = 0;
    try {
      const aiStart = performance.now();
      proposal = await parseUserIntent(trimmedMsg);
      aiMs = Math.round(performance.now() - aiStart);
    } catch (aiError) {
      console.error('[Assistant] Gemini parse failure:', aiError.message);

      if (aiError.message.includes('API key') || aiError.message.includes('GEMINI_API_KEY')) {
        return sendError(
          res,
          'Gemini AI service is not properly configured. Check your GEMINI_API_KEY in server/.env.',
          503,
          'AI_SERVICE_UNAVAILABLE'
        );
      }

      if (aiError.message.includes('429') || aiError.message.includes('quota')) {
        return sendError(
          res,
          'AI rate limit reached. Please wait a moment and try again.',
          429,
          'RATE_LIMIT_EXCEEDED'
        );
      }

      return sendError(
        res,
        'Could not interpret your request at this time. Please try again.',
        500,
        'AI_PROCESSING_ERROR'
      );
    }

    // -------------------------------------------------------------------------
    // 4. Execute action with Mongoose models
    // -------------------------------------------------------------------------
    const dbStart = performance.now();
    const actionResult = await executeAction(proposal, trimmedMsg, userId);
    const dbMs = Math.round(performance.now() - dbStart);
    const totalMs = Math.round(performance.now() - reqStart);

    console.log(`[Perf] Total: ${totalMs}ms | Gemini: ${aiMs}ms | DB: ${dbMs}ms | Action: ${actionResult.action || actionResult.intent}`);

    // -------------------------------------------------------------------------
    // 5. Format response according to outcome
    // -------------------------------------------------------------------------
    if (actionResult.needsClarification) {
      const pending = actionResult.pendingAction || {
        intent: actionResult.intent,
        parameters: proposal.parameters || {},
      };
      savePendingAction(userId, pending);

      return sendSuccess(
        res,
        'More information is required',
        {
          intent: actionResult.intent,
          needsClarification: true,
          clarificationQuestion: actionResult.clarificationQuestion,
          reply: actionResult.reply,
          pendingAction: pending,
          timing: { geminiMs: aiMs, dbMs, totalMs },
        },
        200
      );
    }

    // Action succeeded or does not need clarification -> clear pending state
    savePendingAction(userId, null);

    if (actionResult.requiresConfirmation) {
      return sendSuccess(
        res,
        'Confirmation required',
        {
          intent: actionResult.intent,
          requiresConfirmation: true,
          confirmationMessage: actionResult.confirmationMessage,
          reply: actionResult.reply,
          targetId: actionResult.targetId,
          task: actionResult.task,
          pendingAction: null,
          timing: { geminiMs: aiMs, dbMs, totalMs },
        },
        200
      );
    }

    // Standard action success
    return sendSuccess(
      res,
      'Request processed successfully',
      {
        intent: actionResult.intent,
        action: actionResult.action || actionResult.intent,
        reply: actionResult.reply,
        result: actionResult.result,
        pendingAction: null,
        timing: { geminiMs: aiMs, dbMs, totalMs },
      },
      200
    );
  } catch (error) {
    next(error);
  }
}

/**
 * Handle confirmation of a pending destructive action.
 * POST /api/assistant/confirm
 */
export async function handleAssistantConfirm(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) {
      return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
    }

    const { action, targetId, confirmed } = req.body;

    if (!action || typeof action !== 'string') {
      return sendError(res, 'Action name is required', 400, 'VALIDATION_ERROR');
    }

    if (typeof confirmed !== 'boolean') {
      return sendError(res, 'Confirmation flag must be a boolean (true/false)', 400, 'VALIDATION_ERROR');
    }

    const result = await executeConfirmedAction({ action, targetId, confirmed, userId });
    if (!result.success) {
      return sendError(res, result.message, result.statusCode || 400, 'CONFIRMATION_ERROR');
    }

    return sendSuccess(res, result.message, result.data, result.statusCode || 200);
  } catch (error) {
    next(error);
  }
}

export default {
  handleAssistantMessage,
  handleAssistantConfirm,
};
