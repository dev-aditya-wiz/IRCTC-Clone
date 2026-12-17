'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Train, Ticket, CalendarDays, ArrowLeftRight, MapPin, Search, Zap, ChevronDown, Star } from 'lucide-react';
import { STATIONS } from '@/lib/mock-data';
import { useSearchStore } from '@/lib/store/search-store';
import { useTheme } from '@/context/ThemeContext';

const CLASSES = [
  { code: 'ALL', label: 'All Classes', sub: 'AC, CC, Sleeper' },
  { code: '1A', label: 'AC First Class (1A)', sub: 'Premium' },
  { code: '2A', label: 'AC 2 Tier (2A)', sub: 'Comfort' },
  { code: '3A', label: 'AC 3 Tier (3A)', sub: 'Popular' },
  { code: 'CC', label: 'AC Chair Car (CC)', sub: 'Day trains' },
  { code: 'SL', label: 'Sleeper (SL)', sub: 'Economy' },
];

const POPULAR_ROUTES = [
  { from: 'NDLS', to: 'MMCT', label: 'New Delhi ⇄ Mumbai' },
  { from: 'NDLS', to: 'BSB', label: 'Delhi ⇄ Varanasi' },
  { from: 'MMCT', to: 'ADI', label: 'Mumbai ⇄ Ahmedabad' },
];

type TabId = 'book' | 'pnr' | 'schedule';

