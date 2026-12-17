'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  Train,
  Ticket,
  CalendarDays,
  ArrowLeftRight,
  MapPin,
  Search,
  ChevronDown,
  Star,
  Zap,
} from 'lucide-react';
import { STATIONS } from '@/lib/mock-data';
import { useSearchStore } from '@/lib/store/search-store.tsx';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';

const CLASSES = [
  { code: 'ALL', label: 'All Classes', sub: 'AC, CC, Sleeper' },
  { code: '1A', label: 'AC First Class (1A)', sub: 'Luxury Cabin' },
  { code: '2A', label: 'AC 2 Tier (2A)', sub: '46 Berths' },
  { code: '3A', label: 'AC 3 Tier (3A)', sub: '72 Berths' },
  { code: 'CC', label: 'AC Chair Car (CC)', sub: 'Day Express' },
  { code: 'SL', label: 'Sleeper (SL)', sub: 'Economy' },
];

const POPULAR_ROUTES = [
  { from: 'NDLS', to: 'MMCT', label: 'New Delhi ⇄ Mumbai' },
  { from: 'NDLS', to: 'AGC', label: 'Delhi ⇄ Agra' },
  { from: 'MMCT', to: 'ADI', label: 'Mumbai ⇄ Ahmedabad' },
];

type TabId = 'book' | 'pnr' | 'schedule';

