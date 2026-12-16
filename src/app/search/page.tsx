'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CalendarDays,
  Search as SearchIcon,
  SlidersHorizontal,
  Star,
  Train,
  Bell,
  User,
  Menu,
  LogOut,
  LogIn,
  Flag,
  Settings,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Calendar,
  Heart,
  MapPin,
  CreditCard,
} from 'lucide-react';

import { STATIONS, MOCK_TRAINS } from '@/lib/mock-data';
import type { Train as TrainType } from '@/lib/types';
import StatusBadge from '@/components/ui/StatusBadge';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

// ============================================================
// Train Card Component
// ============================================================
function TrainCard({ train }: { train: TrainType }) {
  const router = useRouter();

  // Find the selected/preferred class or default to first available
  const selectedClass = train.classes.find((c) => c.status === 'AVL') || train.classes[0];
  const lowest = train.classes[0];

  return (
    <article
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90 hover:dark:border-emerald-500/30 transition"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              {train.number} · {train.name}
            </h2>
            <span className="rounded-md bg-[#D96B27] px-2 py-0.5 text-[11px] font-bold tracking-wide text-white">
              {train.typeTag}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {train.runsOn} · {train.type}
          </p>
        </div>

        <div className="text-right">
          <p className="inline-flex items-center gap-1 text-sm font-bold text-slate-800 dark:text-slate-100">
            {train.rating.toFixed(1)} <Star size={14} className="fill-amber-400 text-amber-400" />
            <span className="font-medium text-slate-500">({train.reviewsCount.toLocaleString('en-IN')} reviews)</span>
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {train.departureTime}
          </p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {train.departureStationCode} · {train.departureStationName}
          </p>
        </div>
        <div className="flex flex-1 flex-col items-center px-2">
          <div className="flex w-full items-center gap-2 text-slate-300 dark:text-slate-600">
            <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-500" />
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-600" />
            <Train size={18} className="text-slate-400 dark:text-[#E8C166]" />
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-600" />
            <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-500" />
          </div>
          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            {train.duration} · {train.stopsCount === 0 ? 'Direct' : `${train.stopsCount} Stop${train.stopsCount > 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {train.arrivalTime}
            {train.arrivalTimeNote && (
              <span className="ml-1 align-middle text-xs font-bold text-slate-500 dark:text-slate-400">
                ({train.arrivalTimeNote})
              </span>
            )}
          </p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {train.arrivalStationCode} · {train.arrivalStationName}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        {train.classes.map((c) => {
          const isSelected = selectedClass?.code === c.code;
          // Determine tint color based on status
          let tintClass = 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-500';
          let bgClass = 'bg-white dark:bg-[#131C31]';

          if (c.status === 'AVL') {
            tintClass = 'border-emerald-500 ring-1 ring-emerald-500 dark:bg-emerald-500/10';
            bgClass = 'bg-emerald-50 dark:bg-emerald-500/10';
          } else if (c.status === 'RAC') {
            tintClass = 'border-amber-500 ring-1 ring-amber-500 dark:bg-amber-500/10';
            bgClass = 'bg-amber-50 dark:bg-amber-500/10';
          } else if (c.status === 'WL') {
            tintClass = 'border-rose-500 ring-1 ring-rose-500 dark:bg-rose-500/10';
            bgClass = 'bg-rose-50 dark:bg-rose-500/10';
          }

          if (isSelected) {
            tintClass = 'border-blue-600 ring-2 ring-blue-600 dark:border-[#E8C166] dark:ring-[#E8C166]';
          }

          return (
            <button
              key={c.code}
              type="button"
              onClick={() => {}}
              className={cn(
                'rounded-xl border p-3 text-left transition',
                tintClass,
                bgClass
              )}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {c.code} · {c.name}
                </p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">₹{c.price.toLocaleString('en-IN')}</p>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <StatusBadge status={c.status} count={c.count} />
                {c.confirmProbability !== undefined && (
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {c.confirmProbability}% Confirm
                  </span>
                )}
              </div>
              <span
                className="block w-full text-center rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-bold text-white shadow-sm mt-3 transition hover:bg-blue-700 dark:bg-[#E8C166] dark:text-[#0B1120] dark:hover:bg-[#FDE68A]"
              >
                Book Now
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-slate-200 pt-4 dark:border-slate-700">
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          {train.amenities.map((a) => (
            <li key={a} className="inline-flex items-center gap-1">
              <span className="text-emerald-600 dark:text-emerald-400">✓</span> {a}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => router.push(`/booking?train=${train.number}&class=${selectedClass?.code ?? ''}`)}
          className="rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 dark:bg-[#E8C166] dark:text-[#0B1120] dark:hover:bg-[#FDE68A]"
        >
          Book Now
          {lowest ? <span className="ml-2 font-semibold opacity-80">₹{lowest.price.toLocaleString('en-IN')}</span> : null}
        </button>
      </div>
    </article>
  );
}

// ============================================================
// Filter Sidebar Component
// ============================================================
function FilterSidebarLight() {
  const [fromCode, setFromCode] = useState('NDLS');
  const [toCode, setToCode] = useState('MMCT');
  const [date, setDate] = useState('2026-12-15');
  const [quota, setQuota] = useState('General');
  const [sort, setSort] = useState<'duration' | 'departure' | 'price'>('duration');
  const [typeFilter, setTypeFilter] = useState(new Set(['VANDE BHARAT', 'RAJDHANI', 'SHATABDI']));

  return (
    <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90 lg:sticky lg:top-28">
      <div className="flex items-center justify-between">
        <h2 className="inline-flex items-center gap-2 font-bold text-slate-900 dark:text-white">
          <SlidersHorizontal size={16} /> Filters
        </h2>
        <button
          type="button"
          onClick={() => setTypeFilter(new Set(['VANDE BHARAT', 'RAJDHANI', 'SHATABDI']))}
          className="text-xs font-bold text-[#2563EB] dark:text-[#E8C166]"
        >
          Clear All
        </button>
      </div>

      <h3 className="mt-5 text-sm font-bold text-slate-800 dark:text-slate-100">Departure Time</h3>
      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
        {[
          ['Early Morning', '00:00–06:00'],
          ['Morning', '06:00–12:00'],
          ['Afternoon', '12:00–18:00'],
          ['Evening & Night', '18:00–24:00'],
        ].map(([label, range]) => (
          <label key={label} className="flex cursor-pointer items-start gap-1.5 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
            <input
              type="checkbox"
              defaultChecked
              className="mt-0.5 accent-[#2563EB]"
            />
            <span>
              <span className="block font-semibold text-slate-700 dark:text-slate-200">{label}</span>
              <span className="text-slate-400">{range}</span>
            </span>
          </label>
        ))}
      </div>

      <h3 className="mt-5 text-sm font-bold text-slate-800 dark:text-slate-100">Train Type</h3>
      <div className="mt-2 space-y-2 text-sm">
        {[
          ['VANDE BHARAT', 'Vande Bharat'],
          ['RAJDHANI', 'Rajdhani'],
          ['SHATABDI', 'Shatabdi'],
          ['DURONTO', 'Duronto'],
          ['EXPRESS', 'Mail / Express'],
        ].map(([tag, label]) => (
          <label key={tag} className="flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={true} // Default all selected per mockup
              onChange={() => {}}
              className="h-4 w-4 accent-[#2563EB]"
            />
            {label}
          </label>
        ))}
      </div>

      <h3 className="mt-5 text-sm font-bold text-slate-800 dark:text-slate-100">Quota</h3>
      <div className="mt-2 space-y-2 text-sm">
        {['General', 'Tatkal', 'Ladies', 'Lower Berth / Sr. Citizen', 'Premium Tatkal'].map((q) => (
          <label key={q} className="flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-200">
            <input
              type="radio"
              name="quota"
              checked={quota === q}
              onChange={() => setQuota(q)}
              className="h-4 w-4 accent-[#2563EB]"
            />
            {q}
          </label>
        ))}
      </div>

      <h3 className="mt-5 text-sm font-bold text-slate-800 dark:text-slate-100">Journey Duration</h3>
      <p className="mt-1 text-xs text-slate-400">15h · 15h 40m – 19h 20m · 24h</p>
      <input type="range" min={15} max={24} defaultValue={18} className="mt-2 w-full accent-[#2563EB]" />

      <Link
        href="/connecting-routes"
        className="mt-6 block rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
      >
        Direct trains sold out? Explore Smart 1-Stop Connections →
      </Link>
    </aside>
  );
}

function FilterSidebarDark() {
  return (
    <aside className="h-fit rounded-2xl border border-amber-100 bg-[#1A1A1A] p-5 shadow-sm dark:border-amber-500/30 dark:bg-[#0B1120]/90 lg:sticky lg:top-28">
      <div className="flex items-center justify-between">
        <h2 className="inline-flex items-center gap-2 font-bold text-amber-300">
          <SlidersHorizontal size={16} /> Filters
        </h2>
        <button
          type="button"
          onClick={() => {}}
          className="text-xs font-bold text-amber-300 dark:text-[#E8C166]"
        >
          Clear All
        </button>
      </div>

      <h3 className="mt-5 text-sm font-bold text-amber-300">Departure Time</h3>
      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
        {[
          ['Early Morning', '00:00–06:00'],
          ['Morning', '06:00–12:00'],
          ['Afternoon', '12:00–18:00'],
          ['Evening & Night', '18:00–24:00'],
        ].map(([label, range]) => (
          <label key={label} className="flex cursor-pointer items-start gap-1.5 rounded-lg border border-amber-200 p-2 dark:border-amber-500">
            <input
              type="checkbox"
              checked={true}
              className="mt-0.5 accent-amber-500 dark:accent-amber-300"
            />
            <span>
              <span className="block font-semibold text-amber-100 dark:text-white">{label}</span>
              <span className="text-amber-200 dark:text-amber-100">{range}</span>
            </span>
          </label>
        ))}
      </div>

      <h3 className="mt-5 text-sm font-bold text-amber-300">Train Type</h3>
      <div className="mt-2 space-y-2 text-sm">
        {[
          ['VANDE BHARAT', 'Vande Bharat'],
          ['RAJDHANI', 'Rajdhani'],
          ['SHATABDI', 'Shatabdi'],
          ['DURONTO', 'Duronto'],
          ['EXPRESS', 'Mail / Express'],
        ].map(([tag, label]) => (
          <label key={tag} className="flex cursor-pointer items-center gap-2 text-amber-200 dark:text-amber-100">
            <input
              type="checkbox"
              checked={true}
              className="h-4 w-4 accent-amber-500 dark:accent-amber-300"
            />
            {label}
          </label>
        ))}
      </div>

      <h3 className="mt-5 text-sm font-bold text-amber-300">Quota</h3>
      <div className="mt-2 space-y-2 text-sm">
        {['General', 'Tatkal', 'Ladies', 'Lower Berth / Sr. Citizen', 'Premium Tatkal'].map((q) => (
          <label key={q} className="flex cursor-pointer items-center gap-2 text-amber-200 dark:text-amber-100">
            <input
              type="radio"
              name="quota"
              checked={true}
              className="h-4 w-4 accent-amber-500 dark:accent-amber-300"
            />
            {q}
          </label>
        ))}
      </div>

      <h3 className="mt-5 text-sm font-bold text-amber-300">Journey Duration</h3>
      <p className="mt-1 text-xs text-amber-300">15h · 15h 40m – 19h 20m · 24h</p>
      <input type="range" min={15} max={24} defaultValue={18} className="mt-2 w-full accent-amber-500" />

      <Link
        href="/connecting-routes"
        className="mt-6 block rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
      >
        Direct trains sold out? Explore Smart 1-Stop Connections →
      </Link>
    </aside>
  );
}

// ============================================================
// Route Summary Bar
// ============================================================
function RouteSummaryBarLight() {
  return (
    <div className="sticky top-20 z-20 bg-white/90 backdrop-blur-lg border-y border-slate-200/60 dark:border-slate-700/50">
      <div className="mx-auto max-w-7xl px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-300">
          <MapPin size={14} className="text-emerald-600 dark:text-emerald-400" />
          New Delhi (NDLS) ⇄ Mumbai Central (MMCT)
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Tue, 15 Dec 2026
          </span>
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">1 Adult</span>
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">General Quota</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <span className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-600">
            4 Trains Found
          </span>
          <span className="text-emerald-600 dark:text-emerald-400 font-medium">Fastest: 15h 40m</span>
        </div>
        <button
          className="px-4 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
        >
          Modify Search
        </button>
      </div>
    </div>
  );
}

function RouteSummaryBarDark() {
  return (
    <div className="sticky top-20 z-20 bg-[#1A1A1A]/90 backdrop-blur-lg border-y border-amber-100/30">
      <div className="mx-auto max-w-7xl px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm font-medium text-amber-300">
          <MapPin size={14} className="text-amber-400 dark:text-amber-300" />
          New Delhi (NDLS) ⇄ Mumbai Central (MMCT)
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-amber-300">
            Tue, 15 Dec 2026
          </span>
          <span className="text-[10px] font-semibold text-amber-200 dark:text-amber-100">1 Adult</span>
          <span className="text-[10px] font-bold text-amber-100 dark:text-[#E8C166]">General Quota</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-amber-300">
          <span className="px-2 py-0.5 rounded border border-amber-300 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-700">
            4 Trains Found
          </span>
          <span className="text-emerald-400 dark:text-emerald-300 font-medium">Fastest: 15h 40m</span>
        </div>
        <button
          className="px-4 py-1.5 rounded-lg border border-amber-300 dark:border-amber-500/30 text-xs font-medium text-amber-200 dark:text-amber-100 hover:text-amber-100 transition"
        >
          Modify Search
        </button>
      </div>
    </div>
  );
}

// ============================================================
// Date Strip Component
// ============================================================
function DateStripLight() {
  const [fromCode, setFromCode] = useState('NDLS');
  const [toCode, setToCode] = useState('MMCT');
  const [date, setDate] = useState('2026-12-15');

  const dateStrip = useMemo(() => {
    const base = new Date(date + 'T00:00:00');
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + (i - 1));
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      const statuses = [
        { status: 'AVL', count: 18 },
        { status: 'AVL', count: 42 },
        { status: 'AVL', count: 32 },
        { status: 'AVL', count: 5 },
        { status: 'RAC', count: 12 },
        { status: 'WL', count: 8 },
        { status: 'WL', count: 14 },
      ];
      return { iso, label, ...statuses[i] };
    });
  }, [date]);

  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
      {dateStrip.map((d) => (
        <button
          key={d.iso}
          type="button"
          onClick={() => setDate(d.iso)}
          className={cn(
            'min-w-[104px] rounded-xl border bg-white px-3 py-2.5 text-center shadow-sm transition dark:bg-[#131C31]/90',
            d.iso === date
              ? 'border-[#0F1E3D] ring-1 ring-[#0F1E3D] dark:border-[#E8C166] dark:ring-[#E8C166]'
              : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
          )}
        >
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{d.label}</p>
          <p className="mt-1">
            <StatusBadge status={d.status} count={d.count} />
          </p>
          <p className="mt-1 text-xs font-bold text-slate-800 dark:text-slate-100">₹2,150</p>
        </button>
      ))}
    </div>
  );
}

function DateStripDark() {
  const [date, setDate] = useState('2026-12-15');
  const dateStrip = useMemo(() => {
    const base = new Date(date + 'T00:00:00');
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + (i - 1));
      const statuses = [
        { status: 'AVL', count: 18 },
        { status: 'AVL', count: 42 },
        { status: 'AVL', count: 32 },
        { status: 'AVL', count: 5 },
        { status: 'RAC', count: 12 },
        { status: 'WL', count: 8 },
        { status: 'WL', count: 14 },
      ];
      return {
        iso: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
        ...statuses[i],
      };
    });
  }, [date]);

  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
      {dateStrip.map((d) => (
        <button
          key={d.iso}
          type="button"
          onClick={() => {}}
          className={cn(
            'min-w-[104px] rounded-xl border bg-[#1A1A1A] px-3 py-2.5 text-center shadow-sm transition border-amber-200 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100',
            d.iso === date
              ? 'border-amber-500 ring-1 ring-amber-500 dark:ring-amber-400'
              : 'border-amber-200 hover:border-amber-300 dark:border-amber-500'
          )}
        >
          <p className="text-xs font-semibold text-amber-300 dark:text-amber-100">{d.label}</p>
          <p className="mt-1">
            <StatusBadge status={d.status} count={d.count} />
          </p>
          <p className="mt-1 text-xs font-bold text-amber-100 dark:text-white">₹2,150</p>
        </button>
      ))}
    </div>
  );
}

// ============================================================
// Sort Bar Component
// ============================================================
function SortBarLight() {
  const [sort, setSort] = useState<'duration' | 'departure' | 'price'>('duration');

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
        Showing {4} Trains
      </p>
      <div className="flex items-center gap-2 text-sm">
        <span className="text-slate-500 dark:text-slate-400">Sort by:</span>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-semibold dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
        >
          <option value="duration">Duration (Shortest)</option>
          <option value="departure">Departure</option>
          <option value="price">Price (Lowest)</option>
        </select>
      </div>
    </div>
  );
}

function SortBarDark() {
  const [sort, setSort] = useState<'duration' | 'departure' | 'price'>('duration');

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm font-semibold text-amber-300">
        Showing {4} Trains
      </p>
      <div className="flex items-center gap-2 text-sm">
        <span className="text-amber-100 dark:text-amber-200">Sort by:</span>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="rounded-lg border border-amber-200 bg-[#0B0E12] px-2 py-1.5 font-semibold text-amber-100 dark:border-amber-500 dark:text-[#E8C166]"
        >
          <option value="duration">Duration (Shortest)</option>
          <option value="departure">Departure</option>
          <option value="price">Price (Lowest)</option>
        </select>
      </div>
    </div>
  );
}

// ============================================================
// Main Search Page Component
// ============================================================
export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading search...</div>}>
      <SearchPageContent />
    </Suspense>
  );
}

function SearchPageContent() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const searchParams = useSearchParams();
  const router = useRouter();

  // Initialize state from URL params
  const [fromCode, setFromCode] = useState(searchParams.get('from') ?? 'NDLS');
  const [toCode, setToCode] = useState(searchParams.get('to') ?? 'MMCT');
  const [date, setDate] = useState(searchParams.get('date') ?? '2026-12-15');
  const [quota, setQuota] = useState(searchParams.get('quota') ?? 'General');
  const [typeFilter, setTypeFilter] = useState<Set<string>>(
    new Set(['VANDE BHARAT', 'RAJDHANI', 'SHATABDI'])
  );
  const [sort, setSort] = useState<'duration' | 'departure' | 'price'>('duration');
  const toggleType = (tag: string) => {
    setTypeFilter((current) => {
      const next = new Set(current);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

  // Mock trains data - in production this would come from an API
  const allTrains = MOCK_TRAINS.filter(
    (t) =>
      t.departureStationCode === fromCode &&
      t.arrivalStationCode === toCode &&
      typeFilter.has(t.typeTag)
  );

  // Generate date strip data
  const dateStrip = useMemo(() => {
    const base = new Date(date + 'T00:00:00');
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + (i - 1));
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      const mockStatuses = [
        { status: 'AVL', count: 18 },
        { status: 'AVL', count: 42 },
        { status: 'AVL', count: 32 },
        { status: 'AVL', count: 5 },
        { status: 'RAC', count: 12 },
        { status: 'WL', count: 8 },
        { status: 'WL', count: 14 },
      ];
      return { iso, label, ...mockStatuses[i] };
    });
  }, [date]);

  // Filter trains based on criteria
  const filteredTrains = useMemo(() => {
    let list = allTrains.filter(
      (t) =>
        t.departureStationCode === fromCode &&
        t.arrivalStationCode === toCode &&
        typeFilter.has(t.typeTag)
    );
    if (list.length === 0) list = allTrains.filter((t) => typeFilter.has(t.typeTag));

    const sorted = [...list];
    if (sort === 'price') sorted.sort((a, b) => (a.classes[0]?.price ?? 0) - (b.classes[0]?.price ?? 0));
    else if (sort === 'departure') sorted.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
    else sorted.sort((a, b) => a.duration.localeCompare(b.duration));

    return sorted;
  }, [fromCode, toCode, typeFilter, sort]);

  const fromStation = STATIONS.find((s) => s.code === fromCode) ?? STATIONS[0];
  const toStation = STATIONS.find((s) => s.code === toCode) ?? STATIONS[1];

  // Check if no direct trains available
  const hasDirectTrains = filteredTrains.length > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <form
        onSubmit={e => e.preventDefault()}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90"
      >
        <label className="flex min-w-[160px] flex-1 flex-col gap-1">
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">From</span>
          <select
            value={fromCode}
            onChange={(e) => setFromCode(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
          >
            {STATIONS.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          aria-label="Swap stations"
          onClick={() => {
            setFromCode(toCode);
            setToCode(fromCode);
          }}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:rotate-180 hover:border-emerald-500 hover:text-emerald-600 dark:border-[#E8C166]/30 dark:text-[#E8C166]"
        >
          <SearchIcon className="size-16" />
        </button>
        <label className="flex min-w-[160px] flex-1 flex-col gap-1">
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">To</span>
          <select
            value={toCode}
            onChange={(e) => setToCode(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
          >
            {STATIONS.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Date</span>
          <span className="relative">
            <CalendarDays size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-2 text-sm font-semibold dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
            />
          </span>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Class</span>
          <select
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
          >
            <option value="All">All Classes</option>
            <option value="1A">1A (First AC)</option>
            <option value="2A">2A (AC 2 Tier)</option>
            <option value="3A">3A (AC 3 Tier)</option>
            <option value="CC">CC (AC Chair Car)</option>
            <option value="EC">EC (Executive Chair)</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Quota</span>
          <select
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
          >
            {['General', 'Tatkal', 'Ladies', 'Lower Berth / Sr. Citizen', 'Premium Tatkal'].map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F1E3D] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 dark:bg-[#E8C166] dark:text-[#0B1120] dark:hover:bg-[#FDE68A]"
        >
          <SearchIcon className="size-16" /> Search Trains
        </button>
      </form>

      {/* Sticky Route Summary Bar */}
      {isDark ? <RouteSummaryBarDark /> : <RouteSummaryBarLight />}

      {/* Main Content Area */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Left Filter Sidebar */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90 lg:sticky lg:top-28">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <SlidersHorizontal size={16} /> Filters
            </h2>
            <button
              type="button"
              onClick={() => setTypeFilter(new Set(['VANDE BHARAT', 'RAJDHANI', 'SHATABDI']))}
              className="text-xs font-bold text-[#2563EB] dark:text-[#E8C166]"
            >
              Clear All
            </button>
          </div>

          <h3 className="mt-5 text-sm font-bold text-slate-800 dark:text-slate-100">Departure Time</h3>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            {[
              ['Early Morning', '00:00–06:00'],
              ['Morning', '06:00–12:00'],
              ['Afternoon', '12:00–18:00'],
              ['Evening & Night', '18:00–24:00'],
            ].map(([label, range]) => (
              <label key={label} className="flex cursor-pointer items-start gap-1.5 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                <input type="checkbox" defaultChecked className="mt-0.5 accent-[#2563EB]" />
                <span>
                  <span className="block font-semibold text-slate-700 dark:text-slate-200">{label}</span>
                  <span className="text-slate-400">{range}</span>
                </span>
              </label>
            ))}
          </div>

          <h3 className="mt-5 text-sm font-bold text-slate-800 dark:text-slate-100">Train Type</h3>
          <div className="mt-2 space-y-2 text-sm">
            {[
              ['VANDE BHARAT', 'Vande Bharat'],
              ['RAJDHANI', 'Rajdhani'],
              ['SHATABDI', 'Shatabdi'],
              ['DURONTO', 'Duronto'],
              ['EXPRESS', 'Mail / Express'],
            ].map(([tag, label]) => (
              <label key={tag} className="flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={typeFilter.has(tag)}
                  onChange={() => toggleType(tag)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                {label}
              </label>
            ))}
          </div>

          <h3 className="mt-5 text-sm font-bold text-slate-800 dark:text-slate-100">Quota</h3>
          <div className="mt-2 space-y-2 text-sm">
            {['General', 'Tatkal', 'Ladies', 'Lower Berth / Sr. Citizen', 'Premium Tatkal'].map((q) => (
              <label key={q} className="flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-200">
                <input
                  type="radio"
                  name="quota"
                  checked={quota === q}
                  onChange={() => setQuota(q)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                {q}
              </label>
            ))}
          </div>

          <h3 className="mt-5 text-sm font-bold text-slate-800 dark:text-slate-100">Journey Duration</h3>
          <p className="mt-1 text-xs text-slate-400">15h · 15h 40m – 19h 20m · 24h</p>
          <input type="range" min={15} max={24} defaultValue={18} className="mt-2 w-full accent-[#2563EB]" />

          <Link
            href="/connecting-routes"
            className="mt-6 block rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
          >
            Direct trains sold out? Explore Smart 1-Stop Connections →
          </Link>
        </aside>

        {/* Right Results Column */}
        <section>
          {/* Date Strip with 7-day view */}
          <div className="mb-6">
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {dateStrip.map((d) => (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setDate(d.iso)}
                  className={cn(
                    'min-w-[104px] rounded-xl border bg-white px-3 py-2.5 text-center shadow-sm transition dark:bg-[#131C31]/90',
                    d.iso === date
                      ? 'border-[#0F1E3D] ring-1 ring-[#0F1E3D] dark:border-[#E8C166] dark:ring-[#E8C166]'
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                  )}
                >
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{d.label}</p>
                  <p className="mt-1">
                    <StatusBadge status={d.status} count={d.count} />
                  </p>
                  <p className="mt-1 text-xs font-bold text-slate-800 dark:text-slate-100">₹2,150</p>
                </button>
              ))}
            </div>
          </div>

          {/* Sort Bar */}
          {isDark ? <SortBarDark /> : <SortBarLight />}

          {/* Train Results */}
          <div className="mt-4 space-y-4">
            {filteredTrains.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-600 dark:bg-[#131C31]">
                <p className="font-bold text-slate-800 dark:text-white">No trains match your filters</p>
                <p className="mt-1 text-sm text-slate-500">Try a different date, quota, or clear train-type filters.</p>
              </div>
            ) : (
              filteredTrains.map((t) => <TrainCard key={t.id} train={t} />)
            )}
          </div>
        </section>
      </div>
    </div>
  );
}