import { GoogleGenAI } from '@google/genai';
import { parseDateTime, extractReminderTitle } from '../utils/date-parser.js';

let ai = null;

export const ALLOWED_INTENTS = [
  'create_task',
  'list_tasks',
  'complete_task',
  'delete_task',
  'create_expense',
  'list_expenses',
  'get_expense_summary',
  'create_reminder',
  'list_reminders',
  'complete_reminder',
  'unknown',
];

const intentSchema = {
  type: 'object',
  properties: {
    intent: {
      type: 'string',
      enum: ALLOWED_INTENTS,
      description: 'The classified user intent',
    },
    parameters: {
      type: 'object',
      properties: {
        taskTitle: { type: 'string', description: 'Concise title of the task' },
        taskDescription: { type: 'string', description: 'Additional task details' },
        taskPriority: { type: 'string', enum: ['low', 'medium', 'high'], description: 'Priority level' },
        taskCategory: { type: 'string', description: 'Category e.g. Work, Personal, Health' },
        taskDueDate: { type: 'string', description: 'Due date in YYYY-MM-DD format' },
        expenseTitle: { type: 'string', description: 'What the expense was for, e.g. groceries, coffee' },
        expenseAmount: { type: 'number', description: 'Numerical amount spent' },
        expenseCategory: { type: 'string', description: 'Food & Dining, Transportation, Shopping, Utilities, Entertainment, Health, Other' },
        expenseDate: { type: 'string', description: 'Date of expense in YYYY-MM-DD' },
        expenseDescription: { type: 'string', description: 'Additional expense notes' },
        reminderTitle: { type: 'string', description: 'What to be reminded about' },
        reminderDescription: { type: 'string' },
        reminderDateTime: { type: 'string', description: 'ISO 8601 timestamp in Asia/Kolkata timezone with offset (+05:30)' },
        reminderCategory: { type: 'string' },
        searchQuery: { type: 'string' },
        filterStatus: { type: 'string' },
        filterPriority: { type: 'string' },
        filterCategory: { type: 'string' },
        startDate: { type: 'string' },
        endDate: { type: 'string' },
      },
      required: [],
    },
    reply: { type: 'string', description: 'A natural, conversational confirmation or query to speak back to the user.' },
    needsClarification: { type: 'boolean', description: 'True ONLY if required information is missing' },
    clarificationQuestion: { type: 'string', description: 'Question to ask the user if needsClarification is true' },
    requiresConfirmation: { type: 'boolean', description: 'True ONLY for destructive actions like delete_task' },
    confirmationMessage: { type: 'string', description: 'Confirmation prompt if requiresConfirmation is true' },
  },
  required: ['intent', 'parameters', 'reply', 'needsClarification', 'requiresConfirmation'],
};

/**
 * Initialize the Gemini AI client.
 */
export function initGemini() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || !apiKey.trim()) {
    console.warn('[Gemini] GEMINI_API_KEY is not defined. AI features will be unavailable.');
    ai = null;
    return;
  }

  try {
    ai = new GoogleGenAI({ apiKey: apiKey.trim() });
    console.log('[Gemini] Client initialized successfully.');
  } catch (error) {
    console.error('[Gemini] Client initialization error:', error.message);
    ai = null;
  }
}

/**
 * Get the Gemini AI client instance.
 */
export function getGeminiClient() {
  return ai;
}

/**
 * Generate formatted current datetime string in Asia/Kolkata timezone.
 */
export function getKolkataDateTimeContext() {
  const now = new Date();
  const options = {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  };
  const localized = now.toLocaleString('en-IN', options);
  const isoDate = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // YYYY-MM-DD
  return {
    readable: localized,
    isoDate,
    isoTimestamp: now.toISOString(),
    timezone: 'Asia/Kolkata (IST, UTC+05:30)',
  };
}

/**
 * Extract an amount from text if the AI omitted it.
 */
function extractFallbackAmount(text) {
  if (!text) return null;
  const regex = /(?:rs\.?|inr|₹|\$)\s*(\d+(?:\.\d{1,2})?)|(\d+(?:\.\d{1,2})?)\s*(?:rs\.?|inr|₹|rupees?|bucks|dollars?)/i;
  const match = text.match(regex);
  if (match) {
    const val = parseFloat(match[1] || match[2]);
    if (!isNaN(val) && val > 0) return val;
  }
  const generalMatch = /(?:spent|cost|paid|for)\s+(\d+(?:\.\d{1,2})?)/i.exec(text);
  if (generalMatch) {
    const val = parseFloat(generalMatch[1]);
    if (!isNaN(val) && val > 0) return val;
  }
  return null;
}

/**
 * Parse natural language user request into structured action proposal using Gemini.
 *
 * @param {string} userMessage - Natural language input from user
 * @returns {Promise<object>} Structured intent proposal
 */
