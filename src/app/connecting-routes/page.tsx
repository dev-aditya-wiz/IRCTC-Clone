'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  Bell,
  ChevronRight,
  Compass,
  MapPin,
  Search,
  Sparkles,
  TrainFront,
  User,
} from 'lucide-react';

import { IrctcLogo } from '@/components/IrctcLogo';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { RecommendedJourneyCard } from '@/components/connecting/RecommendedJourneyCard';
import { SmartAnalyticsSidebar } from '@/components/connecting/SmartAnalyticsSidebar';
import { VisualRouteMap } from '@/components/connecting/VisualRouteMap';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import {
  CONNECTING_ROUTES_PLAN,
  NEARBY_TERMINALS,
  type ConnectingRoutePlan,
  type ConnectingRoutesApiResponse,
} from '@/lib/connecting-routes-data';
import { cn } from '@/lib/utils';

type SubNavTab = 'connections' | 'nearby' | 'guide';

function formatShortDate(iso: string): string {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return 'Dec 15, 2026';
  const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatPillDate(iso: string): string {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return 'Dec 15';
  const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function ConnectingRoutesContent() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { user } = useAuth();
  const searchParams = useSearchParams();

  const fromCode = (searchParams.get('from') || 'NDLS').toUpperCase();
  const toCode = (searchParams.get('to') || 'MMCT').toUpperCase();
  const journeyDate = searchParams.get('date') || '2026-12-15';

  const [routes, setRoutes] = useState<ConnectingRoutePlan[]>(CONNECTING_ROUTES_PLAN);
  const [selectedRouteId, setSelectedRouteId] = useState<string>(CONNECTING_ROUTES_PLAN[0].id);
  const [showSmartConnections, setShowSmartConnections] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<SubNavTab>('connections');
  const [dataSource, setDataSource] = useState<string>('mock-fallback');

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function loadConnectingRoutes() {
      try {
        const qs = new URLSearchParams({
          from: fromCode,
          to: toCode,
          date: journeyDate,
          minBuffer: '45',
          maxBuffer: '180',
        });
        const res = await fetch(`/api/routes/connecting?${qs.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = (await res.json()) as ConnectingRoutesApiResponse;
        if (!cancelled && Array.isArray(json.routes) && json.routes.length > 0) {
          setRoutes(json.routes);
          setSelectedRouteId((prev) =>
            json.routes.some((r) => r.id === prev) ? prev : json.routes[0].id
          );
          setDataSource(json.source);
        }
      } catch {
        // Keep preloaded typed routes on abort or offline fallback
      }
    }

    loadConnectingRoutes();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [fromCode, toCode, journeyDate]);

  const activeRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) ?? routes[0],
    [routes, selectedRouteId]
  );

  const displayName = user?.fullName
    ? `${user.fullName.split(' ')[0]} ${user.fullName.split(' ')[1]?.[0] ?? 'S'}.`
    : 'Rohan S.';

  const directSearchHref = `/search?from=${fromCode}&to=${toCode}&date=${journeyDate}`;

  const handleStationGuideClick = () => {
    setActiveTab('guide');
    setShowSmartConnections(true);
    const el = document.getElementById('station-guide-card');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div
      className={cn(
        'min-h-screen transition-colors duration-200',
        isDark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#FAF9F6] text-[#0F1E3D]'
      )}
    >
      {/* =====================================================================
          TOP HEADER BAR (Matches Connecting Trains.png + Dual-Theme Support)
         ===================================================================== */}
      <header
        className={cn(
          'sticky top-0 z-40 border-b backdrop-blur-xl transition-colors',
          isDark
            ? 'bg-[#0B1120]/90 border-[#E8C166]/20'
            : 'bg-white/95 border-[#E5E7EB]'
        )}
      >
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Emblem + Planner Title + BETA + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              aria-label="IRCTC Home"
              className="shrink-0 transition-transform hover:scale-[1.03]"
            >
              <IrctcLogo iconSize={34} showText={false} />
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'text-[15px] font-extrabold tracking-tight truncate',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  IRCTC Smart Route Planner
                </span>
                <span
                  className={cn(
                    'rounded px-1.5 py-0.5 text-[9.5px] font-bold tracking-wider uppercase border',
                    isDark
                      ? 'bg-[#E8C166]/15 border-[#E8C166]/35 text-[#E8C166]'
                      : 'bg-slate-100 border-slate-200 text-slate-600'
                  )}
                >
                  BETA
                </span>
              </div>

              <nav
                aria-label="Breadcrumb"
                className={cn(
                  'hidden sm:flex items-center gap-1 text-[11px] mt-0.5',
                  isDark ? 'text-slate-400' : 'text-slate-500'
                )}
              >
                <Link href="/" className="hover:underline">
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <Link href={directSearchHref} className="hover:underline">
                  Train Booking
                </Link>
                <span aria-hidden="true">/</span>
                <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                  Alternate Route Planner • {fromCode} → {toCode}
                </span>
              </nav>
            </div>
          </div>

          {/* Center: Inline Search Summary Pill */}
          <Link
            href={directSearchHref}
            className={cn(
              'hidden xl:inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors',
              isDark
                ? 'bg-[#131C31]/90 border-[#E8C166]/25 text-slate-200 hover:border-[#E8C166]/55'
                : 'bg-[#FAF9F6] border-slate-200 text-slate-700 hover:border-slate-300'
            )}
          >
            <Search size={13} className={isDark ? 'text-[#E8C166]' : 'text-slate-500'} />
            <span>
              New Delhi ({fromCode}) → Mumbai Central ({toCode}) • {formatPillDate(journeyDate)} • 1 Passenger • AC Classes
            </span>
          </Link>

          {/* Right: Sub-Nav Tabs + Bell + ThemeToggle + User Profile */}
          <div className="flex items-center gap-2 sm:gap-4">
            <nav
              aria-label="Route planner sub navigation"
              className="hidden lg:flex items-center gap-4 text-[12.5px]"
            >
              <Link
                href={directSearchHref}
                className={cn(
                  'font-medium transition-colors whitespace-nowrap',
                  isDark
                    ? 'text-slate-300 hover:text-[#E8C166]'
                    : 'text-slate-600 hover:text-[#0F1E3D]'
                )}
              >
                Direct Trains
              </Link>

              <button
                type="button"
                onClick={() => setActiveTab('connections')}
                className={cn(
                  'pb-0.5 transition-colors whitespace-nowrap cursor-pointer border-b-2',
                  activeTab === 'connections'
                    ? isDark
                      ? 'text-[#E8C166] font-bold border-[#E8C166]'
                      : 'text-[#0F1E3D] font-bold border-[#0F1E3D]'
                    : isDark
                      ? 'text-slate-300 hover:text-[#E8C166] font-medium border-transparent'
                      : 'text-slate-600 hover:text-[#0F1E3D] font-medium border-transparent'
                )}
              >
                Smart 1-Stop Connections
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('nearby');
                  setShowSmartConnections(true);
                }}
                className={cn(
                  'pb-0.5 transition-colors whitespace-nowrap cursor-pointer border-b-2',
                  activeTab === 'nearby'
                    ? isDark
                      ? 'text-[#E8C166] font-bold border-[#E8C166]'
                      : 'text-[#0F1E3D] font-bold border-[#0F1E3D]'
                    : isDark
                      ? 'text-slate-300 hover:text-[#E8C166] font-medium border-transparent'
                      : 'text-slate-600 hover:text-[#0F1E3D] font-medium border-transparent'
                )}
              >
                Nearby Stations
              </button>

              <button
                type="button"
                onClick={handleStationGuideClick}
                className={cn(
                  'pb-0.5 transition-colors whitespace-nowrap cursor-pointer border-b-2',
                  activeTab === 'guide'
                    ? isDark
                      ? 'text-[#E8C166] font-bold border-[#E8C166]'
                      : 'text-[#0F1E3D] font-bold border-[#0F1E3D]'
                    : isDark
                      ? 'text-slate-300 hover:text-[#E8C166] font-medium border-transparent'
                      : 'text-slate-600 hover:text-[#0F1E3D] font-medium border-transparent'
                )}
              >
                Station Guide
              </button>
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Route alerts"
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer',
                  isDark
                    ? 'border-[#E8C166]/25 bg-[#131C31] text-slate-300 hover:text-[#E8C166]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                )}
              >
                <Bell size={14} />
              </button>

              <ThemeToggle />

              <Link
                href="/login"
                className={cn(
                  'hidden sm:flex items-center gap-2 rounded-full border pl-1.5 pr-3 py-1 transition-colors',
                  isDark
                    ? 'border-[#E8C166]/25 bg-[#131C31] hover:border-[#E8C166]/55'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                )}
              >
                <span
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold',
                    isDark
                      ? 'bg-[#E8C166]/20 text-[#E8C166]'
                      : 'bg-[#0F1E3D] text-white'
                  )}
                >
                  <User size={12} />
                </span>
                <span className="leading-none">
                  <span
                    className={cn(
                      'block text-[11.5px] font-bold',
                      isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                    )}
                  >
                    {displayName}
                  </span>
                  <span
                    className={cn(
                      'block text-[9.5px] mt-0.5',
                      isDark ? 'text-[#E8C166]' : 'text-slate-500'
                    )}
                  >
                    IRCTC Premium
                  </span>
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Centered Sub-Header Title Bar */}
        <div
          className={cn(
            'border-t py-2 px-4 text-center',
            isDark
              ? 'border-[#E8C166]/10 bg-[#0B1120]/60'
              : 'border-slate-100 bg-[#FAF9F6]/90'
          )}
        >
          <h1
            className={cn(
              'text-sm sm:text-[15px] font-bold tracking-tight',
              isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
            )}
          >
            Smart Alternate Route &amp; Connecting Trains Planner
          </h1>
        </div>
      </header>

      {/* =====================================================================
          MAIN WORKSPACE
         ===================================================================== */}
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        {/* Mobile Sub-Nav Pills */}
        <div className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <Link
            href={directSearchHref}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap',
              isDark
                ? 'border-[#E8C166]/20 bg-[#131C31] text-slate-300'
                : 'border-slate-200 bg-white text-slate-700'
            )}
          >
            Direct Trains
          </Link>
          <button
            type="button"
            onClick={() => setActiveTab('connections')}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer',
              activeTab === 'connections'
                ? isDark
                  ? 'border-[#E8C166] bg-[#E8C166]/15 text-[#E8C166]'
                  : 'border-[#0F1E3D] bg-[#0F1E3D] text-white'
                : isDark
                  ? 'border-[#E8C166]/20 bg-[#131C31] text-slate-300'
                  : 'border-slate-200 bg-white text-slate-700'
            )}
          >
            Smart 1-Stop Connections
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('nearby');
              setShowSmartConnections(true);
            }}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer',
              activeTab === 'nearby'
                ? isDark
                  ? 'border-[#E8C166] bg-[#E8C166]/15 text-[#E8C166]'
                  : 'border-[#0F1E3D] bg-[#0F1E3D] text-white'
                : isDark
                  ? 'border-[#E8C166]/20 bg-[#131C31] text-slate-300'
                  : 'border-slate-200 bg-white text-slate-700'
            )}
          >
            Nearby Stations
          </button>
          <button
            type="button"
            onClick={handleStationGuideClick}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer',
              activeTab === 'guide'
                ? isDark
                  ? 'border-[#E8C166] bg-[#E8C166]/15 text-[#E8C166]'
                  : 'border-[#0F1E3D] bg-[#0F1E3D] text-white'
                : isDark
                  ? 'border-[#E8C166]/20 bg-[#131C31] text-slate-300'
                  : 'border-slate-200 bg-white text-slate-700'
            )}
          >
            Station Guide
          </button>
        </div>

        {/* ===================================================================
            TOP AMBER ALERT BANNER + SMART ALGORITHM TOGGLE CARD
           =================================================================== */}
        <section
          aria-label="Direct train availability alert"
          className={cn(
            'rounded-2xl border p-4 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors',
            isDark
              ? 'bg-amber-950/25 border-[#E8C166]/35 shadow-[0_8px_32px_rgba(0,0,0,0.35)]'
              : 'bg-[#FFF6E5] border-[#F6D395] shadow-[0_4px_20px_rgba(217,119,6,0.06)]'
          )}
        >
          {/* Left: Amber Warning Icon & Sold Out Message */}
          <div className="flex items-start sm:items-center gap-3.5">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
                isDark
                  ? 'bg-[#E8C166]/15 border-[#E8C166]/35 text-[#E8C166]'
                  : 'bg-amber-100/80 border-amber-300/80 text-[#D97706]'
              )}
            >
              <AlertTriangle size={20} />
            </div>

            <div>
              <h2
                className={cn(
                  'text-[15px] sm:text-base font-extrabold tracking-tight',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                )}
              >
                Direct Trains Sold Out for {fromCode} → {toCode} ({formatShortDate(journeyDate)})
              </h2>
              <p
                className={cn(
                  'text-xs sm:text-[13px] mt-0.5',
                  isDark ? 'text-slate-300' : 'text-slate-700'
                )}
              >
                No direct berths available. Showing alternate routes via connecting hubs.
              </p>
            </div>
          </div>

          {/* Right: Interactive Toggle Card */}
          <div
            className={cn(
              'flex items-center justify-between sm:justify-start gap-3.5 rounded-xl border px-4 py-2.5 shrink-0 transition-colors',
              isDark
                ? 'bg-[#131C31]/90 border-[#E8C166]/30'
                : 'bg-white border-slate-200/90 shadow-xs'
            )}
          >
            <button
              type="button"
              role="switch"
              aria-checked={showSmartConnections}
              aria-label="Show 1-Stop Rail Connections and Nearby Stations"
              onClick={() => setShowSmartConnections((prev) => !prev)}
              className={cn(
                'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors focus-visible:outline-2',
                showSmartConnections
                  ? isDark
                    ? 'bg-[#E8C166]'
                    : 'bg-[#0D9488]'
                  : isDark
                    ? 'bg-slate-700'
                    : 'bg-slate-300'
              )}
            >
              <span
                className={cn(
                  'inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200',
                  showSmartConnections ? 'translate-x-5' : 'translate-x-0'
                )}
              />
            </button>

            <div className="min-w-0">
              <p
                className={cn(
                  'text-xs sm:text-[13px] font-bold leading-tight',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                )}
              >
                Show 1-Stop Rail Connections &amp; Nearby Stations
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold',
                    showSmartConnections
                      ? isDark
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-[#ECFDF5] text-[#047857]'
                      : isDark
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-slate-100 text-slate-600'
                  )}
                >
                  <Sparkles size={10} />
                  {showSmartConnections ? 'Smart Algorithm Active' : 'Smart Algorithm Paused'}
                </span>
                <span
                  className={cn(
                    'hidden sm:inline text-[10px] font-mono-num',
                    isDark ? 'text-slate-400' : 'text-slate-400'
                  )}
                >
                  {dataSource === 'postgres-stops' ? 'PG Live Graph' : '45–180m Safe Buffer'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Nearby Stations Panel (visible when "Nearby Stations" sub-nav tab is active) */}
        {showSmartConnections && activeTab === 'nearby' && (
          <section
            aria-label="Nearby Feeder Stations"
            className={cn(
              'premium-card p-4 sm:p-5',
              isDark
                ? 'bg-[#131C31]/85 border-[#E8C166]/20'
                : 'bg-white border-[#E5E7EB]'
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Compass size={16} className={isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'} />
                <h2 className={cn('text-sm font-bold', isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]')}>
                  Nearby Feeder &amp; Alternate Origin/Destination Terminals
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('connections')}
                className={cn(
                  'text-xs font-semibold hover:underline cursor-pointer',
                  isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'
                )}
              >
                Back to 1-Stop Planner
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {NEARBY_TERMINALS.map((term) => (
                <div
                  key={term.code}
                  className={cn(
                    'rounded-xl border p-3.5',
                    isDark
                      ? 'bg-[#0B1120]/55 border-slate-700/70'
                      : 'bg-[#FAF9F6] border-slate-200'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn('text-[13px] font-bold', isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]')}>
                      {term.name}
                    </span>
                    <MapPin size={14} className={isDark ? 'text-[#E8C166]' : 'text-slate-500'} />
                  </div>
                  <p className={cn('text-[11px] font-semibold mt-1', isDark ? 'text-emerald-300' : 'text-emerald-700')}>
                    {term.status}
                  </p>
                  <p className={cn('text-[11.5px] mt-1', isDark ? 'text-slate-400' : 'text-slate-600')}>
                    {term.distanceFromOrigin} • {term.note}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ===================================================================
            2-COLUMN CONTENT GRID (Left Map + Journey Card | Right Sidebar)
           =================================================================== */}
        {showSmartConnections ? (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] xl:grid-cols-[minmax(0,1fr)_370px] gap-5 items-start">
            {/* Left Column */}
            <div className="space-y-5 min-w-0">
              <VisualRouteMap
                routes={routes}
                activeRoute={activeRoute}
                onSelectRoute={setSelectedRouteId}
                isDark={isDark}
              />

              <RecommendedJourneyCard
                activeRoute={activeRoute}
                journeyDate={journeyDate}
                isDark={isDark}
              />
            </div>

            {/* Right Sidebar */}
            <SmartAnalyticsSidebar
              routes={routes}
              activeRoute={activeRoute}
              onSelectRoute={setSelectedRouteId}
              isDark={isDark}
            />
          </div>
        ) : (
          <section
            className={cn(
              'premium-card p-8 text-center max-w-2xl mx-auto',
              isDark
                ? 'bg-[#131C31]/85 border-[#E8C166]/20'
                : 'bg-white border-[#E5E7EB]'
            )}
          >
            <div
              className={cn(
                'mx-auto flex h-12 w-12 items-center justify-center rounded-full border',
                isDark
                  ? 'bg-[#E8C166]/15 border-[#E8C166]/35 text-[#E8C166]'
                  : 'bg-amber-50 border-amber-200 text-amber-600'
              )}
            >
              <TrainFront size={22} />
            </div>
            <h2
              className={cn(
                'mt-4 text-lg font-bold',
                isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
              )}
            >
              1-Stop Smart Connections Hidden
            </h2>
            <p className={cn('mt-1.5 text-sm', isDark ? 'text-slate-300' : 'text-slate-600')}>
              All direct trains between {fromCode} and {toCode} on {formatShortDate(journeyDate)} are currently Waitlisted or Sold Out. Re-enable the Smart Route Algorithm to view guaranteed 1-stop transfers.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowSmartConnections(true)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold cursor-pointer',
                  isDark ? 'gold-gradient-btn' : 'navy-btn'
                )}
              >
                <Sparkles size={15} />
                <span>Enable 1-Stop Smart Connections</span>
              </button>
              <Link
                href={directSearchHref}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors',
                  isDark
                    ? 'border-[#E8C166]/30 text-slate-200 hover:bg-[#131C31]'
                    : 'border-slate-300 text-[#0F1E3D] hover:bg-slate-50'
                )}
              >
                <span>View Waitlist Direct Trains</span>
                <ChevronRight size={15} />
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function ConnectingRoutesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm font-medium opacity-75">
          Loading IRCTC Smart Route Planner...
        </div>
      }
    >
      <ConnectingRoutesContent />
    </Suspense>
  );
}
