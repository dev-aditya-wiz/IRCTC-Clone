'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeftRight, ArrowRight, Radio, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import { useSearchStore } from '@/lib/store/search-store.tsx';
import { cn } from '@/lib/utils';

function computeNextTatkalCountdown(now: Date): { acLabel: string; slLabel: string } {
  const formatDiff = (targetHour: number) => {
    const target = new Date(now);
    target.setHours(targetHour, 0, 0, 0);
    if (now >= target) {
      target.setDate(target.getDate() + 1);
    }
    const diffSec = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
    const h = Math.floor(diffSec / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    const s = diffSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };
  return {
    acLabel: formatDiff(10),
    slLabel: formatDiff(11),
  };
}

export function ResumeQuickJumpStrip() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === 'dark';
  const { fromCode, toCode, swapStations, setActiveTab } = useSearchStore();

  const [countdown, setCountdown] = useState<{ acLabel: string; slLabel: string }>({
    acLabel: '01:14:20',
    slLabel: '02:14:20',
  });

  useEffect(() => {
    const tick = () => setCountdown(computeNextTatkalCountdown(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleReverseReturn = () => {
    const nextFrom = toCode;
    const nextTo = fromCode;
    swapStations();
    setActiveTab('book');
    toast.success(`Return journey pre-filled: ${nextFrom} → ${nextTo}`);
  };

  return (
    <div
      role="region"
      aria-label="Resume journey and quick actions"
      className={cn(
        'mt-4 rounded-2xl border px-4 py-2.5 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 transition-colors',
        isDark
          ? 'bg-[#0E1A33]/85 border-[#94C5FF]/20 text-[#F8FAFC] shadow-[0_10px_28px_rgba(0,0,0,0.40)]'
          : 'bg-white/88 border-[#DCE5F2] text-[#0B1F47] shadow-[0_6px_20px_rgba(11,37,89,0.05)]'
      )}
    >
      {/* 1. Active Upcoming PNR -> 1-click jump to live coach/platform board */}
      <div className="flex flex-wrap items-center gap-2.5 min-w-0">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider border shrink-0',
            isDark
              ? 'border-[#34D399]/35 bg-[#34D399]/12 text-[#34D399]'
              : 'border-emerald-200 bg-emerald-50 text-[#059669]'
          )}
        >
          <Radio size={11} className="animate-pulse" aria-hidden="true" />
          <span>{t.resumeActivePnr}</span>
        </span>

        <span className="font-mono text-xs font-extrabold tabular-nums">
          482-9104821
        </span>
        <span className={cn('text-xs font-semibold truncate', isDark ? 'text-slate-300' : 'text-[#435574]')}>
          12952 Mumbai Rajdhani · Coach B4 · PF 4
        </span>

        <Link
          href="/pnr-command/4829104821"
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors shrink-0',
            isDark
              ? 'bg-[#F5C451] text-[#060D1F] hover:bg-[#FDE08D]'
              : 'bg-[#1D5BFF] text-white hover:bg-[#1548D9]'
          )}
        >
          <span>{t.openLiveBoard}</span>
          <ArrowRight size={11} aria-hidden="true" />
        </Link>
      </div>

      {/* 2. Reverse Return Journey + 3. Live Tatkal Window Countdown */}
      <div className="flex flex-wrap items-center gap-2.5 ml-auto">
        <button
          type="button"
          onClick={handleReverseReturn}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer shrink-0',
            isDark
              ? 'border-[#F5C451]/35 bg-[#060D1F]/70 text-[#F5C451] hover:bg-[#F5C451]/15'
              : 'border-[#DCE5F2] bg-[#F4F7FC] text-[#0B2559] hover:border-[#1D5BFF] hover:text-[#1D5BFF]'
          )}
        >
          <ArrowLeftRight size={11} aria-hidden="true" />
          <span>
            {t.reverseReturnJourney} ({toCode} → {fromCode})
          </span>
        </button>

        <div
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold tabular-nums shrink-0',
            isDark
              ? 'border-[#94C5FF]/20 bg-[#060D1F]/70 text-slate-200'
              : 'border-orange-200 bg-orange-50/80 text-[#0B1F47]'
          )}
        >
          <Zap
            size={12}
            className={cn('shrink-0', isDark ? 'text-[#F5C451]' : 'text-[#EA580C]')}
            aria-hidden="true"
          />
          <span className="font-bold">{t.tatkalWindowLabel}:</span>
          <span>
            AC <strong className="font-mono">{countdown.acLabel}</strong>
          </span>
          <span className="opacity-40">·</span>
          <span>
            SL <strong className="font-mono">{countdown.slLabel}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
