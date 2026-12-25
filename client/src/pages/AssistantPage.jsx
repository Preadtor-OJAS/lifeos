import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { Send, Trash2, Sparkles, VolumeX, AlertCircle, Edit2, X, Check, Mic } from 'lucide-react';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import VoiceVisualizer from '../features/assistant/VoiceVisualizer.jsx';
import MessageBubble from '../features/assistant/MessageBubble.jsx';
import { assistantAPI } from '../services/api.js';
import {
  isSpeechRecognitionSupported,
  createSpeechRecognizer,
  speakText,
  stopSpeaking,
} from '../services/speech.js';
import { generateId } from '../utils/formatters.js';

const getMessagesKey = (userId) => (userId ? `lifeos_chat_messages_${userId}` : null);
const getPendingKey = (userId) => (userId ? `lifeos_chat_pending_action_${userId}` : null);

const exampleCommands = [
  'Add a task to complete my assignment tomorrow.',
  'I spent 250 rupees on lunch.',
  'Remind me to submit my assignment tomorrow at 6 PM.',
  'Show my pending tasks.',
  'How much did I spend this month?',
];

const defaultGreeting = {
  id: 'm-1',
  role: 'assistant',
  content: "Hello! I'm your LifeOS voice assistant. How can I help you manage your tasks, expenses, or reminders today?",
  timestamp: new Date(),
};

function getInitialMessages(userId) {
  const key = getMessagesKey(userId);
  if (!key) return [defaultGreeting];
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((m) => ({
          ...m,
          timestamp: m.timestamp ? new Date(m.timestamp) : new Date(),
        }));
      }
    }
  } catch (err) {
    console.warn('Could not load chat history:', err);
  }
  return [defaultGreeting];
}

function getInitialPendingAction(userId) {
  const key = getPendingKey(userId);
  if (!key) return null;
  try {
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);
  } catch (err) {
    console.warn('Could not load pending action:', err);
  }
  return null;
}

