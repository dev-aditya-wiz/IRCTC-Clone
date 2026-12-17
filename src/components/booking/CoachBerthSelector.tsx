'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  DoorOpen,
  Eye,
  Plug,
  User,
  Users,
  VolumeX,
} from 'lucide-react';
import type { BaySeatState } from '@/lib/types';
import { getBerthIntelligence } from '@/lib/berth-intelligence';
import { cn } from '@/lib/utils';

export type BerthFilterType = 'ALL' | 'LB' | 'MB' | 'UB' | 'SL' | 'SU';

const FILTER_OPTIONS: Array<{ key: BerthFilterType; label: string }> = [
  { key: 'ALL', label: 'All Berths' },
  { key: 'LB', label: 'Lower (LB)' },
  { key: 'MB', label: 'Middle (MB)' },
  { key: 'UB', label: 'Upper (UB)' },
  { key: 'SL', label: 'Side Lower (SL)' },
  { key: 'SU', label: 'Side Upper (SU)' },
];

function formatShortPassengerName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return parts[0] || '';
  return `${parts[0]} ${parts[1][0]}.`;
}

interface Props {
  coach?: string;
  classCode?: string;
  baySeats: BaySeatState[];
  selectedAssignments: Record<number, string>; // berthNumber -> passengerId
  passengerNamesById: Record<string, string>;
  selectedPassengerCount?: number;
  onSeatTogether?: () => void;
  onToggleBerth: (berthNumber: number) => void;
  isDark: boolean;
}