export async function parseUserIntent(userMessage) {
  if (!userMessage || typeof userMessage !== 'string' || !userMessage.trim()) {
    return {
      intent: 'unknown',
      reply: 'Please provide a message or command.',
      needsClarification: true,
      clarificationQuestion: 'What would you like me to help you with?',
      requiresConfirmation: false,
      parameters: {},
    };
  }

  const client = getGeminiClient();
  if (!client) {
    throw new Error('Gemini AI service is not initialized. Please configure GEMINI_API_KEY in server/.env.');
  }

  const timeCtx = getKolkataDateTimeContext();

  const systemInstruction = `You are LifeOS, an intelligent voice personal assistant.
Your job is to understand natural language user requests and classify them into supported actions.
Return ONLY valid JSON matching the schema.

CURRENT SERVER TIME CONTEXT:
- Timezone: ${timeCtx.timezone}
- Current Date and Time: ${timeCtx.readable}
- Current Today's Date (YYYY-MM-DD): ${timeCtx.isoDate}

SUPPORTED INTENTS:
1. create_task: Add a task to do.
   - parameters.taskTitle: Concise name of the task (do NOT repeat words).
   - parameters.taskPriority: 'low' | 'medium' | 'high' (if user mentions 'high priority', 'urgent', or 'important', set 'high'; if 'low priority' set 'low'; default 'medium').
   - parameters.taskDueDate: YYYY-MM-DD (e.g. tomorrow relative to today's date ${timeCtx.isoDate}).
   - NOTE: If the request specifies an exact time of day (e.g. "at 2 PM", "at 8:00 p.m.") or says "remind me", classify as create_reminder instead!
   - requiresConfirmation: FALSE.

2. list_tasks: View tasks.
   - parameters.filterStatus: 'pending' (default) or 'completed'.
   - parameters.filterPriority: optional 'low' | 'medium' | 'high'.
   - parameters.searchQuery: optional search keyword.
   - requiresConfirmation: FALSE.

3. complete_task: Mark a task as done.
   - parameters.taskTitle or searchQuery: title of task.
   - requiresConfirmation: FALSE.

4. delete_task: Remove a task.
   - parameters.taskTitle: title of task to delete.
   - requiresConfirmation: TRUE ALWAYS!
   - confirmationMessage: "Are you sure you want to delete the task '{taskTitle}'?".

5. create_expense: Record a payment or spending.
   - parameters.expenseTitle: description of item/service (e.g., "team coffee and snacks").
   - parameters.expenseAmount: numeric amount spent (e.g., 450). MUST NOT BE NULL.
   - parameters.expenseCategory: 'Food & Dining', 'Transportation', 'Housing & Utilities', 'Entertainment', 'Shopping', 'Health', or 'Other'.
   - parameters.expenseDate: YYYY-MM-DD (defaults to ${timeCtx.isoDate}).
   - requiresConfirmation: FALSE.
   - If the user did NOT mention any amount at all, set needsClarification=true and ask for the amount.

6. list_expenses: View recent expenses.
   - parameters.filterCategory or searchQuery if specified.
   - requiresConfirmation: FALSE.

7. get_expense_summary: Get total spending or breakdown.
   - Leave calculation to the backend.
   - parameters.startDate / endDate if requested for a specific period (e.g., "this month").
   - requiresConfirmation: FALSE.

8. create_reminder: Schedule a future reminder or appointment.
   - parameters.reminderTitle: Title of the reminder (e.g., "Call Dr Sharma", "appointment to doctor", "study").
   - parameters.reminderDateTime: ISO 8601 string including timezone offset (+05:30) (e.g. "2026-11-05T14:00:00+05:30").
   - IMPORTANT: If the user provides a time (e.g. "at 2 PM", "at 8:00 p.m.", "tomorrow at 2 pm", "today at 8 pm"), extract it immediately and set needsClarification=FALSE!
   - If time of day is NOT specified (e.g. "remind me tomorrow" without a time), ask: "What time would you like to be reminded?".
   - Only ask "When and what time would you like to be reminded?" if BOTH date and time are missing.
   - requiresConfirmation: FALSE.

9. list_reminders: View upcoming or completed reminders.
   - parameters.filterStatus: 'upcoming' (default) or 'completed'.
   - requiresConfirmation: FALSE.

10. complete_reminder: Mark a reminder as completed.
    - parameters.reminderTitle or searchQuery.
    - requiresConfirmation: FALSE.

11. unknown: Any command or conversation not relating to tasks, expenses, or reminders.
    - reply: Polite explanation of what LifeOS can do (tasks, expenses, reminders).
    - requiresConfirmation: FALSE.
    - needsClarification: FALSE.`;

  const candidateModels = [
    'gemini-3.1-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-3.1-flash-lite-preview',
    'gemini-3-flash-preview',
  ];

  let lastError = null;
  let rawText = null;

  for (const model of candidateModels) {
    let succeeded = false;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const generatePromise = client.models.generateContent({
          model,
          contents: userMessage.trim(),
          config: {
            systemInstruction,
            temperature: 0.2,
            responseMimeType: 'application/json',
            responseSchema: intentSchema,
          },
        });

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error(`Timeout after 15s with model ${model}`)), 15000)
        );

        const response = await Promise.race([generatePromise, timeoutPromise]);

        rawText = response.text;
        if (rawText && rawText.trim()) {
          succeeded = true;
          break;
        }
      } catch (err) {
        lastError = err;
        const isTransient = err.status === 503 || err.status === 429 || (err.message && (err.message.includes('503') || err.message.includes('429') || err.message.includes('Timeout')));
        if (isTransient && attempt < 3) {
          await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
          continue;
        }
        console.warn(`[Gemini] Model ${model} failed (attempt ${attempt}): ${err.message}`);
        break;
      }
    }
    if (succeeded) break;
  }

  if (!rawText) {
    console.error('[Gemini API Error]', lastError?.message);
    throw lastError || new Error('All Gemini model candidates failed to respond.');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (parseErr) {
    console.error('[Gemini] Failed to parse model JSON:', rawText);
    throw new Error('Invalid JSON format returned by AI model.');
  }

  // Sanitize and guarantee valid structure
  const intent = ALLOWED_INTENTS.includes(parsed.intent) ? parsed.intent : 'unknown';
  const parameters = parsed.parameters && typeof parsed.parameters === 'object' ? parsed.parameters : {};

  // Safeguard: Fallback extraction for create_task priority & dueDate
  if (intent === 'create_task') {
    if (!parameters.taskPriority) {
      if (/high\s*priority|urgent|critical/i.test(userMessage)) {
        parameters.taskPriority = 'high';
      } else if (/low\s*priority/i.test(userMessage)) {
        parameters.taskPriority = 'low';
      } else {
        parameters.taskPriority = 'medium';
      }
    }
    if (!parameters.taskDueDate && /tomorrow/i.test(userMessage)) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      parameters.taskDueDate = tomorrow.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    }
  }

  // Safeguard: Fallback extraction for expenseAmount if missing in create_expense
  if (intent === 'create_expense' && (parameters.expenseAmount === undefined || parameters.expenseAmount === null || isNaN(parameters.expenseAmount))) {
    const fallbackAmt = extractFallbackAmount(userMessage);
    if (fallbackAmt !== null) {
      parameters.expenseAmount = fallbackAmt;
    }
  }

  // Safeguard: Fallback extraction for create_reminder title & dateTime
  const isReminderCommand = intent === 'create_reminder' ||
    /^(?:hey\s+)?(?:remind\s+me|create\s+(?:a\s+)?(?:note|reminder)\s+regarding|set\s+(?:a\s+)?reminder)\b/i.test(userMessage.trim());

  let finalIntent = intent;
  if (isReminderCommand && finalIntent !== 'create_reminder') {
    finalIntent = 'create_reminder';
  }

  if (finalIntent === 'create_reminder') {
    const dt = parseDateTime(userMessage);

    if (dt && dt.isComplete && dt.isoString) {
      // Complete date and time extracted from user message
      parameters.reminderDateTime = dt.isoString;
      parsed.needsClarification = false;
      parsed.clarificationQuestion = null;
    } else if (dt && dt.hasDate && !dt.hasTime) {
      // Date known, time missing
      parsed.needsClarification = true;
      const titleHint = parameters.reminderTitle || extractReminderTitle(userMessage) || 'this';
      parsed.clarificationQuestion = `What time would you like to be reminded to ${titleHint}?`;
      parsed.reply = parsed.clarificationQuestion;
    } else if (!dt) {
      // Both date and time missing
      parsed.needsClarification = true;
      const titleHint = parameters.reminderTitle || extractReminderTitle(userMessage) || 'this';
      parsed.clarificationQuestion = `When and what time would you like to be reminded to ${titleHint}?`;
      parsed.reply = parsed.clarificationQuestion;
    }

    if (!parameters.reminderTitle || !parameters.reminderTitle.trim()) {
      const extractedTitle = extractReminderTitle(userMessage);
      if (extractedTitle) parameters.reminderTitle = extractedTitle;
    }
  }

  // Safeguard: Clean repetitive strings in taskTitle if model generated run-on tokens
  if (parameters.taskTitle && parameters.taskTitle.length > 100) {
    parameters.taskTitle = parameters.taskTitle.slice(0, 80).trim();
  }

  return {
    intent: finalIntent,
    parameters,
    reply: parsed.reply || "I've processed your request.",
    needsClarification: Boolean(parsed.needsClarification),
    clarificationQuestion: parsed.clarificationQuestion || null,
    requiresConfirmation: Boolean(parsed.requiresConfirmation),
    confirmationMessage: parsed.confirmationMessage || null,
  };
}

export default {
  initGemini,
  getGeminiClient,
  parseUserIntent,
  ALLOWED_INTENTS,
  getKolkataDateTimeContext,
};