export function PremiumSearchWidget() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const {
    activeTab, setActiveTab,
    fromCode, setFromCode,
    toCode, setToCode,
    date, setDate,
    travelClass, setTravelClass,
    quota, setQuota,
    pnr, setPnr,
    trainNumber, setTrainNumber,
    swapStations,
  } = useSearchStore();

  const fromStation = STATIONS.find((s) => s.code === fromCode);
  const toStation = STATIONS.find((s) => s.code === toCode);
  const selectedClass = CLASSES.find((c) => c.code === travelClass) || CLASSES[0];

  const formatWeekday = (iso: string) => {
    try {
      const d = new Date(iso + 'T00:00:00');
      return d.toLocaleDateString('en-IN', { weekday: 'long' });
    } catch { return ''; }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'book') {
      router.push(`/search?from=${fromCode}&to=${toCode}&date=${date}&class=${travelClass}&quota=${quota}`);
    } else if (activeTab === 'pnr') {
      router.push(`/pnr-command/${pnr.replace(/-/g, '') || '4829104821'}`);
    } else {
      router.push(`/search?train=${trainNumber || '12952'}`);
    }
  };

  const applyPopularRoute = (from: string, to: string) => {
    setFromCode(from);
    setToCode(to);
    setActiveTab('book');
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'book', label: 'Book Trains', icon: <Train size={16} /> },
    { id: 'pnr', label: 'PNR Status', icon: <Ticket size={16} /> },
    { id: 'schedule', label: 'Train Schedule', icon: <CalendarDays size={16} /> },
  ];

  return (
    <div
      className={`rounded-[22px] overflow-hidden transition-all duration-300 ${
        isDark
          ? 'bg-[#131C31]/95 backdrop-blur-xl border border-[#E8C166]/25 shadow-[0_20px_60px_rgba(0,0,0,0.5)]'
          : 'bg-white border border-slate-200/90 shadow-[0_16px_48px_rgba(15,30,61,0.08)]'
      }`}
    >
      {/* Tabs */}
      <div
        className={`flex items-center gap-1.5 px-4 sm:px-6 pt-4 pb-0 ${
          isDark ? 'border-b border-[#E8C166]/15' : 'border-b border-slate-100'
        }`}
        role="tablist"
        aria-label="Search types"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-t-xl text-[14px] font-semibold transition-all duration-200 ${
                isActive
                  ? isDark
                    ? 'bg-gradient-to-b from-[#E8C166] to-[#D4A338] text-[#0B1120] shadow-[0_-2px_12px_rgba(232,193,102,0.3)]'
                    : 'bg-[#0F1E3D] text-white shadow-[0_4px_12px_rgba(15,30,61,0.25)]'
                  : isDark
                    ? 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    : 'text-slate-500 hover:text-[#0F1E3D] hover:bg-slate-50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <form onSubmit={handleSearch} className="p-5 sm:p-7">
        {activeTab === 'book' && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
              {/* FROM */}
              <div className="lg:col-span-3 flex flex-col">
                <label htmlFor="from-station" className={`text-[11px] font-bold tracking-[0.14em] uppercase mb-1.5 ${isDark ? 'text-[#E8C166]/90' : 'text-slate-500'}`}>
                  From Station
                </label>
                <div
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 h-[52px] transition-all ${
                    isDark
                      ? 'bg-[#0F172A] border-[#E8C166]/20 focus-within:border-[#E8C166]/60'
                      : 'bg-white border-slate-200 focus-within:border-[#0F1E3D]/40 focus-within:shadow-[0_0_0_3px_rgba(15,30,61,0.08)]'
                  }`}
                >
                  <MapPin size={18} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
                  <div className="flex-1 min-w-0">
                    <select
                      id="from-station"
                      value={fromCode}
                      onChange={(e) => setFromCode(e.target.value)}
                      className={`w-full bg-transparent text-[14px] font-bold outline-none cursor-pointer appearance-none truncate ${isDark ? 'text-white' : 'text-[#0F1E3D]'}`}
                    >
                      {STATIONS.map((s) => (
                        <option key={s.code} value={s.code} className={isDark ? 'bg-[#0F172A] text-white' : 'bg-white text-slate-900'}>
                          {s.name} ({s.code})
                        </option>
                      ))}
                    </select>
                    <span className={`block text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>
                      {fromStation?.code} • {fromStation?.city}
                    </span>
                  </div>
                </div>
              </div>

              {/* SWAP */}
              <div className="lg:col-span-1 flex items-center justify-center pb-0.5">
                <button
                  type="button"
                  onClick={swapStations}
                  aria-label="Swap stations"
                  className={`flex h-[42px] w-[42px] items-center justify-center rounded-full border transition-all duration-300 hover:rotate-180 active:scale-95 ${
                    isDark
                      ? 'bg-gradient-to-br from-[#F3D58D] to-[#D4A338] text-[#0B1120] border-transparent shadow-[0_4px_16px_rgba(232,193,102,0.4)]'
                      : 'bg-white text-[#D97706] border-slate-200 shadow-sm hover:border-[#D97706]/40 hover:shadow-md'
                  }`}
                >
                  <ArrowLeftRight size={16} />
                </button>
              </div>

              {/* TO */}
              <div className="lg:col-span-3 flex flex-col">
                <label htmlFor="to-station" className={`text-[11px] font-bold tracking-[0.14em] uppercase mb-1.5 ${isDark ? 'text-[#E8C166]/90' : 'text-slate-500'}`}>
                  To Station
                </label>
                <div
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 h-[52px] transition-all ${
                    isDark
                      ? 'bg-[#0F172A] border-[#E8C166]/20 focus-within:border-[#E8C166]/60'
                      : 'bg-white border-slate-200 focus-within:border-[#0F1E3D]/40 focus-within:shadow-[0_0_0_3px_rgba(15,30,61,0.08)]'
                  }`}
                >
                  <MapPin size={18} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
                  <div className="flex-1 min-w-0">
                    <select
                      id="to-station"
                      value={toCode}
                      onChange={(e) => setToCode(e.target.value)}
                      className={`w-full bg-transparent text-[14px] font-bold outline-none cursor-pointer appearance-none truncate ${isDark ? 'text-white' : 'text-[#0F1E3D]'}`}
                    >
                      {STATIONS.map((s) => (
                        <option key={s.code} value={s.code} className={isDark ? 'bg-[#0F172A] text-white' : 'bg-white text-slate-900'}>
                          {s.name} ({s.code})
                        </option>
                      ))}
                    </select>
                    <span className={`block text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>
                      {toStation?.code} • {toStation?.city}
                    </span>
                  </div>
                </div>
              </div>

              {/* DATE */}
              <div className="lg:col-span-2 flex flex-col">
                <label htmlFor="travel-date" className={`text-[11px] font-bold tracking-[0.14em] uppercase mb-1.5 ${isDark ? 'text-[#E8C166]/90' : 'text-slate-500'}`}>
                  Date of Journey
                </label>
                <div
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 h-[52px] transition-all ${
                    isDark
                      ? 'bg-[#0F172A] border-[#E8C166]/20 focus-within:border-[#E8C166]/60'
                      : 'bg-white border-slate-200 focus-within:border-[#0F1E3D]/40 focus-within:shadow-[0_0_0_3px_rgba(15,30,61,0.08)]'
                  }`}
                >
                  <CalendarDays size={18} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
                  <div className="flex-1 min-w-0">
                    <input
                      id="travel-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={`w-full bg-transparent text-[13px] font-bold outline-none ${isDark ? 'text-white [color-scheme:dark]' : 'text-[#0F1E3D]'}`}
                    />
                    <span className={`block text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>
                      {formatWeekday(date)}
                    </span>
                  </div>
                </div>
              </div>

              {/* CLASS */}
              <div className="lg:col-span-2 flex flex-col">
                <label htmlFor="travel-class" className={`text-[11px] font-bold tracking-[0.14em] uppercase mb-1.5 ${isDark ? 'text-[#E8C166]/90' : 'text-slate-500'}`}>
                  Class
                </label>
                <div
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 h-[52px] transition-all ${
                    isDark
                      ? 'bg-[#0F172A] border-[#E8C166]/20 focus-within:border-[#E8C166]/60'
                      : 'bg-white border-slate-200 focus-within:border-[#0F1E3D]/40 focus-within:shadow-[0_0_0_3px_rgba(15,30,61,0.08)]'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <select
                      id="travel-class"
                      value={travelClass}
                      onChange={(e) => setTravelClass(e.target.value)}
                      className={`w-full bg-transparent text-[14px] font-bold outline-none cursor-pointer appearance-none truncate ${isDark ? 'text-white' : 'text-[#0F1E3D]'}`}
                    >
                      {CLASSES.map((c) => (
                        <option key={c.code} value={c.code} className={isDark ? 'bg-[#0F172A] text-white' : 'bg-white text-slate-900'}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <span className={`block text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>
                      {selectedClass.sub}
                    </span>
                  </div>
                  <ChevronDown size={14} className={isDark ? 'text-slate-400' : 'text-slate-400'} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 items-end pt-1">
              {/* QUOTA */}
              <div className="lg:col-span-4 flex flex-col">
                <span className={`text-[11px] font-bold tracking-[0.14em] uppercase mb-1.5 ${isDark ? 'text-[#E8C166]/90' : 'text-slate-500'}`}>
                  Quota
                </span>
                <div
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 h-[52px] ${
                    isDark ? 'bg-[#0F172A] border-[#E8C166]/20' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <span className={`block text-[13px] font-bold truncate ${isDark ? 'text-white' : 'text-[#0B2559]'}`}>
                      {quota}
                    </span>
                    <span className={`block text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>
                      General / Tatkal
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={quota === 'Tatkal'}
                    aria-label="Toggle Tatkal quota"
                    onClick={() => setQuota(quota === 'General' ? 'Tatkal' : 'General')}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300 cursor-pointer ${
                      quota === 'Tatkal' ? 'bg-[#EA580C]' : isDark ? 'bg-slate-700' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 ${
                        quota === 'Tatkal' ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <div className="lg:col-span-8 flex flex-col">
                <button
                  type="submit"
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-8 h-[52px] text-[16px] font-bold transition-all duration-200 shadow-md ${
                    isDark ? 'gold-gradient-btn' : 'navy-btn'
                  }`}
                >
                  <Search size={20} />
                  Search Trains Across Indian Railways
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pnr' && (
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 block">
              <label htmlFor="pnr-input" className={`block text-[11px] font-bold tracking-[0.14em] uppercase mb-1.5 ${isDark ? 'text-[#E8C166]/90' : 'text-slate-500'}`}>
                PNR Number
              </label>
              <input
                id="pnr-input"
                type="text"
                value={pnr}
                onChange={(e) => setPnr(e.target.value)}
                placeholder="e.g. 482-9104821"
                maxLength={11}
                className={`w-full rounded-xl border px-4 h-[52px] text-[16px] font-bold tabular tracking-wider outline-none transition-all ${
                  isDark
                    ? 'bg-[#0F172A] border-[#E8C166]/20 text-white placeholder:text-slate-500 focus:border-[#E8C166]/60'
                    : 'bg-white border-slate-200 text-[#0F1E3D] placeholder:text-slate-400 focus:border-[#0F1E3D]/40 focus:shadow-[0_0_0_3px_rgba(15,30,61,0.08)]'
                }`}
              />
            </div>
            <button
              type="submit"
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-8 h-[52px] text-[15px] font-bold transition-all ${
                isDark ? 'gold-gradient-btn' : 'navy-btn'
              }`}
            >
              <Search size={18} />
              Check Status
            </button>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 block">
              <label htmlFor="train-number-input" className={`block text-[11px] font-bold tracking-[0.14em] uppercase mb-1.5 ${isDark ? 'text-[#E8C166]/90' : 'text-slate-500'}`}>
                Train Number / Name
              </label>
              <input
                id="train-number-input"
                type="text"
                value={trainNumber}
                onChange={(e) => setTrainNumber(e.target.value)}
                placeholder="e.g. 12952 or Mumbai Rajdhani"
                className={`w-full rounded-xl border px-4 h-[52px] text-[15px] font-semibold outline-none transition-all ${
                  isDark
                    ? 'bg-[#0F172A] border-[#E8C166]/20 text-white placeholder:text-slate-500 focus:border-[#E8C166]/60'
                    : 'bg-white border-slate-200 text-[#0F1E3D] placeholder:text-slate-400 focus:border-[#0F1E3D]/40 focus:shadow-[0_0_0_3px_rgba(15,30,61,0.08)]'
                }`}
              />
            </div>
            <button
              type="submit"
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-8 h-[52px] text-[15px] font-bold transition-all ${
                isDark ? 'gold-gradient-btn' : 'navy-btn'
              }`}
            >
              <Search size={18} />
              View Schedule
            </button>
          </div>
        )}
      </form>

      {/* Popular Routes Strip */}
      <div
        className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3.5 border-t ${
          isDark ? 'border-[#E8C166]/12 bg-[#0F172A]/50' : 'border-slate-100 bg-slate-50/60'
        }`}
      >
        <span className={`inline-flex items-center gap-1.5 text-[12px] font-bold ${isDark ? 'text-[#E8C166]' : 'text-[#92400E]'}`}>
          <Star size={13} className="fill-amber-500 text-amber-500" />
          Popular Routes:
        </span>
        {POPULAR_ROUTES.map((route) => (
          <button
            key={`${route.from}-${route.to}`}
            onClick={() => applyPopularRoute(route.from, route.to)}
            className={`text-[12px] font-medium px-3 py-1 rounded-full transition-all hover:scale-[1.03] active:scale-95 ${
              isDark
                ? 'text-slate-300 bg-white/5 hover:bg-[#E8C166]/15 hover:text-[#E8C166] border border-white/10 hover:border-[#E8C166]/30'
                : 'text-slate-600 bg-white hover:text-[#0F1E3D] border border-slate-200 hover:border-slate-300 hover:shadow-sm'
            }`}
          >
            {route.label}
          </button>
        ))}
        <span className={`ml-auto hidden sm:inline-flex items-center gap-1 text-[11px] font-medium ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
          <Zap size={12} />
          Tatkal opens 10:00 AM
        </span>
      </div>
    </div>
  );
}
