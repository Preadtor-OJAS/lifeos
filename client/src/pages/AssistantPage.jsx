import { useState, useEffect, useRef } from 'react';
import { Send, Trash2, Sparkles, VolumeX, AlertCircle } from 'lucide-react';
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

const exampleCommands = [
  'Add a task to complete my assignment tomorrow.',
  'I spent 250 rupees on lunch.',
  'Remind me to submit my assignment tomorrow at 6 PM.',
  'Show my pending tasks.',
  'How much did I spend this month?',
];

export default function AssistantPage() {
  const [micState, setMicState] = useState('idle'); // 'idle' | 'listening' | 'processing' | 'speaking'
  const [inputValue, setInputValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorNotice, setErrorNotice] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const pendingActionRef = useRef(null);
  const [messages, setMessages] = useState([
    {
      id: 'm-1',
      role: 'assistant',
      content: "Hello! I'm your LifeOS voice assistant. How can I help you manage your tasks, expenses, or reminders today?",
      timestamp: new Date(),
    },
  ]);

  const recognizerRef = useRef(null);
  const chatEndRef = useRef(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, micState]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      if (recognizerRef.current) {
        try {
          recognizerRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Process a text message to the assistant
  const processAssistantMessage = async (text) => {
    if (!text || !text.trim() || isSubmitting) return;

    setErrorNotice(null);
    setIsSubmitting(true);
    setMicState('processing');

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
          onStart: () => setMicState('speaking'),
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
          onStart: () => setMicState('speaking'),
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
    } finally {
      setIsSubmitting(false);
      // If not speaking, reset to idle
      if (micState !== 'speaking') {
        setMicState((curr) => (curr === 'speaking' ? 'speaking' : 'idle'));
      }
    }
  };

  // Handle explicit confirmation for delete
  const handleConfirmAction = async (msg, confirmed) => {
    // Mark as resolved
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, resolved: true } : m))
    );

    setMicState('processing');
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
        onStart: () => setMicState('speaking'),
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
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
      setMicState('idle');
      return;
    }

    if (micState === 'processing') return;

    // Check support
    if (!isSpeechRecognitionSupported()) {
      setErrorNotice(
        'Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari, or type your message below.'
      );
      return;
    }

    try {
      const recognizer = createSpeechRecognizer({
        language: 'en-IN',
        onStart: () => {
          setMicState('listening');
          setErrorNotice(null);
        },
        onResult: (transcript) => {
          setMicState('processing');
          processAssistantMessage(transcript);
        },
        onError: (errMsg) => {
          setErrorNotice(errMsg);
          setMicState('idle');
        },
        onEnd: () => {
          setMicState((curr) => (curr === 'listening' ? 'idle' : curr));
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

  const handleTextSubmit = (e) => {
    e?.preventDefault();
    if (!inputValue.trim() || isSubmitting) return;
    const text = inputValue;
    setInputValue('');
    processAssistantMessage(text);
  };

  const handleExampleClick = (text) => {
    setInputValue(text);
  };

  const handleClearHistory = () => {
    stopSpeaking();
    setPendingAction(null);
    pendingActionRef.current = null;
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
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
            <p>{errorNotice}</p>
          </div>
          <button
            onClick={() => setErrorNotice(null)}
            className="text-xs text-amber-400 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Voice Visualizer Card */}
      <Card noPadding className="overflow-hidden">
        <VoiceVisualizer
          state={micState}
          onToggleMic={handleToggleMic}
          onStopSpeaking={handleStopSpeaking}
        />
      </Card>

      {/* Suggested Example Commands */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase text-gray-400 tracking-wider">
          Suggested Voice Commands:
        </p>
        <div className="flex flex-wrap gap-2">
          {exampleCommands.map((cmd) => (
            <button
              key={cmd}
              onClick={() => handleExampleClick(cmd)}
              className="px-3.5 py-1.5 rounded-xl bg-dark-800/60 hover:bg-dark-700/80 border border-dark-700/50 hover:border-accent-500/40 text-xs text-gray-300 hover:text-white transition-all text-left flex items-center gap-2"
            >
              <Sparkles className="w-3 h-3 text-accent-400 shrink-0" />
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
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 text-xs font-medium transition-colors border border-red-500/30"
              >
                <VolumeX className="w-3.5 h-3.5" />
                <span>Stop Speaking</span>
              </button>
            )}
            <button
              onClick={handleClearHistory}
              className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-400 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        }
      >
        <div className="min-h-[240px] max-h-[420px] overflow-y-auto pr-2 space-y-1">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Text Input Fallback Bar */}
        <form onSubmit={handleTextSubmit} className="mt-4 pt-4 border-t border-dark-700/50 flex gap-2">
          <input
            type="text"
            className="flex-1 px-4 py-2.5 bg-dark-700/50 border border-dark-600 rounded-xl text-gray-100 placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500"
            placeholder="Type a command or query (e.g., 'Add a task to review docs')..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isSubmitting}
          />
          <Button type="submit" variant="primary" size="md" disabled={isSubmitting || !inputValue.trim()}>
            <Send className="w-4 h-4 mr-1" />
            {isSubmitting ? 'Sending...' : 'Send'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
