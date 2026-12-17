'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gauge,
  GitBranch,
  Info,
  Moon,
  PlugZap,
  Search as SearchIcon,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Train as TrainIcon,
  Utensils,
  Zap,
} from 'lucide-react';

import { PremiumNavbar } from '@/components/ui/PremiumNavbar';
import { STATIONS } from '@/lib/mock-data';
import type { DateMatrixDay, Train, TrainSearchResponse } from '@/lib/types';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import { cn } from '@/lib/utils';

type SortKey = 'duration' | 'departure' | 'price';
type ComfortFilterKey = 'power' | 'pantry' | 'punctual' | 'direct';

interface TimeSlotOption {
  id: 'early' | 'morning' | 'afternoon' | 'evening';
  label: string;
  range: string;
  icon: typeof Sunrise;
}

const TIME_SLOTS: TimeSlotOption[] = [
  { id: 'early', label: 'Early Morning', range: '00:00–06:00', icon: Sunrise },
  { id: 'morning', label: 'Morning', range: '06:00–12:00', icon: Sun },
  { id: 'afternoon', label: 'Afternoon', range: '12:00–18:00', icon: Sunset },
  { id: 'evening', label: 'Evening & Night', range: '18:00–24:00', icon: Moon },
];

const TRAIN_TYPES = [
  { tag: 'VANDE BHARAT', label: 'Vande Bharat', hasTrainIcon: true },
  { tag: 'RAJDHANI', label: 'Rajdhani', hasTrainIcon: true },
  { tag: 'SHATABDI', label: 'Shatabdi', hasTrainIcon: true },
  { tag: 'DURONTO', label: 'Duronto', hasTrainIcon: false },
  { tag: 'EXPRESS', label: 'Mail / Express', hasTrainIcon: false },
] as const;

const QUOTA_OPTIONS = [
  'General',
  'Tatkal',
  'Ladies',
  'Lower Berth / Sr. Citizen',
  'Premium Tatkal',
] as const;

const SORT_OPTIONS: Array<{ key: SortKey; label: string }> = [
  { key: 'duration', label: 'Duration (Shortest)' },
  { key: 'departure', label: 'Departure' },
  { key: 'price', label: 'Price' },
];

const DEFAULT_TYPES = ['VANDE BHARAT', 'RAJDHANI', 'SHATABDI'];
const ALL_SLOT_IDS = TIME_SLOTS.map((s) => s.id);

function parseIsoDateUtc(iso: string): Date {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return new Date(Date.UTC(2026, 11, 15));
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

function shiftIsoDate(iso: string, offsetDays: number): string {
  const d = parseIsoDateUtc(iso);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatFullDateDisplay(iso: string): string {
  const d = parseIsoDateUtc(iso);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatAvailabilityBadge(status: 'AVL' | 'RAC' | 'WL', count: number): string {
  if (status === 'AVL' && count < 10) {
    return `AVL ${String(count).padStart(2, '0')}`;
  }
  return `${status} ${count}`;
}

function getTrainPunctualityAndPlatform(train: Train): { onTimePct: number; platform: number } {
  let hash = 0;
  for (let i = 0; i < train.number.length; i++) {
    hash = (hash * 31 + train.number.charCodeAt(i)) >>> 0;
  }
  const baseOnTime =
    train.typeTag === 'VANDE BHARAT' || train.typeTag === 'SHATABDI'
      ? 95
      : train.typeTag === 'RAJDHANI'
        ? 93
        : train.typeTag === 'DURONTO'
          ? 91
          : 87;
  const onTimePct = Math.min(99, baseOnTime + (hash % 4));
  const platform = (hash % 6) + 1;
  return { onTimePct, platform };
}

type OccupancyLevel = 1 | 2 | 3;

function getClassOccupancyLevel(status: 'AVL' | 'RAC' | 'WL', count: number): OccupancyLevel {
  if (status === 'WL' || (status === 'RAC' && count >= 8)) return 3;
  if (status === 'RAC' || count < 22) return 2;
  return 1;
}

function SbbOccupancyMeter({
  level,
  label,
  isDark,
}: {
  level: OccupancyLevel;
  label: string;
  isDark: boolean;
}) {
  const activeColor =
    level === 1
      ? isDark
        ? 'text-emerald-300'
        : 'text-[#059669]'
      : level === 2
        ? isDark
          ? 'text-[#F5C451]'
          : 'text-[#1D5BFF]'
        : isDark
          ? 'text-orange-400'
          : 'text-[#EA580C]';

  const mutedColor = isDark ? 'text-slate-600' : 'text-slate-300';

  return (
    <span
      title={label}
      aria-label={label}
      className="inline-flex items-center gap-0.5 shrink-0"
    >
      {[1, 2, 3].map((idx) => {
        const filled = idx <= level;
        return (
          <svg
            key={idx}
            viewBox="0 0 12 18"
            className={cn('h-3.5 w-2.5 transition-colors', filled ? activeColor : mutedColor)}
            fill="currentColor"
            aria-hidden="true"
          >
            <circle cx="6" cy="3.2" r="2.1" />
            <path d="M3 7.5C3 6.4 3.9 5.8 5 5.8H7C8.1 5.8 9 6.4 9 7.5V12H7.6V16.5H4.4V12H3V7.5Z" />
          </svg>
        );
      })}
    </span>
  );
}

function matchesComfortFilter(train: Train, key: ComfortFilterKey): boolean {
  if (key === 'power') {
    return (
      train.typeTag === 'VANDE BHARAT' ||
      train.typeTag === 'RAJDHANI' ||
      train.typeTag === 'SHATABDI' ||
      train.typeTag === 'DURONTO' ||
      train.amenities.some((a) => /wi-fi|executive|power|socket/i.test(a))
    );
  }
  if (key === 'pantry') {
    return train.amenities.some((a) => /pantry|catering|breakfast/i.test(a));
  }
  if (key === 'punctual') {
    return getTrainPunctualityAndPlatform(train).onTimePct > 90;
  }
  if (key === 'direct') {
    return train.stopsCount <= 3;
  }
  return true;
}

function computeHonestFareParts(totalPrice: number, classCode: string): {
  baseFare: number;
  gst: number;
} {
  if (classCode === 'SL') {
    return { baseFare: totalPrice, gst: 0 };
  }
  const baseFare = Math.round(totalPrice / 1.05);
  const gst = Math.max(0, totalPrice - baseFare);
  return { baseFare, gst };
}

function TrainCardSkeleton({ isDark }: { isDark?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-2xl border p-5 sm:p-6 space-y-5',
        isDark === undefined
          ? 'bg-[var(--bg-surface)] border-[var(--border-card)]'
          : isDark
            ? 'bg-[#0E1A33]/88 border-[#94C5FF]/16'
            : 'bg-white border-[#DCE5F2]'
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="skeleton-shimmer h-5 w-48 rounded-md" />
          <div className="skeleton-shimmer h-5 w-20 rounded" />
          <div className="skeleton-shimmer h-4 w-20 rounded" />
        </div>
        <div className="skeleton-shimmer h-4 w-28 rounded" />
      </div>

      <div className="flex items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-2">
          <div className="skeleton-shimmer h-7 w-20 rounded-md" />
          <div className="skeleton-shimmer h-3.5 w-28 rounded" />
        </div>
        <div className="flex-1 space-y-2 px-2">
          <div className="skeleton-shimmer mx-auto h-4 w-32 rounded-full" />
          <div className="skeleton-shimmer h-1.5 w-full rounded-full" />
          <div className="skeleton-shimmer mx-auto h-3.5 w-28 rounded-full" />
        </div>
        <div className="space-y-2 flex flex-col items-end">
          <div className="skeleton-shimmer h-7 w-20 rounded-md" />
          <div className="skeleton-shimmer h-3.5 w-28 rounded" />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-3">
        <div className="grid flex-1 gap-2.5 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-shimmer h-[82px] rounded-xl" />
          ))}
        </div>
        <div className="skeleton-shimmer h-11 lg:h-[82px] lg:w-[168px] rounded-xl" />
      </div>
    </div>
  );
}

