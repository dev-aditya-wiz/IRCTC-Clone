'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Activity,
  Bell,
  Building2,
  CalendarPlus,
  Check,
  Clock,
  LayoutGrid,
  Map as MapIcon,
  Navigation,
  QrCode,
  Radio,
  Search,
  Sun,
  TrainFront,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';

import { IrctcLogo } from '@/components/IrctcLogo';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { BoardingPassModal } from '@/components/pnr/BoardingPassModal';
import { CoachPositionWayfinding } from '@/components/pnr/CoachPositionWayfinding';
import { ECateringSection } from '@/components/pnr/ECateringSection';
import { useTheme } from '@/context/ThemeContext';
import {
  LIVE_TIMELINE_STOPS,
  buildBoardingPassIcs,
  getPnrCommandDetails,
} from '@/lib/pnr-command-data';
import { cn } from '@/lib/utils';

type CommandTab = 'tracking' | 'coach' | 'catering' | 'amenities' | 'platform';

export default function PnrCommandPage() {
  const params = useParams<{ pnr: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const rawPnrParam = typeof params?.pnr === 'string' ? params.pnr : '4829104821';
  const details = useMemo(() => getPnrCommandDetails(rawPnrParam), [rawPnrParam]);

  const [searchInput, setSearchInput] = useState<string>('');
  const [activeTab, setActiveTab] = useState<CommandTab>('tracking');
  const [qrModalOpen, setQrModalOpen] = useState<boolean>(false);

  const handleUniversalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchInput.trim();
    if (!cleaned) return;
    const digitsOnly = cleaned.replace(/[-\s]/g, '');
    if (/^\d{10}$/.test(digitsOnly)) {
      router.push(`/pnr-command/${digitsOnly}`);
      return;
    }
    router.push(`/search?q=${encodeURIComponent(cleaned)}`);
  };

  const handleTabSelect = (tab: CommandTab) => {
    setActiveTab(tab);
    const scrollBehavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    if (tab === 'coach' || tab === 'platform') {
      document.getElementById('coach-wayfinding-section')?.scrollIntoView({
        behavior: scrollBehavior,
        block: 'center',
      });
    } else if (tab === 'catering') {
      document.getElementById('ecatering-section')?.scrollIntoView({
        behavior: scrollBehavior,
        block: 'center',
      });
    } else if (tab === 'amenities') {
      router.push('/station-hub?station=ST');
    } else if (tab === 'tracking') {
      document.getElementById('live-timeline-section')?.scrollIntoView({
        behavior: scrollBehavior,
        block: 'start',
      });
    }
  };

  const handleDownloadIcs = () => {
    const icsBody = buildBoardingPassIcs(details);
    const blob = new Blob([icsBody], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IRCTC-BoardingPass-${details.rawPnr}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Calendar Boarding Pass (.ics) downloaded', {
      description: `Added Train ${details.trainNumber} (${details.coach} • Berth ${details.berth}) to your offline calendar.`,
    });
  };

  const NAV_TABS: Array<{
    id: CommandTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'tracking', label: 'Live Tracking', icon: <Navigation size={15} /> },
    { id: 'coach', label: 'Coach Layout', icon: <LayoutGrid size={15} /> },
    { id: 'catering', label: 'E-Catering', icon: <UtensilsCrossed size={15} /> },
    { id: 'amenities', label: 'Station Amenities', icon: <Building2 size={15} /> },
    { id: 'platform', label: 'Platform Map', icon: <MapIcon size={15} /> },
  ];

  return (
    <div
      className={cn(
        'min-h-screen transition-colors duration-200',
        isDark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#FAF9F6] text-[#0F1E3D]'
      )}
    >
      <Toaster richColors position="top-right" theme={isDark ? 'dark' : 'light'} />

      {/* =====================================================================
          TOP HEADER BAR (Matches Food_Service.png + Dual-Theme Support)
         ===================================================================== */}
      <header
        className={cn(
          'sticky top-0 z-40 border-b backdrop-blur-xl transition-colors',
          isDark
            ? 'bg-[#0B1120]/90 border-[#E8C166]/20'
            : 'bg-white/95 border-[#E5E7EB]'
        )}
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Left: IRCTC LIVE | Smart PNR Command Center */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/"
              aria-label="IRCTC Home"
              className="flex items-center gap-2.5"
            >
              <IrctcLogo iconSize={32} showText={false} />
              <div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      'font-extrabold text-[15px] tracking-tight',
                      isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                    )}
                  >
                    IRCTC
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider border',
                      isDark
                        ? 'bg-[#E8C166]/15 border-[#E8C166]/35 text-[#E8C166]'
                        : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                    )}
                  >
                    <Activity size={10} className="animate-pulse-dot" />
                    LIVE
                  </span>
                </div>
                <p
                  className={cn(
                    'text-[10.5px] font-medium leading-none mt-0.5',
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  )}
                >
                  Smart PNR Command Center
                </p>
              </div>
            </Link>
          </div>

          {/* Universal PNR / Train Search Bar */}
          <form
            onSubmit={handleUniversalSearch}
            className="hidden md:flex flex-1 max-w-[260px] lg:max-w-xs"
          >
            <div className="relative w-full">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search Train, PNR, or Station..."
                aria-label="Search Train, PNR, or Station"
                className={cn(
                  'w-full rounded-lg border pl-8.5 pr-3 py-1.5 text-xs font-medium transition-colors focus:outline-none',
                  isDark
                    ? 'bg-[#131C31] border-[#E8C166]/20 text-slate-100 placeholder:text-slate-500 focus:border-[#E8C166]'
                    : 'bg-[#F8FAFC] border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-[#4F46E5] focus:bg-white'
                )}
              />
            </div>
          </form>

          {/* Center: 5 Icon Navigation Tabs */}
          <nav
            aria-label="PNR Command Center tabs"
            className="hidden xl:flex items-center gap-1 h-full"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabSelect(tab.id)}
                  className={cn(
                    'h-full px-3 flex flex-col items-center justify-center gap-1 border-b-2 text-[11px] transition-colors cursor-pointer whitespace-nowrap',
                    isActive
                      ? isDark
                        ? 'border-[#E8C166] text-[#E8C166] font-bold bg-[#E8C166]/5'
                        : 'border-[#4F46E5] text-[#4F46E5] font-bold bg-indigo-50/50'
                      : isDark
                        ? 'border-transparent text-slate-300 hover:text-[#E8C166] font-medium'
                        : 'border-transparent text-slate-600 hover:text-[#0F1E3D] font-medium'
                  )}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Bell + Weather Pill + ThemeToggle + User Pill */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Live journey alerts"
              onClick={() =>
                toast.info(`Train ${details.trainNumber} is running On Time at ${details.speedKmh} km/h`, {
                  description: `Next Halt: ${details.nextHalt} at ${details.nextHaltEta} (${details.platform})`,
                })
              }
              className={cn(
                'relative flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer',
                isDark
                  ? 'border-[#E8C166]/25 bg-[#131C31] text-slate-300 hover:text-[#E8C166]'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              )}
            >
              <Bell size={14} />
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-rose-500" />
            </button>

            {/* Weather Pill */}
            <div
              className={cn(
                'hidden sm:flex items-center gap-2 rounded-lg border px-2.5 py-1 text-left',
                isDark
                  ? 'bg-[#131C31]/90 border-[#E8C166]/20'
                  : 'bg-[#FAF9F6] border-slate-200'
              )}
            >
              <Sun
                size={15}
                className={isDark ? 'text-[#E8C166]' : 'text-amber-500'}
              />
              <div className="leading-none">
                <p
                  className={cn(
                    'text-[11px] font-bold font-mono-num tabular-nums',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  Surat • 28°C
                </p>
                <p className={cn('text-[9.5px] mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                  Sunny
                </p>
              </div>
            </div>

            <ThemeToggle />

            {/* User Pill */}
            <div
              className={cn(
                'hidden lg:flex items-center gap-2 rounded-full border pl-1.5 pr-3 py-1',
                isDark
                  ? 'bg-[#131C31] border-[#E8C166]/25'
                  : 'bg-white border-slate-200'
              )}
            >
              <span
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded-full',
                  isDark
                    ? 'bg-[#E8C166]/20 text-[#E8C166]'
                    : 'bg-[#0F1E3D] text-white'
                )}
              >
                <User size={12} />
              </span>
              <div className="leading-none">
                <p
                  className={cn(
                    'text-[11px] font-bold',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  {details.passengerName}
                </p>
                <p
                  className={cn(
                    'text-[9.5px] mt-0.5 font-mono-num tabular-nums',
                    isDark ? 'text-[#E8C166]' : 'text-slate-500'
                  )}
                >
                  Coach {details.coach} • Berth {details.berth}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================================
          MAIN WORKSPACE
         ===================================================================== */}
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        {/* Mobile Tab Strip */}
        <div className="flex xl:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabSelect(tab.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer',
                  isActive
                    ? isDark
                      ? 'border-[#E8C166] bg-[#E8C166]/15 text-[#E8C166]'
                      : 'border-[#4F46E5] bg-[#4F46E5] text-white'
                    : isDark
                      ? 'border-[#E8C166]/20 bg-[#131C31] text-slate-300'
                      : 'border-slate-200 bg-white text-slate-700'
                )}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ===================================================================
            6-COLUMN HERO PNR SUMMARY CARD + OFFLINE QR / .ICS BOARDING PASS
           =================================================================== */}
        <section
          aria-label="PNR Hero Summary"
          className={cn(
            'premium-card overflow-hidden transition-all',
            isDark
              ? 'bg-[#131C31]/85 border-[#E8C166]/20'
              : 'bg-white border-[#E5E7EB]'
          )}
        >
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.8fr_auto_1fr_1fr_0.9fr_1.4fr] gap-4 lg:gap-5 items-center">
            {/* Col 1: PNR + Status + Train */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1
                  className={cn(
                    'text-xl sm:text-[22px] font-extrabold tracking-tight font-mono-num tabular-nums',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  PNR {details.formattedPnr}
                </h1>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide',
                    isDark
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                      : 'bg-[#10B981] text-white'
                  )}
                >
                  <Check size={11} strokeWidth={3} />
                  {details.status}
                </span>
              </div>
              <p
                className={cn(
                  'mt-1 text-[13.5px] font-bold truncate',
                  isDark ? 'text-slate-100' : 'text-[#0F1E3D]'
                )}
              >
                {details.trainNumber} • {details.trainName}
              </p>
              <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                {details.fromName} → {details.toName}
              </p>
            </div>

            {/* Col 2: COACH Badge */}
            <div
              className={cn(
                'flex lg:flex-col items-center lg:items-center gap-2.5 lg:gap-1 lg:border-l lg:pl-5',
                isDark ? 'lg:border-[#E8C166]/15' : 'lg:border-slate-200'
              )}
            >
              <span
                className={cn(
                  'text-[10px] font-bold uppercase tracking-wider',
                  isDark ? 'text-slate-400' : 'text-slate-500'
                )}
              >
                COACH
              </span>
              <span
                className={cn(
                  'inline-flex h-10 w-11 items-center justify-center rounded-lg text-base font-extrabold font-mono-num shadow-xs',
                  isDark
                    ? 'bg-gradient-to-br from-[#F3D58D] to-[#D4A338] text-[#0B1120]'
                    : 'bg-[#4F46E5] text-white'
                )}
              >
                {details.coach}
              </span>
            </div>

            {/* Col 3: BERTH */}
            <div className="min-w-0">
              <span
                className={cn(
                  'block text-[10px] font-bold uppercase tracking-wider',
                  isDark ? 'text-slate-400' : 'text-slate-500'
                )}
              >
                BERTH
              </span>
              <p
                className={cn(
                  'mt-0.5 text-[14.5px] font-bold font-mono-num tabular-nums',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                )}
              >
                {details.berth} • {details.berthType}
              </p>
              <p className={cn('text-[11px] mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                {details.tierLabel}
              </p>
            </div>

            {/* Col 4: PLATFORM */}
            <div className="min-w-0">
              <span
                className={cn(
                  'block text-[10px] font-bold uppercase tracking-wider',
                  isDark ? 'text-slate-400' : 'text-slate-500'
                )}
              >
                PLATFORM
              </span>
              <p
                className={cn(
                  'mt-0.5 text-[14.5px] font-bold',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                )}
              >
                {details.platform}
              </p>
              <p className={cn('text-[11px] mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                {details.platformNote}
              </p>
            </div>

            {/* Col 5: NEXT HALT */}
            <div className="min-w-0">
              <span
                className={cn(
                  'block text-[10px] font-bold uppercase tracking-wider',
                  isDark ? 'text-slate-400' : 'text-slate-500'
                )}
              >
                NEXT HALT
              </span>
              <p
                className={cn(
                  'mt-0.5 text-[14.5px] font-bold',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                )}
              >
                {details.nextHalt}
              </p>
              <p
                className={cn(
                  'text-[11px] mt-0.5 font-mono-num tabular-nums',
                  isDark ? 'text-[#E8C166]' : 'text-slate-500'
                )}
              >
                ETA {details.nextHaltEta}
              </p>
            </div>

            {/* Col 6: STATUS & HALT TIME */}
            <div
              className={cn(
                'grid grid-cols-2 gap-3 lg:border-l lg:pl-5',
                isDark ? 'lg:border-[#E8C166]/15' : 'lg:border-slate-200'
              )}
            >
              <div>
                <span
                  className={cn(
                    'block text-[10px] font-bold uppercase tracking-wider',
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  )}
                >
                  STATUS
                </span>
                <p
                  className={cn(
                    'mt-0.5 inline-flex items-center gap-1.5 text-[14px] font-bold',
                    isDark ? 'text-emerald-300' : 'text-[#059669]'
                  )}
                >
                  <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse-dot" />
                  {details.runningStatus}
                </p>
                <p
                  className={cn(
                    'text-[11px] mt-0.5 font-mono-num tabular-nums',
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  )}
                >
                  • Running {details.speedKmh} km/h
                </p>
              </div>

              <div>
                <span
                  className={cn(
                    'block text-[10px] font-bold uppercase tracking-wider',
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  )}
                >
                  HALT TIME
                </span>
                <p
                  className={cn(
                    'mt-0.5 text-[14px] font-bold font-mono-num tabular-nums',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  {details.haltDuration}
                </p>
              </div>
            </div>
          </div>

          {/* Offline QR + .ics Calendar Boarding Pass Strip */}
          <div
            className={cn(
              'px-5 py-2.5 border-t flex flex-wrap items-center justify-between gap-3 text-xs',
              isDark
                ? 'bg-[#0B1120]/55 border-[#E8C166]/15'
                : 'bg-[#FAF9F6] border-slate-100'
            )}
          >
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'inline-flex h-2 w-2 rounded-full',
                  isDark ? 'bg-[#E8C166]' : 'bg-emerald-500'
                )}
              />
              <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                Offline Boarding Pass ready for low-signal corridors &amp; TTE verification
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/pass/${details.rawPnr}`}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors',
                  isDark
                    ? 'bg-[#131C31] border-[#E8C166]/35 text-[#E8C166] hover:bg-[#E8C166]/15'
                    : 'bg-white border-slate-200 text-[#0F1E3D] hover:bg-slate-50'
                )}
              >
                <QrCode size={14} />
                <span>Digital Boarding Pass</span>
              </Link>

              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                  isDark
                    ? 'bg-[#131C31] border-[#E8C166]/35 text-[#E8C166] hover:bg-[#E8C166]/15'
                    : 'bg-white border-slate-200 text-[#0F1E3D] hover:bg-slate-50'
                )}
              >
                <QrCode size={14} />
                <span>Offline QR Modal</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadIcs}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer active:scale-[0.98]',
                  isDark ? 'gold-gradient-btn' : 'navy-btn'
                )}
              >
                <CalendarPlus size={14} />
                <span>Download .ics Calendar Pass</span>
              </button>
            </div>
          </div>
        </section>

        {/* ===================================================================
            2-COLUMN DASHBOARD (Live Route Timeline | Coach + E-Catering)
           =================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[390px_minmax(0,1fr)] gap-5 items-start">
          {/* LEFT COLUMN: LIVE ROUTE TIMELINE */}
          <section
            id="live-timeline-section"
            aria-label="Live Route Timeline"
            className={cn(
              'premium-card p-5 transition-all',
              isDark
                ? 'bg-[#131C31]/85 border-[#E8C166]/20'
                : 'bg-white border-[#E5E7EB]'
            )}
          >
            <div>
              <h2
                className={cn(
                  'text-[13px] font-extrabold tracking-wider uppercase',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                )}
              >
                LIVE ROUTE TIMELINE
              </h2>
              <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-300' : 'text-slate-600')}>
                {details.trainNumber} Mumbai Rajdhani • Running {details.runningStatus}
              </p>
            </div>

            {/* Live Speed Callout Box */}
            <div
              className={cn(
                'mt-3.5 rounded-xl border p-3 flex items-start gap-2.5',
                isDark
                  ? 'bg-[#0B1120]/70 border-[#E8C166]/25'
                  : 'bg-[#F8FAFC] border-slate-200/90'
              )}
            >
              <Activity
                size={16}
                className={cn('mt-0.5 shrink-0', isDark ? 'text-emerald-400' : 'text-emerald-600')}
              />
              <div className="min-w-0">
                <p className={cn('text-xs font-bold leading-snug', isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]')}>
                  Crossed Vadodara Jn •{' '}
                  <span className={isDark ? 'text-emerald-300' : 'text-emerald-600'}>
                    On Time
                  </span>{' '}
                  • Next Halt Surat in 42 mins
                </p>
                <p
                  className={cn(
                    'text-[11px] mt-0.5 font-mono-num tabular-nums',
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  )}
                >
                  Current Speed: {details.speedKmh} km/h • 82 km to Surat
                </p>
              </div>
            </div>

            {/* Vertical Station Timeline */}
            <div className="mt-5 relative space-y-1">
              {LIVE_TIMELINE_STOPS.map((stop, idx) => {
                const isLast = idx === LIVE_TIMELINE_STOPS.length - 1;
                const isCurrent = stop.state === 'current';
                const isNextHalt = stop.state === 'next-halt';
                const isPassed = stop.state === 'passed';

                return (
                  <div key={stop.id} className="relative pl-8 pb-4 last:pb-0">
                    {/* Vertical Track Line */}
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute left-[11px] top-4 bottom-0 w-[2px]',
                          isPassed || isCurrent
                            ? isDark
                              ? 'bg-emerald-500/45'
                              : 'bg-emerald-300'
                            : isDark
                              ? 'bg-slate-700'
                              : 'bg-slate-200'
                        )}
                      />
                    )}

                    {/* Node Marker */}
                    {isCurrent ? (
                      <span
                        className={cn(
                          'absolute left-0 top-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 shadow-sm',
                          isDark
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                            : 'bg-emerald-50 border-emerald-500 text-emerald-600'
                        )}
                      >
                        <TrainFront size={12} />
                      </span>
                    ) : isNextHalt ? (
                      <span
                        className={cn(
                          'absolute left-[4px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2',
                          isDark
                            ? 'bg-[#0B1120] border-emerald-400'
                            : 'bg-white border-emerald-600'
                        )}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      </span>
                    ) : (
                      <span
                        className={cn(
                          'absolute left-[7px] top-1.5 h-2.5 w-2.5 rounded-full',
                          isPassed
                            ? isDark
                              ? 'bg-slate-400'
                              : 'bg-slate-500'
                            : isDark
                              ? 'bg-slate-600'
                              : 'bg-slate-300'
                        )}
                      />
                    )}

                    {/* Stop Content Row */}
                    {isNextHalt ? (
                      <div
                        className={cn(
                          'rounded-xl border p-2.5 -mt-1 flex items-center justify-between gap-2',
                          isDark
                            ? 'bg-emerald-950/35 border-emerald-500/35'
                            : 'bg-[#ECFDF5] border-[#A7F3D0]'
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                'text-[13px] font-bold',
                                isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                              )}
                            >
                              {stop.stationName}
                            </span>
                            {stop.badgeText && (
                              <span
                                className={cn(
                                  'rounded px-1.5 py-0.5 text-[10px] font-bold',
                                  isDark
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-emerald-100 text-emerald-800'
                                )}
                              >
                                {stop.badgeText}
                              </span>
                            )}
                          </div>
                          <p
                            className={cn(
                              'text-[11px] mt-0.5 font-mono-num tabular-nums',
                              isDark ? 'text-emerald-200/80' : 'text-emerald-900/75'
                            )}
                          >
                            {stop.timeLabel}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold font-mono-num',
                              isDark
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-emerald-100 text-emerald-800'
                            )}
                          >
                            <Clock size={10} />
                            {stop.statusLabel}
                          </span>
                          {stop.rightSubtext && (
                            <p
                              className={cn(
                                'text-[10px] mt-1 font-medium',
                                isDark ? 'text-emerald-300/80' : 'text-emerald-800/80'
                              )}
                            >
                              {stop.rightSubtext}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p
                            className={cn(
                              'text-[13px] leading-snug',
                              isCurrent
                                ? isDark
                                  ? 'font-bold text-emerald-300'
                                  : 'font-bold text-[#0F1E3D]'
                                : isDark
                                  ? 'font-bold text-slate-100'
                                  : 'font-bold text-[#0F1E3D]'
                            )}
                          >
                            {stop.stationName}
                          </p>
                          <p
                            className={cn(
                              'text-[11px] mt-0.5 font-mono-num tabular-nums',
                              isDark ? 'text-slate-400' : 'text-slate-500'
                            )}
                          >
                            {stop.timeLabel}
                          </p>
                        </div>

                        {isCurrent ? (
                          <span
                            aria-label="Live GPS Signal"
                            className={cn(
                              'inline-flex h-7 w-7 items-center justify-center rounded-full shrink-0',
                              isDark
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-emerald-50 text-emerald-600'
                            )}
                          >
                            <Radio size={14} className="animate-pulse-dot" />
                          </span>
                        ) : (
                          <span
                            className={cn(
                              'text-[11px] font-medium shrink-0 text-right',
                              isDark ? 'text-slate-400' : 'text-slate-500'
                            )}
                          >
                            {stop.statusLabel}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* RIGHT COLUMN: COACH WAYFINDING + E-CATERING */}
          <div className="space-y-5 min-w-0">
            <CoachPositionWayfinding details={details} isDark={isDark} />
            <ECateringSection details={details} isDark={isDark} />
          </div>
        </div>
      </div>

      {/* Offline QR + .ics Boarding Pass Modal */}
      <BoardingPassModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        details={details}
        onDownloadIcs={handleDownloadIcs}
        isDark={isDark}
      />
    </div>
  );
}