export function CoachBerthSelector({
  coach = 'B4',
  classCode = '3A',
  baySeats,
  selectedAssignments,
  passengerNamesById,
  selectedPassengerCount = 0,
  onSeatTogether,
  onToggleBerth,
  isDark,
}: Props) {
  const [activeFilter, setActiveFilter] = useState<BerthFilterType>('ALL');

  const seatMap = useMemo(() => {
    const map = new Map<number, BaySeatState>();
    for (const s of baySeats) map.set(s.berthNumber, s);
    return map;
  }, [baySeats]);

  const selectedCount = Object.keys(selectedAssignments).length;
  const totalBays = classCode === '2A' ? 8 : classCode === '1A' ? 6 : 9;
  const berthsPerBay = classCode === '2A' ? 6 : classCode === '1A' ? 4 : 8;
  const activeBayNumber = useMemo(() => {
    const firstBerth = baySeats[0]?.berthNumber ?? 25;
    return Math.max(1, Math.floor((firstBerth - 1) / berthsPerBay) + 1);
  }, [baySeats, berthsPerBay]);

  const renderBerthTile = (berthNumber: number) => {
    const seat = seatMap.get(berthNumber);
    if (!seat) return null;

    const assignedPassengerId = selectedAssignments[berthNumber];
    const isSelected = Boolean(assignedPassengerId);
    const isOccupied = seat.status === 'BOOKED' && !isSelected;
    const isLockedByOther = seat.status === 'LOCKED' && !isSelected;
    const isUnavailable = isOccupied || isLockedByOther;
    const passengerName = assignedPassengerId ? passengerNamesById[assignedPassengerId] : null;

    const matchesFilter = activeFilter === 'ALL' || seat.berthType === activeFilter;
    const intel = getBerthIntelligence(seat.berthNumber, seat.berthType, totalBays, berthsPerBay);

    return (
      <div key={berthNumber} className="group relative">
        <button
          type="button"
          disabled={isUnavailable}
          onClick={() => onToggleBerth(berthNumber)}
          aria-pressed={isSelected}
          aria-label={`Berth ${seat.berthNumber} ${seat.berthType} (${seat.berthTypeFull}) - ${
            isSelected
              ? `Selected for ${passengerName ?? 'Passenger'}`
              : isUnavailable
                ? 'Occupied'
                : 'Available'
          }. ${intel.tags.map((t) => t.label).join(', ')}`}
          className={cn(
            'w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-all duration-150',
            !matchesFilter && 'opacity-35',
            isSelected
              ? isDark
                ? 'bg-[#16284C] text-[#F8FAFC] border border-[#E8C166] ring-1 ring-[#E8C166]/45 shadow-[0_6px_18px_rgba(232,193,102,0.2)] cursor-pointer'
                : 'bg-[#0F1E3D] text-white border border-[#0F1E3D] shadow-sm cursor-pointer'
              : isUnavailable
                ? isDark
                  ? 'bg-slate-800/55 text-slate-500 border border-slate-700/70 cursor-not-allowed'
                  : 'bg-[#ECEEF2] text-slate-500 border border-slate-200 cursor-not-allowed'
                : isDark
                  ? 'bg-emerald-500/10 text-emerald-200 border border-dashed border-emerald-400/55 hover:bg-emerald-500/20 cursor-pointer active:scale-[0.98]'
                  : 'bg-[#E6F7F4] text-[#0F4C46] border border-dashed border-[#2BB3A3] hover:bg-[#D4F2ED] cursor-pointer active:scale-[0.98]'
          )}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold tracking-tight tabular-nums">
                {seat.berthNumber} {seat.berthType}{' '}
                <span
                  className={cn(
                    'font-medium',
                    isSelected
                      ? isDark
                        ? 'text-[#E8C166]'
                        : 'text-slate-300'
                      : isUnavailable
                        ? 'text-slate-400'
                        : isDark
                          ? 'text-emerald-300/80'
                          : 'text-[#1F6B64]'
                  )}
                >
                  ({seat.berthTypeFull})
                </span>
              </span>
            </div>

            {/* Subtle Berth Micro-Badges */}
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {intel.hasWindowView && (
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9.5px] font-semibold leading-none',
                    isSelected
                      ? isDark
                        ? 'bg-[#E8C166]/15 text-[#F3D58D]'
                        : 'bg-white/15 text-white'
                      : isUnavailable
                        ? isDark
                          ? 'bg-slate-700/50 text-slate-400'
                          : 'bg-slate-200/80 text-slate-500'
                        : isDark
                          ? 'bg-sky-500/15 text-sky-300'
                          : 'bg-white/80 text-[#0F4C46]'
                  )}
                >
                  <Eye size={9} aria-hidden="true" />
                  <span>Window</span>
                </span>
              )}
              {intel.hasChargingSocket && (
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9.5px] font-semibold leading-none',
                    isSelected
                      ? isDark
                        ? 'bg-white/10 text-slate-200'
                        : 'bg-white/15 text-white'
                      : isUnavailable
                        ? isDark
                          ? 'bg-slate-700/50 text-slate-400'
                          : 'bg-slate-200/80 text-slate-500'
                        : isDark
                          ? 'bg-white/5 text-slate-300'
                          : 'bg-white/75 text-slate-600'
                  )}
                >
                  <Plug size={9} aria-hidden="true" />
                  <span>Socket</span>
                </span>
              )}
              {intel.isQuietMidCoach ? (
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9.5px] font-semibold leading-none',
                    isSelected
                      ? isDark
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-emerald-400/25 text-emerald-100'
                      : isUnavailable
                        ? isDark
                          ? 'bg-slate-700/50 text-slate-400'
                          : 'bg-slate-200/80 text-slate-500'
                        : isDark
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-white/80 text-emerald-700'
                  )}
                >
                  <VolumeX size={9} aria-hidden="true" />
                  <span>Quiet</span>
                </span>
              ) : intel.isNearDoor ? (
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9.5px] font-semibold leading-none',
                    isSelected
                      ? 'bg-amber-400/20 text-amber-200'
                      : isDark
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-amber-50 text-amber-700'
                  )}
                >
                  <DoorOpen size={9} aria-hidden="true" />
                  <span>Near Door</span>
                </span>
              ) : null}
            </div>
          </div>

          <span className="inline-flex items-center gap-1 shrink-0 font-semibold">
            {isSelected ? (
              <>
                <User size={12} className={isDark ? 'text-[#E8C166]' : 'text-slate-200'} />
                <span className={isDark ? 'text-[#F3D58D]' : 'text-white'}>
                  {passengerName ? formatShortPassengerName(passengerName) : 'Selected'}
                </span>
              </>
            ) : isLockedByOther ? (
              <span className="text-amber-500">Locked</span>
            ) : isOccupied ? (
              <span>Occupied</span>
            ) : (
              <span className={isDark ? 'text-emerald-300' : 'text-[#0E746B]'}>Available</span>
            )}
          </span>
        </button>

        {/* Rich Hover / Focus Tooltip */}
        <div
          role="tooltip"
          className={cn(
            'pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-30 w-56 rounded-xl border p-2.5 text-[11px] shadow-xl',
            'opacity-0 translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0',
            isDark
              ? 'bg-[#0F172A]/95 border-[#E8C166]/35 text-[#F8FAFC]'
              : 'bg-[#0F1E3D] border-[#0F1E3D] text-white'
          )}
        >
          <div className="flex items-center justify-between gap-2 font-bold">
            <span>
              Berth {seat.berthNumber} · {seat.berthTypeFull}
            </span>
            <span className={isDark ? 'text-[#E8C166]' : 'text-amber-300'}>
              Bay {intel.bayNumber}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {intel.tags.map((tag) => (
              <span
                key={tag.id}
                className={cn(
                  'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold',
                  tag.id === 'door'
                    ? 'bg-amber-500/20 text-amber-200'
                    : tag.id === 'quiet'
                      ? 'bg-emerald-500/20 text-emerald-200'
                      : 'bg-white/10 text-slate-100'
                )}
              >
                {tag.id === 'window' && <Eye size={10} aria-hidden="true" />}
                {tag.id === 'charging' && <Plug size={10} aria-hidden="true" />}
                {tag.id === 'quiet' && <VolumeX size={10} aria-hidden="true" />}
                {tag.id === 'door' && <DoorOpen size={10} aria-hidden="true" />}
                {tag.label}
              </span>
            ))}
          </div>
          <p className="mt-1.5 text-[10px] text-slate-300 tabular-nums">
            {isSelected
              ? `Assigned to ${passengerName ?? 'Passenger'}`
              : isUnavailable
                ? 'Currently unavailable in this bay'
                : `Available · ₹${seat.price.toLocaleString('en-IN')}`}
          </p>
        </div>
      </div>
    );
  };

  const classLabel =
    classCode === '2A'
      ? 'AC 2-Tier (2A)'
      : classCode === '1A'
        ? 'AC First Class (1A)'
        : classCode === 'SL'
          ? 'Sleeper (SL)'
          : 'AC 3-Tier (3A)';

  return (
    <section
      aria-labelledby="berth-selector-heading"
      className={cn(
        'rounded-2xl border p-5 sm:p-6 transition-colors',
        isDark
          ? 'bg-[#131C31]/85 backdrop-blur-xl border-[#E8C166]/20 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
          : 'bg-white border-[#E5E7EB] shadow-[0_4px_20px_rgba(15,30,61,0.04)]'
      )}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h2
            id="berth-selector-heading"
            className={cn(
              'text-[17px] font-bold tracking-tight',
              isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
            )}
          >
            Interactive Coach Berth Selector
          </h2>
          <p className={cn('mt-0.5 text-xs font-medium', isDark ? 'text-slate-400' : 'text-slate-500')}>
            {classLabel} • Coach {coach} • Bay {activeBayNumber} (Seats {baySeats[0]?.berthNumber ?? 25}–{baySeats[baySeats.length - 1]?.berthNumber ?? 32})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedPassengerCount >= 2 && onSeatTogether && (
            <button
              type="button"
              onClick={onSeatTogether}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition-all cursor-pointer active:scale-[0.98]',
                isDark
                  ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                  : 'border-emerald-300 bg-[#ECFDF5] text-[#065F46] hover:bg-emerald-100'
              )}
            >
              <Users size={12} aria-hidden="true" />
              <span>Seat Together (Same Bay)</span>
            </button>
          )}

          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
              isDark
                ? 'bg-[#E8C166]/10 text-[#E8C166] border-[#E8C166]/25'
                : 'bg-slate-100 text-slate-600 border-transparent'
            )}
          >
            Click any dashed berth to assign
          </span>
        </div>
      </div>

      {/* Sleek Coach-Zone Indicator Strip */}
      <div
        aria-label="Coach physical zone map"
        className={cn(
          'mb-3 rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-[10.5px] font-semibold',
          isDark
            ? 'border-slate-700/80 bg-[#0B1120]/70 text-slate-400'
            : 'border-slate-200 bg-[#F8FAFC] text-slate-500'
        )}
      >
        <span className="inline-flex items-center gap-1 shrink-0">
          <DoorOpen size={12} className="text-amber-500" aria-hidden="true" />
          <span>Door</span>
          <span className="hidden sm:inline opacity-70">(Bay 1)</span>
        </span>

        <span
          className={cn(
            'h-px flex-1 border-t border-dashed',
            isDark ? 'border-slate-700' : 'border-slate-300'
          )}
        />

        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold shrink-0',
            isDark
              ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          )}
        >
          <VolumeX size={11} aria-hidden="true" />
          <span>Quiet Mid-Coach · Bays 4–6</span>
          <span className="opacity-65 font-medium hidden sm:inline">• Viewing Bay {activeBayNumber}</span>
        </span>

        <span
          className={cn(
            'h-px flex-1 border-t border-dashed',
            isDark ? 'border-slate-700' : 'border-slate-300'
          )}
        />

        <span className="inline-flex items-center gap-1 shrink-0">
          <span className="hidden sm:inline opacity-70">(Bay {totalBays})</span>
          <span>Door</span>
          <DoorOpen size={12} className="text-amber-500" aria-hidden="true" />
        </span>
      </div>

      {/* Outer Coach Bay Frame */}
      <div
        className={cn(
          'rounded-2xl border-2 p-3 sm:p-4',
          isDark
            ? 'border-[#E8C166]/25 bg-[#0B1120]/80'
            : 'border-slate-300/90 bg-[#F9FAFB]'
        )}
      >
        <div
          className={cn(
            'rounded-xl border p-3 sm:p-3.5',
            isDark
              ? 'border-slate-700/80 bg-[#11192E]'
              : 'border-slate-200 bg-white'
          )}
        >
          {/* Main 6-Berth Compartment: Left (25-27) | Window & Table | Right (28-30) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
            {/* Left Berths (25, 26, 27) */}
            <div className="md:col-span-5 flex flex-col gap-2 justify-between">
              {[25, 26, 27].map((num) => renderBerthTile(num))}
            </div>

            {/* Center Window & Table Interior SVG */}
            <div className="md:col-span-2 flex items-center justify-center">
              <div
                className={cn(
                  'w-full h-full min-h-[112px] rounded-xl border flex items-center justify-center overflow-hidden',
                  isDark
                    ? 'border-slate-700/80 bg-[#0B1120]/70'
                    : 'border-slate-200 bg-[#EFECE6]'
                )}
              >
                <svg
                  viewBox="0 0 120 120"
                  className="w-full h-full max-h-[126px]"
                  aria-hidden="true"
                >
                  {/* Back Wall + Window */}
                  <rect width="120" height="120" fill={isDark ? '#182238' : '#E7E2D8'} />
                  <rect
                    x="18"
                    y="12"
                    width="84"
                    height="60"
                    rx="7"
                    fill={isDark ? '#0D172B' : '#CBD5E1'}
                    stroke={isDark ? '#E8C166' : '#94A3B8'}
                    strokeOpacity={isDark ? 0.35 : 0.7}
                    strokeWidth="2"
                  />
                  {/* Horizon inside window */}
                  <path
                    d="M20 52 Q60 44 100 50 L100 70 L20 70 Z"
                    fill={isDark ? '#1E3A5F' : '#94A3B8'}
                    opacity="0.45"
                  />
                  {/* Left & Right Facing Cushioned Seats */}
                  <rect x="6" y="34" width="20" height="72" rx="4" fill={isDark ? '#334155' : '#A89F94'} />
                  <rect x="94" y="34" width="20" height="72" rx="4" fill={isDark ? '#334155' : '#A89F94'} />
                  <rect x="22" y="76" width="16" height="32" rx="3" fill={isDark ? '#475569' : '#BFB7AD'} />
                  <rect x="82" y="76" width="16" height="32" rx="3" fill={isDark ? '#475569' : '#BFB7AD'} />
                  {/* Center Fold-out Table */}
                  <rect
                    x="42"
                    y="64"
                    width="36"
                    height="22"
                    rx="4"
                    fill={isDark ? '#64748B' : '#D6D0C6'}
                    stroke={isDark ? '#94A3B8' : '#9E9689'}
                    strokeWidth="1.2"
                  />
                  <rect x="57" y="86" width="6" height="24" fill={isDark ? '#475569' : '#9E9689'} />
                </svg>
              </div>
            </div>

            {/* Right Berths (28, 29, 30) */}
            <div className="md:col-span-5 flex flex-col gap-2 justify-between">
              {[28, 29, 30].map((num) => renderBerthTile(num))}
            </div>
          </div>

          {/* AISLE Divider */}
          <div
            className={cn(
              'my-3 flex items-center justify-between rounded-lg border px-3 py-1.5 text-[10px] font-bold tracking-[0.22em] uppercase',
              isDark
                ? 'bg-[#0B1120]/70 text-slate-400 border-slate-800'
                : 'bg-[#F3F4F6] text-slate-400 border-transparent'
            )}
          >
            <ArrowLeft size={12} aria-hidden="true" />
            <span>AISLE</span>
            <ArrowRight size={12} aria-hidden="true" />
          </div>

          {/* Side Berths Row: 31 SL & 32 SU */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[31, 32].map((num) => renderBerthTile(num))}
          </div>
        </div>
      </div>

      {/* Legend & Berth Filter Pills */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1',
              isDark
                ? 'border-[#E8C166]/35 bg-[#16284C] text-[#F3D58D]'
                : 'border-slate-300 bg-white text-[#0F1E3D]'
            )}
          >
            <span className={cn('h-2 w-2 rounded-full', isDark ? 'bg-[#E8C166]' : 'bg-[#0F1E3D]')} />
            Selected ({selectedCount})
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1',
              isDark
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                : 'border-teal-200 bg-[#E6F7F4] text-[#0E746B]'
            )}
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Available
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1',
              isDark
                ? 'border-slate-700 bg-slate-800/60 text-slate-400'
                : 'border-slate-200 bg-slate-100 text-slate-500'
            )}
          >
            <span className="h-2 w-2 rounded-full bg-slate-400" />
            Occupied
          </span>
        </div>

        {/* Berth Type Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = activeFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setActiveFilter(opt.key)}
                aria-pressed={active}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer',
                  active
                    ? isDark
                      ? 'border-[#E8C166] bg-[#E8C166] text-[#0B1120]'
                      : 'border-[#0F1E3D] bg-[#0F1E3D] text-white'
                    : isDark
                      ? 'border-slate-700 bg-[#0B1120]/50 text-slate-300 hover:border-[#E8C166]/45'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
