import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Search, Filter, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Card from '../components/common/Card.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import TaskItem from '../features/tasks/TaskItem.jsx';
import TaskModal from '../features/tasks/TaskModal.jsx';
import { tasksAPI } from '../services/api.js';

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'completed'
  const [priorityFilter, setPriorityFilter] = useState('all'); // 'all' | 'high' | 'medium' | 'low'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Load tasks from backend
  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await tasksAPI.getAll();
      if (res?.data) {
        setTasks(res.data);
      }
    } catch (err) {
      console.error('Failed to load tasks:', err);
      setError(err.message || 'Failed to fetch tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Filter tasks based on search & selectors
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const titleMatch = task.title?.toLowerCase().includes(searchQuery.toLowerCase());
      const descMatch = task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSearch = !searchQuery.trim() || titleMatch || descMatch;

      const isCompleted = task.status === 'completed' || task.completed;
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'completed'
          ? isCompleted
          : !isCompleted;

      const matchesPriority =
        priorityFilter === 'all' ? true : task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter]);

  // Handlers
  const handleToggleComplete = async (id) => {
    try {
      const res = await tasksAPI.toggleComplete(id);
      if (res?.data) {
        setTasks((prev) =>
          prev.map((t) => (t._id === id || t.id === id ? res.data : t))
        );
      }
    } catch (err) {
      console.error('Failed to toggle task:', err);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await tasksAPI.delete(id);
      setTasks((prev) => prev.filter((t) => t._id !== id && t.id !== id));
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const handleEditClick = (task) => {
    setEditingTask({
      ...task,
      id: task._id || task.id,
    });
    setIsModalOpen(true);
  };

  const handleSaveTask = async (taskData) => {
    try {
      if (taskData.id) {
        const res = await tasksAPI.update(taskData.id, taskData);
        if (res?.data) {
          setTasks((prev) =>
            prev.map((t) => ((t._id === taskData.id || t.id === taskData.id) ? res.data : t))
          );
        }
      } else {
        const res = await tasksAPI.create(taskData);
        if (res?.data) {
          setTasks((prev) => [res.data, ...prev]);
        }
      }
    } catch (err) {
      console.error('Failed to save task:', err);
    } finally {
      setEditingTask(null);
    }
  };

  const pendingCount = tasks.filter((t) => t.status === 'pending' && !t.completed).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        subtitle={`Organize and track your daily priorities (${pendingCount} pending)`}
      >
        <Button
          variant="primary"
          size="md"
          onClick={() => {
            setEditingTask(null);
            setIsModalOpen(true);
          }}
        >
          <Plus className="w-4 h-4 mr-1" />
          Add Task
        </Button>
      </PageHeader>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Filter / Search Bar */}
      <Card noPadding className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-dark-700/50 border border-dark-600 rounded-xl text-gray-100 placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-dark-700/50 border border-dark-600 rounded-xl text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/50"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 bg-dark-700/50 border border-dark-600 rounded-xl text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/50"
            >
              <option value="all">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Task List */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-accent-400" />
        </div>
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title={searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' ? 'No matching tasks' : 'No tasks created yet'}
          message={
            searchQuery || statusFilter !== 'all' || priorityFilter !== 'all'
              ? 'Try adjusting your search query or filter options.'
              : 'Add your first task manually or tell the voice assistant!'
          }
        >
          <Button
            size="sm"
            onClick={() => {
              setEditingTask(null);
              setIsModalOpen(true);
            }}
          >
            Create Task
          </Button>
        </EmptyState>
      ) : (
        <div className="space-y-2.5">
          {filteredTasks.map((task) => (
            <TaskItem
              key={task._id || task.id}
              task={{
                ...task,
                id: task._id || task.id,
                completed: task.status === 'completed' || task.completed,
              }}
              onToggleComplete={handleToggleComplete}
              onEdit={handleEditClick}
              onDelete={handleDeleteTask}
            />
          ))}
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        task={editingTask}
      />
    </div>
  );
}
