import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';

const pageMeta = {
  '/': {
    title: 'Overview',
    subtitle: 'Track your daily productivity and personal metrics',
  },
  '/assistant': {
    title: 'AI Voice Assistant',
    subtitle: 'Speak or type naturally to manage your life',
  },
  '/tasks': {
    title: 'Tasks',
    subtitle: 'Organize and prioritize your daily action items',
  },
  '/expenses': {
    title: 'Expenses',
    subtitle: 'Monitor financial habits and categorize spending',
  },
  '/reminders': {
    title: 'Reminders',
    subtitle: 'Never miss important deadlines or events',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Manage your preferences and voice configuration',
  },
};

export default function MainLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const currentMeta = pageMeta[location.pathname] || {
    title: 'LifeOS',
    subtitle: 'Personal AI Operating System',
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)] flex flex-col antialiased relative overflow-x-clip">
      {/* Subtle abstract flowing smoke/wave background (lightweight SVG) */}
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden z-0"
        aria-hidden="true"
      >
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.55] animate-wave-drift"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="wave-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1F2833" stopOpacity="0" />
              <stop offset="45%" stopColor="#263b4a" stopOpacity="0.48" />
              <stop offset="80%" stopColor="#45A29E" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0B0C10" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="wave-grad-2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1F2833" stopOpacity="0" />
              <stop offset="38%" stopColor="#45A29E" stopOpacity="0.14" />
              <stop offset="68%" stopColor="#1b2a36" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#0B0C10" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="wave-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#66FCF1" stopOpacity="0" />
              <stop offset="50%" stopColor="#66FCF1" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#45A29E" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Upper sweeping dark charcoal/blue ribbon */}
          <path
            d="M200,-80 C520,160 880,-40 1520,260 L1520,420 C960,120 580,290 140,80 Z"
            fill="url(#wave-grad-1)"
          />
          <path
            d="M260,-40 C560,180 920,-20 1500,290"
            fill="none"
            stroke="url(#wave-stroke)"
            strokeWidth="1.2"
          />

          {/* Lower flowing silk wave */}
          <path
            d="M-60,640 C280,460 660,780 1080,560 C1280,455 1400,490 1520,440 L1520,960 L-60,960 Z"
            fill="url(#wave-grad-2)"
          />
          <path
            d="M-40,700 C300,510 680,820 1100,600 C1290,500 1410,530 1520,490"
            fill="none"
            stroke="url(#wave-stroke)"
            strokeWidth="1.4"
          />
          <path
            d="M120,860 C460,600 840,840 1480,540"
            fill="none"
            stroke="url(#wave-stroke)"
            strokeWidth="0.9"
            strokeOpacity="0.7"
          />
        </svg>
      </div>

      <Sidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64 flex flex-col flex-1 relative z-10">
        <Header
          onMenuClick={() => setMobileMenuOpen(true)}
          title={currentMeta.title}
          subtitle={currentMeta.subtitle}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
