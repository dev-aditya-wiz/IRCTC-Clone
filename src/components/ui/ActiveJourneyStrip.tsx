'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const DISMISS_STORAGE_KEY = 'irctc_active_journey_dismissed';

const VISIBLE_ROUTE_PREFIXES = ['/', '/search', '/trips', '/station-hub'] as const;

function shouldShowOnPath(pathname: string | null): boolean {
  if (!pathname) return false;
  if (pathname === '/') return true;
  return VISIBLE_ROUTE_PREFIXES.some(
    (prefix) => prefix !== '/' && pathname.startsWith(prefix)
  );
}

export function ActiveJourneyStrip() {
  const pathname = usePathname();

  const [visibility, setVisibility] = useState<
    'pending' | 'visible' | 'dismissing' | 'dismissed'
  >('pending');

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(DISMISS_STORAGE_KEY) === '1';
    } catch {
      dismissed = false;
    }
    const frame = window.requestAnimationFrame(() => {
      setVisibility(dismissed ? 'dismissed' : 'visible');
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (!shouldShowOnPath(pathname) || visibility === 'pending' || visibility === 'dismissed') {
    return null;
  }

  const handleDismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // Ignore storage failures in restricted contexts
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVisibility('dismissed');
      return;
    }

    setVisibility('dismissing');
    window.setTimeout(() => {
      setVisibility('dismissed');
    }, 240);
  };

  const isClosing = visibility === 'dismissing';

  return (
    <div
      role="region"
      aria-label="Active upcoming rail journey"
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-240 ease-[cubic-bezier(0.23,1,0.32,1)]',
        isClosing ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
      )}
    >
      <div className="overflow-hidden">
        <div
          className="border-b transition-colors bg-[var(--bg-canvas)] border-[#DCE5F2] text-[var(--text-primary)] dark:bg-[#0E1A33]/95 dark:border-[#94C5FF]/16 dark:text-[#F8FAFC]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs">
              {/* Left: Live Activity Train & Telemetry */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
                <div className="inline-flex items-center gap-2 shrink-0">
                  <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  <span className="font-mono font-bold tracking-tight tabular-nums">
                    12952
                  </span>
                  <span className="font-bold tracking-tight">Mumbai Rajdhani</span>
                </div>

                <span
                  className="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wider border shrink-0 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30"
                >
                  On Time
                </span>

                <span
                  aria-hidden="true"
                  className="text-slate-300 dark:text-slate-600"
                >
                  ·
                </span>

                <span
                  className="font-medium tabular-nums text-[var(--text-primary)]/85 dark:text-slate-200"
                >
                  Next Halt:{' '}
                  <strong className="font-semibold">Surat (ST) PF 4</strong>{' '}
                  <span className="text-[#EA580C] dark:text-[#F5C451] font-semibold">
                    in 42m
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className="hidden sm:inline text-slate-300 dark:text-slate-600"
                >
                  ·
                </span>

                <span
                  className="font-mono text-[11px] font-semibold tabular-nums text-[#435574] dark:text-slate-300"
                >
                  Coach B4 · Berth 31
                </span>
              </div>

              {/* Right: Live Command Link + Subtle Dismiss */}
              <div className="flex items-center gap-2 ml-auto shrink-0">
                <Link
                  href="/pnr-command/4829104821"
                  className="rail-arrow-hover inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap bg-[#0B2559]/[0.06] text-[#0B2559] hover:bg-[#0B2559]/10 border border-[#0B2559]/12 dark:bg-[#F5C451]/15 dark:text-[#F5C451] dark:hover:bg-[#F5C451]/25 dark:border-[#F5C451]/30"
                >
                  <span>Open Live Command</span>
                  <ArrowRight size={12} className="rail-arrow shrink-0" />
                </Link>

                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Dismiss active journey banner"
                  title="Dismiss active journey"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors cursor-pointer shrink-0 text-slate-400 hover:text-[#0B2559] hover:bg-slate-200/70 dark:hover:text-[#F8FAFC] dark:hover:bg-white/10"
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
