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
    <div className="min-h-screen bg-dark-950 text-gray-100 flex flex-col antialiased">
      <Sidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64 flex flex-col flex-1">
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
