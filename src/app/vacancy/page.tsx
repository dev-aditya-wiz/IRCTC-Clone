'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Ticket as TicketIcon, Search, Train, Info, ArrowLeft, ArrowLeftRight } from 'lucide-react';
import { generateCoachB4Berths, COACH_VACANCIES, STATIONS, MOCK_TRAINS } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { PremiumNavbar } from '@/components/ui/PremiumNavbar';

export default function VacancyPage() {
  const berths = generateCoachB4Berths();
  const [selectedCoach, setSelectedCoach] = useState('B4');
  const [selectedBerth, setSelectedBerth] = useState(19);

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors selection:bg-[#E8C166] selection:text-black">
      <PremiumNavbar />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-32 pb-12">
        {/* Breadcrumb & Header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-[#E8C166]/60 mb-2">
              <Link href="/" className="hover:text-blue-600 dark:hover:text-[#E8C166]">Home</Link>
              <span>/</span>
              <span>Live Vacancy</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Live Chart Vacancy <span className="text-slate-400 font-normal">&</span> Vacant Berth Explorer
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            CHART PREPARED
          </div>
        </div>

        {/* Train Summary Card */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Train size={24} />
              </div>
              <div>
                <h2 className="font-bold text-lg">12952 • Mumbai Rajdhani Express</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">New Delhi (NDLS) → Mumbai Central (MMCT) • 16:55 Departure</p>
              </div>
            </div>

            <div className="flex flex-1 max-w-lg items-center gap-3">
              <div className="flex-1 flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Boarding</span>
                <div className="border border-slate-200 dark:border-[#E8C166]/20 rounded-xl px-3 py-2 bg-slate-50 dark:bg-[#0F172A] font-bold text-sm">
                  Vadodara (BRC)
                </div>
              </div>
              <div className="pt-5">
                <ArrowLeftRight size={16} className="text-slate-300" />
              </div>
              <div className="flex-1 flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Destination</span>
                <div className="border border-slate-200 dark:border-[#E8C166]/20 rounded-xl px-3 py-2 bg-slate-50 dark:bg-[#0F172A] font-bold text-sm">
                  Mumbai (MMCT)
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Class</span>
              <div className="flex bg-slate-100 dark:bg-[#0F172A] p-1 rounded-xl border border-slate-200 dark:border-[#E8C166]/20">
                {['3A', '2A', '1A'].map((c) => (
                  <button
                    key={c}
                    className={cn(
                      "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                      c === '3A' ? "bg-white dark:bg-[#E8C166] text-blue-600 dark:text-black shadow-sm" : "text-slate-500"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-6 text-[11px] font-bold tracking-tight pt-5 border-t border-slate-100 dark:border-white/5">
             <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500" /> VACANT (BRC TO MMCT): <span className="text-emerald-500">8 BERTHS</span></div>
             <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-amber-500" /> PARTIAL ROUTE VACANCY: <span className="text-amber-500">14 BERTHS</span></div>
             <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-slate-400" /> OCCUPIED: <span className="text-slate-400">50 BERTHS</span></div>
             <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-[#E8C166]" /> SELECTED BERTH: <span className="text-blue-600 dark:text-[#E8C166]">BERTH 19</span></div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left: Coach List */}
          <div className="lg:col-span-3 space-y-4 lg:sticky lg:top-32">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
              <h2 className="text-[13px] font-bold uppercase tracking-wider text-slate-500 mb-4">3A Coaches (28 Vacant)</h2>
              <div className="space-y-2">
                {COACH_VACANCIES.map((c) => {
                  const isActive = c.coachId === selectedCoach;
                  return (
                    <button
                      key={c.coachId}
                      onClick={() => setSelectedCoach(c.coachId)}
                      className={cn(
                        "w-full flex items-center justify-between p-3 rounded-xl border transition-all duration-200",
                        isActive
                          ? "bg-blue-50 border-blue-200 dark:bg-[#E8C166]/10 dark:border-[#E8C166]/40"
                          : "bg-white border-slate-100 hover:border-slate-200 dark:bg-transparent dark:border-white/5 dark:hover:border-[#E8C166]/20"
                      )}
                    >
                      <span className={cn("font-bold", isActive ? "text-blue-700 dark:text-[#E8C166]" : "text-slate-700 dark:text-slate-300")}>{c.coachId}</span>
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full",
                        c.vacantCount > 0 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400" : "bg-slate-100 text-slate-400"
                      )}>
                        {c.vacantCount} vacant
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/5 text-[10px] text-slate-400">
                Last updated: 1 min ago • Auto-sync on
              </div>
            </div>
          </div>

          {/* Right: Berth Map */}
          <div className="lg:col-span-9 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-display text-xl font-bold tracking-tight">Coach {selectedCoach} • Top-Down Interactive Berth Map</h2>
                <div className="flex gap-2">
                   <button className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-bold bg-slate-50 dark:bg-white/5">Vector Map</button>
                   <button className="px-3 py-1.5 rounded-lg border border-transparent text-xs font-bold text-slate-400">List View</button>
                </div>
              </div>

              {/* Coach SVG Illustration Container */}
              <div className="relative bg-slate-50 dark:bg-[#0B1120]/40 rounded-3xl p-8 border border-dashed border-slate-200 dark:border-white/5 overflow-x-auto">
                <div className="min-w-[800px] flex gap-1 items-start">
                  {/* Toilets End */}
                  <div className="w-16 h-[200px] flex flex-col justify-between py-12 border-r border-slate-200 dark:border-white/10 text-[9px] font-bold text-slate-400 uppercase tracking-tighter text-center">
                    <span>Toilet</span>
                    <span>Vestibule</span>
                    <span>Toilet</span>
                  </div>

                  {/* Berth Bays */}
                  <div className="flex-1 grid grid-cols-4 gap-4 px-4">
                    {berths.slice(0, 32).map((b) => (
                      <button
                        key={b.berthNumber}
                        onClick={() => b.status !== 'occupied' && setSelectedBerth(b.berthNumber)}
                        className={cn(
                          "relative group h-[44px] rounded-lg border text-[10px] font-bold transition-all duration-200 flex flex-col items-center justify-center gap-0.5",
                          b.berthNumber === selectedBerth
                            ? "bg-blue-600 border-blue-700 text-white shadow-lg shadow-blue-500/20 scale-105 z-10 dark:bg-[#E8C166] dark:border-[#E8C166] dark:text-black"
                            : b.status === 'vacant'
                              ? "bg-emerald-500 border-emerald-600 text-white hover:scale-105"
                              : b.status === 'partial'
                                ? "bg-amber-500 border-amber-600 text-white hover:scale-105"
                                : "bg-white border-slate-200 text-slate-400 opacity-40 cursor-not-allowed dark:bg-white/5 dark:border-white/10"
                        )}
                      >
                        <span>{b.berthNumber}</span>
                        <span className="opacity-70 text-[8px] tracking-tight">{b.type}</span>
                      </button>
                    ))}
                  </div>

                  {/* Toilets Other End */}
                  <div className="w-16 h-[200px] flex flex-col justify-between py-12 border-l border-slate-200 dark:border-white/10 text-[9px] font-bold text-slate-400 uppercase tracking-tighter text-center">
                    <span>Toilet</span>
                    <span>Vestibule</span>
                    <span>Toilet</span>
                  </div>
                </div>
              </div>

              {/* Selection Popover - Aligned at Bottom */}
              <div className="mt-8 p-5 bg-gradient-to-r from-blue-600 to-blue-700 dark:from-[#E8C166] dark:to-[#D4A338] rounded-2xl shadow-xl shadow-blue-500/20 dark:shadow-[#E8C166]/10 flex items-center justify-between transition-all duration-500">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white dark:text-black">
                    <TicketIcon size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white dark:text-black leading-tight">Berth {selectedBerth} • Lower Berth (LB)</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-white/80 dark:text-black/70 text-xs font-medium uppercase tracking-wider">✓ Vacant: BRC to MMCT</span>
                      <span className="w-1 h-1 rounded-full bg-white/40 dark:bg-black/40" />
                      <span className="text-white dark:text-black font-black tabular tracking-tight">₹1,140</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="hidden md:block text-[10px] font-bold text-white/60 dark:text-black/50 uppercase tracking-widest text-right leading-none">
                    Boarding at<br/>22:35 Today
                  </span>
                  <button className="bg-white dark:bg-black text-blue-600 dark:text-[#E8C166] px-6 py-3 rounded-xl font-bold text-sm shadow-lg hover:scale-105 active:scale-95 transition-all">
                    Book Instant Ticket →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
