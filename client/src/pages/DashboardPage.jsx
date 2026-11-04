import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  CheckSquare,
  Wallet,
  Bell,
  ArrowRight,
  Plus,
  TrendingUp,
  Activity,
  Loader2,
} from 'lucide-react';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import StatCard from '../components/common/StatCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ExpenseChart from '../features/expenses/ExpenseChart.jsx';
import TaskItem from '../features/tasks/TaskItem.jsx';
import ReminderItem from '../features/reminders/ReminderItem.jsx';
import TaskModal from '../features/tasks/TaskModal.jsx';
import ExpenseModal from '../features/expenses/ExpenseModal.jsx';
import ReminderModal from '../features/reminders/ReminderModal.jsx';
import { getGreeting, formatCurrency } from '../utils/formatters.js';
import { tasksAPI, expensesAPI, remindersAPI } from '../services/api.js';

export default function DashboardPage() {
  const navigate = useNavigate();
  const greeting = getGreeting();

  const [tasks, setTasks] = useState([]);
  const [expenseSummary, setExpenseSummary] = useState({
    totalSpending: 0,
    averageExpense: 0,
    totalCount: 0,
    categories: [],
  });
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal controls
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);

  // Fetch all dashboard data
  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [tasksRes, summaryRes, remindersRes] = await Promise.all([
        tasksAPI.getAll({ limit: 10 }),
        expensesAPI.getSummary(),
        remindersAPI.getAll({ limit: 10 }),
      ]);

      if (tasksRes?.data) setTasks(tasksRes.data);
      if (summaryRes?.data) setExpenseSummary(summaryRes.data);
      if (remindersRes?.data) setReminders(remindersRes.data);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError(err.message || 'Unable to connect to backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Derived metrics from actual data
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed' || t.completed).length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending' || !t.completed);
  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const totalExpenses = expenseSummary.totalSpending || 0;
  const upcomingReminders = reminders.filter((r) => r.status === 'upcoming' || !r.completed);

  // Chart data from real backend aggregation
  const expenseChartData = (expenseSummary.categories || []).map((cat) => ({
    category: cat.category,
    amount: cat.total,
  }));

  // Handlers
  const handleToggleTask = async (id) => {
    try {
      const res = await tasksAPI.toggleComplete(id);
      if (res?.data) {
        setTasks((prev) =>
          prev.map((t) => ((t.id === id || t._id === id) ? res.data : t))
        );
      }
    } catch (err) {
      console.error('Failed to toggle task:', err);
    }
  };

  const handleToggleReminder = async (id) => {
    try {
      const res = await remindersAPI.toggleComplete(id);
      if (res?.data) {
        setReminders((prev) =>
          prev.map((r) => ((r.id === id || r._id === id) ? res.data : r))
        );
      }
    } catch (err) {
      console.error('Failed to toggle reminder:', err);
    }
  };

  const handleAddTask = async (newTaskData) => {
    try {
      const res = await tasksAPI.create(newTaskData);
      if (res?.data) {
        setTasks((prev) => [res.data, ...prev]);
      }
    } catch (err) {
      console.error('Failed to create task:', err);
    }
  };

  const handleAddExpense = async (newExpenseData) => {
    try {
      await expensesAPI.create(newExpenseData);
      const summaryRes = await expensesAPI.getSummary();
      if (summaryRes?.data) setExpenseSummary(summaryRes.data);
    } catch (err) {
      console.error('Failed to add expense:', err);
    }
  };

  const handleAddReminder = async (newReminderData) => {
    try {
      const res = await remindersAPI.create(newReminderData);
      if (res?.data) {
        setReminders((prev) => [res.data, ...prev]);
      }
    } catch (err) {
      console.error('Failed to create reminder:', err);
    }
  };

  return (
    <div className="space-y-8">
      {/* A. Welcome Banner & Voice Assistant CTA */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-accent-600/30 via-indigo-600/20 to-dark-800/60 border border-accent-500/30 p-6 sm:p-8 backdrop-blur-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-500/20 text-accent-300 text-xs font-semibold uppercase tracking-wider border border-accent-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Voice-Activated LifeOS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {greeting}, Alex
            </h1>
            <p className="text-sm sm:text-base text-gray-300 max-w-xl">
              "Your life, one conversation away." Say what you need to do, spend, or remember — LifeOS handles the rest.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/assistant')}
              className="shadow-xl shadow-accent-500/25"
            >
              <Sparkles className="w-5 h-5 mr-1" />
              Talk to Assistant
            </Button>
          </div>
        </div>

        {/* Ambient background glow */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-accent-500/15 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* B. Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={CheckSquare}
          label="Total Tasks"
          value={loading ? '...' : totalTasks}
          trendLabel={`${pendingTasks.length} pending`}
          color="accent"
        />
        <StatCard
          icon={TrendingUp}
          label="Completed Tasks"
          value={loading ? '...' : completedTasks}
          trend={taskCompletionRate}
          trendLabel={`${taskCompletionRate}% completion rate`}
          color="emerald"
        />
        <StatCard
          icon={Wallet}
          label="Total Expenses"
          value={loading ? '...' : formatCurrency(totalExpenses)}
          trendLabel={`${expenseSummary.totalCount || 0} recorded`}
          color="amber"
        />
        <StatCard
          icon={Bell}
          label="Upcoming Reminders"
          value={loading ? '...' : upcomingReminders.length}
          trendLabel="Pending alerts"
          color="rose"
        />
      </div>

      {/* Quick Action Shortcuts */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-dark-800/40 border border-dark-700/40">
        <span className="text-xs font-semibold uppercase text-gray-400 tracking-wider mr-2">
          Quick Actions:
        </span>
        <Button variant="secondary" size="sm" onClick={() => setIsTaskModalOpen(true)}>
          <Plus className="w-3.5 h-3.5" />
          Add Task
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setIsExpenseModalOpen(true)}>
          <Plus className="w-3.5 h-3.5" />
          Add Expense
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setIsReminderModalOpen(true)}>
          <Plus className="w-3.5 h-3.5" />
          Create Reminder
        </Button>
        <Button variant="ghost" size="sm" onClick={() => navigate('/assistant')}>
          <Sparkles className="w-3.5 h-3.5 text-accent-400" />
          Voice Prompt
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-accent-400" />
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
          {error}
        </div>
      ) : (
        /* Productivity & Expense Breakdown Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Priority Tasks Preview (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <Card
              title="Recent & Priority Tasks"
              action={
                <button
                  onClick={() => navigate('/tasks')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent-400 hover:text-accent-300 transition-colors"
                >
                  <span>View all</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              }
            >
              {tasks.length === 0 ? (
                <EmptyState
                  title="All caught up!"
                  message="No active tasks in your queue right now."
                >
                  <Button size="sm" onClick={() => setIsTaskModalOpen(true)}>
                    Add a Task
                  </Button>
                </EmptyState>
              ) : (
                <div className="space-y-3">
                  {tasks.slice(0, 4).map((task) => (
                    <TaskItem
                      key={task._id || task.id}
                      task={{ ...task, id: task._id || task.id }}
                      onToggleComplete={handleToggleTask}
                    />
                  ))}
                </div>
              )}
            </Card>

            {/* Quick Voice Overview */}
            <Card title="AI Assistant Status">
              <div className="space-y-3.5">
                <div className="flex items-start gap-3 text-xs text-gray-300 pb-3 border-b border-dark-700/40">
                  <div className="w-6 h-6 rounded-lg bg-accent-500/10 text-accent-400 flex items-center justify-center shrink-0">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-semibold text-gray-200">Gemini Action Engine Active</span>
                    <p className="text-gray-400 mt-0.5">Supports tasks, expenses, reminders, and audio synthesis</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-xs text-gray-300">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                    <Activity className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-semibold text-gray-200">MongoDB Atlas Connected</span>
                    <p className="text-gray-400 mt-0.5">Real-time persistence across all devices</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Expenses & Reminders Preview (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Expense Breakdown */}
            <Card
              title="Spending by Category"
              action={
                <button
                  onClick={() => navigate('/expenses')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent-400 hover:text-accent-300 transition-colors"
                >
                  <span>Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              }
            >
              {expenseChartData.length === 0 ? (
                <EmptyState
                  title="No expense data"
                  message="Add your first expense to see your category breakdown."
                />
              ) : (
                <ExpenseChart data={expenseChartData} />
              )}
            </Card>

            {/* Upcoming Reminders */}
            <Card
              title="Upcoming Reminders"
              action={
                <button
                  onClick={() => navigate('/reminders')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent-400 hover:text-accent-300 transition-colors"
                >
                  <span>View all</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              }
            >
              {upcomingReminders.length === 0 ? (
                <EmptyState
                  title="No reminders scheduled"
                  message="Set reminders using voice commands or the add button."
                />
              ) : (
                <div className="space-y-3">
                  {upcomingReminders.slice(0, 3).map((reminder) => (
                    <ReminderItem
                      key={reminder._id || reminder.id}
                      reminder={{
                        ...reminder,
                        id: reminder._id || reminder.id,
                        date: reminder.dateTime || reminder.date,
                        time: reminder.dateTime ? new Date(reminder.dateTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : reminder.time,
                      }}
                      onToggleComplete={handleToggleReminder}
                    />
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* Quick Action Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleAddTask}
      />
      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        onSave={handleAddExpense}
      />
      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => setIsReminderModalOpen(false)}
        onSave={handleAddReminder}
      />
    </div>
  );
}
