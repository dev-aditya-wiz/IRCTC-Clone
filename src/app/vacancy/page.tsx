'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeftRight,
  BedDouble,
  Bell,
  ChevronDown,
  MapPin,
  RefreshCw,
  Search,
  User,
} from 'lucide-react';

import { IrctcLogo } from '@/components/IrctcLogo';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { CoachBerthMap } from '@/components/vacancy/CoachBerthMap';
import { useTheme } from '@/context/ThemeContext';
import {
  VACANCY_CLASS_CONFIGS,
  VACANCY_ROUTE_STATIONS,
  generateCoachVacancySnapshot,
  getCoachVacanciesForRoute,
  type VacancyClassCode,
} from '@/lib/vacancy-data';
import { cn } from '@/lib/utils';

const TOP_NAV_LINKS = [
  { label: 'Train Schedule', href: '/search', active: false },
  { label: 'Berth Availability', href: '/vacancy', active: true },
  { label: 'PNR Status', href: '/pnr-command/4829104821', active: false },
  { label: 'Help', href: '/station-hub', active: false },
];

const CLASS_OPTIONS: Array<{ code: VacancyClassCode; label: string }> = [
  { code: '3A', label: '3A (AC 3 Tier)' },
  { code: '2A', label: '2A (AC 2 Tier)' },
  { code: '1A', label: '1A' },
];