export default function AssistantPage() {
  const { userId } = useAuth();
  const [micState, setMicState] = useState('idle'); // 'idle' | 'listening' | 'processing' | 'speaking'
  const [processingStage, setProcessingStage] = useState(null); // 'Understanding...' | 'Saving...' | null
  const [inputValue, setInputValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorNotice, setErrorNotice] = useState(null);

  // Conversational state & per-user persistence
  const [pendingAction, setPendingAction] = useState(() => getInitialPendingAction(userId));
  const pendingActionRef = useRef(pendingAction);
  const [messages, setMessages] = useState(() => getInitialMessages(userId));
  const prevUserIdRef = useRef(userId);

  // Reload isolated history if authenticated user changes
  useEffect(() => {
    if (prevUserIdRef.current !== userId) {
      prevUserIdRef.current = userId;
      const nextPending = getInitialPendingAction(userId);
      setPendingAction(nextPending);
      pendingActionRef.current = nextPending;
      setMessages(getInitialMessages(userId));
    }
  }, [userId]);

  // Voice Review & 1.5s Silence Countdown State
  const [voiceDraft, setVoiceDraft] = useState(null); // { text: string, countdown: number }
  const silenceTimerRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const isVoiceSubmittingRef = useRef(false);
  const currentVoiceTextRef = useRef('');

  const recognizerRef = useRef(null);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  // Synchronize pendingActionRef
  useEffect(() => {
    pendingActionRef.current = pendingAction;
    const key = getPendingKey(userId);
    if (!key) return;
    try {
      if (pendingAction) {
        localStorage.setItem(key, JSON.stringify(pendingAction));
      } else {
        localStorage.removeItem(key);
      }
    } catch (err) {
      console.warn('Could not persist pending action:', err);
    }
  }, [pendingAction, userId]);

  // Persist messages scoped strictly to signed-in user
  useEffect(() => {
    const key = getMessagesKey(userId);
    if (!key) return;
    try {
      // Exclude function callbacks before serializing
      const serializable = messages.map(({ onConfirm, onCancel, ...rest }) => rest);
      localStorage.setItem(key, JSON.stringify(serializable));
    } catch (err) {
      console.warn('Could not persist messages:', err);
    }
  }, [messages, userId]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, micState, voiceDraft]);

  // Clear timers helper
  const clearVoiceTimers = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      clearVoiceTimers();
      if (recognizerRef.current) {
        try {
          recognizerRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, [clearVoiceTimers]);

  // Process message to assistant
  const processAssistantMessage = async (text) => {
    if (!text || !text.trim() || isSubmitting) return;

    setErrorNotice(null);
    setIsSubmitting(true);
    setMicState('processing');
    setProcessingStage('Understanding...');

    const userMsg = {
      id: generateId(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);

    try {
      const currentPending = pendingActionRef.current;
      const response = await assistantAPI.sendMessage(text.trim(), currentPending);
      const data = response?.data;

      if (!data) {
        throw new Error('Received an empty response from assistant.');
      }

      setProcessingStage('Saving...');

      // Track or clear pendingAction across conversation turns
      if (data.needsClarification && data.pendingAction) {
        setPendingAction(data.pendingAction);
        pendingActionRef.current = data.pendingAction;
      } else {
        setPendingAction(null);
        pendingActionRef.current = null;
      }

      // Check if action requires user confirmation (e.g., delete_task)
      if (data.requiresConfirmation) {
        const confirmMsgId = generateId();
        const confirmationMsg = {
          id: confirmMsgId,
          role: 'assistant',
          content: data.reply || data.confirmationMessage || 'Are you sure you want to proceed?',
          requiresConfirmation: true,
          targetId: data.targetId,
          action: data.intent,
          timestamp: new Date(),
          onConfirm: async (msg) => {
            await handleConfirmAction(msg, true);
          },
          onCancel: async (msg) => {
            await handleConfirmAction(msg, false);
          },
        };

        setMessages((prev) => [...prev, confirmationMsg]);
        speakText(confirmationMsg.content, {
          onStart: () => {
            setMicState('speaking');
            setProcessingStage(null);
          },
          onEnd: () => setMicState('idle'),
          onError: () => setMicState('idle'),
        });
      } else {
        // Standard reply
        const assistantMsg = {
          id: generateId(),
          role: 'assistant',
          content: data.reply || "I've processed your request.",
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
        speakText(assistantMsg.content, {
          onStart: () => {
            setMicState('speaking');
            setProcessingStage(null);
          },
          onEnd: () => setMicState('idle'),
          onError: () => setMicState('idle'),
        });
      }
    } catch (err) {
      console.error('Assistant error:', err);
      const errorText = err.message || 'Something went wrong communicating with the assistant.';
      setErrorNotice(errorText);
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: 'assistant',
          content: `⚠️ ${errorText}`,
          timestamp: new Date(),
        },
      ]);
      setMicState('idle');
      setProcessingStage(null);
    } finally {
      setIsSubmitting(false);
      setProcessingStage(null);
      if (micState !== 'speaking') {
        setMicState((curr) => (curr === 'speaking' ? 'speaking' : 'idle'));
      }
    }
  };

  // Submit voice transcript (preventing duplicate sends)
  const submitVoiceTranscript = useCallback((textToSend) => {
    clearVoiceTimers();
    setVoiceDraft(null);

    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {
        // ignore
      }
    }

    if (!textToSend || !textToSend.trim() || isVoiceSubmittingRef.current) {
      return;
    }

    isVoiceSubmittingRef.current = true;
    processAssistantMessage(textToSend.trim()).finally(() => {
      isVoiceSubmittingRef.current = false;
    });
  }, [clearVoiceTimers]);

  // Start 1.5s silence countdown when new speech transcript arrives
  const handleVoiceTranscriptUpdate = useCallback((transcript) => {
    currentVoiceTextRef.current = transcript;

    // Reset silence timer on every new speech event
    clearVoiceTimers();

    const startTime = Date.now();
    const duration = 1500; // 1.5 seconds of silence

    setVoiceDraft({
      text: transcript,
      countdown: 1.5,
    });

    countdownIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, (duration - elapsed) / 1000);
      setVoiceDraft((prev) => (prev ? { ...prev, countdown: remaining } : null));
    }, 100);

    silenceTimerRef.current = setTimeout(() => {
      clearVoiceTimers();
      submitVoiceTranscript(currentVoiceTextRef.current);
    }, duration);
  }, [clearVoiceTimers, submitVoiceTranscript]);

  // Voice Review Controls
  const handleSendVoiceNow = () => {
    submitVoiceTranscript(currentVoiceTextRef.current);
  };

  const handleEditVoice = () => {
    clearVoiceTimers();
    const draftText = currentVoiceTextRef.current;
    setVoiceDraft(null);
    setMicState('idle');
    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {
        // ignore
      }
    }
    setInputValue(draftText);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleCancelVoice = () => {
    clearVoiceTimers();
    setVoiceDraft(null);
    setMicState('idle');
    currentVoiceTextRef.current = '';
    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {
        // ignore
      }
    }
  };

  // Handle explicit confirmation for delete
  const handleConfirmAction = async (msg, confirmed) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, resolved: true } : m))
    );

    setMicState('processing');
    setProcessingStage('Saving...');
    try {
      const res = await assistantAPI.confirmAction(msg.action, msg.targetId, confirmed);
      const reply = res?.message || (confirmed ? 'Item deleted successfully.' : 'Action cancelled.');

      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: 'assistant',
          content: reply,
          timestamp: new Date(),
        },
      ]);

      speakText(reply, {
        onStart: () => {
          setMicState('speaking');
          setProcessingStage(null);
        },
        onEnd: () => setMicState('idle'),
        onError: () => setMicState('idle'),
      });
    } catch (err) {
      const errorMsg = err.message || 'Confirmation failed.';
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: 'assistant',
          content: `⚠️ ${errorMsg}`,
          timestamp: new Date(),
        },
      ]);
      setMicState('idle');
      setProcessingStage(null);
    }
  };

  // Microphone toggle button
  const handleToggleMic = () => {
    if (micState === 'speaking') {
      stopSpeaking();
      setMicState('idle');
      return;
    }

    if (micState === 'listening') {
      clearVoiceTimers();
      if (recognizerRef.current) {
        try {
          recognizerRef.current.stop();
        } catch {
          // ignore
        }
      }
      setMicState('idle');
      return;
    }

    if (micState === 'processing') return;

    if (!isSpeechRecognitionSupported()) {
      setErrorNotice(
        'Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari, or type your message below.'
      );
      return;
    }

    try {
      clearVoiceTimers();
      setVoiceDraft(null);

      const recognizer = createSpeechRecognizer({
        language: 'en-IN',
        interimResults: true,
        continuous: true,
        onStart: () => {
          setMicState('listening');
          setErrorNotice(null);
        },
        onResult: (transcript) => {
          handleVoiceTranscriptUpdate(transcript);
        },
        onError: (errMsg) => {
          clearVoiceTimers();
          setVoiceDraft(null);
          setErrorNotice(errMsg);
          setMicState('idle');
        },
        onEnd: () => {
          // If a voice draft countdown is running, don't revert to idle yet
          if (!silenceTimerRef.current) {
            setMicState((curr) => (curr === 'listening' ? 'idle' : curr));
          }
        },
      });

      recognizerRef.current = recognizer;
      recognizer.start();
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      setErrorNotice('Microphone error: ' + err.message);
      setMicState('idle');
    }
  };

  const handleStopSpeaking = () => {
    stopSpeaking();
    setMicState('idle');
  };

  // Immediate submit for typed messages (zero delay)
  const handleTextSubmit = (e) => {
    e?.preventDefault();
    if (!inputValue.trim() || isSubmitting) return;

    clearVoiceTimers();
    setVoiceDraft(null);

    const text = inputValue;
    setInputValue('');
    processAssistantMessage(text);
  };

  const handleExampleClick = (text) => {
    setInputValue(text);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleClearHistory = () => {
    stopSpeaking();
    clearVoiceTimers();
    setVoiceDraft(null);
    setPendingAction(null);
    pendingActionRef.current = null;
    const msgKey = getMessagesKey(userId);
    const pendingKey = getPendingKey(userId);
    if (msgKey) localStorage.removeItem(msgKey);
    if (pendingKey) localStorage.removeItem(pendingKey);

    setMessages([
      {
        id: generateId(),
        role: 'assistant',
        content: 'Conversation history cleared. What would you like to do next?',
        timestamp: new Date(),
      },
    ]);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Error notice */}
      {errorNotice && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-red-950/35 border border-red-500/30 text-red-300 text-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <p>{errorNotice}</p>
          </div>
          <button
            onClick={() => setErrorNotice(null)}
            className="text-xs text-red-300 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Voice Visualizer Card with Dynamic Loading Feedback */}
      <Card noPadding className="overflow-hidden">
        <VoiceVisualizer
          state={micState}
          statusLabel={processingStage}
          onToggleMic={handleToggleMic}
          onStopSpeaking={handleStopSpeaking}
        />
      </Card>

      {/* Suggested Example Commands */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase text-[#C5C6C7]/75 tracking-wider">
          Suggested Voice Commands:
        </p>
        <div className="flex flex-wrap gap-2">
          {exampleCommands.map((cmd) => (
            <button
              key={cmd}
              onClick={() => handleExampleClick(cmd)}
              className="px-3.5 py-1.5 rounded-xl bg-[#1F2833]/55 hover:bg-[#1F2833] border border-[var(--border)] hover:border-[#45A29E]/65 text-xs text-[#C5C6C7] hover:text-white transition-all duration-200 text-left flex items-center gap-2"
            >
              <Sparkles className="w-3 h-3 text-[#66FCF1] shrink-0" />
              <span>{cmd}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Conversation Thread */}
      <Card
        title="Live Conversation"
        action={
          <div className="flex items-center gap-3">
            {micState === 'speaking' && (
              <button
                onClick={handleStopSpeaking}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-950/40 text-red-300 hover:bg-red-500/20 text-xs font-medium transition-colors duration-200 border border-red-500/30"
              >
                <VolumeX className="w-3.5 h-3.5" />
                <span>Stop Speaking</span>
              </button>
            )}
            <button
              onClick={handleClearHistory}
              title="Clear conversation history"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B0C10]/65 hover:bg-[#1F2833] text-xs text-[#C5C6C7] hover:text-red-400 border border-[var(--border)] transition-colors duration-200"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          </div>
        }
      >
        <div className="min-h-[240px] max-h-[420px] overflow-y-auto pr-2 space-y-1">
          {messages.map((msg) => {
            // Re-attach confirm handlers for persisted unconfirmed actions
            const item =
              msg.requiresConfirmation && !msg.resolved
                ? {
                    ...msg,
                    onConfirm: (m) => handleConfirmAction(m, true),
                    onCancel: (m) => handleConfirmAction(m, false),
                  }
                : msg;
            return <MessageBubble key={msg.id} message={item} />;
          })}
          <div ref={chatEndRef} />
        </div>

        {/* 1.5s Voice Review & Countdown Pill */}
        {voiceDraft && (
          <div className="mt-4 p-3.5 rounded-2xl bg-[#0B0C10]/85 border border-[#45A29E]/55 shadow-[0_0_24px_rgba(102,252,241,0.12)] animate-fadeIn">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#66FCF1]">
                <Mic className="w-4 h-4 animate-pulse" />
                <span>Heard voice input:</span>
              </div>
              <span className="text-xs font-mono font-medium text-[#C5C6C7] bg-[#1F2833] px-2 py-0.5 rounded-full border border-[var(--border)]">
                Sending in {Math.max(0, voiceDraft.countdown).toFixed(1)}s
              </span>
            </div>

            <p className="text-sm text-white font-medium bg-[#1F2833]/55 p-2.5 rounded-xl border border-[var(--border)] italic mb-3">
              "{voiceDraft.text}"
            </p>

            {/* Countdown progress bar */}
            <div className="w-full bg-[#1F2833] h-1 rounded-full overflow-hidden mb-3">
              <div
                className="bg-gradient-to-r from-[#45A29E] to-[#66FCF1] h-full transition-all duration-100 ease-linear"
                style={{ width: `${Math.min(100, (voiceDraft.countdown / 1.5) * 100)}%` }}
              />
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelVoice}
                className="px-3 py-1.5 rounded-lg bg-[#1F2833] hover:bg-[#2a3441] border border-[var(--border)] text-xs font-medium text-[#C5C6C7] transition-colors flex items-center gap-1.5"
              >
                <X className="w-3.5 h-3.5 text-red-400" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={handleEditVoice}
                className="px-3 py-1.5 rounded-lg bg-[#1F2833] hover:bg-[#2a3441] border border-[var(--border)] text-xs font-medium text-[#C5C6C7] transition-colors flex items-center gap-1.5"
              >
                <Edit2 className="w-3.5 h-3.5 text-[#66FCF1]" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={handleSendVoiceNow}
                className="px-3.5 py-1.5 rounded-lg bg-[#66FCF1] hover:bg-[#7cfdf4] text-xs font-semibold text-[#0B0C10] shadow-[0_0_16px_rgba(102,252,241,0.22)] transition-all duration-200 flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Send Now</span>
              </button>
            </div>
          </div>
        )}

        {/* Bottom Error Notice (if error occurs while scrolled to bottom) */}
        {errorNotice && (
          <div className="mt-3 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-red-950/35 border border-red-500/30 text-red-300 text-xs animate-fadeIn">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <p>{errorNotice}</p>
            </div>
            <button
              onClick={() => setErrorNotice(null)}
              className="text-xs text-red-300 hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Text & Voice Input Bar */}
        <form onSubmit={handleTextSubmit} className="mt-4 pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1 min-w-0">
            <input
              ref={inputRef}
              type="text"
              className="w-full px-4 py-2.5 input-surface rounded-xl text-sm"
              placeholder="Type a command or query (e.g., 'Add a task to review docs')..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Prominent Talk to AI voice button */}
            <button
              type="button"
              onClick={handleToggleMic}
              disabled={isSubmitting || micState === 'processing'}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#66FCF1]/40 focus:ring-offset-2 focus:ring-offset-[#0B0C10] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex-1 sm:flex-none ${
                micState === 'listening'
                  ? 'bg-rose-500 hover:bg-rose-400 text-white shadow-[0_0_24px_rgba(244,63,94,0.35)] border border-rose-300/40 animate-pulse'
                  : 'bg-[#66FCF1] hover:bg-[#7cfdf4] text-[#0B0C10] shadow-[0_0_20px_rgba(102,252,241,0.22)]'
              }`}
              title={
                micState === 'listening'
                  ? 'Listening... Click to stop'
                  : micState === 'speaking'
                  ? 'Speaking... Click to stop'
                  : 'Click to speak to LifeOS'
              }
            >
              {micState === 'listening' ? (
                <>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-200 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                  </span>
                  <Mic className="w-4 h-4 text-white animate-pulse" />
                  <span>Listening...</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-[#0B0C10]" />
                  <span>Talk to AI</span>
                </>
              )}
            </button>

            {/* Send typed message button */}
            <Button
              type="submit"
              variant="secondary"
              size="md"
              disabled={isSubmitting || !inputValue.trim()}
              className="flex-1 sm:flex-none px-4 py-2.5"
            >
              <Send className="w-4 h-4 text-[#66FCF1]" />
              {isSubmitting ? 'Sending...' : 'Send'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
