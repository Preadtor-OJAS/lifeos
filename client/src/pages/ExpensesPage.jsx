import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Search, Wallet, TrendingDown, ArrowUpRight, Loader2, AlertCircle } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Card from '../components/common/Card.jsx';
import StatCard from '../components/common/StatCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ExpenseItem from '../features/expenses/ExpenseItem.jsx';
import ExpenseModal from '../features/expenses/ExpenseModal.jsx';
import ExpenseChart from '../features/expenses/ExpenseChart.jsx';
import { formatCurrency } from '../utils/formatters.js';
import { expensesAPI } from '../services/api.js';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({
    totalSpending: 0,
    averageExpense: 0,
    totalCount: 0,
    categories: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load all expenses and summary
  const loadExpensesData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [listRes, summaryRes] = await Promise.all([
        expensesAPI.getAll(),
        expensesAPI.getSummary(),
      ]);

      if (listRes?.data) setExpenses(listRes.data);
      if (summaryRes?.data) setSummary(summaryRes.data);
    } catch (err) {
      console.error('Failed to load expenses data:', err);
      setError(err.message || 'Failed to fetch expenses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExpensesData();
  }, [loadExpensesData]);

  // Derived metrics from real data
  const totalSpent = summary.totalSpending || 0;
  const averageExpense = summary.averageExpense || 0;
  const totalCount = summary.totalCount || expenses.length;

  // Filtered expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter((item) => {
      const matchesSearch = !searchQuery.trim() || item.title?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'all' ? true : item.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [expenses, searchQuery, categoryFilter]);

  // Chart aggregated data from backend
  const chartData = useMemo(() => {
    if (summary.categories && summary.categories.length > 0) {
      return summary.categories.map((c) => ({
        category: c.category,
        amount: c.total,
      }));
    }
    // Fallback if local calculation
    const map = {};
    expenses.forEach((item) => {
      map[item.category] = (map[item.category] || 0) + item.amount;
    });
    return Object.entries(map).map(([category, amount]) => ({ category, amount }));
  }, [summary.categories, expenses]);

  // Unique categories list for the filter dropdown
  const availableCategories = useMemo(() => {
    const set = new Set(expenses.map((e) => e.category).filter(Boolean));
    return Array.from(set);
  }, [expenses]);

  // Handlers
  const handleAddExpense = async (newExpenseData) => {
    try {
      await expensesAPI.create(newExpenseData);
      await loadExpensesData();
    } catch (err) {
      console.error('Failed to create expense:', err);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await expensesAPI.delete(id);
      await loadExpensesData();
    } catch (err) {
      console.error('Failed to delete expense:', err);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expense Tracker"
        subtitle="Manage your expenditures and view real-time category breakdowns"
      >
        <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1" />
          Add Expense
        </Button>
      </PageHeader>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={Wallet}
          label="Total Recorded Spending"
          value={loading ? '...' : formatCurrency(totalSpent)}
          trendLabel="All-time tracked"
          color="accent"
        />
        <StatCard
          icon={TrendingDown}
          label="Average Transaction"
          value={loading ? '...' : formatCurrency(averageExpense)}
          trendLabel="Per expense entry"
          color="amber"
        />
        <StatCard
          icon={ArrowUpRight}
          label="Total Transactions"
          value={loading ? '...' : totalCount}
          trendLabel="Logged items in database"
          color="emerald"
        />
      </div>

      {/* Main Breakdown & History Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Category Chart (5 cols) */}
        <div className="lg:col-span-5">
          <Card title="Category Distribution">
            {chartData.length === 0 ? (
              <EmptyState
                title="No categories to display"
                message="Add expenses to see a visual breakdown."
              />
            ) : (
              <ExpenseChart data={chartData} />
            )}
          </Card>
        </div>

        {/* Expense List and Search (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card noPadding className="p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search expenses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-dark-700/50 border border-dark-600 rounded-xl text-gray-100 placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 bg-dark-700/50 border border-dark-600 rounded-xl text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/50"
              >
                <option value="all">All Categories</option>
                <option value="Food & Dining">Food & Dining</option>
                <option value="Transportation">Transportation</option>
                <option value="Housing & Utilities">Housing & Utilities</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Shopping">Shopping</option>
                <option value="Health">Health</option>
                <option value="Other">Other</option>
                {availableCategories
                  .filter(
                    (c) =>
                      ![
                        'Food & Dining',
                        'Transportation',
                        'Housing & Utilities',
                        'Entertainment',
                        'Shopping',
                        'Health',
                        'Other',
                      ].includes(c)
                  )
                  .map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
              </select>
            </div>
          </Card>

          {loading ? (
            <div className="flex items-center justify-center p-12">
              <Loader2 className="w-8 h-8 animate-spin text-accent-400" />
            </div>
          ) : filteredExpenses.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title={searchQuery || categoryFilter !== 'all' ? 'No matching expenses' : 'No expenses recorded'}
              message={
                searchQuery || categoryFilter !== 'all'
                  ? 'Try clearing the search or category filters.'
                  : 'Record expenses with voice: "I spent 450 rupees on dinner".'
              }
            >
              <Button size="sm" onClick={() => setIsModalOpen(true)}>
                Add Expense
              </Button>
            </EmptyState>
          ) : (
            <div className="space-y-2.5">
              {filteredExpenses.map((expense) => (
                <ExpenseItem
                  key={expense._id || expense.id}
                  expense={{
                    ...expense,
                    id: expense._id || expense.id,
                  }}
                  onDelete={handleDeleteExpense}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Expense Modal */}
      <ExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAddExpense}
      />
    </div>
  );
}
