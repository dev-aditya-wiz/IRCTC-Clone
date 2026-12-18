'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Compass, Info, MapPin, Search, Sparkles } from 'lucide-react';

import { PremiumNavbar } from '@/components/ui/PremiumNavbar';
import { RecommendedJourneyCard } from '@/components/connecting/RecommendedJourneyCard';
import {
  VisualRouteMap,
  type FocusedRouteStop,
} from '@/components/connecting/VisualRouteMap';
import { useTheme } from '@/context/ThemeContext';
import {
  CONNECTING_ROUTES_PLAN,
  NEARBY_TERMINALS,
  type ConnectingRoutePlan,
  type ConnectingRoutesApiResponse,
} from '@/lib/connecting-routes-data';
import { cn } from '@/lib/utils';

type SubNavTab = 'connections' | 'nearby' | 'guide';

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

function getShortHubName(hubStationName: string): string {
  const firstWord = hubStationName.split(' ')[0] ?? hubStationName;
  return firstWord;
}

function ConnectingRoutesContent() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const searchParams = useSearchParams();

  const fromCode = (searchParams.get('from') || 'NDLS').toUpperCase();
  const toCode = (searchParams.get('to') || 'MMCT').toUpperCase();
  const journeyDate = searchParams.get('date') || '2026-12-15';

  const [routes, setRoutes] = useState<ConnectingRoutePlan[]>(CONNECTING_ROUTES_PLAN);
  const [selectedRouteId, setSelectedRouteId] = useState<string>(
    CONNECTING_ROUTES_PLAN[0].id
  );
  const [focusedStop, setFocusedStop] = useState<FocusedRouteStop | null>(null);
  const [amenitiesOpen, setAmenitiesOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<SubNavTab>('connections');

  useEffect(() => {
    let cancelled = false;

    async function loadConnectingRoutes() {
      try {
        const qs = new URLSearchParams({
          from: fromCode,
          to: toCode,
          date: journeyDate,
          minBuffer: '45',
          maxBuffer: '180',
        });
        const res = await fetch(`/api/routes/connecting?${qs.toString()}`);
        if (!res.ok) return;
        const json = (await res.json()) as ConnectingRoutesApiResponse;
        if (!cancelled && Array.isArray(json.routes) && json.routes.length > 0) {
          setRoutes(json.routes);
          setSelectedRouteId((prev) =>
            json.routes.some((r) => r.id === prev) ? prev : json.routes[0].id
          );
        }
      } catch {
        // Keep preloaded typed routes on offline fallback
      }
    }

    void loadConnectingRoutes();
    return () => {
      cancelled = true;
    };
  }, [fromCode, toCode, journeyDate]);

  const activeRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) ?? routes[0],
    [routes, selectedRouteId]
  );

  const directSearchHref = `/search?from=${fromCode}&to=${toCode}&date=${journeyDate}`;

  const handleSelectRoute = (routeId: string) => {
    setSelectedRouteId(routeId);
    setFocusedStop(null);
  };

  const handleStationGuideClick = () => {
    setActiveTab('guide');
    setAmenitiesOpen(true);
    const el = document.getElementById('station-guide-card');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div
      className={cn(
        'min-h-screen transition-colors duration-200',
        isDark ? 'bg-[#060D1F] text-[#F8FAFC]' : 'bg-[#F4F7FC] text-[#0B1F47]'
      )}
    >
      <PremiumNavbar />

      {/* =====================================================================
          SLIM STICKY ROUTE PLANNER SUB-BAR
         ===================================================================== */}
      <div
        className={cn(
          'sticky top-16 z-30 border-b backdrop-blur-xl transition-colors',
          isDark
            ? 'bg-[#060D1F]/92 border-[#94C5FF]/14'
            : 'bg-white/95 border-[#DCE5F2]'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1
                className={cn(
                  'text-[14px] font-extrabold tracking-tight truncate',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0B2559]'
                )}
              >
                Bharat Rail Connecting Routes Planner
              </h1>
              <span
                className={cn(
                  'rounded border px-1.5 py-0.5 text-[9.5px] font-bold tracking-wider uppercase',
                  isDark
                    ? 'bg-[#F5C451]/15 border-[#F5C451]/35 text-[#F5C451]'
                    : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#1D5BFF]'
                )}
              >
                1-STOP
              </span>
            </div>

            <nav
              aria-label="Breadcrumb"
              className={cn(
                'hidden sm:flex items-center gap-1 text-[11px] mt-0.5',
                isDark ? 'text-slate-400' : 'text-[#435574]'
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
              <span className={isDark ? 'text-slate-200' : 'text-[#0B2559]'}>
                {fromCode} → {toCode}
              </span>
            </nav>
          </div>

          <Link
            href={directSearchHref}
            className={cn(
              'hidden xl:inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors',
              isDark
                ? 'bg-[#0E1A33] border-[#94C5FF]/20 text-slate-200 hover:border-[#F5C451]/55'
                : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#435574] hover:border-[#1D5BFF]/45'
            )}
          >
            <Search size={13} className={isDark ? 'text-[#F5C451]' : 'text-[#1D5BFF]'} />
            <span className="tabular-nums">
              {activeRoute.leg1.fromStationName} ({fromCode}) →{' '}
              {activeRoute.leg2.toStationName} ({toCode}) · {formatPillDate(journeyDate)} · 1 Passenger
            </span>
          </Link>

          <nav
            aria-label="Route planner sub navigation"
            className="hidden lg:flex items-center gap-5 text-[13px] shrink-0"
          >
            <Link
              href={directSearchHref}
              className={cn(
                'pb-0.5 font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 border-transparent',
                isDark
                  ? 'text-slate-300 hover:text-[#F5C451]'
                  : 'text-[#435574] hover:text-[#0B2559]'
              )}
            >
              Direct Trains
            </Link>

            <button
              type="button"
              onClick={() => setActiveTab('connections')}
              className={cn(
                'pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2',
                activeTab === 'connections'
                  ? isDark
                    ? 'text-[#F5C451] font-bold border-[#F5C451]'
                    : 'text-[#0B2559] font-bold border-[#0B2559]'
                  : isDark
                    ? 'text-slate-300 hover:text-[#F5C451] font-medium border-transparent'
                    : 'text-[#435574] hover:text-[#0B2559] font-medium border-transparent'
              )}
            >
              Smart 1-Stop Connections
            </button>

            <button
              type="button"
              onClick={() =>
                setActiveTab((prev) => (prev === 'nearby' ? 'connections' : 'nearby'))
              }
              className={cn(
                'pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2',
                activeTab === 'nearby'
                  ? isDark
                    ? 'text-[#F5C451] font-bold border-[#F5C451]'
                    : 'text-[#0B2559] font-bold border-[#0B2559]'
                  : isDark
                    ? 'text-slate-300 hover:text-[#F5C451] font-medium border-transparent'
                    : 'text-[#435574] hover:text-[#0B2559] font-medium border-transparent'
              )}
            >
              Nearby Stations
            </button>

            <button
              type="button"
              onClick={handleStationGuideClick}
              className={cn(
                'pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2',
                activeTab === 'guide'
                  ? isDark
                    ? 'text-[#F5C451] font-bold border-[#F5C451]'
                    : 'text-[#0B2559] font-bold border-[#0B2559]'
                  : isDark
                    ? 'text-slate-300 hover:text-[#F5C451] font-medium border-transparent'
                    : 'text-[#435574] hover:text-[#0B2559] font-medium border-transparent'
              )}
            >
              Station Guide
            </button>
          </nav>
        </div>
      </div>

      {/* =====================================================================
          MAIN WORKSPACE (GOOGLE MAPS / SBB-STYLE 2-COLUMN SPLIT SCREEN)
         ===================================================================== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 space-y-4">
        {/* Mobile Sub-Nav Pills */}
        <div className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <Link
            href={directSearchHref}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap',
              isDark
                ? 'border-[#94C5FF]/20 bg-[#0E1A33] text-slate-300'
                : 'border-[#DCE5F2] bg-white text-[#435574]'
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
                  ? 'border-[#F5C451] bg-[#F5C451]/15 text-[#F5C451]'
                  : 'border-[#0B2559] bg-[#0B2559] text-white'
                : isDark
                  ? 'border-[#94C5FF]/20 bg-[#0E1A33] text-slate-300'
                  : 'border-[#DCE5F2] bg-white text-[#435574]'
            )}
          >
            Smart 1-Stop Connections
          </button>
          <button
            type="button"
            onClick={() =>
              setActiveTab((prev) => (prev === 'nearby' ? 'connections' : 'nearby'))
            }
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer',
              activeTab === 'nearby'
                ? isDark
                  ? 'border-[#F5C451] bg-[#F5C451]/15 text-[#F5C451]'
                  : 'border-[#0B2559] bg-[#0B2559] text-white'
                : isDark
                  ? 'border-[#94C5FF]/20 bg-[#0E1A33] text-slate-300'
                  : 'border-[#DCE5F2] bg-white text-[#435574]'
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
                  ? 'border-[#F5C451] bg-[#F5C451]/15 text-[#F5C451]'
                  : 'border-[#0B2559] bg-[#0B2559] text-white'
                : isDark
                  ? 'border-[#94C5FF]/20 bg-[#0E1A33] text-slate-300'
                  : 'border-[#DCE5F2] bg-white text-[#435574]'
            )}
          >
            Station Guide
          </button>
        </div>

        {/* Clean 1-Line Status Strip */}
        <div
          className={cn(
            'flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs',
            isDark
              ? 'bg-[#0E1A33]/85 border-[#94C5FF]/15 text-slate-200'
              : 'bg-white border-[#DCE5F2] text-[#435574]'
          )}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Info
              size={14}
              className={cn('shrink-0', isDark ? 'text-[#F5C451]' : 'text-[#EA580C]')}
            />
            <p className="font-medium truncate sm:whitespace-normal tabular-nums">
              Direct trains sold out for {formatPillDate(journeyDate)} · Showing{' '}
              {routes.length} guaranteed 1-stop Bharat Rail routes
            </p>
          </div>
          <Link
            href={directSearchHref}
            className={cn(
              'text-[11.5px] font-semibold hover:underline shrink-0',
              isDark ? 'text-[#F5C451]' : 'text-[#1D5BFF]'
            )}
          >
            Check waitlist direct trains →
          </Link>
        </div>

        {/* Nearby Stations Panel (when Nearby Stations tab selected) */}
        {activeTab === 'nearby' && (
          <section
            aria-label="Nearby Feeder Stations"
            className={cn(
              'rounded-2xl border p-4',
              isDark
                ? 'bg-[#0E1A33] border-[#94C5FF]/18'
                : 'bg-white border-[#DCE5F2]'
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Compass
                  size={15}
                  className={isDark ? 'text-[#F5C451]' : 'text-[#1D5BFF]'}
                />
                <h2
                  className={cn(
                    'text-[13.5px] font-bold',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0B2559]'
                  )}
                >
                  Nearby Feeder &amp; Alternate Terminals
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('connections')}
                className={cn(
                  'text-xs font-semibold hover:underline cursor-pointer',
                  isDark ? 'text-[#F5C451]' : 'text-[#1D5BFF]'
                )}
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {NEARBY_TERMINALS.map((term) => (
                <div
                  key={term.code}
                  className={cn(
                    'rounded-xl border p-3',
                    isDark
                      ? 'bg-[#060D1F]/65 border-[#94C5FF]/14'
                      : 'bg-[#F4F7FC] border-[#DCE5F2]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'text-[13px] font-bold',
                        isDark ? 'text-[#F8FAFC]' : 'text-[#0B2559]'
                      )}
                    >
                      {term.name}
                    </span>
                    <MapPin
                      size={13}
                      className={isDark ? 'text-[#F5C451]' : 'text-[#1D5BFF]'}
                    />
                  </div>
                  <p
                    className={cn(
                      'text-[11px] font-semibold mt-1',
                      isDark ? 'text-[#34D399]' : 'text-[#059669]'
                    )}
                  >
                    {term.status}
                  </p>
                  <p
                    className={cn(
                      'text-[11.5px] mt-1',
                      isDark ? 'text-slate-400' : 'text-[#435574]'
                    )}
                  >
                    {term.distanceFromOrigin} · {term.note}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ===================================================================
            2-COLUMN SPLIT SCREEN (LEFT: DECISION PANEL | RIGHT: STICKY MAP)
           =================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (lg:col-span-5 — Clean Decision Panel) */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            {/* 3 Compact Clickable Route Selector Pills */}
            <div
              role="radiogroup"
              aria-label="Choose 1-stop connecting route"
              className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-2"
            >
              {routes.map((route) => {
                const isActive = route.id === activeRoute.id;
                const shortHub = getShortHubName(route.hubStationName);

                return (
                  <button
                    key={route.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    aria-label={`Via ${shortHub}, ${route.totalDuration}, ₹${route.totalFare.toLocaleString('en-IN')}${
                      route.isRecommended ? ', Best option' : ''
                    }`}
                    onClick={() => handleSelectRoute(route.id)}
                    className={cn(
                      'rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer',
                      isActive
                        ? isDark
                          ? 'bg-[#0E1A33] border-[#F5C451] shadow-[0_0_0_1px_rgba(245,196,81,0.45)]'
                          : 'bg-white border-[#1D5BFF] shadow-[0_0_0_1px_rgba(29,91,255,0.35)]'
                        : isDark
                          ? 'bg-[#0E1A33]/70 border-[#94C5FF]/15 hover:border-[#94C5FF]/35'
                          : 'bg-white/85 border-[#DCE5F2] hover:border-[#1D5BFF]/40'
                    )}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={cn(
                          'text-[12.5px] font-bold truncate',
                          isActive
                            ? isDark
                              ? 'text-[#F5C451]'
                              : 'text-[#0B2559]'
                            : isDark
                              ? 'text-[#F8FAFC]'
                              : 'text-[#0B2559]'
                        )}
                      >
                        Via {shortHub}
                      </span>
                      {route.isRecommended && (
                        <span
                          className={cn(
                            'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-bold shrink-0',
                            isDark
                              ? 'bg-[#34D399]/18 text-[#34D399]'
                              : 'bg-[#ECFDF5] text-[#059669]'
                          )}
                        >
                          <Sparkles size={9} />
                          Best
                        </span>
                      )}
                    </div>
                    <div
                      className={cn(
                        'mt-1 text-[11.5px] font-semibold font-mono-num tabular-nums truncate',
                        isDark ? 'text-slate-300' : 'text-[#435574]'
                      )}
                    >
                      {route.totalDuration} · ₹{route.totalFare.toLocaleString('en-IN')}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected 1-Stop Journey Timeline + Sticky Fare Bar */}
            <RecommendedJourneyCard
              activeRoute={activeRoute}
              journeyDate={journeyDate}
              isDark={isDark}
              focusedStop={focusedStop}
              onSelectStop={setFocusedStop}
              amenitiesOpen={amenitiesOpen}
              onToggleAmenities={() => setAmenitiesOpen((prev) => !prev)}
            />
          </div>

          {/* Right Column (lg:col-span-7 — Large Sticky Interactive Leaflet Map) */}
          <div className="lg:col-span-7 lg:sticky lg:top-32 min-w-0">
            <VisualRouteMap
              activeRoute={activeRoute}
              isDark={isDark}
              focusedStop={focusedStop}
              onSelectStop={setFocusedStop}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ConnectingRoutesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm font-medium opacity-75">
          Loading Bharat Rail Smart Route Planner...
        </div>
      }
    >
      <ConnectingRoutesContent />
    </Suspense>
  );
}
