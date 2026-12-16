'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock, X } from 'lucide-react';
import type { BerthSeat } from '@/lib/types';
import type { VacancyClassCode } from '@/lib/vacancy-data';
import { cn } from '@/lib/utils';

interface BerthPopoverProps {
  berth: BerthSeat;
  coachId: string;
  classCode: VacancyClassCode;
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  boardingTime: string;
  trainNumber?: string;
  journeyDate?: string;
  isDark: boolean;
  onClose: () => void;
  className?: string;
  style?: React.CSSProperties;
}

export function BerthPopover({
  berth,
  coachId,
  classCode,
  fromCode,
  fromName,
  toCode,
  toName,
  boardingTime,
  trainNumber = '12952',
  journeyDate = '2026-12-16',
  isDark,
  onClose,
  className,
  style,
}: BerthPopoverProps) {
  const isPartial = berth.status === 'partial';
  const fare = berth.price ?? 1140;

  const bookingParams = new URLSearchParams({
    train: trainNumber,
    class: classCode,
    date: journeyDate,
    from: fromCode,
    to: toCode,
    quota: 'General',
    coach: coachId,
    berth: String(berth.berthNumber),
    berthType: berth.type,
    fare: String(fare),
  });
  const bookingHref = `/booking?${bookingParams.toString()}`;

  return (
    <div
      role="dialog"
      aria-label={`Berth ${berth.berthNumber} booking details`}
      style={style}
      className={cn(
        'relative w-[276px] sm:w-[292px] rounded-xl border shadow-2xl transition-all duration-200 animate-fade-up',
        isDark
          ? 'bg-[#131C31]/95 backdrop-blur-xl border-[#E8C166]/40 text-[#F8FAFC] shadow-[0_18px_48px_rgba(0,0,0,0.65)]'
          : 'bg-white border-slate-200/90 text-[#0F1E3D] shadow-[0_16px_40px_rgba(15,30,61,0.16)]',
        className
      )}
    >
      {/* Top Status Accent Strip */}
      <div
        className={cn(
          'h-1.5 w-full rounded-t-xl',
          isPartial
            ? 'bg-amber-500'
            : isDark
              ? 'bg-emerald-400'
              : 'bg-[#10B981]'
        )}
      />

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[14px] font-bold tracking-tight leading-snug">
            Berth {berth.berthNumber} • {berth.typeFull}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close berth popover"
            className={cn(
              'rounded-md p-1 transition-colors cursor-pointer -mr-1 -mt-1',
              isDark
                ? 'text-slate-400 hover:bg-white/10 hover:text-white'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            )}
          >
            <X size={14} />
          </button>
        </div>

        {/* Status Line */}
        <div
          className={cn(
            'mt-1.5 flex items-center gap-1.5 text-xs font-semibold',
            isPartial
              ? isDark
                ? 'text-amber-300'
                : 'text-amber-700'
              : isDark
                ? 'text-emerald-300'
                : 'text-[#059669]'
          )}
        >
          {isPartial ? (
            <Clock size={14} className="shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 size={14} className="shrink-0" aria-hidden="true" />
          )}
          <span>
            {isPartial
              ? `Partial Route: ${berth.vacantRoute ?? `${fromCode} to ${toCode}`}`
              : `✓ Vacant: ${fromCode} to ${toCode}`}
          </span>
        </div>

        {/* Route & Fare */}
        <p
          className={cn(
            'mt-1.5 text-[11.5px] font-medium truncate',
            isDark ? 'text-slate-300' : 'text-slate-500'
          )}
        >
          {fromName} ({fromCode}) → {toName} ({toCode})
        </p>

        <div className="mt-2 flex items-baseline justify-between">
          <span
            className={cn(
              'text-lg font-extrabold font-mono-num tabular-nums tracking-tight',
              isDark ? 'text-[#F3D58D]' : 'text-[#0F1E3D]'
            )}
          >
            ₹{fare.toLocaleString('en-IN')}
          </span>
          <span
            className={cn(
              'text-[10px] font-semibold uppercase tracking-wider',
              isDark ? 'text-slate-400' : 'text-slate-400'
            )}
          >
            Coach {coachId} • {classCode}
          </span>
        </div>

        {/* Book Instant Ticket CTA */}
        <Link
          href={bookingHref}
          className={cn(
            'mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-all active:scale-[0.98]',
            isDark
              ? 'gold-gradient-btn'
              : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm hover:shadow-md'
          )}
        >
          <span>Book Instant Ticket</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>

        <p
          className={cn(
            'mt-2 text-center text-[10.5px] font-medium',
            isDark ? 'text-slate-400' : 'text-slate-500'
          )}
        >
          Available for boarding at{' '}
          <span className="font-mono-num tabular-nums font-semibold">
            {boardingTime}
          </span>
        </p>
      </div>

      {/* Bottom Caret Arrow */}
      <div
        aria-hidden="true"
        className={cn(
          'hidden md:block absolute -bottom-2 left-1/2 -translate-x-1/2 h-3.5 w-3.5 rotate-45 border-r border-b',
          isDark
            ? 'bg-[#131C31] border-[#E8C166]/40'
            : 'bg-white border-slate-200/90'
        )}
      />
    </div>
  );
}
