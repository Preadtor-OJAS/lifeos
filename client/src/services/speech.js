/**
 * Voice Recognition (Web Speech API) & Speech Synthesis (TTS) Service
 */

const VOICE_SETTINGS_KEY = 'lifeos_voice_settings';

export const DEFAULT_VOICE_SETTINGS = {
  voice: 'system-default',
  rate: 1.0,
  pitch: 1.0,
  autoSpeak: true,
  language: 'en-IN',
};

export function getStoredVoiceSettings() {
  try {
    const raw = localStorage.getItem(VOICE_SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_VOICE_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (err) {
    console.warn('Could not parse voice settings:', err);
  }
  return DEFAULT_VOICE_SETTINGS;
}

export function saveStoredVoiceSettings(settings) {
  try {
    localStorage.setItem(VOICE_SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn('Could not save voice settings:', err);
  }
}

// -------------------------------------------------------------
// Speech Recognition (Speech-to-Text)
// -------------------------------------------------------------

export function isSpeechRecognitionSupported() {
  return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

/**
 * Creates and configures a SpeechRecognition instance.
 */
export function createSpeechRecognizer({
  onResult,
  onError,
  onStart,
  onEnd,
  language = 'en-IN',
  interimResults = true,
  continuous = true,
}) {
  if (!isSpeechRecognitionSupported()) {
    return null;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.continuous = continuous;
  recognition.interimResults = interimResults;
  recognition.lang = language;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    if (onStart) onStart();
  };

  recognition.onresult = (event) => {
    let fullTranscript = '';
    for (let i = 0; i < event.results.length; ++i) {
      if (event.results[i] && event.results[i][0]) {
        fullTranscript += event.results[i][0].transcript;
      }
    }
    const trimmed = fullTranscript.trim();
    if (trimmed && onResult) {
      onResult(trimmed);
    }
  };

  recognition.onerror = (event) => {
    let message = 'Speech recognition error occurred.';
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      message = 'Microphone access was denied. Please allow microphone permissions in your browser.';
    } else if (event.error === 'no-speech') {
      message = 'No speech was detected. Please try again.';
    } else if (event.error === 'network') {
      message = 'Network error during speech recognition.';
    }
    if (onError) onError(message, event.error);
  };

  recognition.onend = () => {
    if (onEnd) onEnd();
  };

  return recognition;
}

// -------------------------------------------------------------
// Speech Synthesis (Text-to-Speech)
// -------------------------------------------------------------

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Get available synthesis voices from the browser.
 */
export function getAvailableVoices() {
  if (!isSpeechSynthesisSupported()) return [];
  return window.speechSynthesis.getVoices();
}

/**
 * Speak given text with configured settings.
 */
export function speakText(text, options = {}) {
  if (!isSpeechSynthesisSupported() || !text || !text.trim()) {
    return false;
  }

  const settings = { ...getStoredVoiceSettings(), ...options };
  if (!settings.autoSpeak && !options.force) {
    return false;
  }

  // Cancel any ongoing utterance
  stopSpeaking();

  const utterance = new SpeechSynthesisUtterance(text.trim());
  utterance.rate = settings.rate || 1.0;
  utterance.pitch = settings.pitch || 1.0;
  utterance.lang = settings.language || 'en-IN';

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    // Try to match preferred voice
    let matchedVoice = null;
    if (settings.voice && settings.voice !== 'system-default') {
      matchedVoice = voices.find(
        (v) => v.name.toLowerCase().includes(settings.voice.toLowerCase()) || v.voiceURI === settings.voice
      );
    }
    // Fallback to English (India or general)
    if (!matchedVoice) {
      matchedVoice = voices.find((v) => v.lang === 'en-IN') || voices.find((v) => v.lang.startsWith('en'));
    }
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }
  }

  if (options.onStart) utterance.onstart = options.onStart;
  if (options.onEnd) utterance.onend = options.onEnd;
  if (options.onError) utterance.onerror = options.onError;

  window.speechSynthesis.speak(utterance);
  return true;
}

/**
 * Cancel any ongoing speech synthesis.
 */
export function stopSpeaking() {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

