'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, KeyRound, Smartphone, Sparkles } from 'lucide-react';
import { IrctcLogo } from '@/components/IrctcLogo';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [method, setMethod] = useState<'password' | 'otp'>('password');
  const [identifier, setIdentifier] = useState('rohan.kapoor@irctc-nextgen.in');
  const [secret, setSecret] = useState('Tatkal@2026');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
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

  const fillDemoCredentials = (targetMethod: 'password' | 'otp') => {
    setMethod(targetMethod);
    setIdentifier('rohan.kapoor@irctc-nextgen.in');
    setSecret(targetMethod === 'password' ? 'Tatkal@2026' : '123456');
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] text-[var(--text-primary)] px-4 py-8">
      <header className="mx-auto w-full max-w-6xl flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <IrctcLogo iconSize={34} layout="horizontal" />
        </div>
      </header>

      <div className="mx-auto w-full max-w-md my-auto py-8">
        <div className="premium-card p-8 sm:p-10">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-3">
            <ShieldCheck size={15} />
            <span>Silent Refresh Token Protection</span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight mb-2">
            Sign in to IRCTC NextGen
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            Sessions rotate silently in the background so you are never logged out during 10:00 AM Tatkal checkout.
          </p>

          <div
            role="tablist"
            aria-label="Login method"
            className={`grid grid-cols-2 p-1 rounded-xl mb-6 ${
              isDark ? 'bg-[#0B1120] border border-[#E8C166]/20' : 'bg-slate-100'
            }`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={method === 'password'}
              onClick={() => {
                setMethod('password');
                setSecret('Tatkal@2026');
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                method === 'password'
                  ? isDark
                    ? 'bg-[#1A253A] text-[#E8C166]'
                    : 'bg-white text-[#0F1E3D] shadow-sm'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <KeyRound size={14} />
              Password
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={method === 'otp'}
              onClick={() => {
                setMethod('otp');
                setSecret('123456');
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                method === 'otp'
                  ? isDark
                    ? 'bg-[#1A253A] text-[#E8C166]'
                    : 'bg-white text-[#0F1E3D] shadow-sm'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Smartphone size={14} />
              OTP Login
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
              >
                IRCTC ID, Email, or Mobile
              </label>
              <input
                id="login-identifier"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="rohan.kapoor@irctc-nextgen.in"
                className={`w-full rounded-xl border px-4 py-3 text-sm font-medium outline-none transition-colors ${
                  isDark
                    ? 'bg-[#0B1120] border-[#E8C166]/25 text-white focus:border-[#E8C166]'
                    : 'bg-white border-slate-200 text-[#0F1E3D] focus:border-[#2563EB]'
                }`}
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
                className={`w-full rounded-xl border px-4 py-3 text-sm font-semibold outline-none transition-colors ${
                  method === 'otp' ? 'font-mono tracking-[0.35em] text-center' : ''
                } ${
                  isDark
                    ? 'bg-[#0B1120] border-[#E8C166]/25 text-white focus:border-[#E8C166]'
                    : 'bg-white border-slate-200 text-[#0F1E3D] focus:border-[#2563EB]'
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
              isDark ? 'border-[#E8C166]/15 text-slate-400' : 'border-slate-100 text-slate-500'
            }`}
          >
            <span>Demo: ROHAN_K94</span>
            <button
              type="button"
              onClick={() => fillDemoCredentials(method)}
              className={`inline-flex items-center gap-1.5 font-semibold cursor-pointer ${
                isDark ? 'text-[#E8C166] hover:underline' : 'text-[#2563EB] hover:underline'
              }`}
            >
              <Sparkles size={13} />
              Fill Demo Credentials
            </button>
          </div>
        </div>
      </div>

      <footer className="text-center text-xs text-[var(--text-muted)]">
        HttpOnly Refresh Cookie Rotation · Zero Unexpected Tatkal Logouts
      </footer>
    </div>
  );
}
