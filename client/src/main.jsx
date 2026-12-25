import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ClerkProvider } from '@clerk/clerk-react';
import App from './App.jsx';
import { clerkAppearance } from './components/auth/clerkTheme.js';
import './index.css';

const PUBLISHABLE_KEY =
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ||
  import.meta.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

const root = ReactDOM.createRoot(document.getElementById('root'));

if (!PUBLISHABLE_KEY) {
  root.render(
    <React.StrictMode>
      <div className="min-h-screen bg-[#0B0C10] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-[#1F2833]/70 border border-[rgba(197,198,199,0.14)] p-6 text-center space-y-3 shadow-2xl">
          <h1 className="text-lg font-bold text-[#66FCF1]">Clerk Configuration Missing</h1>
          <p className="text-sm text-[#C5C6C7]">
            Please set <code className="text-white bg-[#0B0C10] px-1.5 py-0.5 rounded">VITE_CLERK_PUBLISHABLE_KEY</code> in{' '}
            <code className="text-white bg-[#0B0C10] px-1.5 py-0.5 rounded">client/.env</code> or your deployment environment variables and rebuild.
          </p>
        </div>
      </div>
    </React.StrictMode>
  );
} else {
  root.render(
    <React.StrictMode>
      <ClerkProvider
        publishableKey={PUBLISHABLE_KEY}
        appearance={clerkAppearance}
        signInUrl="/sign-in"
        signUpUrl="/sign-up"
        afterSignOutUrl="/sign-in"
      >
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ClerkProvider>
    </React.StrictMode>
  );
}