export function HomeSearchBar() {
  const router = useRouter();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === 'dark';

  const {
    activeTab,
    setActiveTab,
    fromCode,
    setFromCode,
    toCode,
    setToCode,
    date,
    setDate,
    travelClass,
    setTravelClass,
    quota,
    setQuota,
    pnr,
    setPnr,
    trainNumber,
    setTrainNumber,
    swapStations,
  } = useSearchStore();

  const fromStation = STATIONS.find((s) => s.code === fromCode) ?? STATIONS[0];
  const toStation = STATIONS.find((s) => s.code === toCode) ?? STATIONS[1];
  const selectedClass = CLASSES.find((c) => c.code === travelClass) ?? CLASSES[0];
  const isTatkal = quota === 'Tatkal';

  const formatWeekday = (iso: string) => {
    try {
      const d = new Date(`${iso}T00:00:00Z`);
      return d.toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'UTC' });
    } catch {
      return '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'book') {
      router.push(
        `/search?from=${fromCode}&to=${toCode}&date=${date}&class=${travelClass}&quota=${quota}`
      );
      return;
    }
    if (activeTab === 'pnr') {
      const cleanPnr = pnr.replace(/-/g, '').trim() || '4829104821';
      router.push(`/pnr-command/${cleanPnr}`);
      return;
    }
    router.push(`/search?train=${encodeURIComponent(trainNumber.trim() || '12952')}`);
  };

  const applyRoute = (from: string, to: string) => {
    setFromCode(from);
    setToCode(to);
    setActiveTab('book');
  };

  const tabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'book', label: t.tabBookTrains, icon: <Train size={15} /> },
    { id: 'pnr', label: t.tabPnrStatus, icon: <Ticket size={15} /> },
    { id: 'schedule', label: t.tabTrainSchedule, icon: <CalendarDays size={15} /> },
  ];

  return (
    <div className="relative z-20">
      {/* Protruding Tabs matching Home_Page.png & Dark_Home_Page.png */}
      <div
        role="tablist"
        aria-label="Railway search modes"
        className="inline-flex items-center gap-1.5 pl-1 mb-[-1px]"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-[13.5px] font-semibold transition-colors cursor-pointer rounded-t-xl border-t border-x whitespace-nowrap ${
                active
                  ? isDark
                    ? 'bg-[#0E1A33]/95 text-[#F8FAFC] border-[#F5C451]/35'
                    : 'bg-[#0B2559] text-white border-transparent shadow-sm'
                  : isDark
                    ? 'text-slate-400 hover:text-slate-200 border-transparent'
                    : 'bg-white/85 text-[#435574] hover:text-[#0B2559] border-[#DCE5F2]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {active && (
                <span
                  className={`absolute bottom-0 left-3 right-3 h-[2px] rounded-full ${
                    isDark ? 'bg-[#F5C451]' : 'bg-[#EA580C]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Main Search Card */}
      <div
        className={`rounded-b-2xl rounded-tr-2xl transition-colors ${
          isDark
            ? 'glass-card border border-[#F5C451]/25'
            : 'bg-white border border-[#DCE5F2] shadow-[0_14px_40px_rgba(11,37,89,0.08)]'
        }`}
      >
        <form onSubmit={handleSubmit} className="p-4 sm:p-5">
          {activeTab === 'book' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 xl:grid-cols-[minmax(0,2.25fr)_minmax(145px,0.9fr)_minmax(155px,0.95fr)_minmax(155px,1fr)_auto] gap-2.5 items-stretch">
              {/* FROM + SWAP + TO */}
              <div className="md:col-span-2 lg:col-span-6 xl:col-span-1 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2 items-stretch">
                {/* FROM */}
                <div
                  className={`rounded-xl border px-3.5 py-2.5 flex flex-col justify-center transition-colors ${
                    isDark
                      ? 'bg-[#060D1F]/80 border-[#94C5FF]/20 focus-within:border-[#38BDF8]/70'
                      : 'bg-white border-[#DCE5F2] focus-within:border-[#1D5BFF]'
                  }`}
                >
                  <label
                    htmlFor="home-from-station"
                    className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)] whitespace-nowrap"
                  >
                    {t.fromLabel}
                  </label>
                  <div className="flex items-center gap-2 mt-0.5">
                    <select
                      id="home-from-station"
                      value={fromCode}
                      onChange={(e) => setFromCode(e.target.value)}
                      className="w-full bg-transparent text-[15px] font-bold outline-none cursor-pointer appearance-none truncate"
                    >
                      {STATIONS.map((s) => (
                        <option
                          key={s.code}
                          value={s.code}
                          className={isDark ? 'bg-[#0E1A33] text-white' : 'bg-white text-[#0B1F47]'}
                        >
                          {s.city} ({s.code})
                        </option>
                      ))}
                    </select>
                    <MapPin size={15} className="shrink-0 text-[var(--text-muted)]" />
                  </div>
                  <span className="block text-[11px] text-[var(--text-muted)] truncate">
                    {fromStation.code} · {fromStation.name}
                  </span>
                </div>

                {/* SWAP */}
                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={swapStations}
                    aria-label="Swap origin and destination stations"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer ${
                      isDark
                        ? 'bg-gradient-to-br from-[#FDE08D] to-[#E0A82E] text-[#060D1F] border-transparent shadow-md'
                        : 'bg-white text-[#EA580C] border-[#DCE5F2] shadow-xs hover:border-[#EA580C]/60'
                    }`}
                  >
                    <ArrowLeftRight size={14} />
                  </button>
                </div>

                {/* TO */}
                <div
                  className={`rounded-xl border px-3.5 py-2.5 flex flex-col justify-center transition-colors ${
                    isDark
                      ? 'bg-[#060D1F]/80 border-[#94C5FF]/20 focus-within:border-[#38BDF8]/70'
                      : 'bg-white border-[#DCE5F2] focus-within:border-[#1D5BFF]'
                  }`}
                >
                  <label
                    htmlFor="home-to-station"
                    className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)] whitespace-nowrap"
                  >
                    {t.toLabel}
                  </label>
                  <div className="flex items-center gap-2 mt-0.5">
                    <select
                      id="home-to-station"
                      value={toCode}
                      onChange={(e) => setToCode(e.target.value)}
                      className="w-full bg-transparent text-[15px] font-bold outline-none cursor-pointer appearance-none truncate"
                    >
                      {STATIONS.map((s) => (
                        <option
                          key={s.code}
                          value={s.code}
                          className={isDark ? 'bg-[#0E1A33] text-white' : 'bg-white text-[#0B1F47]'}
                        >
                          {s.city} ({s.code})
                        </option>
                      ))}
                    </select>
                    <MapPin size={15} className="shrink-0 text-[var(--text-muted)]" />
                  </div>
                  <span className="block text-[11px] text-[var(--text-muted)] truncate">
                    {toStation.code} · {toStation.name}
                  </span>
                </div>
              </div>

              {/* DATE */}
              <div
                className={`lg:col-span-3 xl:col-span-1 rounded-xl border px-3.5 py-2.5 flex flex-col justify-center transition-colors ${
                  isDark
                    ? 'bg-[#060D1F]/80 border-[#94C5FF]/20 focus-within:border-[#38BDF8]/70'
                    : 'bg-white border-[#DCE5F2] focus-within:border-[#1D5BFF]'
                }`}
              >
                <label
                  htmlFor="home-travel-date"
                  className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)] whitespace-nowrap"
                >
                  {t.dateLabel}
                </label>
                <input
                  id="home-travel-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={`w-full bg-transparent text-[14px] font-bold tabular-nums outline-none mt-0.5 ${
                    isDark ? '[color-scheme:dark]' : ''
                  }`}
                />
                <span className="block text-[11px] text-[var(--text-muted)] truncate">
                  {formatWeekday(date)}
                </span>
              </div>

              {/* CLASS */}
              <div
                className={`lg:col-span-3 xl:col-span-1 rounded-xl border px-3.5 py-2.5 flex flex-col justify-center transition-colors ${
                  isDark
                    ? 'bg-[#060D1F]/80 border-[#94C5FF]/20 focus-within:border-[#38BDF8]/70'
                    : 'bg-white border-[#DCE5F2] focus-within:border-[#1D5BFF]'
                }`}
              >
                <label
                  htmlFor="home-travel-class"
                  className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)] whitespace-nowrap"
                >
                  {t.classLabel}
                </label>
                <div className="flex items-center gap-1 mt-0.5">
                  <select
                    id="home-travel-class"
                    value={travelClass}
                    onChange={(e) => setTravelClass(e.target.value)}
                    className="w-full bg-transparent text-[14px] font-bold outline-none cursor-pointer appearance-none truncate"
                  >
                    {CLASSES.map((c) => (
                      <option
                        key={c.code}
                        value={c.code}
                        className={isDark ? 'bg-[#0E1A33] text-white' : 'bg-white text-[#0B1F47]'}
                      >
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="shrink-0 text-[var(--text-muted)]" />
                </div>
                <span className="block text-[11px] text-[var(--text-muted)] truncate">
                  {selectedClass.sub}
                </span>
              </div>

              {/* QUOTA MORPH SWITCH */}
              <div
                className={`lg:col-span-6 xl:col-span-1 rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2.5 transition-colors duration-200 ${
                  isTatkal
                    ? isDark
                      ? 'bg-[#F5C451]/12 border-[#F5C451]/55'
                      : 'bg-orange-50/90 border-[#EA580C]/50'
                    : isDark
                      ? 'bg-[#060D1F]/80 border-[#94C5FF]/20'
                      : 'bg-white border-[#DCE5F2]'
                }`}
              >
                <div className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)] whitespace-nowrap">
                    {t.quotaLabel}
                  </span>
                  <span
                    className={`block text-[14px] font-bold truncate ${
                      isTatkal
                        ? isDark
                          ? 'text-[#F5C451]'
                          : 'text-[#EA580C]'
                        : ''
                    }`}
                  >
                    {isTatkal ? t.tatkalLabel : t.generalLabel}
                  </span>
                  <span className="block text-[10px] text-[var(--text-muted)] truncate tabular-nums">
                    {isTatkal ? t.tatkalLockNote : t.generalOrTatkal}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isTatkal}
                  aria-label="Toggle Tatkal quota"
                  onClick={() => setQuota(isTatkal ? 'General' : 'Tatkal')}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${
                    isTatkal
                      ? 'bg-[#EA580C]'
                      : isDark
                        ? 'bg-slate-700'
                        : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                      isTatkal ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* SUBMIT CTA */}
              <button
                type="submit"
                className={`md:col-span-2 lg:col-span-6 xl:col-span-1 rounded-xl px-6 py-3.5 min-h-[56px] min-w-[164px] text-[14px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                  isDark
                    ? 'gold-gradient-btn'
                    : isTatkal
                      ? 'saffron-tatkal-btn'
                      : 'navy-btn'
                }`}
              >
                <Search size={16} className="shrink-0" />
                <span>{t.searchTrainsCta}</span>
              </button>
            </div>
          )}

          {activeTab === 'pnr' && (
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="home-pnr-input"
                  className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-1.5"
                >
                  {t.pnrNumberLabel}
                </label>
                <input
                  id="home-pnr-input"
                  type="text"
                  value={pnr}
                  onChange={(e) => setPnr(e.target.value)}
                  placeholder="e.g. 4829104821"
                  maxLength={12}
                  className={`w-full rounded-xl border px-4 h-[50px] text-[15px] font-mono font-semibold tabular-nums outline-none ${
                    isDark
                      ? 'bg-[#060D1F] border-[#94C5FF]/25 text-white focus:border-[#38BDF8]'
                      : 'bg-white border-[#DCE5F2] text-[#0B1F47] focus:border-[#1D5BFF]'
                  }`}
                />
              </div>
              <button
                type="submit"
                className={`h-[50px] px-7 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
                  isDark ? 'gold-gradient-btn' : 'navy-btn'
                }`}
              >
                <Search size={16} />
                {t.openPnrCommand}
              </button>
            </div>
          )}

          {activeTab === 'schedule' && (
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="home-train-schedule-input"
                  className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-1.5"
                >
                  {t.trainNumberOrName}
                </label>
                <input
                  id="home-train-schedule-input"
                  type="text"
                  value={trainNumber}
                  onChange={(e) => setTrainNumber(e.target.value)}
                  placeholder="e.g. 12952 or Mumbai Rajdhani"
                  className={`w-full rounded-xl border px-4 h-[50px] text-[15px] font-semibold outline-none ${
                    isDark
                      ? 'bg-[#060D1F] border-[#94C5FF]/25 text-white focus:border-[#38BDF8]'
                      : 'bg-white border-[#DCE5F2] text-[#0B1F47] focus:border-[#1D5BFF]'
                  }`}
                />
              </div>
              <button
                type="submit"
                className={`h-[50px] px-7 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
                  isDark ? 'gold-gradient-btn' : 'navy-btn'
                }`}
              >
                <Search size={16} />
                {t.viewSchedule}
              </button>
            </div>
          )}
        </form>

        {/* Popular Routes Strip */}
        <div
          className={`flex flex-wrap items-center gap-2.5 px-5 py-3 border-t text-xs ${
            isDark
              ? 'border-[#94C5FF]/15 bg-[#060D1F]/45 text-slate-300'
              : 'border-[#DCE5F2]/70 bg-[var(--bg-canvas)]/60 text-[#435574]'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#EA580C] dark:text-[#F5C451]">
            <Star size={13} className="fill-current" />
            {t.popularRoutes}
          </span>
          {POPULAR_ROUTES.map((route) => (
            <button
              key={`${route.from}-${route.to}`}
              type="button"
              onClick={() => applyRoute(route.from, route.to)}
              className={`px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                isDark
                  ? 'bg-white/5 hover:bg-[#F5C451]/15 hover:text-[#F5C451] border border-white/10'
                  : 'bg-white hover:bg-[#EDF2FA] border border-[#DCE5F2] text-[#0B2559]'
              }`}
            >
              {route.label}
            </button>
          ))}
          <span className="ml-auto hidden md:inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            <Zap size={12} />
            {t.zeroAddonsNote}
          </span>
        </div>
      </div>
    </div>
  );
}