export default function VacancyPage() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [fromCode, setFromCode] = useState<string>('BRC');
  const [toCode, setToCode] = useState<string>('MMCT');
  const [classCode, setClassCode] = useState<VacancyClassCode>('3A');
  const [selectedCoach, setSelectedCoach] = useState<string>('B4');
  const [selectedBerthNumber, setSelectedBerthNumber] = useState<number | null>(19);

  const [coachFilterQuery, setCoachFilterQuery] = useState<string>('');
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [syncLabel, setSyncLabel] = useState<string>('1 min ago');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const fromStation = useMemo(
    () => VACANCY_ROUTE_STATIONS.find((s) => s.code === fromCode) ?? VACANCY_ROUTE_STATIONS[3],
    [fromCode]
  );
  const toStation = useMemo(
    () => VACANCY_ROUTE_STATIONS.find((s) => s.code === toCode) ?? VACANCY_ROUTE_STATIONS[5],
    [toCode]
  );

  const coachVacancies = useMemo(
    () => getCoachVacanciesForRoute(classCode, fromCode, toCode),
    [classCode, fromCode, toCode]
  );

  const totalClassVacant = useMemo(
    () => coachVacancies.reduce((sum, c) => sum + c.vacantCount, 0),
    [coachVacancies]
  );

  const filteredCoaches = useMemo(() => {
    const q = coachFilterQuery.trim().toLowerCase();
    if (!q) return coachVacancies;
    if (q === 'vacant') return coachVacancies.filter((c) => c.vacantCount > 0);
    return coachVacancies.filter(
      (c) =>
        c.coachId.toLowerCase().includes(q) ||
        `${c.vacantCount} vacant`.includes(q)
    );
  }, [coachVacancies, coachFilterQuery]);

  const snapshot = useMemo(
    () => generateCoachVacancySnapshot(classCode, selectedCoach, fromCode, toCode),
    [classCode, selectedCoach, fromCode, toCode]
  );

  // Close floating popover on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedBerthNumber(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const selectFirstAvailableBerth = (
    nextClass: VacancyClassCode,
    nextCoach: string,
    nextFrom: string,
    nextTo: string
  ) => {
    const nextSnap = generateCoachVacancySnapshot(nextClass, nextCoach, nextFrom, nextTo);
    const preferred =
      nextSnap.berths.find((b) => b.status === 'vacant') ??
      nextSnap.berths.find((b) => b.status === 'partial') ??
      null;
    setSelectedBerthNumber(preferred ? preferred.berthNumber : null);
  };

  const handleClassChange = (nextClass: VacancyClassCode) => {
    setClassCode(nextClass);
    const defaultCoach =
      nextClass === '3A' ? 'B4' : VACANCY_CLASS_CONFIGS[nextClass].coaches[0];
    setSelectedCoach(defaultCoach);
    setCoachFilterQuery('');
    selectFirstAvailableBerth(nextClass, defaultCoach, fromCode, toCode);
  };

  const handleCoachChange = (nextCoach: string) => {
    setSelectedCoach(nextCoach);
    selectFirstAvailableBerth(classCode, nextCoach, fromCode, toCode);
  };

  const handleSwapStations = () => {
    const nextFrom = toCode;
    const nextTo = fromCode;
    setFromCode(nextFrom);
    setToCode(nextTo);
    selectFirstAvailableBerth(classCode, selectedCoach, nextFrom, nextTo);
  };

  const handleFromChange = (nextFrom: string) => {
    setFromCode(nextFrom);
    let nextTo = toCode;
    if (nextFrom === toCode) {
      const fallback = VACANCY_ROUTE_STATIONS.find((s) => s.code !== nextFrom);
      if (fallback) {
        nextTo = fallback.code;
        setToCode(nextTo);
      }
    }
    selectFirstAvailableBerth(classCode, selectedCoach, nextFrom, nextTo);
  };

  const handleToChange = (nextTo: string) => {
    setToCode(nextTo);
    let nextFrom = fromCode;
    if (nextTo === fromCode) {
      const fallback = VACANCY_ROUTE_STATIONS.find((s) => s.code !== nextTo);
      if (fallback) {
        nextFrom = fallback.code;
        setFromCode(nextFrom);
      }
    }
    selectFirstAvailableBerth(classCode, selectedCoach, nextFrom, nextTo);
  };

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearchQuery.trim().toUpperCase();
    if (!q) return;

    const matchedCoach = coachVacancies.find((c) => c.coachId === q);
    if (matchedCoach) {
      handleCoachChange(matchedCoach.coachId);
      return;
    }

    const berthNum = Number(q);
    if (!Number.isNaN(berthNum) && berthNum >= 1 && berthNum <= snapshot.totalBerths) {
      const found = snapshot.berths.find((b) => b.berthNumber === berthNum);
      if (found && found.status !== 'occupied') {
        setSelectedBerthNumber(berthNum);
      }
      return;
    }

    setCoachFilterQuery(q);
  };

  const handleManualSync = () => {
    setIsSyncing(true);
    setSyncLabel('Just now');
    window.setTimeout(() => setIsSyncing(false), 500);
  };

  return (
    <div
      className={cn(
        'min-h-screen transition-colors duration-200',
        isDark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F1E3D]'
      )}
    >
      {/* =====================================================================
          TOP NAVIGATION BAR (Matches Vacancy & Interactive Berth.png)
         ===================================================================== */}
      <header
        className={cn(
          'sticky top-0 z-40 border-b backdrop-blur-xl transition-colors',
          isDark
            ? 'bg-[#0B1120]/90 border-[#E8C166]/20'
            : 'bg-white/95 border-[#E5E7EB]'
        )}
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: IRCTC Emblem + Page Module Title */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              aria-label="IRCTC Home"
              className="flex items-center gap-2.5 shrink-0"
            >
              <IrctcLogo iconSize={32} showText={false} />
              <span
                className={cn(
                  'font-extrabold text-[17px] tracking-tight',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                )}
              >
                IRCTC
              </span>
            </Link>
            <span
              aria-hidden="true"
              className={cn('hidden sm:inline-block h-5 w-px', isDark ? 'bg-[#E8C166]/25' : 'bg-slate-200')}
            />
            <span
              className={cn(
                'hidden sm:inline-block text-[13.5px] font-semibold truncate',
                isDark ? 'text-slate-200' : 'text-[#0F1E3D]'
              )}
            >
              Live Chart Vacancy &amp; Vacant Berth Explorer
            </span>
          </div>

          {/* Center: Quick Search Bar */}
          <form
            onSubmit={handleQuickSearchSubmit}
            className="hidden md:flex flex-1 max-w-xs lg:max-w-sm"
          >
            <div className="relative w-full">
              <Search
                size={15}
                className={cn(
                  'absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
                  isDark ? 'text-slate-400' : 'text-slate-400'
                )}
              />
              <input
                type="search"
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                placeholder="Search coach (B4) or berth (19)..."
                aria-label="Search coach or berth"
                className={cn(
                  'w-full rounded-lg border pl-9 pr-3 py-1.5 text-xs font-medium transition-colors focus:outline-none',
                  isDark
                    ? 'bg-[#131C31] border-[#E8C166]/20 text-slate-100 placeholder:text-slate-500 focus:border-[#E8C166]'
                    : 'bg-[#F8FAFC] border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white'
                )}
              />
            </div>
          </form>

          {/* Right: Nav Links + Theme Toggle + User Icons */}
          <div className="flex items-center gap-2 sm:gap-5 shrink-0">
            <nav aria-label="Vacancy navigation" className="hidden lg:flex items-center gap-4 xl:gap-5">
              {TOP_NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    'text-[13px] transition-colors whitespace-nowrap shrink-0',
                    item.active
                      ? isDark
                        ? 'text-[#E8C166] font-bold'
                        : 'text-[#0F1E3D] font-bold'
                      : isDark
                        ? 'text-slate-300 hover:text-[#E8C166] font-medium'
                        : 'text-slate-600 hover:text-[#0F1E3D] font-medium'
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                href="/login"
                aria-label="Passenger profile"
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border transition-colors',
                  isDark
                    ? 'border-[#E8C166]/25 bg-[#131C31] text-[#E8C166] hover:border-[#E8C166]/60'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                )}
              >
                <User size={15} />
              </Link>
              <button
                type="button"
                aria-label="Chart alerts"
                onClick={handleManualSync}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer',
                  isDark
                    ? 'border-[#E8C166]/25 bg-[#131C31] text-slate-300 hover:text-[#E8C166]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                )}
              >
                <Bell size={15} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================================
          MAIN WORKSPACE
         ===================================================================== */}
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-5">
        {/* Train Header + CHART PREPARED Pill */}
        <section aria-label="Train summary">
          <div className="flex flex-wrap items-center gap-3">
            <h1
              className={cn(
                'text-xl sm:text-[23px] font-extrabold tracking-tight',
                isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
              )}
            >
              Train 12952 • Mumbai Rajdhani Express
            </h1>

            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase',
                isDark
                  ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                  : 'bg-[#10B981] text-white shadow-xs'
              )}
            >
              <span
                className={cn(
                  'h-2 w-2 rounded-full animate-pulse-dot',
                  isDark ? 'bg-emerald-400' : 'bg-white'
                )}
              />
              CHART PREPARED
            </span>
          </div>

          <p
            className={cn(
              'mt-1 text-xs sm:text-[13px] font-medium',
              isDark ? 'text-slate-400' : 'text-slate-500'
            )}
          >
            New Delhi (NDLS) → Mumbai Central (MMCT) • Departure:{' '}
            <span className="font-mono-num tabular-nums">16:55</span> • Current Status: Chart 1 Published
          </p>
        </section>

        {/* ===================================================================
            FILTER BAR CARD
           =================================================================== */}
        <section
          aria-label="Journey segment and class filters"
          className={cn(
            'rounded-2xl border p-4 sm:p-5 transition-colors',
            isDark
              ? 'bg-[#131C31]/85 backdrop-blur-xl border-[#E8C166]/20 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
              : 'bg-white border-[#E5E7EB] shadow-[0_4px_20px_rgba(15,30,61,0.04)]'
          )}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            {/* Boarding Station + Swap + Destination Station */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
              {/* Boarding Station */}
              <div>
                <label
                  htmlFor="boarding-station-select"
                  className={cn(
                    'block text-[11.5px] font-semibold mb-1.5',
                    isDark ? 'text-slate-300' : 'text-slate-500'
                  )}
                >
                  Boarding Station:
                </label>
                <div className="relative">
                  <MapPin
                    size={15}
                    aria-hidden="true"
                    className={cn(
                      'absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
                      isDark ? 'text-[#E8C166]' : 'text-slate-400'
                    )}
                  />
                  <select
                    id="boarding-station-select"
                    value={fromCode}
                    onChange={(e) => handleFromChange(e.target.value)}
                    className={cn(
                      'w-full appearance-none rounded-xl border pl-9 pr-9 py-2.5 text-sm font-semibold transition-colors cursor-pointer focus:outline-none',
                      isDark
                        ? 'bg-[#0B1120] border-[#E8C166]/25 text-slate-100 focus:border-[#E8C166]'
                        : 'bg-white border-slate-200 text-[#0F1E3D] hover:border-slate-300 focus:border-[#2563EB]'
                    )}
                  >
                    {VACANCY_ROUTE_STATIONS.map((stop) => (
                      <option key={stop.code} value={stop.code}>
                        {stop.displayLabel}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                  />
                </div>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center pb-1">
                <button
                  type="button"
                  onClick={handleSwapStations}
                  aria-label="Swap boarding and destination stations"
                  title="Swap stations"
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-full border transition-all cursor-pointer active:scale-95',
                    isDark
                      ? 'border-[#E8C166]/30 bg-[#0B1120] text-[#E8C166] hover:bg-[#E8C166]/10'
                      : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-[#0F1E3D]'
                  )}
                >
                  <ArrowLeftRight size={14} />
                </button>
              </div>

              {/* Destination Station */}
              <div>
                <label
                  htmlFor="destination-station-select"
                  className={cn(
                    'block text-[11.5px] font-semibold mb-1.5',
                    isDark ? 'text-slate-300' : 'text-slate-500'
                  )}
                >
                  Destination Station:
                </label>
                <div className="relative">
                  <MapPin
                    size={15}
                    aria-hidden="true"
                    className={cn(
                      'absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
                      isDark ? 'text-[#E8C166]' : 'text-slate-400'
                    )}
                  />
                  <select
                    id="destination-station-select"
                    value={toCode}
                    onChange={(e) => handleToChange(e.target.value)}
                    className={cn(
                      'w-full appearance-none rounded-xl border pl-9 pr-9 py-2.5 text-sm font-semibold transition-colors cursor-pointer focus:outline-none',
                      isDark
                        ? 'bg-[#0B1120] border-[#E8C166]/25 text-slate-100 focus:border-[#E8C166]'
                        : 'bg-white border-slate-200 text-[#0F1E3D] hover:border-slate-300 focus:border-[#2563EB]'
                    )}
                  >
                    {VACANCY_ROUTE_STATIONS.map((stop) => (
                      <option key={stop.code} value={stop.code}>
                        {stop.displayLabel}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
                  />
                </div>
              </div>
            </div>

            {/* Coach Class Segmented Control */}
            <div className="lg:col-span-5">
              <span
                className={cn(
                  'block text-[11.5px] font-semibold mb-1.5',
                  isDark ? 'text-slate-300' : 'text-slate-500'
                )}
              >
                Coach Class:
              </span>
              <div
                role="radiogroup"
                aria-label="Coach class"
                className={cn(
                  'inline-flex w-full sm:w-auto flex-wrap rounded-xl border p-1 gap-1',
                  isDark
                    ? 'bg-[#0B1120] border-[#E8C166]/20'
                    : 'bg-[#F8FAFC] border-slate-200'
                )}
              >
                {CLASS_OPTIONS.map((opt) => {
                  const active = classCode === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleClassChange(opt.code)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-all cursor-pointer',
                        active
                          ? isDark
                            ? 'bg-[#E8C166] text-[#0B1120] shadow-xs'
                            : 'bg-white text-[#0F1E3D] border border-[#0F1E3D]/30 shadow-xs'
                          : isDark
                            ? 'text-slate-400 hover:text-slate-200'
                            : 'text-slate-500 hover:text-[#0F1E3D]'
                      )}
                    >
                      <BedDouble size={14} aria-hidden="true" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4-Color Live Legend */}
          <div
            className={cn(
              'mt-4 pt-3.5 border-t flex flex-wrap items-center gap-x-6 gap-y-2 text-xs',
              isDark ? 'border-white/10 text-slate-300' : 'border-slate-100 text-slate-600'
            )}
          >
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
              <span>
                Vacant ({fromCode} to {toCode}):{' '}
                <strong
                  className={cn(
                    'font-mono-num tabular-nums',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  {snapshot.vacantCount} berths
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
              <span>
                Partial Route Vacancy:{' '}
                <strong
                  className={cn(
                    'font-mono-num tabular-nums',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  {snapshot.partialCount} berths
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
              <span>
                Occupied:{' '}
                <strong
                  className={cn(
                    'font-mono-num tabular-nums',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  {snapshot.occupiedCount} berths
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'h-2.5 w-2.5 rounded-full',
                  isDark ? 'bg-[#E8C166]' : 'bg-[#2563EB]'
                )}
              />
              <span>Selected Berth:</span>
              <span
                className={cn(
                  'rounded-md px-2 py-0.5 text-[11px] font-bold font-mono-num tabular-nums',
                  selectedBerthNumber !== null
                    ? isDark
                      ? 'bg-[#E8C166] text-[#0B1120]'
                      : 'bg-[#2563EB] text-white'
                    : isDark
                      ? 'bg-slate-800 text-slate-400'
                      : 'bg-slate-100 text-slate-500'
                )}
              >
                {selectedBerthNumber !== null ? `Berth ${selectedBerthNumber}` : 'None'}
              </span>
            </div>
          </div>
        </section>

        {/* ===================================================================
            2-COLUMN WORKSPACE: COACH LIST SIDEBAR + BERTH MAP CANVAS
           =================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Sidebar: Coaches List */}
          <aside className="lg:col-span-3 lg:sticky lg:top-20">
            <div
              className={cn(
                'rounded-2xl border p-4 sm:p-5 transition-colors',
                isDark
                  ? 'bg-[#131C31]/85 backdrop-blur-xl border-[#E8C166]/20 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
                  : 'bg-white border-[#E5E7EB] shadow-[0_4px_20px_rgba(15,30,61,0.04)]'
              )}
            >
              <h2
                className={cn(
                  'text-[15px] font-bold tracking-tight',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                )}
              >
                {classCode} Coaches ({totalClassVacant} Vacant)
              </h2>

              {/* Search / Filter Box */}
              <div className="relative mt-3 mb-3.5">
                <Search
                  size={14}
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={coachFilterQuery}
                  onChange={(e) => setCoachFilterQuery(e.target.value)}
                  placeholder="Search or filter"
                  aria-label="Filter coaches"
                  className={cn(
                    'w-full rounded-xl border pl-8 pr-3 py-2 text-xs font-medium transition-colors focus:outline-none',
                    isDark
                      ? 'bg-[#0B1120] border-[#E8C166]/20 text-slate-100 placeholder:text-slate-500 focus:border-[#E8C166]'
                      : 'bg-[#F8FAFC] border-slate-200 text-[#0F1E3D] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white'
                  )}
                />
              </div>

              {/* Coach List via .map() */}
              <div className="space-y-2">
                {filteredCoaches.map((coach) => {
                  const isActive = coach.coachId === selectedCoach;
                  const hasVacancy = coach.vacantCount > 0;

                  return (
                    <button
                      key={coach.coachId}
                      type="button"
                      onClick={() => handleCoachChange(coach.coachId)}
                      aria-current={isActive ? 'true' : undefined}
                      className={cn(
                        'w-full rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 cursor-pointer',
                        isActive
                          ? isDark
                            ? 'bg-[#16284C] border-[#E8C166] shadow-[0_4px_16px_rgba(232,193,102,0.16)]'
                            : 'bg-white border-[1.5px] border-[#0F1E3D] shadow-xs'
                          : isDark
                            ? 'bg-[#0B1120]/55 border-slate-800 hover:border-[#E8C166]/35'
                            : 'bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/70'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'text-sm font-bold',
                            isActive
                              ? isDark
                                ? 'text-[#F3D58D]'
                                : 'text-[#0F1E3D]'
                              : isDark
                                ? 'text-slate-200'
                                : 'text-[#0F1E3D]'
                          )}
                        >
                          {coach.coachId}
                        </span>

                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-[11px] font-bold font-mono-num tabular-nums',
                            hasVacancy
                              ? isDark
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                                : 'bg-[#10B981] text-white'
                              : isDark
                                ? 'bg-slate-800 text-slate-500'
                                : 'bg-slate-100 text-slate-400'
                          )}
                        >
                          {isActive && hasVacancy
                            ? `${coach.vacantCount} vacant available`
                            : `${coach.vacantCount} vacant`}
                        </span>
                      </div>

                      {isActive && (
                        <p
                          className={cn(
                            'mt-1 text-[11px] font-medium',
                            isDark ? 'text-slate-400' : 'text-slate-500'
                          )}
                        >
                          Selected Coach • {classCode} • {coach.totalBerths} Berths
                        </p>
                      )}
                    </button>
                  );
                })}

                {filteredCoaches.length === 0 && (
                  <p className="py-4 text-center text-xs text-slate-400">
                    No coaches match &ldquo;{coachFilterQuery}&rdquo;.
                  </p>
                )}
              </div>

              {/* Footer: Last updated + Auto-sync */}
              <div
                className={cn(
                  'mt-4 pt-3.5 border-t flex items-center justify-between text-[11px]',
                  isDark ? 'border-white/10 text-slate-400' : 'border-slate-100 text-slate-500'
                )}
              >
                <button
                  type="button"
                  onClick={handleManualSync}
                  className="inline-flex items-center gap-1.5 hover:opacity-80 cursor-pointer"
                >
                  <RefreshCw
                    size={12}
                    className={cn(isSyncing && 'animate-spin')}
                    aria-hidden="true"
                  />
                  <span>Last updated: {syncLabel} • Auto-sync on</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Right Main Canvas: Top-Down Interactive Berth Map */}
          <div className="lg:col-span-9">
            <CoachBerthMap
              snapshot={snapshot}
              fromCode={fromCode}
              fromName={fromStation.name}
              toCode={toCode}
              toName={toStation.name}
              boardingTime={fromStation.boardingTime}
              selectedBerthNumber={selectedBerthNumber}
              onSelectBerth={setSelectedBerthNumber}
              isDark={isDark}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
