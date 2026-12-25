import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  CheckSquare,
  Wallet,
  Bell,
  Settings,
  AudioWaveform,
  X,
} from 'lucide-react';
import LifeOSLogo from '../common/LifeOSLogo.jsx';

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
          className="fixed inset-0 z-40 bg-[#0B0C10]/80 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0B0C10]/95 backdrop-blur-md border-r border-[var(--border)] flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-[var(--border)]">
          <LifeOSLogo size={36} showWordmark={true} />
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#C5C6C7] hover:text-white hover:bg-[#1F2833] lg:hidden transition-colors duration-200"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-[#66FCF1] text-[#0B0C10] font-semibold shadow-[0_0_20px_rgba(102,252,241,0.18)]'
                      : 'text-[#C5C6C7] font-medium hover:text-white hover:bg-[#1F2833]/75'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#0B0C10]' : 'text-[#C5C6C7]'
                        }`}
                      />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-md border ${
                          isActive
                            ? 'bg-[#0B0C10]/15 text-[#0B0C10] border-[#0B0C10]/25'
                            : 'bg-[#1F2833]/80 text-[#66FCF1] border-[#45A29E]/45'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Tagline footer */}
        <div className="p-4 m-3 rounded-xl bg-[#1F2833]/40 border border-[#45A29E]/30 shadow-[0_0_18px_rgba(102,252,241,0.06)]">
          <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1">
            <AudioWaveform className="w-4 h-4 text-[#66FCF1]" />
            <span>Voice-First AI</span>
          </div>
          <p className="text-[11px] text-[#C5C6C7]/80 leading-relaxed">
            "Your life, one conversation away."
          </p>
        </div>
      </aside>
    </>
  );
}