function SearchPageSkeleton() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Navbar Skeleton */}
      <header className="sticky top-0 z-50 h-16 border-b border-[var(--border-card)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="skeleton-shimmer h-9 w-9 rounded-full" />
            <div className="skeleton-shimmer h-7 w-32 rounded-lg" />
          </div>
          <div className="hidden lg:flex items-center gap-4">
            <div className="skeleton-shimmer h-4 w-16 rounded" />
            <div className="skeleton-shimmer h-4 w-20 rounded" />
            <div className="skeleton-shimmer h-4 w-20 rounded" />
            <div className="skeleton-shimmer h-4 w-16 rounded" />
          </div>
          <div className="flex items-center gap-2">
            <div className="skeleton-shimmer h-8 w-8 rounded-full" />
            <div className="skeleton-shimmer h-8 w-24 rounded-full" />
          </div>
        </div>
      </header>

      {/* Route Summary Sub-Bar Skeleton */}
      <div className="border-b border-[var(--border-card)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="skeleton-shimmer h-5 w-32 rounded" />
            <div className="skeleton-shimmer h-4 w-4 rounded-full" />
            <div className="skeleton-shimmer h-5 w-32 rounded" />
            <div className="skeleton-shimmer h-7 w-28 rounded-lg" />
          </div>
          <div className="skeleton-shimmer h-5 w-44 rounded" />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid gap-6 lg:grid-cols-[276px_1fr]">
          {/* Filter Sidebar Skeleton */}
          <aside className="h-fit rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="skeleton-shimmer h-5 w-20 rounded" />
              <div className="skeleton-shimmer h-4 w-16 rounded" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton-shimmer h-14 rounded-xl" />
              ))}
            </div>
            <div className="space-y-2.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="skeleton-shimmer h-5 w-4/5 rounded" />
              ))}
            </div>
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton-shimmer h-4 w-3/4 rounded" />
              ))}
            </div>
          </aside>

          {/* Results Column Skeleton */}
          <section className="space-y-4">
            <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-2 grid grid-cols-7 gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div key={i} className="skeleton-shimmer h-16 rounded-xl" />
              ))}
            </div>

            <div className="flex items-center justify-between">
              <div className="skeleton-shimmer h-5 w-36 rounded" />
              <div className="flex gap-2">
                <div className="skeleton-shimmer h-8 w-28 rounded-lg" />
                <div className="skeleton-shimmer h-8 w-24 rounded-lg" />
                <div className="skeleton-shimmer h-8 w-20 rounded-lg" />
              </div>
            </div>

            <TrainCardSkeleton />
            <TrainCardSkeleton />
            <TrainCardSkeleton />
          </section>
        </div>
      </div>
    </div>
  );
}

