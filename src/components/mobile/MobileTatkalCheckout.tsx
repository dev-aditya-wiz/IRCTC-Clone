'use client';

import React from 'react';
import Link from 'next/link';
import {
  Activity,
  Check,
  ChevronLeft,
  Clock,
  ExternalLink,
  QrCode,
  UserPlus,
} from 'lucide-react';
import CountdownTimer from '@/components/ui/CountdownTimer';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { SwipeToPaySlider } from '@/components/mobile/SwipeToPaySlider';
import type { Passenger, Train } from '@/lib/types';
import { cn } from '@/lib/utils';

interface MobileTatkalCheckoutProps {
  isDark: boolean;
  trainInfo: Train;
  classCode: string;
  availableCount: number;
  passengers: Passenger[];
  onTogglePassenger: (paxId: string) => void;
  onOpenAddPassenger: () => void;
  onOpenTelemetry: () => void;
  fareBreakdown: {
    baseFare: number;
    tatkalCharges: number;
    cateringCharges: number;
    convenienceFeeGst: number;
    insuranceCharges: number;
    totalAmount: number;
  };
  formatInr: (val: number) => string;
  ttlSeconds: number;
  lockKey: string;
  isLocking: boolean;
  isPaying: boolean;
  activeBooking: {
    bookingId: string;
    pnr: string;
    status: 'PENDING_LOCK' | 'CONFIRMED' | 'REFUND_INITIATED';
    message?: string;
  } | null;
  onSwipeComplete: () => Promise<void>;
}

const AVATAR_TONES = [
  { bg: 'bg-sky-100 dark:bg-sky-900/40', ring: 'border-sky-300 dark:border-sky-500/40', accent: '#0284C7' },
  { bg: 'bg-rose-100 dark:bg-rose-900/40', ring: 'border-rose-300 dark:border-rose-500/40', accent: '#E11D48' },
  { bg: 'bg-amber-100 dark:bg-amber-900/40', ring: 'border-amber-300 dark:border-amber-500/40', accent: '#D97706' },
  { bg: 'bg-emerald-100 dark:bg-emerald-900/40', ring: 'border-emerald-300 dark:border-emerald-500/40', accent: '#059669' },
] as const;

function PassengerAvatarSvg({ gender, accent }: { gender: 'M' | 'F' | 'O'; accent: string }) {
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none" aria-hidden="true">
      <circle cx="24" cy="18" r="8" fill={accent} fillOpacity="0.88" />
      <path
        d={
          gender === 'F'
            ? 'M11 41C11 33 16.8 28 24 28C31.2 28 37 33 37 41H11Z'
            : 'M12 41C12 33.5 17.4 29 24 29C30.6 29 36 33.5 36 41H12Z'
        }
        fill={accent}
        fillOpacity="0.72"
      />
    </svg>
  );
}

