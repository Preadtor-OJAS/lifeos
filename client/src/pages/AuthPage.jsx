import { SignIn, SignUp, useAuth } from '@clerk/clerk-react';
import { Navigate } from 'react-router-dom';
import { AudioWaveform, CheckSquare, Wallet, Bell } from 'lucide-react';
import LifeOSLogo from '../components/common/LifeOSLogo.jsx';
import LoadingState from '../components/common/LoadingState.jsx';

export default function AuthPage({ mode = 'sign-in' }) {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#0B0C10] flex items-center justify-center">
        <LoadingState message="Checking session..." />
      </div>
    );
  }

  if (isSignedIn) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-[#0B0C10] text-white relative overflow-hidden flex items-center justify-center p-4 sm:p-8">
      {/* Subtle abstract flowing wave background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.6] animate-wave-drift"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="auth-wave-1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1F2833" stopOpacity="0" />
              <stop offset="48%" stopColor="#263b4a" stopOpacity="0.52" />
              <stop offset="82%" stopColor="#45A29E" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#0B0C10" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="auth-wave-2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1F2833" stopOpacity="0" />
              <stop offset="40%" stopColor="#45A29E" stopOpacity="0.15" />
              <stop offset="72%" stopColor="#1b2a36" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0B0C10" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="auth-wave-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#66FCF1" stopOpacity="0" />
              <stop offset="50%" stopColor="#66FCF1" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#45A29E" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M120,-60 C460,180 860,-40 1520,240 L1520,410 C960,120 560,300 100,90 Z"
            fill="url(#auth-wave-1)"
          />
          <path
            d="M180,-20 C520,200 900,-10 1500,280"
            fill="none"
            stroke="url(#auth-wave-stroke)"
            strokeWidth="1.2"
          />
          <path
            d="M-60,620 C280,450 660,790 1080,560 C1280,455 1400,490 1520,440 L1520,960 L-60,960 Z"
            fill="url(#auth-wave-2)"
          />
          <path
            d="M-40,680 C300,500 680,820 1100,600 C1290,500 1410,530 1520,490"
            fill="none"
            stroke="url(#auth-wave-stroke)"
            strokeWidth="1.4"
          />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Brand & Value Proposition */}
        <div className="lg:col-span-6 space-y-7 text-center lg:text-left">
          <div className="flex justify-center lg:justify-start">
            <LifeOSLogo size={44} showWordmark={true} />
          </div>

          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1F2833]/70 border border-[#45A29E]/50 text-[#66FCF1] text-xs font-semibold uppercase tracking-wider">
              <AudioWaveform className="w-3.5 h-3.5" />
              <span>Voice-First AI Workspace</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
              Your life,{' '}
              <span className="text-[#66FCF1]">one conversation</span> away.
            </h1>

            <p className="text-sm sm:text-base text-[#C5C6C7]/85 max-w-md mx-auto lg:mx-0 leading-relaxed">
              Sign in to manage tasks, track expenses, and schedule reminders naturally with voice or text powered by Gemini AI.
            </p>
          </div>

          <div className="hidden sm:grid grid-cols-3 gap-3 pt-2 max-w-md mx-auto lg:mx-0">
            {[
              { icon: CheckSquare, label: 'Smart Tasks' },
              { icon: Wallet, label: 'Expense AI' },
              { icon: Bell, label: 'Reminders' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="p-3 rounded-xl bg-[#1F2833]/45 border border-[var(--border)] flex flex-col items-center lg:items-start gap-2"
              >
                <Icon className="w-4 h-4 text-[#66FCF1]" />
                <span className="text-xs font-medium text-[#C5C6C7]">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Clerk Auth Form */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-[420px]">
            {mode === 'sign-up' ? (
              <SignUp
                routing="path"
                path="/sign-up"
                signInUrl="/sign-in"
                fallbackRedirectUrl="/"
              />
            ) : (
              <SignIn
                routing="path"
                path="/sign-in"
                signUpUrl="/sign-up"
                fallbackRedirectUrl="/"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