function TrainCard({
  train,
  date,
  quota,
  fromCode,
  toCode,
  preferredClass,
  isDark,
}: {
  train: Train;
  date: string;
  quota: string;
  fromCode: string;
  toCode: string;
  preferredClass: string;
  isDark: boolean;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const defaultClassCode = useMemo(() => {
    if (preferredClass !== 'ALL') {
      const matched = train.classes.find((c) => c.code === preferredClass);
      if (matched) return matched.code;
    }
    return (train.classes.find((c) => c.status === 'AVL') ?? train.classes[0])?.code ?? '';
  }, [train.classes, preferredClass]);

  const [selectedClassCode, setSelectedClassCode] = useState<string>(defaultClassCode);
  const [openFareCode, setOpenFareCode] = useState<string | null>(null);
  const [hoveredFareCode, setHoveredFareCode] = useState<string | null>(null);

  useEffect(() => {
    setSelectedClassCode(defaultClassCode);
  }, [defaultClassCode]);

  useEffect(() => {
    if (!openFareCode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenFareCode(null);
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest('[data-fare-popover-root]')) {
        setOpenFareCode(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [openFareCode]);

  const activeClass =
    train.classes.find((c) => c.code === selectedClassCode) ?? train.classes[0];

  const handleBookNow = () => {
    const cls = activeClass?.code ?? '';
    router.push(
      `/booking?train=${encodeURIComponent(train.number)}&class=${encodeURIComponent(cls)}&date=${encodeURIComponent(date)}&from=${encodeURIComponent(fromCode)}&to=${encodeURIComponent(toCode)}&quota=${encodeURIComponent(quota)}`
    );
  };

  const haltsLabel =
    train.stopsCount === 0
      ? 'Non-stop'
      : `${train.stopsCount} halt${train.stopsCount > 1 ? 's' : ''}`;
  const haltDotsCount = Math.min(train.stopsCount, 6);
  const { onTimePct, platform } = useMemo(() => getTrainPunctualityAndPlatform(train), [train]);

  return (
    <article
      className={cn(
        'rounded-2xl border p-5 sm:p-6 transition-all duration-200',
        isDark
          ? 'bg-[#0E1A33]/88 backdrop-blur-xl border-[#94C5FF]/16 shadow-[0_8px_32px_rgba(0,0,0,0.45)] hover:border-[#F5C451]/40'
          : 'bg-white border-[#DCE5F2] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)]'
      )}
    >
      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2
            className={cn(
              'text-[16px] sm:text-[17px] font-extrabold tracking-tight tabular-nums',
              isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
            )}
          >
            {train.number} <span className="mx-0.5 opacity-50">•</span> {train.name}
          </h2>
          <span
            className={cn(
              'inline-flex items-center rounded border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider',
              isDark
                ? 'bg-[#EA580C]/90 text-white border-[#F5C451]/30'
                : 'bg-[#EA580C] text-white border-transparent'
            )}
          >
            {train.typeTag}
          </span>
          <span
            className={cn(
              'text-xs font-medium',
              isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'
            )}
          >
            {train.runsOn}
          </span>
        </div>

        <div className="inline-flex items-center gap-1 text-xs sm:text-[13px]">
          <span className={cn('font-bold tabular-nums', isDark ? 'text-white' : 'text-[var(--text-primary)]')}>
            {train.rating.toFixed(1)}
          </span>
          <Star size={14} className="fill-amber-400 text-amber-400" />
          <span className={isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'}>
            ({train.reviewsCount.toLocaleString('en-IN')} reviews)
          </span>
        </div>
      </div>

      {/* Swiss-Style SBB-Inspired Departure Timeline */}
      <div
        className={cn(
          'mt-5 rounded-xl border px-3.5 py-3.5 sm:px-4 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-5',
          isDark
            ? 'border-slate-700/70 bg-[#060D1F]/55'
            : 'border-[#DCE5F2] bg-[var(--bg-canvas)]/75'
        )}
      >
        {/* Departure Block */}
        <div className="min-w-[104px]">
          <div className="flex items-baseline gap-2">
            <p
              className={cn(
                'text-2xl sm:text-[28px] font-extrabold leading-none tracking-tight tabular-nums',
                isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
              )}
            >
              {train.departureTime}
            </p>
            <span
              className={cn(
                'inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-mono font-bold tracking-wider',
                isDark
                  ? 'bg-[#16284C] text-[#F5C451]'
                  : 'bg-[#0B2559] text-white'
              )}
            >
              {train.departureStationCode}
            </span>
          </div>
          <p className={cn('mt-1.5 text-xs font-medium truncate', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
            {train.departureStationName}
          </p>
        </div>

        {/* Center SBB Track Line with Intermediate Halt Dots & Punctuality */}
        <div className="flex flex-1 flex-col items-center min-w-0 px-0 sm:px-2">
          <div className="flex items-center justify-center gap-2 mb-1.5">
            <span
              className={cn(
                'text-[11.5px] font-bold tabular-nums tracking-tight whitespace-nowrap',
                isDark ? 'text-slate-200' : 'text-[var(--text-primary)]'
              )}
            >
              {train.duration} <span className="opacity-45 mx-0.5">·</span> {haltsLabel}
            </span>
          </div>

          <div className="relative flex w-full items-center">
            {/* Origin Ring */}
            <span
              aria-hidden="true"
              className={cn(
                'h-2.5 w-2.5 rounded-full border-2 shrink-0 z-10',
                isDark ? 'border-[#F5C451] bg-[#060D1F]' : 'border-[#0B2559] bg-white'
              )}
            />

            {/* Crisp Track Line + Intermediate Halt Dots */}
            <div className="relative flex-1 flex items-center justify-evenly px-2">
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] rounded-full',
                  isDark ? 'bg-[#F5C451]/35' : 'bg-[#C2D0E5]'
                )}
              />
              {haltDotsCount > 0 ? (
                Array.from({ length: haltDotsCount }, (_, idx) => (
                  <span
                    key={idx}
                    aria-hidden="true"
                    className={cn(
                      'relative z-10 h-1.5 w-1.5 rounded-full ring-2',
                      isDark
                        ? 'bg-[#F5C451] ring-[#060D1F]'
                        : 'bg-slate-500 ring-[var(--bg-canvas)]'
                    )}
                  />
                ))
              ) : (
                <span
                  aria-hidden="true"
                  className={cn(
                    'relative z-10 px-1.5 text-[9px] font-bold uppercase tracking-widest rounded',
                    isDark ? 'bg-[#060D1F] text-[#F5C451]' : 'bg-[var(--bg-canvas)] text-emerald-700'
                  )}
                >
                  Express
                </span>
              )}
            </div>

            {/* Destination Dot */}
            <span
              aria-hidden="true"
              className={cn(
                'h-2.5 w-2.5 rounded-full shrink-0 z-10',
                isDark ? 'bg-[#F5C451]' : 'bg-[#0B2559]'
              )}
            />
          </div>

          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5 text-[10.5px] font-semibold tabular-nums">
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5',
                isDark
                  ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                  : 'border-emerald-200 bg-emerald-50 text-[#059669]'
              )}
            >
              <CheckCircle2 size={11} aria-hidden="true" />
              <span>
                {onTimePct}% {t.searchOnTime}
              </span>
            </span>
            <span
              className={cn(
                'rounded-full px-2 py-0.5',
                isDark
                  ? 'bg-white/5 text-slate-300'
                  : 'bg-slate-200/70 text-[#435574]'
              )}
            >
              PF {platform}
            </span>
          </div>
        </div>

        {/* Arrival Block */}
        <div className="min-w-[112px] sm:text-right">
          <div className="flex items-baseline sm:justify-end gap-2">
            <span
              className={cn(
                'inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-mono font-bold tracking-wider sm:order-1',
                isDark
                  ? 'bg-[#16284C] text-[#F5C451]'
                  : 'bg-[#0B2559] text-white'
              )}
            >
              {train.arrivalStationCode}
            </span>
            <p
              className={cn(
                'text-2xl sm:text-[28px] font-extrabold leading-none tracking-tight tabular-nums',
                isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
              )}
            >
              {train.arrivalTime}
              {train.arrivalTimeNote ? (
                <span
                  className={cn(
                    'ml-1 text-[11px] font-bold align-super',
                    isDark ? 'text-[#F5C451]' : 'text-[#EA580C]'
                  )}
                >
                  +1d
                </span>
              ) : null}
            </p>
          </div>
          <p className={cn('mt-1.5 text-xs font-medium truncate', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
            {train.arrivalStationName}
          </p>
        </div>
      </div>

      {/* Class Availability Tiles + Single Primary Book Now CTA */}
      <div className="mt-5 flex flex-col lg:flex-row lg:items-stretch gap-3">
        <div className="grid flex-1 gap-2.5 sm:grid-cols-3">
          {train.classes.map((c) => {
            const isSelected = activeClass?.code === c.code;
            const probability =
              c.confirmProbability ?? (c.status === 'AVL' ? 99 : c.status === 'RAC' ? 88 : 72);
            const isHighConfidence = probability >= 80;
            const isModerateConfidence = probability >= 55 && probability < 80;
            const isFareOpen = openFareCode === c.code || hoveredFareCode === c.code;
            const { baseFare, gst } = computeHonestFareParts(c.price, c.code);
            const occLevel = getClassOccupancyLevel(c.status, c.count);
            const occLabel =
              occLevel === 1
                ? t.occupancyLow
                : occLevel === 2
                  ? t.occupancyModerate
                  : t.occupancyHigh;

            const statusColorClasses =
              c.status === 'AVL'
                ? isDark
                  ? 'border-emerald-500/35 bg-emerald-500/10'
                  : 'border-emerald-200 bg-[#ECFDF5]/80'
                : c.status === 'RAC'
                  ? isDark
                    ? 'border-amber-500/35 bg-amber-500/10'
                    : 'border-amber-200 bg-[#FFFBEB]/85'
                  : isDark
                    ? 'border-slate-700/90 bg-[#060D1F]/65'
                    : 'border-[#DCE5F2] bg-[var(--bg-canvas)]';

            const statusTextClass =
              c.status === 'AVL'
                ? isDark
                  ? 'text-emerald-300'
                  : 'text-emerald-700'
                : c.status === 'RAC'
                  ? isDark
                    ? 'text-amber-300'
                    : 'text-amber-700'
                  : isDark
                    ? 'text-amber-300'
                    : 'text-amber-800';

            const meterBarClass = isHighConfidence
              ? isDark
                ? 'bg-emerald-400'
                : 'bg-emerald-500'
              : isModerateConfidence
                ? isDark
                  ? 'bg-amber-400'
                  : 'bg-amber-500'
                : isDark
                  ? 'bg-rose-400'
                  : 'bg-rose-500';

            const meterTextClass = isHighConfidence
              ? isDark
                ? 'text-emerald-300'
                : 'text-emerald-700'
              : isModerateConfidence
                ? isDark
                  ? 'text-amber-300'
                  : 'text-amber-700'
                : isDark
                  ? 'text-rose-300'
                  : 'text-rose-700';

            return (
              <div
                key={c.code}
                className={cn(
                  'relative rounded-xl border px-3.5 py-3 text-left transition-all',
                  statusColorClasses,
                  isSelected
                    ? isDark
                      ? 'ring-2 ring-[#F5C451] border-[#F5C451]'
                      : 'ring-2 ring-[#1D5BFF] border-[#1D5BFF]'
                    : 'hover:brightness-[0.98] dark:hover:brightness-110'
                )}
              >
                <button
                  type="button"
                  onClick={() => setSelectedClassCode(c.code)}
                  aria-pressed={isSelected}
                  aria-label={`Select ${c.code} ${c.name}, ₹${c.price.toLocaleString('en-IN')}, ${formatAvailabilityBadge(c.status, c.count)}`}
                  className="absolute inset-0 rounded-xl cursor-pointer focus-visible:outline-none"
                />

                <div className="relative z-10 pointer-events-none flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'text-xs font-semibold truncate',
                      isDark ? 'text-slate-100' : 'text-[var(--text-primary)]'
                    )}
                  >
                    {c.code} • {c.name}
                  </span>

                  <div
                    data-fare-popover-root
                    onMouseEnter={() => setHoveredFareCode(c.code)}
                    onMouseLeave={() => setHoveredFareCode((prev) => (prev === c.code ? null : prev))}
                    className="relative z-20 pointer-events-auto inline-flex items-center gap-1 shrink-0"
                  >
                    <span
                      className={cn(
                        'text-sm font-extrabold tabular-nums',
                        isDark ? 'text-white' : 'text-[var(--text-primary)]'
                      )}
                    >
                      ₹{c.price.toLocaleString('en-IN')}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenFareCode((prev) => (prev === c.code ? null : c.code));
                      }}
                      aria-label={`View honest fare breakdown for ${c.code}`}
                      aria-expanded={isFareOpen}
                      className={cn(
                        'inline-flex h-4 w-4 items-center justify-center rounded-full transition-colors cursor-pointer',
                        isDark
                          ? 'text-slate-400 hover:bg-white/10 hover:text-[#F5C451]'
                          : 'text-slate-400 hover:bg-slate-200/80 hover:text-[#0B2559]'
                      )}
                    >
                      <Info size={12} aria-hidden="true" />
                    </button>

                    {isFareOpen && (
                      <div
                        role="dialog"
                        aria-label={`Honest Fare Breakdown for ${c.code}`}
                        onClick={(e) => e.stopPropagation()}
                        className={cn(
                          'absolute right-0 bottom-full mb-2 z-40 w-60 rounded-xl border p-3 text-[11px] shadow-2xl',
                          isDark
                            ? 'bg-[#0E1A33] border-[#94C5FF]/25 text-[#F8FAFC]'
                            : 'bg-white border-[#DCE5F2] text-[var(--text-primary)]'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200 dark:border-slate-700/80">
                          <span className="font-bold text-xs">Honest Fare Breakdown</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-600 dark:text-emerald-300">
                            <ShieldCheck size={10} aria-hidden="true" />
                            Zero Hidden Fees
                          </span>
                        </div>
                        <div className="mt-2 space-y-1.5 tabular-nums">
                          <div className="flex items-center justify-between">
                            <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                              Base Fare ({c.code})
                            </span>
                            <span className="font-semibold">₹{baseFare.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                              {gst > 0 ? 'GST (5%)' : 'GST (Exempt)'}
                            </span>
                            <span className="font-semibold">₹{gst.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                              Hidden / Markup Fees
                            </span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                              ₹0
                            </span>
                          </div>
                          <div
                            className={cn(
                              'pt-1.5 mt-1 border-t flex items-center justify-between font-extrabold',
                              isDark ? 'border-slate-700/80 text-[#F5C451]' : 'border-[#DCE5F2] text-[#0B2559]'
                            )}
                          >
                            <span>Total Payable</span>
                            <span>₹{c.price.toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Status + SBB Occupancy Meter + Stress-Free Confirmation Confidence Meter */}
                <div className="relative z-10 pointer-events-none mt-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 min-w-0">
                      <span className={cn('text-xs font-extrabold tracking-wide tabular-nums', statusTextClass)}>
                        {formatAvailabilityBadge(c.status, c.count)}
                      </span>
                      <SbbOccupancyMeter
                        level={occLevel}
                        label={`Occupancy: ${occLabel}`}
                        isDark={isDark}
                      />
                    </div>
                    <span className={cn('text-[11px] font-bold tabular-nums shrink-0', meterTextClass)}>
                      {c.status === 'AVL'
                        ? `${probability}% Instant`
                        : `${probability}% Likely to Confirm`}
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className={cn(
                      'mt-1.5 h-1.5 w-full rounded-full overflow-hidden',
                      isDark ? 'bg-slate-800' : 'bg-slate-200/80'
                    )}
                  >
                    <div
                      className={cn('h-full rounded-full transition-all duration-300', meterBarClass)}
                      style={{ width: `${Math.min(100, Math.max(8, probability))}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:w-[168px] flex items-center">
          <button
            type="button"
            onClick={handleBookNow}
            className={cn(
              'w-full h-11 lg:h-full min-h-[46px] rounded-xl px-5 text-sm font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5',
              isDark
                ? 'gold-gradient-btn'
                : quota === 'Tatkal' || quota === 'Premium Tatkal'
                  ? 'saffron-tatkal-btn'
                  : 'bg-[#1D5BFF] text-white shadow-sm hover:bg-[#1548D9] active:scale-[0.98]'
            )}
          >
            <span>Book Now</span>
          </button>
        </div>
      </div>

      {/* Footer Amenities + Quick Vacancy Link */}
      <div
        className={cn(
          'mt-4 pt-3.5 border-t flex flex-wrap items-center justify-between gap-2 text-xs',
          isDark ? 'border-[#94C5FF]/14 text-slate-400' : 'border-[#DCE5F2]/70 text-[var(--text-muted)]'
        )}
      >
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {train.amenities.map((amenity, idx) => (
            <li key={amenity} className="inline-flex items-center gap-1">
              {idx === 0 ? (
                <Check
                  size={13}
                  className={isDark ? 'text-emerald-400' : 'text-emerald-600'}
                />
              ) : null}
              <span>{amenity}</span>
            </li>
          ))}
        </ul>

        <Link
          href={`/vacancy?train=${encodeURIComponent(train.number)}&date=${encodeURIComponent(date)}`}
          className={cn(
            'inline-flex items-center gap-1 font-semibold hover:underline',
            isDark ? 'text-[#38BDF8]' : 'text-[#1D5BFF]'
          )}
        >
          <span>Live Coach Map</span>
          <ArrowRight size={12} />
        </Link>
      </div>
    </article>
  );
}

function SearchPageContent() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === 'dark';
  const router = useRouter();
  const searchParams = useSearchParams();

  // Core query parameters initialized from URL
  const [fromCode, setFromCode] = useState(
    (searchParams.get('from') ?? 'NDLS').toUpperCase()
  );
  const [toCode, setToCode] = useState(
    (searchParams.get('to') ?? 'MMCT').toUpperCase()
  );
  const [date, setDate] = useState(searchParams.get('date') ?? '2026-12-15');
  const [windowStart, setWindowStart] = useState(() =>
    shiftIsoDate(searchParams.get('date') ?? '2026-12-15', -1)
  );
  const [travelClass, setTravelClass] = useState(
    (searchParams.get('class') ?? 'ALL').toUpperCase()
  );
  const [quota, setQuota] = useState(searchParams.get('quota') ?? 'General');
  const [adults, setAdults] = useState(1);
  const [trainQuery, setTrainQuery] = useState(searchParams.get('train') ?? '');

  // Sidebar Filters
  const [depSlots, setDepSlots] = useState<Set<string>>(() => new Set(ALL_SLOT_IDS));
  const [arrSlots, setArrSlots] = useState<Set<string>>(() => new Set(ALL_SLOT_IDS));
  const [typeFilter, setTypeFilter] = useState<Set<string>>(() => new Set(DEFAULT_TYPES));
  const [comfortFilters, setComfortFilters] = useState<Set<ComfortFilterKey>>(() => new Set());
  const [maxDurationHours, setMaxDurationHours] = useState<number>(24);
  const [sort, setSort] = useState<SortKey>('duration');

  // Modify search drawer state
  const [modifyOpen, setModifyOpen] = useState(false);

  // API state
  const [loading, setLoading] = useState(true);
  const [trains, setTrains] = useState<Train[]>([]);
  const [dateMatrix, setDateMatrix] = useState<DateMatrixDay[]>([]);
  const [fastestDuration, setFastestDuration] = useState<string | null>('15h 40m');

  const fetchTrains = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        from: fromCode,
        to: toCode,
        date,
        windowStart,
        quota,
        class: travelClass,
        sort,
        maxDurationHours: String(maxDurationHours),
      });

      if (trainQuery.trim()) {
        params.set('train', trainQuery.trim());
      }
      if (typeFilter.size > 0) {
        params.set('types', Array.from(typeFilter).join(','));
      } else {
        params.set('types', 'NONE');
      }
      if (depSlots.size > 0 && depSlots.size < ALL_SLOT_IDS.length) {
        params.set('depSlots', Array.from(depSlots).join(','));
      } else if (depSlots.size === 0) {
        params.set('depSlots', 'none');
      }
      if (arrSlots.size > 0 && arrSlots.size < ALL_SLOT_IDS.length) {
        params.set('arrSlots', Array.from(arrSlots).join(','));
      } else if (arrSlots.size === 0) {
        params.set('arrSlots', 'none');
      }

      const res = await fetch(`/api/trains/search?${params.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error('Failed to fetch train matrix');
      }
      const data = (await res.json()) as TrainSearchResponse;
      setTrains(data.trains);
      setDateMatrix(data.dateMatrix);
      setFastestDuration(data.fastestDuration);
    } catch {
      setTrains([]);
    } finally {
      setLoading(false);
    }
  }, [
    fromCode,
    toCode,
    date,
    windowStart,
    quota,
    travelClass,
    sort,
    maxDurationHours,
    trainQuery,
    typeFilter,
    depSlots,
    arrSlots,
  ]);

  useEffect(() => {
    void fetchTrains();
  }, [fetchTrains]);

  const toggleInSet = (
    setter: React.Dispatch<React.SetStateAction<Set<string>>>,
    value: string
  ) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };

  const handleClearFilters = () => {
    setDepSlots(new Set(ALL_SLOT_IDS));
    setArrSlots(new Set(ALL_SLOT_IDS));
    setTypeFilter(new Set(DEFAULT_TYPES));
    setComfortFilters(new Set());
    setQuota('General');
    setMaxDurationHours(24);
    setTravelClass('ALL');
  };

  const toggleComfortFilter = (key: ComfortFilterKey) => {
    setComfortFilters((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const filteredTrains = useMemo(() => {
    if (comfortFilters.size === 0) return trains;
    return trains.filter((train) =>
      Array.from(comfortFilters).every((key) => matchesComfortFilter(train, key))
    );
  }, [trains, comfortFilters]);

  const handleSelectMatrixDate = (iso: string) => {
    setDate(iso);
    const params = new URLSearchParams(searchParams.toString());
    params.set('from', fromCode);
    params.set('to', toCode);
    params.set('date', iso);
    params.set('quota', quota);
    router.replace(`/search?${params.toString()}`, { scroll: false });
  };

  const handleModifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTrainQuery('');
    setWindowStart(shiftIsoDate(date, -1));
    setModifyOpen(false);
    const params = new URLSearchParams({
      from: fromCode,
      to: toCode,
      date,
      class: travelClass,
      quota,
    });
    router.replace(`/search?${params.toString()}`, { scroll: false });
  };

  const fromStation = STATIONS.find((s) => s.code === fromCode);
  const toStation = STATIONS.find((s) => s.code === toCode);
  const fromCity = fromStation?.city ?? fromCode;
  const toCity = toStation?.city ?? toCode;

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col transition-colors duration-200 text-[var(--text-primary)]'
      )}
    >
      <PremiumNavbar />

      {/* Sticky Route Summary Sub-Bar matching Train_Info.png */}
      <div
        className={cn(
          'sticky top-16 z-30 border-b backdrop-blur-xl transition-colors',
          isDark
            ? 'bg-[#060D1F]/92 border-[#94C5FF]/16'
            : 'bg-white/95 border-[#DCE5F2]'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm">
            <h1
              className={cn(
                'inline-flex flex-wrap items-center gap-2 text-sm sm:text-[15px] font-extrabold tracking-tight',
                isDark ? 'text-white' : 'text-[var(--text-primary)]'
              )}
            >
              <span>
                {fromCity} ({fromCode})
              </span>
              <ArrowLeftRight
                size={14}
                className={isDark ? 'text-[#F5C451]' : 'text-slate-400'}
                aria-hidden="true"
              />
              <span>
                {toCity} ({toCode})
              </span>
            </h1>

            <span className="opacity-30">•</span>
            <span className={cn('font-medium', isDark ? 'text-slate-300' : 'text-[var(--text-secondary)]')}>
              {formatFullDateDisplay(date)}
            </span>

            <span className="opacity-30">•</span>
            <span className={cn('font-medium', isDark ? 'text-slate-300' : 'text-[var(--text-secondary)]')}>
              {adults} {adults === 1 ? 'Adult' : 'Adults'} • {quota} Quota
            </span>

            <button
              type="button"
              onClick={() => setModifyOpen((v) => !v)}
              className={cn(
                'ml-1 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                isDark
                  ? 'border-[#38BDF8]/45 text-[#38BDF8] hover:bg-[#38BDF8]/10'
                  : 'border-[#1D5BFF]/30 text-[#1D5BFF] bg-blue-50/60 hover:bg-blue-50'
              )}
            >
              {modifyOpen ? 'Close' : 'Modify Search'}
            </button>
          </div>

          <div
            className={cn(
              'text-xs sm:text-sm font-medium tabular-nums',
              isDark ? 'text-slate-300' : 'text-[var(--text-secondary)]'
            )}
          >
            <span className={cn('font-bold', isDark ? 'text-[#F5C451]' : 'text-[#0B2559]')}>
              {filteredTrains.length} {filteredTrains.length === 1 ? 'Train' : 'Trains'} Found
            </span>
            {fastestDuration ? (
              <>
                <span className="mx-2 opacity-40">•</span>
                <span>
                  Fastest:{' '}
                  <strong className={isDark ? 'text-emerald-400' : 'text-[#0B2559]'}>
                    {fastestDuration}
                  </strong>
                </span>
              </>
            ) : null}
          </div>
        </div>

        {/* Expandable Modify Search Form */}
        {modifyOpen && (
          <div
            className={cn(
              'border-t px-4 sm:px-6 lg:px-8 py-4',
              isDark ? 'border-[#94C5FF]/15 bg-[#060D1F]/95' : 'border-[#DCE5F2] bg-[var(--bg-canvas)]'
            )}
          >
            <form
              onSubmit={handleModifySubmit}
              className="mx-auto max-w-7xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
            >
              <label className="lg:col-span-3 flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  From
                </span>
                <select
                  value={fromCode}
                  onChange={(e) => setFromCode(e.target.value)}
                  className={cn(
                    'h-10 rounded-xl border px-3 text-sm font-semibold outline-none',
                    isDark
                      ? 'bg-[#0E1A33] border-[#94C5FF]/20 text-white'
                      : 'bg-white border-[#DCE5F2] text-[var(--text-primary)]'
                  )}
                >
                  {STATIONS.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.city} ({s.code})
                    </option>
                  ))}
                </select>
              </label>

              <div className="lg:col-span-1 flex justify-center">
                <button
                  type="button"
                  aria-label="Swap origin and destination stations"
                  onClick={() => {
                    setFromCode(toCode);
                    setToCode(fromCode);
                  }}
                  className={cn(
                    'h-10 w-10 rounded-full border flex items-center justify-center transition hover:rotate-180 cursor-pointer',
                    isDark
                      ? 'border-[#F5C451]/35 text-[#F5C451] hover:bg-white/5'
                      : 'border-[#DCE5F2] bg-white text-[#0B2559] hover:border-[#1D5BFF]'
                  )}
                >
                  <ArrowLeftRight size={15} />
                </button>
              </div>

              <label className="lg:col-span-3 flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  To
                </span>
                <select
                  value={toCode}
                  onChange={(e) => setToCode(e.target.value)}
                  className={cn(
                    'h-10 rounded-xl border px-3 text-sm font-semibold outline-none',
                    isDark
                      ? 'bg-[#0E1A33] border-[#94C5FF]/20 text-white'
                      : 'bg-white border-[#DCE5F2] text-[var(--text-primary)]'
                  )}
                >
                  {STATIONS.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.city} ({s.code})
                    </option>
                  ))}
                </select>
              </label>

              <label className="lg:col-span-2 flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Date
                </span>
                <div className="relative">
                  <CalendarDays
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={cn(
                      'h-10 w-full rounded-xl border pl-8 pr-2 text-sm font-semibold outline-none',
                      isDark
                        ? 'bg-[#0E1A33] border-[#94C5FF]/20 text-white'
                        : 'bg-white border-[#DCE5F2] text-[var(--text-primary)]'
                    )}
                  />
                </div>
              </label>

              <label className="lg:col-span-1 flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Adults
                </span>
                <select
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value))}
                  className={cn(
                    'h-10 rounded-xl border px-2 text-sm font-semibold outline-none',
                    isDark
                      ? 'bg-[#0E1A33] border-[#94C5FF]/20 text-white'
                      : 'bg-white border-[#DCE5F2] text-[var(--text-primary)]'
                  )}
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              <div className="lg:col-span-2">
                <button
                  type="submit"
                  className={cn(
                    'w-full h-10 rounded-xl px-4 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer',
                    isDark
                      ? 'gold-gradient-btn'
                      : 'navy-btn'
                  )}
                >
                  <SearchIcon size={15} />
                  <span>Update</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid gap-6 lg:grid-cols-[276px_1fr]">
          {/* Left Filter Sidebar */}
          <aside
            className={cn(
              'h-fit rounded-2xl border p-5 lg:sticky lg:top-32 transition-colors',
              isDark
                ? 'bg-[#0E1A33]/88 backdrop-blur-xl border-[#94C5FF]/16 shadow-[var(--shadow-card)]'
                : 'bg-white border-[#DCE5F2] shadow-[var(--shadow-card)]'
            )}
          >
            <div className="flex items-center justify-between">
              <h2
                className={cn(
                  'inline-flex items-center gap-2 text-[15px] font-bold',
                  isDark ? 'text-white' : 'text-[var(--text-primary)]'
                )}
              >
                <SlidersHorizontal size={15} className={isDark ? 'text-[#F5C451]' : 'text-[#0B2559]'} />
                <span>Filters</span>
              </h2>
              <button
                type="button"
                onClick={handleClearFilters}
                className={cn(
                  'text-xs font-bold hover:underline cursor-pointer',
                  isDark ? 'text-[#38BDF8]' : 'text-[#1D5BFF]'
                )}
              >
                Clear All
              </button>
            </div>

            {/* Departure Time */}
            <div className="mt-5">
              <h3 className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-300' : 'text-[#435574]')}>
                Departure Time
              </h3>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const checked = depSlots.has(slot.id);
                  return (
                    <label
                      key={slot.id}
                      className={cn(
                        'flex cursor-pointer items-start gap-2 rounded-xl border p-2.5 text-xs transition-colors',
                        checked
                          ? isDark
                            ? 'border-[#F5C451]/45 bg-[#F5C451]/10'
                            : 'border-[#1D5BFF]/35 bg-blue-50/50'
                          : isDark
                            ? 'border-slate-700/70 bg-[#060D1F]/40'
                            : 'border-[#DCE5F2] bg-white'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleInSet(setDepSlots, slot.id)}
                        className={cn(
                          'mt-0.5 h-3.5 w-3.5 rounded cursor-pointer',
                          isDark ? 'accent-[#F5C451]' : 'accent-[#1D5BFF]'
                        )}
                      />
                      <span className="leading-tight">
                        <span
                          className={cn(
                            'block font-semibold',
                            isDark ? 'text-slate-100' : 'text-[var(--text-primary)]'
                          )}
                        >
                          {slot.label}
                        </span>
                        <span className="mt-0.5 block text-[10px] tabular-nums text-slate-400">
                          {slot.range}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Train Type */}
            <div className="mt-5">
              <h3 className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-300' : 'text-[#435574]')}>
                Train Type
              </h3>
              <div className="mt-2.5 space-y-2.5">
                {TRAIN_TYPES.map((t) => {
                  const checked = typeFilter.has(t.tag);
                  return (
                    <label
                      key={t.tag}
                      className="flex cursor-pointer items-center gap-2.5 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleInSet(setTypeFilter, t.tag)}
                        className={cn(
                          'h-4 w-4 rounded cursor-pointer',
                          isDark ? 'accent-[#F5C451]' : 'accent-[#1D5BFF]'
                        )}
                      />
                      {t.hasTrainIcon ? (
                        <TrainIcon
                          size={14}
                          className={isDark ? 'text-[#F5C451]' : 'text-[#0B2559]/75'}
                        />
                      ) : null}
                      <span className={cn('font-medium', isDark ? 'text-slate-200' : 'text-[#435574]')}>
                        {t.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Quota */}
            <div className="mt-5">
              <h3 className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-300' : 'text-[#435574]')}>
                Quota
              </h3>
              <div className="mt-2.5 space-y-2">
                {QUOTA_OPTIONS.map((q) => (
                  <label
                    key={q}
                    className="flex cursor-pointer items-center gap-2.5 text-sm"
                  >
                    <input
                      type="radio"
                      name="quota"
                      checked={quota === q}
                      onChange={() => setQuota(q)}
                      className={cn(
                        'h-4 w-4 cursor-pointer',
                        isDark ? 'accent-[#F5C451]' : 'accent-[#1D5BFF]'
                      )}
                    />
                    <span className={cn('font-medium', isDark ? 'text-slate-200' : 'text-[#435574]')}>
                      {q}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Journey Duration Slider */}
            <div className="mt-5">
              <h3 className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-300' : 'text-[#435574]')}>
                Journey Duration
              </h3>
              <input
                type="range"
                min={15}
                max={24}
                step={1}
                value={maxDurationHours}
                onChange={(e) => setMaxDurationHours(Number(e.target.value))}
                aria-label="Maximum journey duration in hours"
                className={cn(
                  'mt-3 w-full cursor-pointer',
                  isDark ? 'accent-[#F5C451]' : 'accent-[#1D5BFF]'
                )}
              />
              <div className="mt-1 flex items-center justify-between text-[11px] font-medium tabular-nums text-slate-400">
                <span>15h</span>
                <span className={cn('font-semibold', isDark ? 'text-[#F5C451]' : 'text-[#0B2559]')}>
                  15h 40m – {maxDurationHours}h
                </span>
                <span>24h</span>
              </div>
            </div>

            {/* Arrival Time Icon Chips */}
            <div className="mt-5">
              <h3 className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-300' : 'text-[#435574]')}>
                Arrival Time
              </h3>
              <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                {TIME_SLOTS.map((slot) => {
                  const Icon = slot.icon;
                  const active = arrSlots.has(slot.id);
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      title={`${slot.label} (${slot.range})`}
                      aria-label={`Arrival ${slot.label}`}
                      aria-pressed={active}
                      onClick={() => toggleInSet(setArrSlots, slot.id)}
                      className={cn(
                        'flex flex-col items-center justify-center rounded-xl border py-2.5 transition-colors cursor-pointer',
                        active
                          ? isDark
                            ? 'border-[#F5C451]/60 bg-[#F5C451]/15 text-[#F5C451]'
                            : 'border-[#1D5BFF]/40 bg-blue-50 text-[#1D5BFF]'
                          : isDark
                            ? 'border-slate-700/70 text-slate-400 hover:text-slate-200'
                            : 'border-[#DCE5F2] text-slate-400 hover:text-[#435574]'
                      )}
                    >
                      <Icon size={16} />
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Results Column */}
          <section className="min-w-0">
            {/* 7-Day Date Availability Matrix Strip */}
            <div
              className={cn(
                'rounded-2xl border p-2 flex items-center gap-1.5 transition-colors',
                isDark
                  ? 'bg-[#0E1A33]/88 backdrop-blur-xl border-[#94C5FF]/16 shadow-[var(--shadow-card)]'
                  : 'bg-white border-[#DCE5F2] shadow-[var(--shadow-card)]'
              )}
            >
              <button
                type="button"
                aria-label="Previous 7 days"
                onClick={() => setWindowStart((prev) => shiftIsoDate(prev, -7))}
                className={cn(
                  'h-16 w-8 shrink-0 rounded-xl flex items-center justify-center transition-colors cursor-pointer',
                  isDark
                    ? 'text-slate-300 hover:bg-white/5 hover:text-[#F5C451]'
                    : 'text-slate-500 hover:bg-[var(--bg-canvas)] hover:text-[#0B2559]'
                )}
              >
                <ChevronLeft size={16} />
              </button>

              <div className="no-scrollbar grid flex-1 grid-flow-col auto-cols-[minmax(104px,1fr)] gap-1.5 overflow-x-auto">
                {dateMatrix.map((d) => {
                  const isActive = d.iso === date;
                  const pillClasses =
                    d.status === 'AVL'
                      ? isDark
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-[#ECFDF5] text-emerald-700'
                      : d.status === 'RAC'
                        ? isDark
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-[#FFFBEB] text-amber-700'
                        : isDark
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-[#FEF2F2] text-rose-700';

                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => handleSelectMatrixDate(d.iso)}
                      aria-pressed={isActive}
                      className={cn(
                        'rounded-xl border px-2.5 py-2 text-center transition-all cursor-pointer',
                        isActive
                          ? isDark
                            ? 'border-[#F5C451] bg-[#162952] ring-1 ring-[#F5C451]'
                            : 'border-[#0B2559] bg-[var(--bg-canvas)] ring-1 ring-[#0B2559]'
                          : isDark
                            ? 'border-transparent hover:bg-white/5'
                            : 'border-transparent hover:bg-[var(--bg-canvas)]'
                      )}
                    >
                      <p
                        className={cn(
                          'text-xs font-semibold truncate',
                          isActive
                            ? isDark
                              ? 'text-[#F5C451]'
                              : 'text-[#0B2559]'
                            : isDark
                              ? 'text-slate-300'
                              : 'text-[#435574]'
                        )}
                      >
                        {d.label}
                      </p>
                      <div className="mt-1.5 flex justify-center">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-extrabold tabular-nums',
                            pillClasses
                          )}
                        >
                          {formatAvailabilityBadge(d.status, d.count)}
                        </span>
                      </div>
                      <p
                        className={cn(
                          'mt-1.5 text-xs font-bold tabular-nums',
                          isDark ? 'text-white' : 'text-[var(--text-primary)]'
                        )}
                      >
                        ₹{d.lowestFare.toLocaleString('en-IN')}
                      </p>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="Next 7 days"
                onClick={() => setWindowStart((prev) => shiftIsoDate(prev, 7))}
                className={cn(
                  'h-16 w-8 shrink-0 rounded-xl flex items-center justify-center transition-colors cursor-pointer',
                  isDark
                    ? 'text-slate-300 hover:bg-white/5 hover:text-[#F5C451]'
                    : 'text-slate-500 hover:bg-[var(--bg-canvas)] hover:text-[#0B2559]'
                )}
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Slim Single-Row Onboard Comfort Filter Bar */}
            <div
              role="region"
              aria-label="Onboard Comfort Filters"
              className={cn(
                'mt-3 rounded-xl border px-3 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar transition-colors',
                isDark
                  ? 'bg-[#0E1A33]/75 border-[#94C5FF]/14'
                  : 'bg-white border-[#DCE5F2]'
              )}
            >
              <span
                className={cn(
                  'text-[11px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0',
                  isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'
                )}
              >
                {t.searchComfortLabel}
              </span>
              {(
                [
                  { key: 'power', label: t.filterPowerSockets, icon: PlugZap },
                  { key: 'pantry', label: t.filterPantryCatering, icon: Utensils },
                  { key: 'punctual', label: t.filterHighPunctuality, icon: Gauge },
                  { key: 'direct', label: t.filterDirectFastest, icon: Zap },
                ] as const
              ).map((chip) => {
                const Icon = chip.icon;
                const active = comfortFilters.has(chip.key);
                return (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleComfortFilter(chip.key)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                      active
                        ? isDark
                          ? 'border-[#F5C451] bg-[#F5C451]/15 text-[#F5C451]'
                          : 'border-[#1D5BFF] bg-[#1D5BFF] text-white'
                        : isDark
                          ? 'border-slate-700/80 bg-[#060D1F]/50 text-slate-300 hover:border-[#F5C451]/45'
                          : 'border-[#DCE5F2] bg-[#F4F7FC] text-[#435574] hover:border-[#1D5BFF]/40 hover:text-[#0B2559]'
                    )}
                  >
                    <Icon size={12} aria-hidden="true" />
                    <span>{chip.label}</span>
                  </button>
                );
              })}
              {comfortFilters.size > 0 && (
                <button
                  type="button"
                  onClick={() => setComfortFilters(new Set())}
                  className={cn(
                    'ml-auto text-[11px] font-bold hover:underline whitespace-nowrap shrink-0 cursor-pointer',
                    isDark ? 'text-[#F5C451]' : 'text-[#EA580C]'
                  )}
                >
                  Clear
                </button>
              )}
            </div>

            {/* Results Count & Sort Pills */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p
                className={cn(
                  'text-sm font-semibold tabular-nums',
                  isDark ? 'text-slate-300' : 'text-slate-600'
                )}
              >
                {loading
                  ? 'Fetching live train availability...'
                  : `Showing ${filteredTrains.length} ${filteredTrains.length === 1 ? 'Train' : 'Trains'}`}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px]">
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Sort by:</span>
                {SORT_OPTIONS.map((opt) => {
                  const isActive = sort === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setSort(opt.key)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold transition-colors cursor-pointer',
                        isActive
                          ? isDark
                            ? 'border-[#F5C451] bg-[#F5C451]/15 text-[#F5C451]'
                            : 'border-[#0B2559]/30 bg-white text-[#0B2559] shadow-xs'
                          : isDark
                            ? 'border-slate-700/80 bg-[#0E1A33]/70 text-slate-300 hover:border-[#F5C451]/40'
                            : 'border-[#DCE5F2] bg-white text-[#435574] hover:border-[#C2D0E5]'
                      )}
                    >
                      <span>{opt.label}</span>
                      <ChevronDown size={13} className="opacity-70" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Train Cards List */}
            <div className="mt-4 space-y-4">
              {loading && filteredTrains.length === 0 ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((skeleton) => (
                    <TrainCardSkeleton key={skeleton} isDark={isDark} />
                  ))}
                </div>
              ) : filteredTrains.length === 0 ? (
                <div
                  className={cn(
                    'rounded-2xl border border-dashed p-10 text-center',
                    isDark
                      ? 'bg-[#0E1A33]/70 border-[#F5C451]/30'
                      : 'bg-white border-slate-300'
                  )}
                >
                  <div
                    className={cn(
                      'mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border',
                      isDark
                        ? 'border-[#F5C451]/30 bg-[#060D1F] text-[#F5C451]'
                        : 'border-[#DCE5F2] bg-[var(--bg-canvas)] text-[#0B2559]'
                    )}
                  >
                    <TrainIcon size={20} aria-hidden="true" />
                  </div>
                  <p className={cn('text-base font-bold', isDark ? 'text-white' : 'text-[var(--text-primary)]')}>
                    No direct trains match your active filters
                  </p>
                  <p className={cn('mt-1 text-sm max-w-md mx-auto', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
                    Try clearing train type or time-window filters, or explore guaranteed 1-stop connections.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className={cn(
                        'rounded-xl border px-4 py-2 text-xs font-bold cursor-pointer',
                        isDark
                          ? 'border-[#F5C451]/40 text-[#F5C451] hover:bg-[#F5C451]/10'
                          : 'border-[#C2D0E5] text-[#0B2559] hover:bg-[var(--bg-canvas)]'
                      )}
                    >
                      Reset All Filters
                    </button>
                    <Link
                      href={`/connecting-routes?from=${encodeURIComponent(fromCode)}&to=${encodeURIComponent(toCode)}&date=${encodeURIComponent(date)}`}
                      className={cn(
                        'rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5',
                        isDark
                          ? 'gold-gradient-btn'
                          : 'navy-btn'
                      )}
                    >
                      <span>No direct seats? View Smart 1-Stop Connections →</span>
                    </Link>
                  </div>
                </div>
              ) : (
                filteredTrains.map((train) => (
                  <TrainCard
                    key={train.id}
                    train={train}
                    date={date}
                    quota={quota}
                    fromCode={fromCode}
                    toCode={toCode}
                    preferredClass={travelClass}
                    isDark={isDark}
                  />
                ))
              )}
            </div>

            {/* Smart 1-Stop Connections Banner */}
            <Link
              href={`/connecting-routes?from=${encodeURIComponent(fromCode)}&to=${encodeURIComponent(toCode)}&date=${encodeURIComponent(date)}`}
              className={cn(
                'mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-5 transition-all group',
                isDark
                  ? 'bg-gradient-to-r from-[#0E1A33]/95 via-[#13254D]/95 to-[#0E1A33]/95 border-[#F5C451]/35 hover:border-[#F5C451]/70 shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
                  : 'bg-gradient-to-r from-[#FFF7ED] via-white to-[#EFF6FF] border-[#FDBA74]/80 hover:border-[#1D5BFF]/50 shadow-[var(--shadow-card)]'
              )}
            >
              <div className="flex items-start sm:items-center gap-3.5">
                <div
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
                    isDark
                      ? 'bg-[#F5C451]/15 border-[#F5C451]/30 text-[#F5C451]'
                      : 'bg-orange-100/80 border-orange-300 text-[#EA580C]'
                  )}
                >
                  <GitBranch size={18} />
                </div>
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#EA580C] dark:text-[#F5C451]">
                    <Sparkles size={12} />
                    <span>Single-PNR Guaranteed Buffer</span>
                  </p>
                  <p
                    className={cn(
                      'mt-0.5 text-sm sm:text-base font-bold',
                      isDark ? 'text-white' : 'text-[var(--text-primary)]'
                    )}
                  >
                    No direct seats? View Smart 1-Stop Connections →
                  </p>
                </div>
              </div>

              <span
                className={cn(
                  'inline-flex items-center justify-center rounded-xl px-4 py-2 text-xs font-bold shrink-0 transition-transform group-hover:translate-x-0.5',
                  isDark
                    ? 'gold-gradient-btn'
                    : 'navy-btn'
                )}
              >
                Explore Routes
              </span>
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageSkeleton />}>
      <SearchPageContent />
    </Suspense>
  );
}
