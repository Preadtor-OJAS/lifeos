import { useState, useEffect } from 'react';
import { User, Volume2, Moon, Info, ShieldCheck, Sparkles, Check } from 'lucide-react';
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
  const [profile, setProfile] = useState({
    name: 'Alex Morgan',
    email: 'alex.morgan@lifeos.internal',
  });

  const [voiceSettings, setVoiceSettings] = useState(getStoredVoiceSettings);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [accentTheme, setAccentTheme] = useState('indigo');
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
      <Card title="User Profile">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-accent-600 to-indigo-400 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-accent-500/20 shrink-0">
            AM
          </div>
          <div className="flex-1 space-y-3 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Display Name"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
              <Input
                label="Email Address"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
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

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-dark-700/40 border border-dark-600/40">
            <div>
              <p className="text-sm font-medium text-gray-200">Spoken Feedback</p>
              <p className="text-xs text-gray-400">Read assistant responses aloud automatically using SpeechSynthesis</p>
            </div>
            <input
              type="checkbox"
              checked={voiceSettings.autoSpeak}
              onChange={(e) => handleVoiceSettingChange('autoSpeak', e.target.checked)}
              className="w-4 h-4 rounded text-accent-500 bg-dark-700 border-dark-600 focus:ring-accent-500 cursor-pointer"
            />
          </div>
        </div>
      </Card>

      {/* 3. Appearance & Theme */}
      <Card title="Theme & Aesthetics">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-200">Color Palette</p>
              <p className="text-xs text-gray-400">Current mode: Premium Dark Surface</p>
            </div>
            <Badge variant="primary">Dark Mode Active</Badge>
          </div>

          <div className="pt-2">
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Accent Color
            </label>
            <div className="flex items-center gap-3">
              {[
                { id: 'indigo', name: 'Indigo Accent', bg: 'bg-indigo-500' },
                { id: 'emerald', name: 'Emerald Accent', bg: 'bg-emerald-500' },
                { id: 'violet', name: 'Violet Accent', bg: 'bg-violet-500' },
              ].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setAccentTheme(c.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs border transition-all ${
                    accentTheme === c.id
                      ? 'border-accent-400 bg-dark-700 text-white'
                      : 'border-dark-700 bg-dark-800/40 text-gray-400'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full ${c.bg}`} />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* 4. Application Information */}
      <Card title="System Information">
        <div className="space-y-3 text-xs text-gray-400">
          <div className="flex items-center justify-between py-1.5 border-b border-dark-700/40">
            <span>Product Name</span>
            <span className="font-semibold text-gray-200">LifeOS</span>
          </div>
          <div className="flex items-center justify-between py-1.5 border-b border-dark-700/40">
            <span>Version</span>
            <span className="font-semibold text-gray-200">1.0.0-hackathon</span>
          </div>
          <div className="flex items-center justify-between py-1.5 border-b border-dark-700/40">
            <span>Architecture</span>
            <span className="font-semibold text-gray-200">React + Vite + Express + MongoDB Atlas</span>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span>AI Engine</span>
            <span className="font-semibold text-accent-400">Google Gemini API (@google/genai)</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
