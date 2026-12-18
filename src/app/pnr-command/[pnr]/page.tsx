'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  Activity,
  Building2,
  CalendarPlus,
  Check,
  Clock,
  LayoutGrid,
  LifeBuoy,
  Map as MapIcon,
  Navigation,
  QrCode,
  Radio,
  Sun,
  TrainFront,
  UtensilsCrossed,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';

import { PremiumNavbar } from '@/components/ui/PremiumNavbar';
import { SmartInfoDisplayBoard } from '@/components/ui/SmartInfoDisplayBoard';
import { BoardingPassModal } from '@/components/pnr/BoardingPassModal';
import { CoachPositionWayfinding } from '@/components/pnr/CoachPositionWayfinding';
import { ECateringSection } from '@/components/pnr/ECateringSection';
import { RailMadadDrawer } from '@/components/pnr/RailMadadDrawer';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  LIVE_TIMELINE_STOPS,
  buildBoardingPassIcs,
  getPnrCommandDetails,
} from '@/lib/pnr-command-data';
import { cn } from '@/lib/utils';

type CommandTab = 'tracking' | 'coach' | 'catering' | 'amenities' | 'platform';

const HERO_RAILWAY_BACKDROP =
  'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1800&q=80';

function PnrCommandContent() {
  const params = useParams<{ pnr: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === 'dark';

  const rawPnrParam = typeof params?.pnr === 'string' ? params.pnr : '4829104821';
  const details = useMemo(() => getPnrCommandDetails(rawPnrParam), [rawPnrParam]);

  const [activeTab, setActiveTab] = useState<CommandTab>('tracking');
  const [platformDisplayMode, setPlatformDisplayMode] = useState<boolean>(false);
  const [qrModalOpen, setQrModalOpen] = useState<boolean>(false);
  const [railMadadOpen, setRailMadadOpen] = useState<boolean>(false);
  const [heroImgError, setHeroImgError] = useState<boolean>(false);
  const [passingBtn, setPassingBtn] = useState<{ id: 'pass' | 'ics'; key: number } | null>(null);
  const passTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (searchParams.get('madad') === '1') {
      const frame = window.requestAnimationFrame(() => setRailMadadOpen(true));
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, [searchParams]);

  useEffect(() => {
    return () => {
      if (passTimerRef.current !== null) {
        window.clearTimeout(passTimerRef.current);
      }
    };
  }, []);

  const triggerTrainPass = (id: 'pass' | 'ics') => {
    setPassingBtn({ id, key: Date.now() });
    if (passTimerRef.current !== null) {
      window.clearTimeout(passTimerRef.current);
    }
    passTimerRef.current = window.setTimeout(() => {
      setPassingBtn(null);
    }, 560);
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
    triggerTrainPass('ics');
    const icsBody = buildBoardingPassIcs(details);
    const blob = new Blob([icsBody], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BharatRail-BoardingPass-${details.rawPnr}.ics`;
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
    { id: 'tracking', label: 'Live Tracking', icon: <Navigation size={14} /> },
    { id: 'coach', label: 'Coach Layout', icon: <LayoutGrid size={14} /> },
    { id: 'catering', label: 'E-Catering', icon: <UtensilsCrossed size={14} /> },
    { id: 'amenities', label: 'Station Amenities', icon: <Building2 size={14} /> },
    { id: 'platform', label: 'Platform Map', icon: <MapIcon size={14} /> },
  ];

  return (
    <div
      className={cn(
        'min-h-screen transition-colors duration-200 text-[var(--text-primary)]'
      )}
    >
      <Toaster richColors position="top-right" theme={isDark ? 'dark' : 'light'} />

      {/* =====================================================================
          UNIFIED HOMEPAGE SHELL
         ===================================================================== */}
      <PremiumNavbar />

      {/* =====================================================================
          SLIM STICKY SECONDARY SUB-BAR (Command Tabs + Surat Weather Pill)
         ===================================================================== */}
      <div
        className={cn(
          'sticky top-16 z-30 border-b backdrop-blur-xl transition-colors',
          isDark
            ? 'bg-[#060D1F]/90 border-[#94C5FF]/15'
            : 'bg-[var(--bg-canvas)]/92 border-[#DCE5F2]'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
          <nav
            aria-label="PNR Command Center tabs"
            className="flex items-center gap-1 sm:gap-2 h-full overflow-x-auto no-scrollbar"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabSelect(tab.id)}
                  className={cn(
                    'relative h-full px-2.5 sm:px-3.5 flex items-center gap-1.5 text-xs whitespace-nowrap transition-colors cursor-pointer shrink-0',
                    isActive
                      ? isDark
                        ? 'text-[#F5C451] font-bold'
                        : 'text-[#0B2559] font-bold'
                      : isDark
                        ? 'text-slate-300 hover:text-[#F5C451] font-medium'
                        : 'text-[#435574] hover:text-[#0B2559] font-medium'
                  )}
                >
                  <span
                    className={cn(
                      'transition-colors',
                      isActive && (isDark ? 'text-[#F5C451]' : 'text-[#EA580C]')
                    )}
                  >
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                  {/* Animated Rail-Track Underline */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full transition-all duration-300 ease-[var(--ease-out)] origin-center',
                      isActive
                        ? isDark
                          ? 'bg-[#F5C451] scale-x-100 opacity-100 shadow-[0_0_8px_rgba(245,196,81,0.5)]'
                          : 'bg-[#EA580C] scale-x-100 opacity-100'
                        : 'scale-x-0 opacity-0'
                    )}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right: Platform Display Mode Toggle + Surat Weather Pill */}
          <div className="flex items-center gap-2.5 shrink-0">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none whitespace-nowrap">
              <span
                className={cn(
                  'text-[11px] font-bold tracking-tight',
                  platformDisplayMode
                    ? isDark
                      ? 'text-[#F5C451]'
                      : 'text-[#1D5BFF]'
                    : isDark
                      ? 'text-slate-300'
                      : 'text-[#435574]'
                )}
              >
                {t.platformDisplayMode}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={platformDisplayMode}
                aria-label={t.platformDisplayMode}
                onClick={() => setPlatformDisplayMode((v) => !v)}
                className={cn(
                  'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors cursor-pointer',
                  platformDisplayMode
                    ? isDark
                      ? 'bg-[#F5C451]'
                      : 'bg-[#1D5BFF]'
                    : isDark
                      ? 'bg-slate-700'
                      : 'bg-slate-300'
                )}
              >
                <span
                  className={cn(
                    'pointer-events-none block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200',
                    platformDisplayMode ? 'translate-x-4' : 'translate-x-0',
                    isDark && platformDisplayMode && 'bg-[#060D1F]'
                  )}
                />
              </button>
            </label>

            {/* Surat • 28°C Weather Pill */}
            <div
              className={cn(
                'hidden sm:flex items-center gap-2 rounded-full border px-3 py-1 text-left whitespace-nowrap shrink-0',
                isDark
                  ? 'bg-[#0E1A33]/90 border-[#94C5FF]/20'
                  : 'bg-white border-[#DCE5F2] shadow-2xs'
              )}
            >
              <Sun
                size={14}
                className={cn('shrink-0', isDark ? 'text-[#F5C451]' : 'text-[#EA580C]')}
              />
              <div className="flex items-center gap-1.5 leading-none whitespace-nowrap">
                <span
                  className={cn(
                    'text-[11px] font-bold font-mono-num tabular-nums',
                    isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
                  )}
                >
                  Surat • 28°C
                </span>
                <span className={cn('text-[10px]', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
                  Sunny
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          ATMOSPHERIC SCENIC RAILWAY HERO BAND
         ===================================================================== */}
      <div className="relative overflow-hidden">
        {/* Scenic Railway Backdrop + Fallback */}
        {!heroImgError ? (
          <img
            src={HERO_RAILWAY_BACKDROP}
            alt="Scenic sunrise railway corridor"
            loading="lazy"
            onError={() => setHeroImgError(true)}
            className={cn(
              'pointer-events-none select-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500',
              isDark ? 'opacity-25' : 'opacity-20'
            )}
          />
        ) : (
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-0',
              isDark
                ? 'bg-gradient-to-br from-[#0E1A33] via-[#060D1F] to-[#13254D]'
                : 'bg-gradient-to-br from-[#EAF0FA]/60 via-[#F4F7FC] to-[#FFF1E6]/45'
            )}
          >
            <svg
              viewBox="0 0 1200 260"
              className="h-full w-full opacity-15"
              preserveAspectRatio="none"
            >
              <path
                d="M0 210 Q 420 140 1200 180"
                fill="none"
                stroke={isDark ? '#F5C451' : '#0B2559'}
                strokeWidth="2"
                strokeDasharray="10 8"
              />
              <path
                d="M0 226 Q 420 156 1200 196"
                fill="none"
                stroke={isDark ? '#F5C451' : '#EA580C'}
                strokeWidth="1.5"
              />
            </svg>
          </div>
        )}

        {/* Smooth Vertical Scrim Blending into var(--bg-canvas) */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0',
            isDark
              ? 'bg-gradient-to-b from-[#060D1F]/50 via-[#060D1F]/80 to-[#060D1F]'
              : 'bg-gradient-to-b from-[#F4F7FC]/55 via-[#F4F7FC]/82 to-[#F4F7FC]'
          )}
        />

        {/* ===================================================================
            6-COLUMN HERO PNR SUMMARY CARD + SID PLATFORM DISPLAY MODE
           =================================================================== */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-3">
          {platformDisplayMode ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1
                  className={cn(
                    'font-display text-xl sm:text-2xl font-bold tracking-tight tabular-nums',
                    isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
                  )}
                >
                  PNR {details.formattedPnr} · {details.trainNumber} {details.trainName}
                </h1>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide',
                    isDark
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35'
                      : 'bg-[#059669] text-white border-transparent'
                  )}
                >
                  <Check size={11} strokeWidth={3} />
                  {details.status}
                </span>
              </div>

              <SmartInfoDisplayBoard
                trainNumber={details.trainNumber}
                trainName={details.trainName}
                routeLabel={`${details.fromCode} → ${details.toCode}`}
                nextStation={details.nextHalt}
                etaTime={details.nextHaltEta}
                initialCountdownSeconds={42 * 60}
                platformNumber={details.platform.replace(/[^0-9]/g, '') || '4'}
                coachCode={details.coach}
                escalatorDistanceMeters={35}
                connectingHref={`/connecting-routes?from=${details.fromCode}&to=${details.toCode}`}
                isDark={isDark}
              />
            </div>
          ) : (
          <section
            aria-label="PNR Hero Summary"
            style={{ animationDelay: '0ms' }}
            className={cn(
              'premium-card animate-fade-up overflow-hidden transition-all',
              isDark
                ? 'bg-[#0E1A33]/88 border-[#94C5FF]/20'
                : 'bg-white/95 border-[#DCE5F2] backdrop-blur-md'
            )}
          >
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.8fr_auto_1fr_1fr_0.9fr_1.4fr] gap-4 lg:gap-5 items-center">
              {/* Col 1: PNR + Status + Train */}
              <div className="min-w-0">
                <p
                  className={cn(
                    'eyebrow mb-1',
                    isDark ? 'text-[#F5C451]' : 'text-[#EA580C]'
                  )}
                >
                  LIVE JOURNEY MANIFEST • {details.passengerName}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1
                    className={cn(
                      'font-display text-2xl sm:text-[26px] font-bold tracking-tight tabular-nums leading-tight',
                      isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
                    )}
                  >
                    PNR {details.formattedPnr}
                  </h1>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide',
                      isDark
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35'
                        : 'bg-[#10B981] text-white border-transparent'
                    )}
                  >
                    <Check size={11} strokeWidth={3} />
                    {details.status}
                  </span>
                </div>
                <p
                  className={cn(
                    'mt-1 text-[13.5px] font-bold truncate tabular-nums',
                    isDark ? 'text-slate-100' : 'text-[var(--text-primary)]'
                  )}
                >
                  {details.trainNumber} • {details.trainName}
                </p>
                <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
                  {details.fromName} → {details.toName}
                </p>
              </div>

              {/* Col 2: COACH Badge */}
              <div
                className={cn(
                  'flex lg:flex-col items-center lg:items-center gap-2.5 lg:gap-1.5 lg:border-l lg:pl-5',
                  isDark ? 'lg:border-[#94C5FF]/15' : 'lg:border-[#DCE5F2]'
                )}
              >
                <span
                  className={cn(
                    'eyebrow !text-[10px]',
                    isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'
                  )}
                >
                  COACH
                </span>
                <span
                  className={cn(
                    'inline-flex h-10 w-11 items-center justify-center rounded-lg text-base font-extrabold font-mono-num tabular-nums shadow-xs',
                    isDark
                      ? 'bg-gradient-to-br from-[#FDE08D] to-[#E0A82E] text-[#060D1F]'
                      : 'bg-[#0B2559] text-white ring-1 ring-[#EA580C]/50'
                  )}
                >
                  {details.coach}
                </span>
              </div>

              {/* Col 3: BERTH */}
              <div className="min-w-0">
                <span
                  className={cn(
                    'eyebrow !text-[10px] block',
                    isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'
                  )}
                >
                  BERTH
                </span>
                <p
                  className={cn(
                    'mt-0.5 text-[14.5px] font-bold font-mono-num tabular-nums',
                    isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
                  )}
                >
                  {details.berth} • {details.berthType}
                </p>
                <p className={cn('text-[11px] mt-0.5', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
                  {details.tierLabel}
                </p>
              </div>

              {/* Col 4: PLATFORM */}
              <div className="min-w-0">
                <span
                  className={cn(
                    'eyebrow !text-[10px] block',
                    isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'
                  )}
                >
                  PLATFORM
                </span>
                <p
                  className={cn(
                    'mt-0.5 text-[14.5px] font-bold tabular-nums',
                    isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
                  )}
                >
                  {details.platform}
                </p>
                <p className={cn('text-[11px] mt-0.5', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
                  {details.platformNote}
                </p>
              </div>

              {/* Col 5: NEXT HALT */}
              <div className="min-w-0">
                <span
                  className={cn(
                    'eyebrow !text-[10px] block',
                    isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'
                  )}
                >
                  NEXT HALT
                </span>
                <p
                  className={cn(
                    'mt-0.5 text-[14.5px] font-bold',
                    isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
                  )}
                >
                  {details.nextHalt}
                </p>
                <p
                  className={cn(
                    'text-[11px] mt-0.5 font-mono-num tabular-nums font-semibold',
                    isDark ? 'text-[#F5C451]' : 'text-[#EA580C]'
                  )}
                >
                  ETA {details.nextHaltEta}
                </p>
              </div>

              {/* Col 6: STATUS & HALT TIME */}
              <div
                className={cn(
                  'grid grid-cols-2 gap-3 lg:border-l lg:pl-5',
                  isDark ? 'lg:border-[#94C5FF]/15' : 'lg:border-[#DCE5F2]'
                )}
              >
                <div>
                  <span
                    className={cn(
                      'eyebrow !text-[10px] block',
                      isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'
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
                      isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'
                    )}
                  >
                    • Running {details.speedKmh} km/h
                  </p>
                </div>

                <div>
                  <span
                    className={cn(
                      'eyebrow !text-[10px] block',
                      isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'
                    )}
                  >
                    HALT TIME
                  </span>
                  <p
                    className={cn(
                      'mt-0.5 text-[14px] font-bold font-mono-num tabular-nums',
                      isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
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
                  ? 'bg-[#060D1F]/55 border-[#94C5FF]/15'
                  : 'bg-[var(--bg-canvas)] border-[#DCE5F2]'
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'inline-flex h-2 w-2 rounded-full',
                    isDark ? 'bg-[#F5C451]' : 'bg-[#10B981]'
                  )}
                />
                <span className={isDark ? 'text-slate-300' : 'text-[var(--text-secondary)]'}>
                  Offline Boarding Pass ready for low-signal corridors &amp; TTE verification
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRailMadadOpen(true)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                    isDark
                      ? 'bg-[#F5C451]/12 border-[#F5C451]/45 text-[#F5C451] hover:bg-[#F5C451]/22'
                      : 'bg-orange-50 border-[#EA580C]/40 text-[#EA580C] hover:bg-orange-100/70'
                  )}
                >
                  <LifeBuoy size={14} />
                  <span>1-Tap RailMadad (139)</span>
                </button>

                <Link
                  href={`/pass/${details.rawPnr}`}
                  onClick={() => triggerTrainPass('pass')}
                  className={cn(
                    'rail-track-btn inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold',
                    isDark
                      ? 'bg-[#0E1A33] border-[#F5C451]/35 text-[#F5C451] hover:bg-[#F5C451]/15'
                      : 'bg-white border-[#DCE5F2] text-[#0B2559] hover:bg-[var(--bg-canvas)]'
                  )}
                >
                  {passingBtn?.id === 'pass' && (
                    <span key={passingBtn.key} className="rail-train-runner" aria-hidden="true">
                      <TrainFront size={12} className={isDark ? 'text-[#F5C451]' : 'text-[#EA580C]'} />
                    </span>
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <QrCode size={14} />
                    <span>Digital Boarding Pass</span>
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setQrModalOpen(true)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                    isDark
                      ? 'bg-[#0E1A33] border-[#F5C451]/35 text-[#F5C451] hover:bg-[#F5C451]/15'
                      : 'bg-white border-[#DCE5F2] text-[#0B2559] hover:bg-[var(--bg-canvas)]'
                  )}
                >
                  <QrCode size={14} />
                  <span>Offline QR Modal</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className={cn(
                    'rail-track-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold cursor-pointer',
                    isDark ? 'gold-gradient-btn' : 'navy-btn'
                  )}
                >
                  {passingBtn?.id === 'ics' && (
                    <span key={passingBtn.key} className="rail-train-runner" aria-hidden="true">
                      <TrainFront size={12} className={isDark ? 'text-[#060D1F]' : 'text-[#FDE08D]'} />
                    </span>
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <CalendarPlus size={14} />
                    <span>Download .ics Calendar Pass</span>
                  </span>
                </button>
              </div>
            </div>
          </section>
          )}
        </div>
      </div>

      {/* =====================================================================
          MAIN WORKSPACE
         ===================================================================== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-2 pb-8 space-y-5">
        {/* ===================================================================
            2-COLUMN DASHBOARD (Live Route Timeline | Coach + E-Catering)
           =================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[390px_minmax(0,1fr)] gap-5 items-start">
          {/* LEFT COLUMN: LIVE ROUTE TIMELINE */}
          <section
            id="live-timeline-section"
            aria-label="Live Route Timeline"
            style={{ animationDelay: '80ms' }}
            className={cn(
              'premium-card animate-fade-up p-5 transition-all',
              isDark
                ? 'bg-[#0E1A33]/85 border-[#94C5FF]/16'
                : 'bg-white border-[#DCE5F2]'
            )}
          >
            <div>
              <p
                className={cn(
                  'eyebrow',
                  isDark ? 'text-[#F5C451]' : 'text-[#EA580C]'
                )}
              >
                TELEMETRY • GPS CORRIDOR
              </p>
              <h2
                className={cn(
                  'font-display text-lg font-bold tracking-tight mt-0.5',
                  isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
                )}
              >
                Live Route Timeline
              </h2>
              <p className={cn('text-xs mt-0.5 tabular-nums', isDark ? 'text-slate-300' : 'text-[var(--text-secondary)]')}>
                {details.trainNumber} Mumbai Rajdhani • Running {details.runningStatus}
              </p>
            </div>

            {/* Live Speed Callout Box */}
            <div
              className={cn(
                'mt-3.5 rounded-xl border p-3 flex items-start gap-2.5',
                isDark
                  ? 'bg-[#060D1F]/70 border-[#94C5FF]/20'
                  : 'bg-[var(--bg-canvas)] border-[#DCE5F2]'
              )}
            >
              <Activity
                size={16}
                className={cn('mt-0.5 shrink-0', isDark ? 'text-emerald-400' : 'text-[#10B981]')}
              />
              <div className="min-w-0">
                <p className={cn('text-xs font-bold leading-snug', isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]')}>
                  Crossed Vadodara Jn •{' '}
                  <span className={isDark ? 'text-emerald-300' : 'text-[#059669]'}>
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
                    {/* Vertical Track Line (Animated Dashed Flow on Active Segment) */}
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute left-[11px] top-4 bottom-0 w-[2px]',
                          isCurrent
                            ? isDark
                              ? 'rail-track-flow text-emerald-400'
                              : 'rail-track-flow text-[#10B981]'
                            : isPassed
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
                      <span className="absolute left-0 top-0.5 flex h-6 w-6 items-center justify-center">
                        <span
                          aria-hidden="true"
                          className={cn(
                            'absolute inset-0 rounded-full animate-radar-ripple',
                            isDark ? 'bg-emerald-400/45' : 'bg-[#10B981]/40'
                          )}
                        />
                        <span
                          className={cn(
                            'relative flex h-6 w-6 items-center justify-center rounded-full border-2 shadow-sm',
                            isDark
                              ? 'bg-[#060D1F] border-emerald-400 text-emerald-300'
                              : 'bg-emerald-50 border-[#10B981] text-emerald-700'
                          )}
                        >
                          <TrainFront size={12} />
                        </span>
                      </span>
                    ) : isNextHalt ? (
                      <span
                        className={cn(
                          'absolute left-[4px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2',
                          isDark
                            ? 'bg-[#060D1F] border-emerald-400'
                            : 'bg-white border-emerald-600'
                        )}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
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
                                isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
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
                              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold font-mono-num tabular-nums',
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
                                  : 'font-bold text-[var(--text-primary)]'
                                : isDark
                                  ? 'font-bold text-slate-100'
                                  : 'font-bold text-[var(--text-primary)]'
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
                              'relative inline-flex h-7 w-7 items-center justify-center rounded-full shrink-0',
                              isDark
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-emerald-50 text-[#10B981]'
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                'absolute inset-0 rounded-full animate-radar-ripple',
                                isDark ? 'bg-emerald-400/35' : 'bg-[#10B981]/30'
                              )}
                            />
                            <Radio size={14} className="relative animate-pulse-dot" />
                          </span>
                        ) : (
                          <span
                            className={cn(
                              'text-[11px] font-medium shrink-0 text-right tabular-nums',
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

      {/* 1-Tap RailMadad Assistance Drawer */}
      <RailMadadDrawer
        open={railMadadOpen}
        onClose={() => setRailMadadOpen(false)}
        details={details}
        isDark={isDark}
      />
    </div>
  );
}

function PnrCommandSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Navbar Skeleton */}
      <header className="sticky top-0 z-50 h-16 border-b border-[var(--border-card)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="skeleton-shimmer h-9 w-9 rounded-full" />
            <div className="skeleton-shimmer h-7 w-32 rounded-lg" />
          </div>
          <div className="flex items-center gap-2">
            <div className="skeleton-shimmer h-8 w-8 rounded-full" />
            <div className="skeleton-shimmer h-8 w-24 rounded-full" />
          </div>
        </div>
      </header>

      {/* Secondary Sub-Bar Skeleton */}
      <div className="border-b border-[var(--border-card)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {[1, 2, 3, 4, 5].map((tab) => (
              <div key={tab} className="skeleton-shimmer h-5 w-24 rounded" />
            ))}
          </div>
          <div className="skeleton-shimmer hidden sm:block h-7 w-32 rounded-full" />
        </div>
      </div>

      {/* Hero PNR Summary Card Skeleton */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-3">
        <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.8fr_auto_1fr_1fr_0.9fr_1.4fr] gap-4 lg:gap-5 items-center">
            <div className="space-y-2">
              <div className="skeleton-shimmer h-3 w-44 rounded" />
              <div className="skeleton-shimmer h-7 w-52 rounded-md" />
              <div className="skeleton-shimmer h-4 w-48 rounded" />
            </div>
            <div className="skeleton-shimmer h-10 w-11 rounded-lg" />
            <div className="space-y-1.5">
              <div className="skeleton-shimmer h-3 w-14 rounded" />
              <div className="skeleton-shimmer h-5 w-28 rounded" />
            </div>
            <div className="space-y-1.5">
              <div className="skeleton-shimmer h-3 w-16 rounded" />
              <div className="skeleton-shimmer h-5 w-24 rounded" />
            </div>
            <div className="space-y-1.5">
              <div className="skeleton-shimmer h-3 w-16 rounded" />
              <div className="skeleton-shimmer h-5 w-24 rounded" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="skeleton-shimmer h-10 rounded-lg" />
              <div className="skeleton-shimmer h-10 rounded-lg" />
            </div>
          </div>
          <div className="px-5 py-2.5 border-t border-[var(--border-card)] flex flex-wrap items-center justify-between gap-2">
            <div className="skeleton-shimmer h-4 w-64 rounded" />
            <div className="flex gap-2">
              <div className="skeleton-shimmer h-8 w-36 rounded-lg" />
              <div className="skeleton-shimmer h-8 w-36 rounded-lg" />
              <div className="skeleton-shimmer h-8 w-44 rounded-lg" />
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Dashboard Skeleton */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-2 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[390px_minmax(0,1fr)] gap-5 items-start">
          {/* Live Route Timeline Card Skeleton */}
          <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="space-y-1.5">
              <div className="skeleton-shimmer h-3 w-36 rounded" />
              <div className="skeleton-shimmer h-6 w-44 rounded-md" />
            </div>
            <div className="skeleton-shimmer h-16 w-full rounded-xl" />
            <div className="space-y-4 pt-1">
              {[1, 2, 3, 4, 5].map((stop) => (
                <div key={stop} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="skeleton-shimmer h-4 w-4 rounded-full" />
                    <div className="space-y-1.5">
                      <div className="skeleton-shimmer h-4 w-32 rounded" />
                      <div className="skeleton-shimmer h-3 w-24 rounded" />
                    </div>
                  </div>
                  <div className="skeleton-shimmer h-5 w-16 rounded-full" />
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Coach Wayfinding + E-Catering Skeletons */}
          <div className="space-y-5">
            <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="skeleton-shimmer h-6 w-56 rounded-md" />
                <div className="skeleton-shimmer h-7 w-28 rounded-full" />
              </div>
              <div className="skeleton-shimmer h-28 w-full rounded-xl" />
              <div className="grid grid-cols-3 gap-3">
                <div className="skeleton-shimmer h-16 rounded-xl" />
                <div className="skeleton-shimmer h-16 rounded-xl" />
                <div className="skeleton-shimmer h-16 rounded-xl" />
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 space-y-4">
              <div className="skeleton-shimmer h-6 w-48 rounded-md" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="skeleton-shimmer h-40 rounded-xl" />
                <div className="skeleton-shimmer h-40 rounded-xl" />
                <div className="skeleton-shimmer h-40 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PnrCommandPage() {
  return (
    <Suspense fallback={<PnrCommandSkeleton />}>
      <PnrCommandContent />
    </Suspense>
  );
}
