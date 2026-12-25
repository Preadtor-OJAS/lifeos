import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Bell, CheckCircle2, Clock, Loader2, AlertCircle } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Card from '../components/common/Card.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ReminderItem from '../features/reminders/ReminderItem.jsx';
import ReminderModal from '../features/reminders/ReminderModal.jsx';
import { remindersAPI } from '../services/api.js';

export default function RemindersPage() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' | 'completed'
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch reminders
  const loadReminders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await remindersAPI.getAll();
      if (res?.data) {
        setReminders(res.data);
      }
    } catch (err) {
      console.error('Failed to load reminders:', err);
      setError(err.message || 'Failed to fetch reminders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  // Filter based on active tab
  const displayedReminders = useMemo(() => {
    return reminders.filter((r) => {
      const isCompleted = r.status === 'completed' || r.completed;
      return activeTab === 'upcoming' ? !isCompleted : isCompleted;
    });
  }, [reminders, activeTab]);

  // Handlers
  const handleToggleComplete = async (id) => {
    try {
      const res = await remindersAPI.toggleComplete(id);
      if (res?.data) {
        setReminders((prev) =>
          prev.map((r) => ((r._id === id || r.id === id) ? res.data : r))
        );
      }
    } catch (err) {
      console.error('Failed to toggle reminder status:', err);
    }
  };

  const handleDeleteReminder = async (id) => {
    try {
      await remindersAPI.delete(id);
      setReminders((prev) => prev.filter((r) => r._id !== id && r.id !== id));
    } catch (err) {
      console.error('Failed to delete reminder:', err);
    }
  };

  const handleAddReminder = async (newReminder) => {
    try {
      const res = await remindersAPI.create(newReminder);
      if (res?.data) {
        setReminders((prev) => [res.data, ...prev]);
      }
    } catch (err) {
      console.error('Failed to create reminder:', err);
    }
  };

  const upcomingCount = reminders.filter((r) => r.status === 'upcoming' || !r.completed).length;
  const completedCount = reminders.filter((r) => r.status === 'completed' || r.completed).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reminders"
        subtitle="Manage upcoming schedule alerts and recurring notifications"
      >
        <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1" />
          Create Reminder
        </Button>
      </PageHeader>

      {error && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-950/35 border border-red-500/30 text-red-300 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <p>{error}</p>
        </div>
      )}

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
            activeTab === 'upcoming'
              ? 'bg-[#66FCF1] text-[#0B0C10] font-semibold shadow-[0_0_16px_rgba(102,252,241,0.18)]'
              : 'text-[#C5C6C7] hover:text-white hover:bg-[#1F2833]/70'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Upcoming</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs ${
              activeTab === 'upcoming'
                ? 'bg-[#0B0C10]/15 text-[#0B0C10]'
                : 'bg-[#1F2833] text-[#C5C6C7]'
            }`}
          >
            {upcomingCount}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('completed')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
            activeTab === 'completed'
              ? 'bg-[#66FCF1] text-[#0B0C10] font-semibold shadow-[0_0_16px_rgba(102,252,241,0.18)]'
              : 'text-[#C5C6C7] hover:text-white hover:bg-[#1F2833]/70'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Completed</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs ${
              activeTab === 'completed'
                ? 'bg-[#0B0C10]/15 text-[#0B0C10]'
                : 'bg-[#1F2833] text-[#C5C6C7]'
            }`}
          >
            {completedCount}
          </span>
        </button>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-[#66FCF1]" />
        </div>
      ) : displayedReminders.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={activeTab === 'upcoming' ? 'No upcoming reminders' : 'No completed reminders'}
          message={
            activeTab === 'upcoming'
              ? 'Schedule your next reminder using voice or the button above.'
              : 'Reminders you mark as completed will appear here.'
          }
        >
          {activeTab === 'upcoming' && (
            <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(true)}>
              Schedule Reminder
            </Button>
          )}
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {displayedReminders.map((reminder) => (
            <ReminderItem
              key={reminder._id || reminder.id}
              reminder={reminder}
              onToggleComplete={handleToggleComplete}
              onDelete={handleDeleteReminder}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      <ReminderModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAddReminder}
      />
    </div>
  );
}
