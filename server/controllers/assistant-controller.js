import { parseUserIntent } from '../services/gemini-service.js';
import { executeAction, executeConfirmedAction } from '../services/action-executor.js';
import { sendSuccess, sendError } from '../utils/response.js';

/**
 * Handle natural language message sent to the assistant.
 * POST /api/assistant/message
 */
export async function handleAssistantMessage(req, res, next) {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return sendError(res, 'A non-empty message string is required', 400, 'VALIDATION_ERROR');
    }

    // 1. Parse intent via Gemini
    let proposal;
    try {
      proposal = await parseUserIntent(message);
    } catch (aiError) {
      console.error('[Assistant] Gemini parse failure:', aiError.message);

      // Distinguish API key / quota / connection issues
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

    // 2. Execute action with Mongoose models
    const actionResult = await executeAction(proposal, message);

    // 3. Format response according to outcome
    if (actionResult.needsClarification) {
      return sendSuccess(
        res,
        'More information is required',
        {
          intent: actionResult.intent,
          needsClarification: true,
          clarificationQuestion: actionResult.clarificationQuestion,
          reply: actionResult.reply,
        },
        200
      );
    }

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
    const { action, targetId, confirmed } = req.body;

    if (!action || typeof action !== 'string') {
      return sendError(res, 'Action name is required', 400, 'VALIDATION_ERROR');
    }

    if (typeof confirmed !== 'boolean') {
      return sendError(res, 'Confirmation flag must be a boolean (true/false)', 400, 'VALIDATION_ERROR');
    }

    const result = await executeConfirmedAction({ action, targetId, confirmed });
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

