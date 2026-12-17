'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  MoveRight,
  Radio,
  TrainFront,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { cn } from '@/lib/utils';

export interface SmartInfoDisplayBoardProps {
  trainNumber: string;
  trainName: string;
  routeLabel: string;
  nextStation: string;
  etaTime: string;
  initialCountdownSeconds?: number;
  platformNumber: string;
  coachCode: string;
  escalatorDistanceMeters?: number;
  initialDelayMinutes?: number;
  connectingHref?: string;
  isDark: boolean;
}

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function SmartInfoDisplayBoard({
  trainNumber,
  trainName,
  routeLabel,
  nextStation,
  etaTime,
  initialCountdownSeconds = 42 * 60,
  platformNumber,
  coachCode,
  escalatorDistanceMeters = 35,
  initialDelayMinutes = 0,
  connectingHref = '/connecting-routes?from=NDLS&to=MMCT',
  isDark,
}: SmartInfoDisplayBoardProps) {
  const { t } = useLanguage();
  const [simulatedDelay, setSimulatedDelay] = useState<number>(initialDelayMinutes);
  const [secondsLeft, setSecondsLeft] = useState<number>(
    initialCountdownSeconds + initialDelayMinutes * 60
  );

  useEffect(() => {
    setSecondsLeft(initialCountdownSeconds + simulatedDelay * 60);
  }, [initialCountdownSeconds, simulatedDelay]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const isDisrupted = simulatedDelay > 15;

  return (
    <section
      aria-label={t.sidBoardBadge}
      className={cn(
        'rounded-2xl border overflow-hidden transition-colors',
        isDark
          ? 'bg-[#0E1A33] border-[#F5C451]/40 shadow-[0_18px_48px_rgba(0,0,0,0.55)]'
          : 'bg-white border-[#0B2559]/25 shadow-[0_14px_40px_rgba(11,37,89,0.10)]'
      )}
    >
      {/* Top Swiss Station Header Strip */}
      <div
        className={cn(
          'px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3',
          isDark
            ? 'bg-[#060D1F] border-[#94C5FF]/20 text-[#F8FAFC]'
            : 'bg-[#0B2559] border-[#0B2559] text-white'
        )}
      >
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em]',
              isDark
                ? 'bg-[#F5C451] text-[#060D1F]'
                : 'bg-[#EA580C] text-white'
            )}
          >
            <Radio size={11} className="animate-pulse" aria-hidden="true" />
            {t.sidBoardBadge}
          </span>
          <span className="text-sm sm:text-base font-extrabold tracking-tight tabular-nums truncate">
            {trainNumber} · {trainName}
          </span>
          <span className="text-xs opacity-75 hidden sm:inline truncate">
            {routeLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSimulatedDelay((d) => (d > 15 ? 0 : 18))}
          className={cn(
            'rounded-full border px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer tabular-nums shrink-0',
            isDisrupted
              ? isDark
                ? 'border-[#34D399]/40 bg-[#34D399]/15 text-[#34D399] hover:bg-[#34D399]/25'
                : 'border-white/30 bg-white/15 text-white hover:bg-white/25'
              : isDark
                ? 'border-[#F5C451]/40 bg-[#F5C451]/15 text-[#F5C451] hover:bg-[#F5C451]/25'
                : 'border-white/30 bg-white/10 text-white hover:bg-white/20'
          )}
        >
          {isDisrupted ? t.sidResetOnTime : t.sidSimulateDelay}
        </button>
      </div>

      {/* Main 3-Column High-Contrast Glanceable Board */}
      <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        {/* Col 1: Oversized ETA Countdown */}
        <div
          className={cn(
            'md:col-span-5 rounded-xl border p-4 flex flex-col justify-between',
            isDark
              ? 'bg-[#060D1F]/80 border-[#94C5FF]/18'
              : 'bg-[#F4F7FC] border-[#DCE5F2]'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'text-[10.5px] font-bold uppercase tracking-[0.14em]',
                isDark ? 'text-slate-400' : 'text-[#435574]'
              )}
            >
              {t.sidEtaCountdown} · {nextStation}
            </span>
            <Clock
              size={14}
              className={isDark ? 'text-[#F5C451]' : 'text-[#1D5BFF]'}
              aria-hidden="true"
            />
          </div>

          <div className="mt-2 flex items-baseline gap-3">
            <span
              className={cn(
                'font-mono text-4xl sm:text-[44px] font-extrabold tracking-tight leading-none tabular-nums',
                isDisrupted
                  ? isDark
                    ? 'text-[#F5C451]'
                    : 'text-[#EA580C]'
                  : isDark
                    ? 'text-[#F8FAFC]'
                    : 'text-[#0B2559]'
              )}
            >
              {formatCountdown(secondsLeft)}
            </span>
            <span
              className={cn(
                'text-xs font-bold uppercase tracking-wider tabular-nums',
                isDark ? 'text-slate-400' : 'text-[#435574]'
              )}
            >
              min · ETA {etaTime}
              {isDisrupted ? ` (+${simulatedDelay}m)` : ''}
            </span>
          </div>
        </div>

        {/* Col 2: Bold Platform Number */}
        <div
          className={cn(
            'md:col-span-3 rounded-xl border p-4 flex flex-col justify-between',
            isDark
              ? 'bg-[#060D1F]/80 border-[#94C5FF]/18'
              : 'bg-[#F4F7FC] border-[#DCE5F2]'
          )}
        >
          <span
            className={cn(
              'text-[10.5px] font-bold uppercase tracking-[0.14em]',
              isDark ? 'text-slate-400' : 'text-[#435574]'
            )}
          >
            {t.sidPlatformLabel}
          </span>
          <div className="mt-2 flex items-center gap-3">
            <span
              className={cn(
                'inline-flex h-12 min-w-[56px] items-center justify-center rounded-xl px-3 font-mono text-3xl font-extrabold tabular-nums',
                isDark
                  ? 'bg-[#F5C451] text-[#060D1F]'
                  : 'bg-[#0B2559] text-white'
              )}
            >
              {platformNumber}
            </span>
            <div className="min-w-0">
              <p
                className={cn(
                  'text-xs font-bold truncate',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0B1F47]'
                )}
              >
                {nextStation}
              </p>
              <p
                className={cn(
                  'text-[11px] font-medium tabular-nums',
                  isDark ? 'text-slate-400' : 'text-[#64748B]'
                )}
              >
                Track {platformNumber} · Verified
              </p>
            </div>
          </div>
        </div>

        {/* Col 3: Directional Coach-to-Escalator Arrow */}
        <div
          className={cn(
            'md:col-span-4 rounded-xl border p-4 flex flex-col justify-between',
            isDark
              ? 'bg-[#060D1F]/80 border-[#94C5FF]/18'
              : 'bg-[#F4F7FC] border-[#DCE5F2]'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'text-[10.5px] font-bold uppercase tracking-[0.14em]',
                isDark ? 'text-slate-400' : 'text-[#435574]'
              )}
            >
              WAYFINDING
            </span>
            <TrainFront
              size={14}
              className={isDark ? 'text-[#34D399]' : 'text-[#059669]'}
              aria-hidden="true"
            />
          </div>

          <div className="mt-2 flex items-center gap-2.5">
            <span
              className={cn(
                'inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 text-sm font-extrabold font-mono tabular-nums shrink-0',
                isDark
                  ? 'bg-[#34D399]/20 text-[#34D399] border border-[#34D399]/35'
                  : 'bg-[#059669] text-white'
              )}
            >
              {coachCode}
            </span>
            <MoveRight
              size={20}
              className={cn('shrink-0', isDark ? 'text-[#F5C451]' : 'text-[#1D5BFF]')}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p
                className={cn(
                  'text-sm font-extrabold tracking-tight tabular-nums leading-tight',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0B1F47]'
                )}
              >
                {t.sidCoachEscalator}
              </p>
              <p
                className={cn(
                  'text-[11px] font-medium tabular-nums mt-0.5',
                  isDark ? 'text-slate-400' : 'text-[#64748B]'
                )}
              >
                {escalatorDistanceMeters}m · Lift &amp; Concourse Exit
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Automatic Smart Disruption & Next-Best-Connection Strip */}
      <div
        className={cn(
          'px-5 py-3 border-t flex flex-wrap items-center justify-between gap-3 text-xs',
          isDisrupted
            ? isDark
              ? 'bg-[#EA580C]/18 border-[#F97316]/40 text-[#F8FAFC]'
              : 'bg-orange-50 border-[#EA580C]/30 text-[#0B1F47]'
            : isDark
              ? 'bg-[#060D1F]/60 border-[#94C5FF]/15 text-[#34D399]'
              : 'bg-emerald-50/70 border-emerald-200 text-[#059669]'
        )}
      >
        {isDisrupted ? (
          <>
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <AlertTriangle
                size={16}
                className={cn('shrink-0', isDark ? 'text-[#F5C451]' : 'text-[#EA580C]')}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <span
                  className={cn(
                    'font-extrabold uppercase tracking-wider text-[11px] mr-2',
                    isDark ? 'text-[#F5C451]' : 'text-[#EA580C]'
                  )}
                >
                  {t.sidDisruptionTitle}:
                </span>
                <span className={isDark ? 'text-slate-200' : 'text-[#435574]'}>
                  {t.sidDisruptionNote}
                </span>
              </div>
            </div>

            <Link
              href={connectingHref}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold shrink-0 transition-colors',
                isDark
                  ? 'bg-[#F5C451] text-[#060D1F] hover:bg-[#FDE08D]'
                  : 'bg-[#EA580C] text-white hover:bg-[#C2410C]'
              )}
            >
              <span>{t.sidViewConnections}</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </>
        ) : (
          <div className="flex items-center gap-2 font-semibold tabular-nums">
            <CheckCircle2 size={15} className="shrink-0" aria-hidden="true" />
            <span>{t.sidOnTimeProtected}</span>
          </div>
        )}
      </div>
    </section>
  );
}