export function MobileTatkalCheckout({
  isDark,
  trainInfo,
  classCode,
  availableCount,
  passengers,
  onTogglePassenger,
  onOpenAddPassenger,
  onOpenTelemetry,
  fareBreakdown,
  formatInr,
  ttlSeconds,
  lockKey,
  isLocking,
  isPaying,
  activeBooking,
  onSwipeComplete,
}: MobileTatkalCheckoutProps) {
  const isConfirmed = activeBooking?.status === 'CONFIRMED';

  return (
    <div
      className={cn(
        'md:hidden min-h-[100dvh] flex flex-col pt-safe pb-safe transition-colors',
        isDark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F4F7FC] text-[#0F1E3D]'
      )}
    >
      {/* Mobile Top Header matching Mobile.png Screen 03 */}
      <header className="px-4 pt-3 pb-3 flex items-center justify-between gap-2">
        <Link
          href="/search"
          aria-label="Back to search results"
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-full border active:scale-95',
            isDark
              ? 'border-[#E8C166]/25 bg-[#131C31] text-[#E8C166]'
              : 'border-slate-200 bg-white text-[#0F1E3D]'
          )}
        >
          <ChevronLeft size={18} />
        </Link>

        <h1 className="text-[16px] font-extrabold tracking-tight truncate">
          1-Tap Tatkal Express
        </h1>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenTelemetry}
            aria-label="Open lock and waitlist telemetry"
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer',
              isDark
                ? 'border-[#E8C166]/25 bg-[#131C31] text-[#E8C166]'
                : 'border-slate-200 bg-white text-[#0F1E3D]'
            )}
          >
            <Activity size={15} />
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 px-4 space-y-4 pb-6">
        {/* Amber Tatkal Countdown Banner */}
        <div
          className={cn(
            'rounded-2xl border px-4 py-3 flex items-center gap-3',
            isDark
              ? 'bg-amber-500/12 border-[#E8C166]/40 text-[#F3D58D]'
              : 'bg-[#FEF3C7]/85 border-amber-300 text-[#92400E]'
          )}
        >
          <Clock size={20} className={isDark ? 'text-[#E8C166] shrink-0' : 'text-amber-700 shrink-0'} />
          <div className="min-w-0 flex-1 text-center pr-4">
            <p className="text-[12.5px] font-extrabold leading-tight">
              Tatkal Window Open • 11:00 AM
            </p>
            <p className="text-[11.5px] font-medium mt-0.5 tabular-nums">
              <CountdownTimer
                key={lockKey}
                initialSeconds={ttlSeconds}
                className="font-mono font-bold"
              />{' '}
              min remaining
            </p>
          </div>
        </div>

        {/* Train Summary Card */}
        <div
          className={cn(
            'rounded-2xl border p-4',
            isDark
              ? 'bg-[#131C31]/90 border-[#E8C166]/25'
              : 'bg-white border-[#E5E7EB] shadow-[0_4px_16px_rgba(15,30,61,0.04)]'
          )}
        >
          <p className="text-[15px] font-extrabold tracking-tight font-mono-num tabular-nums">
            {trainInfo.number} {trainInfo.name} ({classCode})
          </p>
          <span
            className={cn(
              'mt-2 inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-bold',
              isDark
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'bg-[#ECFDF5] text-[#047857]'
            )}
          >
            {availableCount} Seats Available
          </span>
        </div>

        {/* Saved Passengers Horizontal Row */}
        <section aria-labelledby="mobile-saved-pax">
          <div className="flex items-center justify-between mb-2.5">
            <h2 id="mobile-saved-pax" className="text-[15px] font-extrabold tracking-tight">
              Saved Passengers
            </h2>
            <button
              type="button"
              onClick={onOpenAddPassenger}
              className={cn(
                'inline-flex items-center gap-1 text-xs font-bold cursor-pointer',
                isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'
              )}
            >
              <UserPlus size={13} />
              <span>Add</span>
            </button>
          </div>

          <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {passengers.map((pax, idx) => {
              const tone = AVATAR_TONES[idx % AVATAR_TONES.length];
              return (
                <button
                  key={pax.id}
                  type="button"
                  onClick={() => onTogglePassenger(pax.id)}
                  aria-pressed={pax.selected}
                  className={cn(
                    'relative w-[112px] shrink-0 rounded-2xl border p-2.5 text-center transition-transform active:scale-[0.97] cursor-pointer',
                    pax.selected
                      ? isDark
                        ? 'bg-[#131C31] border-[#E8C166]'
                        : 'bg-white border-emerald-500 shadow-[0_4px_14px_rgba(16,185,129,0.12)]'
                      : isDark
                        ? 'bg-[#0B1120]/70 border-slate-700/70 opacity-75'
                        : 'bg-white/75 border-slate-200 opacity-80'
                  )}
                >
                  {/* Top-Right Checkmark Badge */}
                  <span
                    className={cn(
                      'absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full border',
                      pax.selected
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : isDark
                          ? 'border-slate-600 bg-transparent text-transparent'
                          : 'border-slate-300 bg-white text-transparent'
                    )}
                  >
                    <Check size={11} strokeWidth={3} />
                  </span>

                  {/* Circular Avatar */}
                  <div
                    className={cn(
                      'mx-auto flex h-12 w-12 items-center justify-center rounded-full border overflow-hidden',
                      tone.bg,
                      tone.ring
                    )}
                  >
                    <PassengerAvatarSvg gender={pax.gender} accent={tone.accent} />
                  </div>

                  <p className="mt-2 text-[11.5px] font-extrabold leading-tight truncate">
                    {pax.name}
                  </p>
                  <p className={cn('text-[10.5px] mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    ({pax.gender}, {pax.age})
                  </p>
                  <p
                    className={cn(
                      'mt-1.5 text-[10px] font-bold',
                      pax.selected
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : isDark
                          ? 'text-slate-400'
                          : 'text-slate-500'
                    )}
                  >
                    {pax.selected ? '✓ Pre-selected' : 'Tap to select'}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Compact Fare Breakdown Card */}
        <div
          className={cn(
            'rounded-2xl border p-4 space-y-2 text-[13px]',
            isDark
              ? 'bg-[#131C31]/90 border-[#E8C166]/25'
              : 'bg-white border-[#E5E7EB] shadow-[0_4px_16px_rgba(15,30,61,0.04)]'
          )}
        >
          <div className="flex items-center justify-between">
            <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>Base Fare</span>
            <span className="font-semibold font-mono-num tabular-nums">
              {formatInr(fareBreakdown.baseFare)}
            </span>
          </div>

          {fareBreakdown.tatkalCharges > 0 && (
            <div className="flex items-center justify-between">
              <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>Tatkal Charge</span>
              <span className="font-semibold font-mono-num tabular-nums">
                {formatInr(fareBreakdown.tatkalCharges)}
              </span>
            </div>
          )}

          {fareBreakdown.cateringCharges + fareBreakdown.convenienceFeeGst + fareBreakdown.insuranceCharges > 0 && (
            <div className="flex items-center justify-between">
              <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                Catering, Fee &amp; GST
              </span>
              <span className="font-semibold font-mono-num tabular-nums">
                {formatInr(
                  fareBreakdown.cateringCharges +
                    fareBreakdown.convenienceFeeGst +
                    fareBreakdown.insuranceCharges
                )}
              </span>
            </div>
          )}

          <div
            className={cn(
              'pt-2.5 border-t flex items-center justify-between',
              isDark ? 'border-[#E8C166]/20' : 'border-slate-200'
            )}
          >
            <span className="text-[14px] font-extrabold">Total Fare</span>
            <span
              className={cn(
                'text-[18px] font-extrabold font-mono-num tabular-nums',
                isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
              )}
            >
              {formatInr(fareBreakdown.totalAmount)}
            </span>
          </div>
        </div>

        {/* Confirmed PNR Callout OR Swipe to Pay Slider */}
        {isConfirmed && activeBooking ? (
          <div
            className={cn(
              'rounded-2xl border p-4 space-y-3',
              isDark
                ? 'bg-emerald-950/35 border-emerald-500/40'
                : 'bg-[#ECFDF5] border-emerald-300'
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                PNR Confirmed
              </span>
              <span className="font-mono-num tabular-nums text-sm font-extrabold">
                {activeBooking.pnr}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href={`/pass/${activeBooking.pnr}`}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold',
                  isDark ? 'gold-gradient-btn' : 'navy-btn'
                )}
              >
                <QrCode size={14} />
                <span>Boarding Pass</span>
              </Link>
              <Link
                href={`/pnr-command/${activeBooking.pnr}`}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold',
                  isDark
                    ? 'border-[#E8C166]/35 text-[#E8C166]'
                    : 'border-[#0F1E3D]/25 bg-white text-[#0F1E3D]'
                )}
              >
                <span>Command</span>
                <ExternalLink size={13} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="pt-1">
            <SwipeToPaySlider
              label={`Swipe to Pay ${formatInr(fareBreakdown.totalAmount)} via UPI`}
              isProcessing={isLocking || isPaying}
              isCompleted={isConfirmed}
              isDark={isDark}
              onComplete={onSwipeComplete}
            />
          </div>
        )}
      </div>
    </div>
  );
}
