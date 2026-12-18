'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  KeyRound,
  Smartphone,
  Sparkles,
  UserPlus,
  LogIn,
  LogOut,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { PremiumNavbar } from '@/components/ui/PremiumNavbar';
import { BharatRailLogo } from '@/components/BharatRailLogo';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export function AuthCardView({ initialMode = 'signin' }: { initialMode?: 'signin' | 'signup' }) {
  const router = useRouter();
  const { user, login, register, logout } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [method, setMethod] = useState<'password' | 'otp'>('password');

  // Sign-In fields
  const [identifier, setIdentifier] = useState('rohan.kapoor@bharatrail.in');
  const [secret, setSecret] = useState('Tatkal@2026');

  // Sign-Up fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = await login({ identifier, secret, method });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
      return;
    }

    router.push('/');
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await register({ fullName, email, mobile, password });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Could not create your account.');
      return;
    }

    router.push('/');
  };

  const handleSignOut = async () => {
    setSubmitting(true);
    await logout();
    setSubmitting(false);
  };

  const fillDemoCredentials = (targetMethod: 'password' | 'otp') => {
    setMethod(targetMethod);
    setIdentifier('rohan.kapoor@bharatrail.in');
    setSecret(targetMethod === 'password' ? 'Tatkal@2026' : '123456');
    setError(null);
  };

  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm font-medium outline-none transition-colors ${
    isDark
      ? 'bg-[#060D1F] border-[#94C5FF]/20 text-white placeholder:text-slate-500 focus:border-[#F5C451]'
      : 'bg-white border-slate-200 text-[#0B2559] placeholder:text-slate-400 focus:border-[#1D5BFF]'
  }`;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PremiumNavbar />

      <div className="mx-auto w-full max-w-md my-auto px-4 py-8">
        <div className="premium-card p-8 sm:p-10">
          {/* Centered Bharat Rail Logo */}
          <div className="mb-5 flex justify-center">
            <BharatRailLogo variant="full" height={50} />
          </div>

          {user ? (
            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-4">
                <CheckCircle2 size={14} />
                <span>Active Bharat Rail Session</span>
              </div>

              <h1 className="font-display text-2xl font-bold tracking-tight mb-1">
                {user.fullName}
              </h1>
              <p className="text-sm text-[var(--text-secondary)] mb-1">{user.email}</p>
              <p className="text-xs font-mono text-[var(--text-muted)] mb-6">
                ID: {user.irctcId}
              </p>

              <div className="space-y-3">
                <Link
                  href="/"
                  className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-colors ${
                    isDark ? 'gold-gradient-btn' : 'navy-btn'
                  }`}
                >
                  Continue to Bharat Rail
                  <ArrowRight size={15} />
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={submitting}
                  className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold border transition-colors cursor-pointer disabled:opacity-60 ${
                    isDark
                      ? 'border-rose-400/30 text-rose-300 hover:bg-rose-500/10'
                      : 'border-rose-200 text-rose-600 hover:bg-rose-50'
                  }`}
                >
                  <LogOut size={15} />
                  {submitting ? 'Signing Out…' : 'Sign Out'}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-2">
                <ShieldCheck size={15} />
                <span>Silent Refresh Token Protection</span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-center mb-2">
                {mode === 'signin' ? 'Sign in to Bharat Rail' : 'Create your Bharat Rail ID'}
              </h1>
              <p className="text-sm text-[var(--text-secondary)] text-center mb-6">
                {mode === 'signin'
                  ? 'Sessions stay active silently so you are never logged out during 10:00 AM Tatkal checkout.'
                  : 'Register once for 1-click Tatkal checkout, R-Wallet refunds, and live coach wayfinding.'}
              </p>

              {/* Primary Mode Switch: Sign In vs Sign Up */}
              <div
                role="tablist"
                aria-label="Account mode"
                className={`grid grid-cols-2 p-1 rounded-xl mb-5 border ${
                  isDark ? 'bg-[#060D1F] border-[#94C5FF]/20' : 'bg-slate-100 border-slate-200/70'
                }`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                    mode === 'signin'
                      ? isDark
                        ? 'bg-[#13254D] text-[#F5C451]'
                        : 'bg-white text-[#0B2559] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <LogIn size={14} />
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                    mode === 'signup'
                      ? isDark
                        ? 'bg-[#13254D] text-[#F5C451]'
                        : 'bg-white text-[#0B2559] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <UserPlus size={14} />
                  Sign Up
                </button>
              </div>

              {mode === 'signin' ? (
                <>
                  {/* Secondary Sign-In Method: Password vs OTP */}
                  <div className="flex items-center justify-center gap-2 mb-5">
                    <button
                      type="button"
                      onClick={() => {
                        setMethod('password');
                        setSecret('Tatkal@2026');
                        setError(null);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        method === 'password'
                          ? isDark
                            ? 'bg-[#13254D] border-[#F5C451]/40 text-[#F5C451]'
                            : 'bg-[#0B2559]/5 border-[#0B2559]/25 text-[#0B2559]'
                          : 'border-transparent text-[var(--text-muted)]'
                      }`}
                    >
                      <KeyRound size={12} />
                      Password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMethod('otp');
                        setSecret('123456');
                        setError(null);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        method === 'otp'
                          ? isDark
                            ? 'bg-[#13254D] border-[#F5C451]/40 text-[#F5C451]'
                            : 'bg-[#0B2559]/5 border-[#0B2559]/25 text-[#0B2559]'
                          : 'border-transparent text-[var(--text-muted)]'
                      }`}
                    >
                      <Smartphone size={12} />
                      OTP Login
                    </button>
                  </div>

                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div>
                      <label
                        htmlFor="login-identifier"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                      >
                        Bharat Rail ID, Email, or Mobile
                      </label>
                      <input
                        id="login-identifier"
                        type="text"
                        required
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="rohan.kapoor@bharatrail.in"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="login-secret"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                      >
                        {method === 'password' ? 'Password' : '6-Digit OTP'}
                      </label>
                      <input
                        id="login-secret"
                        type={method === 'password' ? 'password' : 'text'}
                        required
                        maxLength={method === 'otp' ? 6 : undefined}
                        value={secret}
                        onChange={(e) => setSecret(e.target.value)}
                        placeholder={method === 'password' ? '••••••••' : '123456'}
                        className={`${inputClass} ${
                          method === 'otp' ? 'font-mono tracking-[0.35em] text-center' : ''
                        }`}
                      />
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                      >
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className={`w-full py-3.5 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60 ${
                        isDark ? 'gold-gradient-btn' : 'navy-btn'
                      }`}
                    >
                      {submitting ? 'Establishing Silent Session…' : 'Sign In Securely'}
                    </button>
                  </form>

                  <div
                    className={`mt-6 pt-5 border-t flex items-center justify-between gap-2 text-xs ${
                      isDark
                        ? 'border-[#94C5FF]/15 text-slate-400'
                        : 'border-slate-100 text-slate-500'
                    }`}
                  >
                    <span>Demo: ROHAN_K94</span>
                    <button
                      type="button"
                      onClick={() => fillDemoCredentials(method)}
                      className={`inline-flex items-center gap-1.5 font-semibold cursor-pointer ${
                        isDark ? 'text-[#F5C451] hover:underline' : 'text-[#1D5BFF] hover:underline'
                      }`}
                    >
                      <Sparkles size={13} />
                      Fill Demo Credentials
                    </button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleSignUp} className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="signup-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aditya Sharma"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-mobile"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      Mobile Number (10 Digits)
                    </label>
                    <input
                      id="signup-mobile"
                      type="tel"
                      required
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                      placeholder="9876543210"
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="signup-password"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                      >
                        Password
                      </label>
                      <input
                        id="signup-password"
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 chars"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="signup-confirm"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                      >
                        Confirm Password
                      </label>
                      <input
                        id="signup-confirm"
                        type="password"
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className={`w-full py-3.5 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60 ${
                      isDark ? 'gold-gradient-btn' : 'navy-btn'
                    }`}
                  >
                    {submitting ? 'Creating Bharat Rail ID…' : 'Create Account & Sign In'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>

      <footer className="pb-8 px-4 text-center text-xs text-[var(--text-muted)]">
        HttpOnly Refresh Cookie Rotation · Zero Unexpected Tatkal Logouts
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return <AuthCardView initialMode="signin" />;
}
