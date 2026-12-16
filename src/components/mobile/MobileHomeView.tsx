'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeftRight,
  Bell,
  Mic,
  QrCode,
  Radio,
  Search,
  Sparkles,
  Ticket,
  UtensilsCrossed,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useAiAssistant } from '@/context/AiAssistantContext';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { STATIONS } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const MOBILE_STATIONS = [
  { code: 'CSTM', city: 'Mumbai CSMT', name: 'Chhatrapati Shivaji Maharaj Terminus' },
  ...STATIONS,
];

const QUICK_ACTIONS = [
  {
    label: 'Book Tickets',
    href: '/booking',
    icon: Ticket,
  },
  {
    label: 'Live Status',
    href: '/pnr-command/4829104821',
    icon: Radio,
  },
  {
    label: 'PNR Enquiry',
    href: '/pass/4238910452',
    icon: QrCode,
  },
  {
    label: 'Food on Track',
    href: '/pnr-command/4829104821#ecatering-section',
    icon: UtensilsCrossed,
  },
] as const;

function ScenicStationCard({ isDark }: { isDark: boolean }) {
  return (
    <div
      className={cn(
        'relative h-44 w-full overflow-hidden rounded-2xl border',
        isDark ? 'border-[#E8C166]/25' : 'border-[#E5E7EB]'
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="mobSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isDark ? '#0B1120' : '#FDE6C4'} />
            <stop offset="55%" stopColor={isDark ? '#1A2744' : '#F7C9A9'} />
            <stop offset="100%" stopColor={isDark ? '#252F4B' : '#E5B293'} />
          </linearGradient>
          <radialGradient id="mobSun" cx="62%" cy="42%" r="36%">
            <stop offset="0%" stopColor={isDark ? '#E8C166' : '#FFF7D6'} stopOpacity="0.95" />
            <stop offset="100%" stopColor={isDark ? '#1A2744' : '#F7C9A9'} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="400" height="180" fill="url(#mobSky)" />
        <rect width="400" height="180" fill="url(#mobSun)" />

        {/* Heritage Station Palace Domes (left) */}
        <g fill={isDark ? '#141E36' : '#D9A78B'} stroke={isDark ? '#E8C166' : '#B77B5B'} strokeOpacity="0.45" strokeWidth="1">
          <rect x="20" y="68" width="150" height="72" rx="3" />
          <path d="M35 68 V54 L48 44 L61 54 V68 Z" />
          <path d="M72 68 V42 C72 26 98 26 98 42 V68 Z" />
          <path d="M85 26 V18" strokeWidth="1.5" />
          <path d="M112 68 V52 L126 42 L140 52 V68 Z" />
          {/* Arches */}
          <path d="M36 122 V96 C36 86 52 86 52 96 V122 Z" fill={isDark ? '#0B1120' : '#F7D2B5'} stroke="none" />
          <path d="M76 122 V92 C76 80 94 80 94 92 V122 Z" fill={isDark ? '#0B1120' : '#F7D2B5'} stroke="none" />
          <path d="M118 122 V96 C118 86 134 86 134 96 V122 Z" fill={isDark ? '#0B1120' : '#F7D2B5'} stroke="none" />
        </g>

        {/* Platform Canopy & Floor */}
        <path d="M190 78 L400 58 L400 72 L190 88 Z" fill={isDark ? '#1E293B' : '#475569'} opacity="0.85" />
        <rect x="0" y="134" width="400" height="46" fill={isDark ? '#0F172A' : '#8C7A6B'} />

        {/* Express Train gliding along Platform */}
        <g transform="translate(178, 86)">
          <path
            d="M4 36 C12 16 28 8 52 8 L226 8 L226 42 L4 42 Z"
            fill={isDark ? '#E2E8F0' : '#FFFFFF'}
            stroke={isDark ? '#64748B' : '#94A3B8'}
            strokeWidth="1"
          />
          <rect x="12" y="29" width="214" height="5" fill={isDark ? '#E8C166' : '#D97706'} />
          <path d="M22 22 C26 14 34 12 48 12 H56 V24 H20 Z" fill="#0F1E3D" />
          {[68, 92, 116, 140, 164, 188].map((wx) => (
            <rect
              key={wx}
              x={wx}
              y="14"
              width="17"
              height="10"
              rx="2"
              fill={isDark ? '#FBBF24' : '#1E3A5F'}
              opacity="0.85"
            />
          ))}
          <circle cx="14" cy="34" r="3" fill="#FEF08A" />
        </g>
      </svg>
    </div>
  );
}

export function MobileHomeView() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { user } = useAuth();
  const { openAssistant } = useAiAssistant();

  const [fromCode, setFromCode] = useState('CSTM');
  const [toCode, setToCode] = useState('NDLS');
  const [dateStr, setDateStr] = useState('2026-12-10');
  const [travelClass, setTravelClass] = useState('3A');
  const [travelers, setTravelers] = useState(2);

  const firstName = user?.fullName ? user.fullName.split(' ')[0] : 'Rahul';
  const fromMeta = MOBILE_STATIONS.find((s) => s.code === fromCode) ?? MOBILE_STATIONS[0];
  const toMeta = MOBILE_STATIONS.find((s) => s.code === toCode) ?? MOBILE_STATIONS[1];

  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  const formattedDate = (() => {
    try {
      const d = new Date(`${dateStr}T00:00:00Z`);
      return `Tomorrow, ${d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      })}`;
    } catch {
      return 'Tomorrow, 10 Dec';
    }
  })();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const mappedFrom = fromCode === 'CSTM' ? 'MMCT' : fromCode;
    const mappedTo = toCode === 'CSTM' ? 'MMCT' : toCode;
    router.push(
      `/search?from=${mappedFrom}&to=${mappedTo}&date=${dateStr}&class=${travelClass}&quota=General`
    );
  };

  return (
    <div
      className={cn(
        'md:hidden min-h-[100dvh] pb-24 pt-safe px-4 transition-colors',
        isDark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#FAF9F6] text-[#0F1E3D]'
      )}
    >
      {/* Top Greeting Header matching Mobile.png Screen 01 */}
      <header className="flex items-center justify-between pt-3 pb-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-bold text-xs',
              isDark
                ? 'bg-[#131C31] border-[#E8C166]/40 text-[#E8C166]'
                : 'bg-[#E2E8F0] border-slate-300 text-[#0F1E3D]'
            )}
            aria-hidden="true"
          >
            {firstName.slice(0, 1).toUpperCase()}
          </div>
          <h1 className="text-[17px] font-extrabold tracking-tight truncate">
            Namaste, {firstName} <span aria-hidden="true">👋</span>
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />
          <Link
            href="/pnr-command/4829104821"
            aria-label="Live train alerts"
            className={cn(
              'relative flex h-9 w-9 items-center justify-center rounded-full border',
              isDark
                ? 'bg-[#131C31] border-[#E8C166]/25 text-[#E8C166]'
                : 'bg-white border-slate-200 text-[#0F1E3D]'
            )}
          >
            <Bell size={16} />
            <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#131C31]" />
          </Link>
        </div>
      </header>

      {/* Scenic Station Header Card */}
      <ScenicStationCard isDark={isDark} />

      {/* Overlapping Stacked From / To / Date / Class Card */}
      <form
        onSubmit={handleSearch}
        className={cn(
          'relative z-10 -mt-9 rounded-2xl border p-3.5 shadow-lg',
          isDark
            ? 'bg-[#131C31]/95 backdrop-blur-xl border-[#E8C166]/25 shadow-[0_12px_32px_rgba(0,0,0,0.5)]'
            : 'bg-white border-[#E5E7EB] shadow-[0_10px_28px_rgba(15,30,61,0.08)]'
        )}
      >
        {/* From + Swap + To */}
        <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-2 pb-3 border-b border-slate-100 dark:border-[#E8C166]/15">
          <div className="min-w-0">
            <label
              htmlFor="mobile-from-station"
              className="block text-[10.5px] font-medium text-[var(--text-muted)]"
            >
              From
            </label>
            <select
              id="mobile-from-station"
              value={fromCode}
              onChange={(e) => setFromCode(e.target.value)}
              className="w-full bg-transparent text-[14px] font-extrabold leading-tight outline-none appearance-none cursor-pointer truncate mt-0.5"
            >
              {MOBILE_STATIONS.map((s) => (
                <option
                  key={s.code}
                  value={s.code}
                  className={isDark ? 'bg-[#0F172A] text-white' : 'bg-white text-[#0F1E3D]'}
                >
                  {s.city}
                </option>
              ))}
            </select>
            <span className="block text-[11px] font-mono-num text-[var(--text-muted)]">
              ({fromMeta.code})
            </span>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap stations"
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full border transition-transform active:scale-90 cursor-pointer',
              isDark
                ? 'bg-[#0B1120] border-[#E8C166]/35 text-[#E8C166]'
                : 'bg-[#FAF9F6] border-slate-200 text-[#0F1E3D]'
            )}
          >
            <ArrowLeftRight size={13} />
          </button>

          <div className="min-w-0 text-right">
            <label
              htmlFor="mobile-to-station"
              className="block text-[10.5px] font-medium text-[var(--text-muted)]"
            >
              To
            </label>
            <select
              id="mobile-to-station"
              value={toCode}
              onChange={(e) => setToCode(e.target.value)}
              className="w-full bg-transparent text-[14px] font-extrabold leading-tight outline-none appearance-none cursor-pointer truncate text-right mt-0.5"
            >
              {MOBILE_STATIONS.map((s) => (
                <option
                  key={s.code}
                  value={s.code}
                  className={isDark ? 'bg-[#0F172A] text-white' : 'bg-white text-[#0F1E3D]'}
                >
                  {s.city}
                </option>
              ))}
            </select>
            <span className="block text-[11px] font-mono-num text-[var(--text-muted)]">
              ({toMeta.code})
            </span>
          </div>
        </div>

        {/* Date + Class Row */}
        <div className="grid grid-cols-2 gap-3 pt-3">
          <label className="block cursor-pointer">
            <span className="block text-[10.5px] font-medium text-[var(--text-muted)]">Date</span>
            <span className="block text-[12.5px] font-bold mt-0.5 truncate">{formattedDate}</span>
            <input
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              aria-label="Journey date"
              className="sr-only"
            />
          </label>

          <div className="text-right">
            <label
              htmlFor="mobile-class-select"
              className="block text-[10.5px] font-medium text-[var(--text-muted)]"
            >
              Class
            </label>
            <div className="flex items-center justify-end gap-1 mt-0.5">
              <select
                id="mobile-class-select"
                value={travelClass}
                onChange={(e) => setTravelClass(e.target.value)}
                className="bg-transparent text-[12.5px] font-bold outline-none appearance-none cursor-pointer text-right"
              >
                {['3A', '2A', '1A', 'CC', 'SL'].map((cls) => (
                  <option
                    key={cls}
                    value={cls}
                    className={isDark ? 'bg-[#0F172A] text-white' : 'bg-white text-[#0F1E3D]'}
                  >
                    {cls}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setTravelers((n) => (n >= 4 ? 1 : n + 1))}
                className="text-[12.5px] font-bold cursor-pointer"
              >
                , {travelers} {travelers === 1 ? 'Traveler' : 'Travelers'}
              </button>
            </div>
          </div>
        </div>

        {/* Quick Search CTA */}
        <button
          type="submit"
          className={cn(
            'mt-3 w-full rounded-xl py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer',
            isDark ? 'gold-gradient-btn' : 'navy-btn'
          )}
        >
          <Search size={14} />
          <span>Search Trains</span>
        </button>
      </form>

      {/* Ask AI Voice Prompt Card matching Mobile.png */}
      <button
        type="button"
        onClick={() => openAssistant()}
        className={cn(
          'mt-3.5 w-full rounded-2xl p-[1.5px] text-left transition-transform active:scale-[0.98] cursor-pointer',
          isDark
            ? 'bg-gradient-to-r from-[#E8C166]/65 via-[#F3D58D]/40 to-[#60A5FA]/50 shadow-[0_8px_24px_rgba(0,0,0,0.45)]'
            : 'bg-gradient-to-r from-[#F97316]/45 via-[#F59E0B]/35 to-[#3B82F6]/45 shadow-[0_6px_20px_rgba(15,30,61,0.06)]'
        )}
      >
        <div
          className={cn(
            'flex items-center gap-3 rounded-[14.5px] px-3.5 py-3',
            isDark ? 'bg-[#131C31]' : 'bg-white'
          )}
        >
          <div
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
              isDark ? 'bg-[#E8C166]/15 text-[#E8C166]' : 'bg-slate-100 text-[#0F1E3D]'
            )}
          >
            <Mic size={17} />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-semibold text-[var(--text-muted)]">
              Ask AI Voice Prompt
            </span>
            <p className="text-[13px] font-bold truncate">
              Trains to Delhi tomorrow morning
            </p>
          </div>
          <Sparkles
            size={15}
            className={isDark ? 'text-[#E8C166] shrink-0' : 'text-[#2563EB] shrink-0'}
          />
        </div>
      </button>

      {/* Quick Actions 2x2 Grid */}
      <section className="mt-5" aria-labelledby="mobile-quick-actions">
        <h2 id="mobile-quick-actions" className="text-[15px] font-extrabold tracking-tight mb-2.5">
          Quick Actions
        </h2>

        <div className="grid grid-cols-2 gap-2.5">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                href={action.href}
                className={cn(
                  'flex items-center gap-2.5 rounded-xl border px-3.5 py-3.5 text-[12.5px] font-bold transition-transform active:scale-[0.97]',
                  isDark
                    ? 'bg-[#131C31]/90 border-[#E8C166]/20 text-[#F8FAFC]'
                    : 'bg-white border-[#E5E7EB] text-[#0F1E3D] shadow-[0_2px_10px_rgba(15,30,61,0.04)]'
                )}
              >
                <Icon
                  size={17}
                  className={isDark ? 'text-[#E8C166] shrink-0' : 'text-[#0F1E3D] shrink-0'}
                />
                <span className="truncate">{action.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Extra 1-tap platform utility pills */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <Link
            href="/vacancy"
            className={cn(
              'shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold',
              isDark
                ? 'border-[#E8C166]/25 bg-[#131C31] text-[#E8C166]'
                : 'border-slate-200 bg-white text-[#0F1E3D]'
            )}
          >
            72-Berth Vacancy
          </Link>
          <Link
            href="/connecting-routes"
            className={cn(
              'shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold',
              isDark
                ? 'border-[#E8C166]/25 bg-[#131C31] text-[#E8C166]'
                : 'border-slate-200 bg-white text-[#0F1E3D]'
            )}
          >
            1-Stop Routes
          </Link>
          <Link
            href="/station-hub"
            className={cn(
              'shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold',
              isDark
                ? 'border-[#E8C166]/25 bg-[#131C31] text-[#E8C166]'
                : 'border-slate-200 bg-white text-[#0F1E3D]'
            )}
          >
            Station Hub Lounges
          </Link>
        </div>
      </section>
    </div>
  );
}
