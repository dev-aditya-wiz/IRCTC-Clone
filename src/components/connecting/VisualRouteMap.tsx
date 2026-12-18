'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import { ExternalLink, Maximize2, Minimize2, X } from 'lucide-react';
import type { ConnectingRoutePlan } from '@/lib/connecting-routes-data';
import type { FocusedRouteStop } from '@/components/connecting/LeafletRouteMapCanvas';
import { cn } from '@/lib/utils';

const LeafletRouteMapCanvas = dynamic(
  () => import('@/components/connecting/LeafletRouteMapCanvas'),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center text-xs font-medium text-slate-500">
        Loading interactive Bharat Rail map...
      </div>
    ),
  }
);

export type { FocusedRouteStop };

interface VisualRouteMapProps {
  activeRoute: ConnectingRoutePlan;
  isDark: boolean;
  focusedStop: FocusedRouteStop | null;
  onSelectStop: (stop: FocusedRouteStop | null) => void;
}

export const VisualRouteMap: React.FC<VisualRouteMapProps> = ({
  activeRoute,
  isDark,
  focusedStop,
  onSelectStop,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen]);

  const hubWaypoint = encodeURIComponent(`${activeRoute.hubStationName} Railway Station`);
  const googleMapsExternalUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    `${activeRoute.leg1.fromStationName} Railway Station`
  )}&waypoints=${hubWaypoint}&destination=${encodeURIComponent(
    `${activeRoute.leg2.toStationName} Railway Station`
  )}&travelmode=transit`;

  return (
    <>
      <section
        aria-label="Interactive Rail Route Map"
        className={cn(
          'rounded-2xl border overflow-hidden transition-colors',
          isDark
            ? 'bg-[#0E1A33] border-[#94C5FF]/18 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
            : 'bg-white border-[#DCE5F2] shadow-[0_8px_28px_-6px_rgba(11,37,89,0.10)]'
        )}
      >
        {/* Clean Map Header Bar */}
        <div
          className={cn(
            'flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 border-b',
            isDark ? 'border-[#94C5FF]/14' : 'border-[#DCE5F2]'
          )}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2
                className={cn(
                  'text-[14px] font-bold tracking-tight',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0B2559]'
                )}
              >
                Live Rail Corridor Map
              </h2>
              <span
                className={cn(
                  'text-xs font-semibold tabular-nums whitespace-nowrap',
                  isDark ? 'text-[#F5C451]' : 'text-[#1D5BFF]'
                )}
              >
                {activeRoute.leg1.fromStation} → {activeRoute.hubStationCode} →{' '}
                {activeRoute.leg2.toStation}
              </span>
            </div>
            <p
              className={cn(
                'text-[11.5px] mt-0.5 tabular-nums',
                isDark ? 'text-slate-400' : 'text-[#435574]'
              )}
            >
              {activeRoute.totalDistance} · {activeRoute.totalDuration} ·{' '}
              {activeRoute.leg1.stops.length + activeRoute.leg2.stops.length - 1} stations
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={googleMapsExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap',
                isDark
                  ? 'bg-[#060D1F]/70 border-[#94C5FF]/20 text-[#F8FAFC] hover:border-[#F5C451]/55 hover:text-[#F5C451]'
                  : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#0B2559] hover:border-[#1D5BFF]/45 hover:text-[#1D5BFF]'
              )}
            >
              <span>Open in Google Maps</span>
              <ExternalLink size={12} />
            </a>

            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              aria-label="Expand map to fullscreen"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                isDark
                  ? 'bg-[#060D1F]/70 border-[#94C5FF]/20 text-[#F8FAFC] hover:border-[#F5C451]/55 hover:text-[#F5C451]'
                  : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#0B2559] hover:border-[#1D5BFF]/45 hover:text-[#1D5BFF]'
              )}
            >
              <Maximize2 size={12} />
              <span className="hidden sm:inline">Expand</span>
            </button>
          </div>
        </div>

        {/* Map Canvas Container */}
        <div
          className={cn(
            'relative w-full h-[560px] lg:h-[640px]',
            isDark ? 'bg-[#060D1F]' : 'bg-[#F4F7FC]'
          )}
        >
          {!isFullscreen && (
            <LeafletRouteMapCanvas
              activeRoute={activeRoute}
              isDark={isDark}
              focusedStop={focusedStop}
              onSelectStop={onSelectStop}
            />
          )}
        </div>
      </section>

      {/* Fullscreen Map Modal (portaled to document.body to escape sticky stacking contexts) */}
      {isFullscreen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Fullscreen Rail Route Map"
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm"
          >
            <div
              className={cn(
                'relative flex h-full w-full max-w-7xl flex-col overflow-hidden rounded-2xl border shadow-2xl',
                isDark
                  ? 'bg-[#0E1A33] border-[#94C5FF]/25'
                  : 'bg-white border-[#DCE5F2]'
              )}
            >
              <div
                className={cn(
                  'flex items-center justify-between gap-3 px-4 py-3 border-b shrink-0',
                  isDark ? 'border-[#94C5FF]/16' : 'border-[#DCE5F2]'
                )}
              >
                <div className="min-w-0">
                  <h3
                    className={cn(
                      'text-sm font-bold tracking-tight truncate',
                      isDark ? 'text-[#F8FAFC]' : 'text-[#0B2559]'
                    )}
                  >
                    {activeRoute.leg1.fromStationName} ({activeRoute.leg1.fromStation}) →{' '}
                    {activeRoute.hubStationName} ({activeRoute.hubStationCode}) →{' '}
                    {activeRoute.leg2.toStationName} ({activeRoute.leg2.toStation})
                  </h3>
                  <p
                    className={cn(
                      'text-xs tabular-nums',
                      isDark ? 'text-slate-400' : 'text-[#435574]'
                    )}
                  >
                    {activeRoute.totalDistance} · {activeRoute.totalDuration} ·{' '}
                    {activeRoute.alternateTrainsSummary}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={googleMapsExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                      isDark
                        ? 'bg-[#060D1F]/70 border-[#94C5FF]/20 text-[#F8FAFC] hover:border-[#F5C451]'
                        : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#0B2559] hover:border-[#1D5BFF]'
                    )}
                  >
                    <span className="hidden sm:inline">Open in Google Maps</span>
                    <ExternalLink size={12} />
                  </a>

                  <button
                    type="button"
                    onClick={() => setIsFullscreen(false)}
                    aria-label="Exit fullscreen map"
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                      isDark
                        ? 'bg-[#060D1F]/70 border-[#94C5FF]/20 text-[#F8FAFC] hover:border-[#F5C451]'
                        : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#0B2559] hover:border-[#1D5BFF]'
                    )}
                  >
                    <Minimize2 size={12} />
                    <span>Exit</span>
                    <X size={12} className="sm:hidden" />
                  </button>
                </div>
              </div>

              <div className="relative flex-1 min-h-0">
                <LeafletRouteMapCanvas
                  activeRoute={activeRoute}
                  isDark={isDark}
                  focusedStop={focusedStop}
                  onSelectStop={onSelectStop}
                  isFullscreen
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
