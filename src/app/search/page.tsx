'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Moon,
  Search as SearchIcon,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Train as TrainIcon,
} from 'lucide-react';

import { PremiumNavbar } from '@/components/ui/PremiumNavbar';
import { STATIONS } from '@/lib/mock-data';
import type { DateMatrixDay, Train, TrainSearchResponse } from '@/lib/types';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

type SortKey = 'duration' | 'departure' | 'price';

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
  const defaultClassCode = useMemo(() => {
    if (preferredClass !== 'ALL') {
      const matched = train.classes.find((c) => c.code === preferredClass);
      if (matched) return matched.code;
    }
    return (train.classes.find((c) => c.status === 'AVL') ?? train.classes[0])?.code ?? '';
  }, [train.classes, preferredClass]);

  const [selectedClassCode, setSelectedClassCode] = useState<string>(defaultClassCode);

  useEffect(() => {
    setSelectedClassCode(defaultClassCode);
  }, [defaultClassCode]);

  const activeClass =
    train.classes.find((c) => c.code === selectedClassCode) ?? train.classes[0];

  const handleBookNow = () => {
    const cls = activeClass?.code ?? '';
    router.push(
      `/booking?train=${encodeURIComponent(train.number)}&class=${encodeURIComponent(cls)}&date=${encodeURIComponent(date)}&from=${encodeURIComponent(fromCode)}&to=${encodeURIComponent(toCode)}&quota=${encodeURIComponent(quota)}`
    );
  };

  const stopsLabel =
    train.stopsCount === 0
      ? 'Direct'
      : `${train.stopsCount} Stop${train.stopsCount > 1 ? 's' : ''}`;

  return (
    <article
      className={cn(
        'rounded-2xl border p-5 sm:p-6 transition-all duration-200',
        isDark
          ? 'bg-[#131C31]/85 backdrop-blur-xl border-[#E8C166]/20 shadow-[0_8px_32px_rgba(0,0,0,0.45)] hover:border-[#E8C166]/45'
          : 'bg-white border-[#E5E7EB] shadow-[0_4px_20px_rgba(15,30,61,0.04)] hover:shadow-[0_10px_28px_rgba(15,30,61,0.08)]'
      )}
    >
      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2
            className={cn(
              'text-[16px] sm:text-[17px] font-extrabold tracking-tight tabular-nums',
              isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
            )}
          >
            {train.number} <span className="mx-0.5 opacity-50">•</span> {train.name}
          </h2>
          <span
            className={cn(
              'inline-flex items-center rounded border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider',
              isDark
                ? 'bg-[#D96B27]/90 text-white border-[#E8C166]/30'
                : 'bg-[#D96B27] text-white border-transparent'
            )}
          >
            {train.typeTag}
          </span>
          <span
            className={cn(
              'text-xs font-medium',
              isDark ? 'text-slate-400' : 'text-slate-500'
            )}
          >
            {train.runsOn}
          </span>
        </div>

        <div className="inline-flex items-center gap-1 text-xs sm:text-[13px]">
          <span className={cn('font-bold tabular-nums', isDark ? 'text-white' : 'text-[#0F1E3D]')}>
            {train.rating.toFixed(1)}
          </span>
          <Star size={14} className="fill-amber-400 text-amber-400" />
          <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
            ({train.reviewsCount.toLocaleString('en-IN')} reviews)
          </span>
        </div>
      </div>

      {/* Journey Timeline Row */}
      <div className="mt-5 flex items-center justify-between gap-3 sm:gap-6">
        <div className="min-w-[92px]">
          <p
            className={cn(
              'text-2xl sm:text-[26px] font-extrabold leading-none tracking-tight tabular-nums',
              isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
            )}
          >
            {train.departureTime}
          </p>
          <p className={cn('mt-1.5 text-xs font-semibold', isDark ? 'text-slate-300' : 'text-slate-600')}>
            {train.departureStationCode} <span className="opacity-50">•</span>{' '}
            <span className={isDark ? 'text-slate-400 font-normal' : 'text-slate-500 font-normal'}>
              {train.departureStationName}
            </span>
          </p>
        </div>

        <div className="flex flex-1 flex-col items-center px-1 sm:px-4">
          <div className="flex w-full items-center gap-2">
            <span
              className={cn(
                'h-2 w-2 rounded-full border-2',
                isDark ? 'border-[#E8C166] bg-[#0B1120]' : 'border-slate-400 bg-white'
              )}
            />
            <span
              className={cn(
                'h-px flex-1',
                isDark ? 'bg-[#E8C166]/30' : 'bg-slate-200'
              )}
            />
            <span
              className={cn(
                'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium',
                isDark ? 'bg-[#0B1120]/70 text-slate-300' : 'bg-slate-50 text-slate-600'
              )}
            >
              <TrainIcon size={14} className={isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'} />
              <span className="tabular-nums whitespace-nowrap">
                {train.duration} • {stopsLabel}
              </span>
            </span>
            <span
              className={cn(
                'h-px flex-1',
                isDark ? 'bg-[#E8C166]/30' : 'bg-slate-200'
              )}
            />
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                isDark ? 'bg-[#E8C166]' : 'bg-[#0F1E3D]'
              )}
            />
          </div>
        </div>

        <div className="min-w-[104px] text-right">
          <p
            className={cn(
              'text-2xl sm:text-[26px] font-extrabold leading-none tracking-tight tabular-nums',
              isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
            )}
          >
            {train.arrivalTime}
            {train.arrivalTimeNote ? (
              <span
                className={cn(
                  'ml-1.5 text-xs font-semibold align-middle',
                  isDark ? 'text-[#E8C166]' : 'text-slate-500'
                )}
              >
                ({train.arrivalTimeNote})
              </span>
            ) : null}
          </p>
          <p className={cn('mt-1.5 text-xs font-semibold', isDark ? 'text-slate-300' : 'text-slate-600')}>
            {train.arrivalStationCode} <span className="opacity-50">•</span>{' '}
            <span className={isDark ? 'text-slate-400 font-normal' : 'text-slate-500 font-normal'}>
              {train.arrivalStationName}
            </span>
          </p>
        </div>
      </div>

      {/* Class Availability Tiles + Single Primary Book Now CTA */}
      <div className="mt-5 flex flex-col lg:flex-row lg:items-stretch gap-3">
        <div className="grid flex-1 gap-2.5 sm:grid-cols-3">
          {train.classes.map((c) => {
            const isSelected = activeClass?.code === c.code;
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
                    ? 'border-rose-500/35 bg-rose-500/10'
                    : 'border-rose-200 bg-[#FEF2F2]/85';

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
                    ? 'text-rose-300'
                    : 'text-rose-700';

            return (
              <button
                key={c.code}
                type="button"
                onClick={() => setSelectedClassCode(c.code)}
                aria-pressed={isSelected}
                className={cn(
                  'rounded-xl border px-3.5 py-3 text-left transition-all cursor-pointer',
                  statusColorClasses,
                  isSelected
                    ? isDark
                      ? 'ring-2 ring-[#E8C166] border-[#E8C166]'
                      : 'ring-2 ring-[#2563EB] border-[#2563EB]'
                    : 'hover:brightness-[0.98] dark:hover:brightness-110'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'text-xs font-semibold truncate',
                      isDark ? 'text-slate-100' : 'text-[#0F1E3D]'
                    )}
                  >
                    {c.code} • {c.name}
                  </span>
                  <span
                    className={cn(
                      'text-sm font-extrabold tabular-nums shrink-0',
                      isDark ? 'text-white' : 'text-[#0F1E3D]'
                    )}
                  >
                    ₹{c.price.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className={cn('text-xs font-extrabold tracking-wide tabular-nums', statusTextClass)}>
                    {formatAvailabilityBadge(c.status, c.count)}
                  </span>
                  {c.confirmProbability !== undefined ? (
                    <span
                      className={cn(
                        'text-[11px] font-medium tabular-nums',
                        isDark ? 'text-slate-300' : 'text-slate-500'
                      )}
                    >
                      {c.confirmProbability}% Confirm
                    </span>
                  ) : null}
                </div>
              </button>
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
                : 'bg-[#2563EB] text-white shadow-sm hover:bg-blue-700 active:scale-[0.98]'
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
          isDark ? 'border-[#E8C166]/15 text-slate-400' : 'border-slate-100 text-slate-500'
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
            isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'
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
    setQuota('General');
    setMaxDurationHours(24);
    setTravelClass('ALL');
  };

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
        'min-h-screen flex flex-col transition-colors duration-200',
        isDark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#FAF9F6] text-[#0F1E3D]'
      )}
    >
      <PremiumNavbar />

      {/* Sticky Route Summary Sub-Bar matching Train_Info.png */}
      <div
        className={cn(
          'sticky top-16 z-30 border-b backdrop-blur-xl transition-colors',
          isDark
            ? 'bg-[#0D1528]/95 border-[#E8C166]/20'
            : 'bg-white/95 border-[#E5E7EB]'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm">
            <span className={cn('font-bold', isDark ? 'text-white' : 'text-[#0F1E3D]')}>
              {fromCity} ({fromCode})
            </span>
            <ArrowLeftRight
              size={14}
              className={isDark ? 'text-[#E8C166]' : 'text-slate-400'}
            />
            <span className={cn('font-bold', isDark ? 'text-white' : 'text-[#0F1E3D]')}>
              {toCity} ({toCode})
            </span>

            <span className="opacity-30">•</span>
            <span className={cn('font-medium', isDark ? 'text-slate-300' : 'text-slate-600')}>
              {formatFullDateDisplay(date)}
            </span>

            <span className="opacity-30">•</span>
            <span className={cn('font-medium', isDark ? 'text-slate-300' : 'text-slate-600')}>
              {adults} {adults === 1 ? 'Adult' : 'Adults'} • {quota} Quota
            </span>

            <button
              type="button"
              onClick={() => setModifyOpen((v) => !v)}
              className={cn(
                'ml-1 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                isDark
                  ? 'border-[#E8C166]/45 text-[#E8C166] hover:bg-[#E8C166]/10'
                  : 'border-[#2563EB]/30 text-[#2563EB] bg-blue-50/50 hover:bg-blue-50'
              )}
            >
              {modifyOpen ? 'Close' : 'Modify Search'}
            </button>
          </div>

          <div
            className={cn(
              'text-xs sm:text-sm font-medium tabular-nums',
              isDark ? 'text-slate-300' : 'text-slate-600'
            )}
          >
            <span className={cn('font-bold', isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]')}>
              {trains.length} {trains.length === 1 ? 'Train' : 'Trains'} Found
            </span>
            {fastestDuration ? (
              <>
                <span className="mx-2 opacity-40">•</span>
                <span>
                  Fastest:{' '}
                  <strong className={isDark ? 'text-emerald-400' : 'text-[#0F1E3D]'}>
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
              isDark ? 'border-[#E8C166]/15 bg-[#0B1120]/95' : 'border-slate-100 bg-[#FAF9F6]'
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
                      ? 'bg-[#131C31] border-[#E8C166]/25 text-white'
                      : 'bg-white border-slate-200 text-[#0F1E3D]'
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
                      ? 'border-[#E8C166]/35 text-[#E8C166] hover:bg-white/5'
                      : 'border-slate-200 bg-white text-[#0F1E3D] hover:border-[#2563EB]'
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
                      ? 'bg-[#131C31] border-[#E8C166]/25 text-white'
                      : 'bg-white border-slate-200 text-[#0F1E3D]'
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
                        ? 'bg-[#131C31] border-[#E8C166]/25 text-white'
                        : 'bg-white border-slate-200 text-[#0F1E3D]'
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
                      ? 'bg-[#131C31] border-[#E8C166]/25 text-white'
                      : 'bg-white border-slate-200 text-[#0F1E3D]'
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
                      : 'bg-[#2563EB] text-white hover:bg-blue-700'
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
                ? 'bg-[#131C31]/85 backdrop-blur-xl border-[#E8C166]/20 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
                : 'bg-white border-[#E5E7EB] shadow-[0_4px_20px_rgba(15,30,61,0.04)]'
            )}
          >
            <div className="flex items-center justify-between">
              <h2
                className={cn(
                  'inline-flex items-center gap-2 text-[15px] font-bold',
                  isDark ? 'text-white' : 'text-[#0F1E3D]'
                )}
              >
                <SlidersHorizontal size={15} className={isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'} />
                <span>Filters</span>
              </h2>
              <button
                type="button"
                onClick={handleClearFilters}
                className={cn(
                  'text-xs font-bold hover:underline cursor-pointer',
                  isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'
                )}
              >
                Clear All
              </button>
            </div>

            {/* Departure Time */}
            <div className="mt-5">
              <h3 className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-300' : 'text-slate-700')}>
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
                            ? 'border-[#E8C166]/45 bg-[#E8C166]/10'
                            : 'border-[#2563EB]/35 bg-blue-50/40'
                          : isDark
                            ? 'border-slate-700/70 bg-[#0B1120]/40'
                            : 'border-slate-200 bg-white'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleInSet(setDepSlots, slot.id)}
                        className={cn(
                          'mt-0.5 h-3.5 w-3.5 rounded cursor-pointer',
                          isDark ? 'accent-[#E8C166]' : 'accent-[#2563EB]'
                        )}
                      />
                      <span className="leading-tight">
                        <span
                          className={cn(
                            'block font-semibold',
                            isDark ? 'text-slate-100' : 'text-[#0F1E3D]'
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
              <h3 className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-300' : 'text-slate-700')}>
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
                          isDark ? 'accent-[#E8C166]' : 'accent-[#2563EB]'
                        )}
                      />
                      {t.hasTrainIcon ? (
                        <TrainIcon
                          size={14}
                          className={isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]/75'}
                        />
                      ) : null}
                      <span className={cn('font-medium', isDark ? 'text-slate-200' : 'text-slate-700')}>
                        {t.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Quota */}
            <div className="mt-5">
              <h3 className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-300' : 'text-slate-700')}>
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
                        isDark ? 'accent-[#E8C166]' : 'accent-[#2563EB]'
                      )}
                    />
                    <span className={cn('font-medium', isDark ? 'text-slate-200' : 'text-slate-700')}>
                      {q}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Journey Duration Slider */}
            <div className="mt-5">
              <h3 className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-300' : 'text-slate-700')}>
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
                  isDark ? 'accent-[#E8C166]' : 'accent-[#2563EB]'
                )}
              />
              <div className="mt-1 flex items-center justify-between text-[11px] font-medium tabular-nums text-slate-400">
                <span>15h</span>
                <span className={cn('font-semibold', isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]')}>
                  15h 40m – {maxDurationHours}h
                </span>
                <span>24h</span>
              </div>
            </div>

            {/* Arrival Time Icon Chips */}
            <div className="mt-5">
              <h3 className={cn('text-xs font-bold uppercase tracking-wider', isDark ? 'text-slate-300' : 'text-slate-700')}>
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
                            ? 'border-[#E8C166]/60 bg-[#E8C166]/15 text-[#E8C166]'
                            : 'border-[#2563EB]/40 bg-blue-50 text-[#2563EB]'
                          : isDark
                            ? 'border-slate-700/70 text-slate-400 hover:text-slate-200'
                            : 'border-slate-200 text-slate-400 hover:text-slate-600'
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
                  ? 'bg-[#131C31]/85 backdrop-blur-xl border-[#E8C166]/20 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
                  : 'bg-white border-[#E5E7EB] shadow-[0_4px_20px_rgba(15,30,61,0.04)]'
              )}
            >
              <button
                type="button"
                aria-label="Previous 7 days"
                onClick={() => setWindowStart((prev) => shiftIsoDate(prev, -7))}
                className={cn(
                  'h-16 w-8 shrink-0 rounded-xl flex items-center justify-center transition-colors cursor-pointer',
                  isDark
                    ? 'text-slate-300 hover:bg-white/5 hover:text-[#E8C166]'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-[#0F1E3D]'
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
                            ? 'border-[#E8C166] bg-[#1C2845] ring-1 ring-[#E8C166]'
                            : 'border-[#0F1E3D] bg-slate-50/70 ring-1 ring-[#0F1E3D]'
                          : isDark
                            ? 'border-transparent hover:bg-white/5'
                            : 'border-transparent hover:bg-slate-50'
                      )}
                    >
                      <p
                        className={cn(
                          'text-xs font-semibold truncate',
                          isActive
                            ? isDark
                              ? 'text-[#E8C166]'
                              : 'text-[#0F1E3D]'
                            : isDark
                              ? 'text-slate-300'
                              : 'text-slate-600'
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
                          isDark ? 'text-white' : 'text-[#0F1E3D]'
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
                    ? 'text-slate-300 hover:bg-white/5 hover:text-[#E8C166]'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-[#0F1E3D]'
                )}
              >
                <ChevronRight size={16} />
              </button>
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
                  : `Showing ${trains.length} ${trains.length === 1 ? 'Train' : 'Trains'}`}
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
                            ? 'border-[#E8C166] bg-[#E8C166]/15 text-[#E8C166]'
                            : 'border-[#0F1E3D]/30 bg-white text-[#0F1E3D] shadow-xs'
                          : isDark
                            ? 'border-slate-700/80 bg-[#131C31]/70 text-slate-300 hover:border-[#E8C166]/40'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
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
              {loading && trains.length === 0 ? (
                <div className="space-y-4">
                  {[1, 2].map((skeleton) => (
                    <div
                      key={skeleton}
                      className={cn(
                        'h-52 rounded-2xl border animate-pulse',
                        isDark
                          ? 'bg-[#131C31]/60 border-[#E8C166]/15'
                          : 'bg-white border-slate-200'
                      )}
                    />
                  ))}
                </div>
              ) : trains.length === 0 ? (
                <div
                  className={cn(
                    'rounded-2xl border border-dashed p-10 text-center',
                    isDark
                      ? 'bg-[#131C31]/70 border-[#E8C166]/30'
                      : 'bg-white border-slate-300'
                  )}
                >
                  <p className={cn('text-base font-bold', isDark ? 'text-white' : 'text-[#0F1E3D]')}>
                    No direct trains match your active filters
                  </p>
                  <p className={cn('mt-1 text-sm', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    Try clearing train type or time-window filters, or explore guaranteed 1-stop connections.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className={cn(
                        'rounded-xl border px-4 py-2 text-xs font-bold cursor-pointer',
                        isDark
                          ? 'border-[#E8C166]/40 text-[#E8C166] hover:bg-[#E8C166]/10'
                          : 'border-slate-300 text-[#0F1E3D] hover:bg-slate-50'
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
                          : 'bg-[#2563EB] text-white hover:bg-blue-700'
                      )}
                    >
                      <span>No direct seats? View Smart 1-Stop Connections →</span>
                    </Link>
                  </div>
                </div>
              ) : (
                trains.map((train) => (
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
                  ? 'bg-gradient-to-r from-[#131C31]/95 via-[#182442]/95 to-[#131C31]/95 border-[#E8C166]/35 hover:border-[#E8C166]/70 shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
                  : 'bg-gradient-to-r from-[#FFFBEB] via-white to-[#EFF6FF] border-amber-300/80 hover:border-[#2563EB]/50 shadow-[0_4px_18px_rgba(15,30,61,0.05)]'
              )}
            >
              <div className="flex items-start sm:items-center gap-3.5">
                <div
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
                    isDark
                      ? 'bg-[#E8C166]/15 border-[#E8C166]/30 text-[#E8C166]'
                      : 'bg-amber-100/80 border-amber-300 text-amber-800'
                  )}
                >
                  <GitBranch size={18} />
                </div>
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-[#E8C166]">
                    <Sparkles size={12} />
                    <span>Single-PNR Guaranteed Buffer</span>
                  </p>
                  <p
                    className={cn(
                      'mt-0.5 text-sm sm:text-base font-bold',
                      isDark ? 'text-white' : 'text-[#0F1E3D]'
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
                    : 'bg-[#0F1E3D] text-white'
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
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] text-sm font-medium">
          Loading train availability matrix...
        </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
