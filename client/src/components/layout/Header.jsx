import { Menu, Bell, User } from 'lucide-react';
import { getCurrentDateString } from '../../utils/formatters.js';

export default function Header({ onMenuClick, title, subtitle }) {
  const currentDate = getCurrentDateString();

  return (
    <header className="h-16 bg-dark-900/60 backdrop-blur-md border-b border-dark-800 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-xl text-gray-400 hover:text-gray-200 hover:bg-dark-800 lg:hidden transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base sm:text-lg font-semibold text-gray-100">{title}</h1>
          {subtitle && (
            <p className="text-xs text-gray-400 hidden sm:block">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {/* Formatted Date */}
        <span className="hidden md:inline-block text-xs font-medium text-gray-400 bg-dark-800/60 border border-dark-700/40 px-3 py-1.5 rounded-lg">
          {currentDate}
        </span>

        {/* Notification Bell Placeholder */}
        <div className="relative">
          <button
            className="w-9 h-9 rounded-xl bg-dark-800/60 border border-dark-700/40 flex items-center justify-center text-gray-400 hover:text-gray-200 hover:bg-dark-700/60 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-500 ring-2 ring-dark-900" />
        </div>

        {/* User Avatar Placeholder */}
        <div className="flex items-center gap-2 pl-2 border-l border-dark-800">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent-500 to-indigo-400 flex items-center justify-center text-white font-semibold text-xs shadow-sm">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden lg:block text-left">
            <span className="block text-xs font-semibold text-gray-200">Alex Morgan</span>
            <span className="block text-[10px] text-gray-400">Personal Plan</span>
          </div>
        </div>
      </div>
    </header>
  );
}

