import { useState, useEffect } from 'react';
import { useUser, useClerk } from '@clerk/clerk-react';
import { Volume2, LogOut } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import Select from '../components/common/Select.jsx';
import Badge from '../components/common/Badge.jsx';
import {
  getStoredVoiceSettings,
  saveStoredVoiceSettings,
  getAvailableVoices,
  speakText,
  stopSpeaking,
} from '../services/speech.js';

export default function SettingsPage() {
  const { user } = useUser();
  const { signOut } = useClerk();

  const displayName =
    user?.fullName ||
    user?.firstName ||
    user?.primaryEmailAddress?.emailAddress?.split('@')[0] ||
    'LifeOS User';
  const displayEmail = user?.primaryEmailAddress?.emailAddress || 'No email on file';
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const [voiceSettings, setVoiceSettings] = useState(getStoredVoiceSettings);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [accentTheme, setAccentTheme] = useState('cyan');
  const [testSpeaking, setTestSpeaking] = useState(false);

  useEffect(() => {
    // Populate browser voices
    const updateVoices = () => {
      const voices = getAvailableVoices();
      if (voices && voices.length > 0) {
        setAvailableVoices(voices);
      }
    };

    updateVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  const handleVoiceSettingChange = (field, value) => {
    const updated = { ...voiceSettings, [field]: value };
    setVoiceSettings(updated);
    saveStoredVoiceSettings(updated);
  };

  const handleTestSpeech = () => {
    if (testSpeaking) {
      stopSpeaking();
      setTestSpeaking(false);
      return;
    }

    setTestSpeaking(true);
    speakText("Hello! This is LifeOS speaking with your chosen voice configuration.", {
      ...voiceSettings,
      force: true,
      onStart: () => setTestSpeaking(true),
      onEnd: () => setTestSpeaking(false),
      onError: () => setTestSpeaking(false),
    });
  };

  const voiceOptions = [
    { value: 'system-default', label: 'System Default' },
    ...availableVoices.map((v) => ({
      value: v.name,
      label: `${v.name} (${v.lang})`,
    })),
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Settings & Preferences"
        subtitle="Manage your profile presentation, voice options, and system appearance"
      />

      {/* 1. Profile Presentation */}
      <Card
        title="User Profile"
        action={
          <Button
            variant="danger"
            size="sm"
            onClick={() => signOut({ redirectUrl: '/sign-in' })}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </Button>
        }
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {user?.imageUrl ? (
            <img
              src={user.imageUrl}
              alt={displayName}
              className="w-20 h-20 rounded-2xl object-cover ring-2 ring-[#45A29E]/60 shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#45A29E] to-[#66FCF1] flex items-center justify-center text-[#0B0C10] text-2xl font-bold shadow-[0_0_24px_rgba(102,252,241,0.18)] shrink-0">
              {initials}
            </div>
          )}
          <div className="flex-1 space-y-3 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Display Name"
                value={displayName}
                readOnly
                disabled
              />
              <Input
                label="Email Address"
                value={displayEmail}
                readOnly
                disabled
              />
            </div>
            <p className="text-xs text-[#C5C6C7]/70">
              Managed via Clerk. Use your profile menu in the top bar to update your account or password.
            </p>
          </div>
        </div>
      </Card>

      {/* 2. Voice Preferences */}
      <Card
        title="Voice Synthesis & Recognition"
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={handleTestSpeech}
            className="flex items-center gap-1.5"
          >
            <Volume2 className="w-3.5 h-3.5 text-accent-400" />
            <span>{testSpeaking ? 'Stop Test' : 'Test Speech'}</span>
          </Button>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Synthesizer Voice"
              value={voiceSettings.voice}
              onChange={(e) => handleVoiceSettingChange('voice', e.target.value)}
              options={voiceOptions.length > 1 ? voiceOptions : [
                { value: 'system-default', label: 'System Default' },
                { value: 'natural-female', label: 'English Voice (Natural)' },
              ]}
            />

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-300">
                Speech Rate ({voiceSettings.rate}x)
              </label>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={voiceSettings.rate}
                onChange={(e) => handleVoiceSettingChange('rate', parseFloat(e.target.value))}
                className="w-full accent-accent-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0B0C10]/60 border border-[var(--border)]">
            <div>
              <p className="text-sm font-medium text-white">Spoken Feedback</p>
              <p className="text-xs text-[#C5C6C7]/75">Read assistant responses aloud automatically using SpeechSynthesis</p>
            </div>
            <input
              type="checkbox"
              checked={voiceSettings.autoSpeak}
              onChange={(e) => handleVoiceSettingChange('autoSpeak', e.target.checked)}
              className="w-4 h-4 rounded accent-[#66FCF1] bg-[#1F2833] border-[var(--border)] cursor-pointer"
            />
          </div>
        </div>
      </Card>

      {/* 3. Appearance & Theme */}
      <Card title="Theme & Aesthetics">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white">Color Palette</p>
              <p className="text-xs text-[#C5C6C7]/75">Smoky Obsidian & Electric Cyan (#0B0C10 / #1F2833 / #66FCF1 / #45A29E)</p>
            </div>
            <Badge variant="primary">Active Theme</Badge>
          </div>

          <div className="pt-2">
            <label className="block text-xs font-semibold text-[#C5C6C7]/75 uppercase tracking-wider mb-2">
              Design System Tokens
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {[
                { id: 'bg', name: 'Background #0B0C10', hex: '#0B0C10' },
                { id: 'surface', name: 'Surface #1F2833', hex: '#1F2833' },
                { id: 'text', name: 'Silver #C5C6C7', hex: '#C5C6C7' },
                { id: 'cyan', name: 'Electric Cyan #66FCF1', hex: '#66FCF1' },
                { id: 'muted-cyan', name: 'Muted Cyan #45A29E', hex: '#45A29E' },
              ].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setAccentTheme(c.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs border transition-all duration-200 ${
                    accentTheme === c.id
                      ? 'border-[#66FCF1] bg-[#1F2833] text-white shadow-[0_0_12px_rgba(102,252,241,0.12)]'
                      : 'border-[var(--border)] bg-[#0B0C10]/60 text-[#C5C6C7]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* 4. Application Information */}
      <Card title="System Information">
        <div className="space-y-3 text-xs text-[#C5C6C7]">
          <div className="flex items-center justify-between py-1.5 border-b border-[var(--border)]">
            <span>Product Name</span>
            <span className="font-semibold text-white">LifeOS</span>
          </div>
          <div className="flex items-center justify-between py-1.5 border-b border-[var(--border)]">
            <span>Version</span>
            <span className="font-semibold text-white">1.0.0-hackathon</span>
          </div>
          <div className="flex items-center justify-between py-1.5 border-b border-[var(--border)]">
            <span>Architecture</span>
            <span className="font-semibold text-white">React + Vite + Express + MongoDB Atlas</span>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span>AI Engine</span>
            <span className="font-semibold text-[#66FCF1]">Google Gemini API (@google/genai)</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
