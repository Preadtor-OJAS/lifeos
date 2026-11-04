/**
 * Date and Time Parser localized to Asia/Kolkata (IST, UTC+05:30).
 * Handles natural conversational expressions for dates, times, and reminder titles.
 */

const KOLKATA_TIMEZONE = 'Asia/Kolkata';

/**
 * Get current date and time components in Asia/Kolkata timezone.
 */
export function getKolkataNow() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: KOLKATA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const map = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }

  return {
    year: parseInt(map.year, 10),
    month: parseInt(map.month, 10), // 1 - 12
    day: parseInt(map.day, 10),
    hour: parseInt(map.hour, 10),
    minute: parseInt(map.minute, 10),
    second: parseInt(map.second, 10),
    dateObj: now,
  };
}

/**
 * Create a Date object from given Kolkata year, month, day, hour, minute.
 */
export function createKolkataDate(year, month, day, hour = 9, minute = 0, second = 0) {
  const pad = (n) => String(n).padStart(2, '0');
  const isoStr = `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:${pad(second)}+05:30`;
  const d = new Date(isoStr);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Format a Date object for display in Asia/Kolkata.
 */
export function formatDateTimeKolkata(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', {
    timeZone: KOLKATA_TIMEZONE,
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Parse time components from natural language text.
 * Returns { hour, minute, hasTime, matchedText } or null.
 */
export function extractTime(text) {
  if (!text || typeof text !== 'string') return null;
  const clean = text.toLowerCase();

  // 1. Standard 12-hour: e.g. "8:00 p.m.", "8:00pm", "8 pm", "2 pm", "2:30 pm", "8.00 pm"
  const standard12Regex = /(?:at\s+)?(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|a\.m|p\.m)/i;
  const match12 = clean.match(standard12Regex);
  if (match12) {
    let hour = parseInt(match12[1], 10);
    const minute = match12[2] ? parseInt(match12[2], 10) : 0;
    const ampm = match12[3].replace(/\./g, '').toLowerCase();

    if (ampm === 'pm' && hour < 12) hour += 12;
    if (ampm === 'am' && hour === 12) hour = 0;

    return { hour, minute, hasTime: true, matchedText: match12[0] };
  }

  // 2. Expressive times: e.g. "6 in the evening", "2 in the afternoon", "9 in the morning", "10 at night"
  const expressiveRegex = /(?:at\s+)?(\d{1,2})(?:[:.](\d{2}))?\s*(?:o'clock)?\s*(?:in the\s+|at\s+)(morning|afternoon|evening|night)/i;
  const matchExp = clean.match(expressiveRegex);
  if (matchExp) {
    let hour = parseInt(matchExp[1], 10);
    const minute = matchExp[2] ? parseInt(matchExp[2], 10) : 0;
    const period = matchExp[3].toLowerCase();

    if ((period === 'evening' || period === 'night' || period === 'afternoon') && hour < 12) {
      hour += 12;
    }
    if (period === 'morning' && hour === 12) {
      hour = 0;
    }

    return { hour, minute, hasTime: true, matchedText: matchExp[0] };
  }

  // 3. 24-hour format: e.g. "at 14:00", "20:00"
  const militaryRegex = /(?:at\s+)([01]?\d|2[0-3]):([0-5]\d)/i;
  const match24 = clean.match(militaryRegex);
  if (match24) {
    return {
      hour: parseInt(match24[1], 10),
      minute: parseInt(match24[2], 10),
      hasTime: true,
      matchedText: match24[0],
    };
  }

  // 4. Standalone period of day keywords
  if (/\b(?:at\s+)?noon\b|\bmidday\b/i.test(clean)) {
    return { hour: 12, minute: 0, hasTime: true, matchedText: 'noon' };
  }
  if (/\b(?:at\s+)?midnight\b/i.test(clean)) {
    return { hour: 0, minute: 0, hasTime: true, matchedText: 'midnight' };
  }
  if (/\b(?:in the\s+)?morning\b/i.test(clean)) {
    return { hour: 9, minute: 0, hasTime: true, matchedText: 'morning' };
  }
  if (/\b(?:in the\s+)?afternoon\b/i.test(clean)) {
    return { hour: 14, minute: 0, hasTime: true, matchedText: 'afternoon' };
  }
  if (/\b(?:in the\s+)?evening\b/i.test(clean)) {
    return { hour: 18, minute: 0, hasTime: true, matchedText: 'evening' };
  }
  if (/\b(?:at\s+)?night\b/i.test(clean)) {
    return { hour: 20, minute: 0, hasTime: true, matchedText: 'night' };
  }

  return null;
}

/**
 * Parse date components from natural language text.
 * Returns { year, month, day, hasDate, matchedText } or null.
 */
export function extractDate(text) {
  if (!text || typeof text !== 'string') return null;
  const clean = text.toLowerCase();
  const now = getKolkataNow();

  // 1. "day after tomorrow"
  if (/\bday after tomorrow\b/i.test(clean)) {
    const target = new Date(now.dateObj.getTime() + 2 * 24 * 60 * 60 * 1000);
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: KOLKATA_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = formatter.formatToParts(target);
    const map = {};
    for (const p of parts) map[p.type] = p.value;
    return {
      year: parseInt(map.year, 10),
      month: parseInt(map.month, 10),
      day: parseInt(map.day, 10),
      hasDate: true,
      matchedText: 'day after tomorrow',
    };
  }

  // 2. "tomorrow"
  if (/\btomorrow\b/i.test(clean)) {
    const target = new Date(now.dateObj.getTime() + 1 * 24 * 60 * 60 * 1000);
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: KOLKATA_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = formatter.formatToParts(target);
    const map = {};
    for (const p of parts) map[p.type] = p.value;
    return {
      year: parseInt(map.year, 10),
      month: parseInt(map.month, 10),
      day: parseInt(map.day, 10),
      hasDate: true,
      matchedText: 'tomorrow',
    };
  }

  // 3. "today" or "tonight"
  if (/\b(?:today|tonight)\b/i.test(clean)) {
    return {
      year: now.year,
      month: now.month,
      day: now.day,
      hasDate: true,
      matchedText: clean.includes('tonight') ? 'tonight' : 'today',
    };
  }

  // 4. Days of week: e.g. "on monday", "next friday"
  const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayMatch = clean.match(/\b(?:on\s+|this\s+|next\s+)?(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i);
  if (dayMatch) {
    const targetDayName = dayMatch[1].toLowerCase();
    const targetDayIdx = daysOfWeek.indexOf(targetDayName);
    const currentDayIdx = now.dateObj.getDay();

    let diff = targetDayIdx - currentDayIdx;
    if (diff <= 0) diff += 7; // next occurrence

    const target = new Date(now.dateObj.getTime() + diff * 24 * 60 * 60 * 1000);
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: KOLKATA_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = formatter.formatToParts(target);
    const map = {};
    for (const p of parts) map[p.type] = p.value;

    return {
      year: parseInt(map.year, 10),
      month: parseInt(map.month, 10),
      day: parseInt(map.day, 10),
      hasDate: true,
      matchedText: dayMatch[0],
    };
  }

  // 5. Specific dates: e.g. "5th Nov", "Nov 5", "November 5"
  const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const dateMonthMatch = clean.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/i) ||
    clean.match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{1,2})(?:st|nd|rd|th)?/i);

  if (dateMonthMatch) {
    let day, monthStr;
    if (isNaN(parseInt(dateMonthMatch[1], 10))) {
      monthStr = dateMonthMatch[1].toLowerCase().slice(0, 3);
      day = parseInt(dateMonthMatch[2], 10);
    } else {
      day = parseInt(dateMonthMatch[1], 10);
      monthStr = dateMonthMatch[2].toLowerCase().slice(0, 3);
    }
    const month = monthNames.indexOf(monthStr) + 1;
    if (month > 0 && day > 0 && day <= 31) {
      let year = now.year;
      // If date has passed this year, assume next year
      if (month < now.month || (month === now.month && day < now.day)) {
        year += 1;
      }
      return {
        year,
        month,
        day,
        hasDate: true,
        matchedText: dateMonthMatch[0],
      };
    }
  }

  return null;
}

/**
 * Combined Date and Time Extractor.
 * Resolves relative dates and times into a single Date object.
 */
export function parseDateTime(text) {
  if (!text || typeof text !== 'string') return null;

  const timeResult = extractTime(text);
  const dateResult = extractDate(text);
  const now = getKolkataNow();

  let year = now.year;
  let month = now.month;
  let day = now.day;
  let hour = 9;
  let minute = 0;
  let hasDate = false;
  let hasTime = false;

  if (dateResult) {
    year = dateResult.year;
    month = dateResult.month;
    day = dateResult.day;
    hasDate = true;
  }

  if (timeResult) {
    hour = timeResult.hour;
    minute = timeResult.minute;
    hasTime = true;
  }

  // If time is given but date is not:
  // Determine whether the time is upcoming today or has passed
  if (hasTime && !hasDate) {
    const isTodayUpcoming = hour > now.hour || (hour === now.hour && minute > now.minute);
    if (isTodayUpcoming) {
      // Scheduled for today
      hasDate = true;
    } else {
      // Past time today -> default to tomorrow
      const tomorrow = new Date(now.dateObj.getTime() + 24 * 60 * 60 * 1000);
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: KOLKATA_TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      const parts = formatter.formatToParts(tomorrow);
      const map = {};
      for (const p of parts) map[p.type] = p.value;
      year = parseInt(map.year, 10);
      month = parseInt(map.month, 10);
      day = parseInt(map.day, 10);
      hasDate = true;
    }
  }

  if (!hasDate && !hasTime) {
    return null;
  }

  const dateObj = createKolkataDate(year, month, day, hour, minute, 0);

  return {
    dateObj,
    isoString: dateObj ? dateObj.toISOString() : null,
    hasDate,
    hasTime,
    isComplete: hasDate && hasTime,
    formatted: formatDateTimeKolkata(dateObj),
  };
}

/**
 * Extract clean reminder title from user message by removing trigger phrases and time phrases.
 */
export function extractReminderTitle(text) {
  if (!text || typeof text !== 'string') return '';

  let clean = text.trim();

  // Remove common leading conversational phrases
  clean = clean.replace(/^(?:hey|hi|hello|please|kindly|could you|can you|help me)\s+/i, '');

  // Remove "create a note regarding", "create a reminder for", "remind me to", "remind me about"
  clean = clean.replace(/^(?:create\s+(?:a\s+)?(?:note|reminder)\s+(?:regarding|about|for|to)|remind\s+(?:me\s+)?(?:to|about|for)|set\s+(?:a\s+)?reminder\s+(?:for|to|about)|add\s+(?:a\s+)?reminder\s+(?:for|to|about))\s+/i, '');

  // Strip trailing/embedded date and time clauses
  // e.g. "tomorrow at 2 pm", "at 8:00 p.m.", "today at 8 pm", "at 2 pm", "at 8 PM today"
  clean = clean.replace(/\s+(?:today|tonight|tomorrow|day after tomorrow)\s*(?:at\s+\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm|a\.m\.|p\.m\.|a\.m|p\.m)?)?/gi, '');
  clean = clean.replace(/\s+at\s+\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm|a\.m\.|p\.m\.|a\.m|p\.m)?(?:\s+(?:today|tomorrow|tonight))?/gi, '');
  clean = clean.replace(/\s+\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm|a\.m\.|p\.m\.|a\.m|p\.m)\s+(?:today|tomorrow|tonight)/gi, '');
  clean = clean.replace(/\s+at\s+\d{1,2}\s+in the\s+(?:morning|afternoon|evening|night)/gi, '');
  clean = clean.replace(/\s+in the\s+(?:morning|afternoon|evening|night)/gi, '');

  // Clean trailing punctuation
  clean = clean.replace(/[.,!?;:]+$/, '').trim();

  return clean;
}

