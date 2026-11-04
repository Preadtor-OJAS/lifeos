import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  CheckSquare,
  Wallet,
  Bell,
  Settings,
  X,
  Zap,
} from 'lucide-react';

const navigationItems = [
  { name: 'Overview', to: '/', icon: LayoutDashboard },
  { name: 'AI Assistant', to: '/assistant', icon: Sparkles, badge: 'Voice' },
  { name: 'Tasks', to: '/tasks', icon: CheckSquare },
  { name: 'Expenses', to: '/expenses', icon: Wallet },
  { name: 'Reminders', to: '/reminders', icon: Bell },
  { name: 'Settings', to: '/settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-dark-950/80 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-dark-900 border-r border-dark-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-dark-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent-600 to-indigo-400 flex items-center justify-center shadow-lg shadow-accent-500/20">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">LifeOS</span>
              <span className="block text-[10px] text-gray-400 font-medium tracking-wide uppercase">AI Workspace</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-dark-800 lg:hidden transition-colors"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-accent-500/15 text-accent-400 border border-accent-500/30 shadow-sm'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-dark-800/60'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-md bg-accent-500/20 text-accent-300 border border-accent-500/30">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Tagline footer */}
        <div className="p-4 m-3 rounded-xl bg-dark-800/40 border border-dark-700/40">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-300 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-accent-400" />
            <span>Voice-First AI</span>
          </div>
          <p className="text-[11px] text-gray-400 leading-relaxed">
            "Your life, one conversation away."
          </p>
        </div>
      </aside>
    </>
  );
}

