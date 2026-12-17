'use client';

import { Barcode, Clock, Ticket as TicketIcon, MapPin, AlertCircle, TrendingUp } from 'lucide-react';
import { MOCK_PNR_INFO } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { PremiumNavbar } from '@/components/ui/PremiumNavbar';

export default function PNRCommandPage() {
  const pnr = MOCK_PNR_INFO;

  const pnrRoute = [
    { station: 'New Delhi', code: '(NDLS)', time: 'Dep 16:55', note: 'Passed (On Time)' },
    { station: 'Kota Jn', code: '(KOTA)', time: 'Dep 21:30', note: 'Passed (On Time)' },
    { station: 'Ratlam Jn', code: '(RTM)', time: 'Dep 00:55', note: 'Passed (On Time)' },
    { station: 'Vadodara Jn', code: '(BRC)', time: 'Arr 03:45', note: 'Crossed (03:58)' },
    { station: 'Current Location', code: 'Near Bharuch Jn', time: 'Next: Surat in 42 mins', note: 'Current Speed: 114 km/h' },
    { station: 'Surat', code: '(ST)', time: 'ETA 14:54 · Platform 4', note: '5 Min Halt' },
    { station: 'Borivali', code: '(BVI)', time: 'ETA 18:15', note: 'Scheduled' },
    { station: 'Mumbai Central', code: '(MMCT)', time: 'ETA 18:55', note: 'Destination' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F7FC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors">
      <PremiumNavbar />

      <div className="mx-auto max-w-7xl px-4 py-8 pt-28">
        <div className="mb-5">
          <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#0B1F47] dark:text-[#F8FAFC]">
            PNR Status &amp; Live Journey
          </h1>
          <p className="mt-1 text-sm text-[#435574] dark:text-slate-400">
            Real-time coach position, platform wayfinding, and live running status
          </p>
        </div>
        {/* Quick Info Row */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-500/30">
              <Barcode size={24} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">PNR Number</p>
              <p className="text-xl font-mono font-bold text-slate-900 dark:text-white">{pnr.pnr}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-900/20 dark:text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" /> CONFIRMED
          </div>
        </div>

        {/* Quick Info Row - Status + Train Details */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
            <div className="flex items-center gap-2">
              <TicketIcon size={20} className="text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Train</p>
                <p className="text-base font-semibold text-slate-900 dark:text-white">{pnr.trainNumber} · {pnr.trainName}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
            <div className="flex items-center gap-2">
              <Clock size={20} className="text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Coach / Berth</p>
                <p className="text-base font-semibold text-slate-900 dark:text-white">{pnr.coach} · {pnr.berth} · {pnr.berthType}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
            <div className="flex items-center gap-2">
              <MapPin size={20} className="text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Platform</p>
                <p className="text-base font-semibold text-slate-900 dark:text-white">{pnr.platform}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
            <div className="flex items-center gap-2">
              <AlertCircle size={20} className="text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</p>
                <p className="text-base font-semibold text-slate-900 dark:text-white">{pnr.runningStatus}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Route Timeline */}
          <section className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Clock size={16} className="text-emerald-600 dark:text-emerald-400" /> LIVE ROUTE TIMELINE
            </h2>
            <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 dark:border-slate-700 dark:bg-[#0B1120]/40">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Crossed Vadodara Jn · On Time · Next Halt Surat in 42 mins
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Current Speed: {pnr.currentSpeed} · 82 km to Surat</div>
            </div>

            <div className="mt-6 relative">
              <div className="absolute left-3 top-0 bottom-0 w-px bg-slate-200 dark:bg-slate-700" />
              {pnrRoute.map((stop, i) => {
                const isCurrent = i === 4;
                const isPast = i < 4;
                return (
                  <div key={stop.station} className="relative pl-10 pb-6 last:pb-0">
                    <div className="absolute left-0 -top-1 h-3 w-3 rounded-full border-2 transition">
                      {isCurrent
                        ? <span className="bg-emerald-500 border-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.3)]" />
                        : isPast
                          ? <span className="bg-emerald-100 border-emerald-400" />
                          : <span className="bg-[#131C31] border-slate-600" />}
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900 dark:text-white">{stop.station} {stop.code}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{stop.time}</span>
                      </div>
                      <span className="ml-auto text-xs font-medium">
                        {isPast ? 'Passed (On Time)' : isCurrent ? 'Current Location' : 'Scheduled'}
                      </span>
                    </div>
                    <div className={cn('text-xs text-slate-500 dark:text-slate-400 mt-0.5', isCurrent && 'text-emerald-600 dark:text-emerald-400 font-semibold')}>
                      {stop.note}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right Column */}
          <div className="flex flex-col gap-8">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">COACH POSITION & PLATFORM WAYFINDING</h2>
              <div className="relative h-24 overflow-x-auto no-scrollbar py-2">
                <div className="flex items-center gap-1 min-w-full">
                  {['ENGINE', 'A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6'].map((coach, i) => (
                    <div key={coach} className={`flex flex-col items-center gap-1.5 min-w-[110px] ${i === 7 ? 'opacity-100 scale-105 z-10' : 'opacity-40 scale-90'}`}>
                      <div className="w-24 h-12 rounded border-2 shadow transition">
                        {i === 7 ? (
                          <div className="w-full h-full rounded border border-[#E8C166] bg-[#E8C166] flex items-center justify-center text-[10px] font-bold text-[#0B1120]">
                            YOUR COACH · B4
                          </div>
                        ) : (
                          <div className="w-full h-full rounded bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-semibold text-slate-500 dark:text-slate-300 opacity-60">
                            {coach}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}