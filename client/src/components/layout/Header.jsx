import { Menu, Bell, Calendar } from 'lucide-react';
import { UserButton, useUser } from '@clerk/clerk-react';
import { getCurrentDateString } from '../../utils/formatters.js';

export default function Header({ onMenuClick, title, subtitle }) {
  const currentDate = getCurrentDateString();
  const { user } = useUser();

  const displayName =
    user?.fullName ||
    user?.firstName ||
    user?.primaryEmailAddress?.emailAddress?.split('@')[0] ||
    'LifeOS User';
  const displayEmail = user?.primaryEmailAddress?.emailAddress || 'Personal Plan';

  return (
    <header className="h-16 bg-[#0B0C10]/80 backdrop-blur-md border-b border-[var(--border)] px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-xl text-[#C5C6C7] hover:text-white hover:bg-[#1F2833] lg:hidden transition-colors duration-200"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">{title}</h1>
          {subtitle && (
            <p className="text-xs text-[#C5C6C7]/75 hidden sm:block">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {/* Formatted Date */}
        <span className="hidden md:inline-flex items-center gap-2 text-xs font-medium text-[#C5C6C7] bg-[#1F2833]/55 border border-[#45A29E]/30 px-3 py-1.5 rounded-xl">
          <Calendar className="w-3.5 h-3.5 text-[#66FCF1]" />
          {currentDate}
        </span>

        {/* Notification Bell */}
        <div className="relative">
          <button
            className="w-9 h-9 rounded-xl bg-[#1F2833]/55 border border-[var(--border)] flex items-center justify-center text-[#C5C6C7] hover:text-[#66FCF1] hover:border-[#45A29E]/60 transition-all duration-200"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#66FCF1] ring-2 ring-[#0B0C10]" />
        </div>

        {/* Authenticated User Profile & Menu */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-[var(--border)]">
          <UserButton
            afterSignOutUrl="/sign-in"
            appearance={{
              elements: {
                avatarBox: 'w-9 h-9 ring-2 ring-[#45A29E]/60 hover:ring-[#66FCF1] transition-all',
              },
            }}
          />
          <div className="hidden lg:block text-left max-w-[160px]">
            <span className="block text-xs font-semibold text-white truncate">{displayName}</span>
            <span className="block text-[10px] text-[#C5C6C7]/70 truncate">{displayEmail}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

