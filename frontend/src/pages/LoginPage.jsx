import { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';
import RobotMascot from '../components/RobotMascot';

export default function LoginPage({ onSignIn, authLoading, authError, isSupabaseConfigured }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setLocalError('Please enter both your email and password.');
      return;
    }
    setLocalError('');
    await onSignIn(email, password);
  };

  const displayError = localError || authError;

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="glass-card rounded-3xl border border-blue-100/90 p-7 shadow-xl shadow-blue-500/10 sm:p-9">
          <div className="flex flex-col items-center text-center">
            <div className="rounded-3xl border border-white bg-white/90 p-2.5 shadow-md shadow-blue-500/10">
              <RobotMascot size={72} animate />
            </div>

            <div className="mt-4 flex items-center gap-1.5">
              <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                MeetFlow
              </span>
              <span className="rounded-lg bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
                AI
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Sign in to your private team workspace
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-amber-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Supabase environment variables are missing. Add{' '}
                <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to{' '}
                <code>.env.local</code>.
              </span>
            </div>
          )}

          {displayError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{displayError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-xs font-bold text-slate-700">
              Work Email
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-2xl border border-blue-100 bg-white py-2.5 pl-10 pr-4 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </label>

            <label className="block text-xs font-bold text-slate-700">
              Password
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border border-blue-100 bg-white py-2.5 pl-10 pr-11 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-blue-50 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={authLoading || !isSupabaseConfigured}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {authLoading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-blue-100 pt-4 text-[11px] font-medium text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
            <span>Protected by Supabase Auth &amp; Row-Level Security</span>
          </div>
        </div>
      </div>
    </div>
  );
}
