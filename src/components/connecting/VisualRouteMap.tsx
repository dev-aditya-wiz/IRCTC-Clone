'use client';

import React, { useState } from 'react';
import { Clock, ExternalLink, Map as MapIcon, MapPin } from 'lucide-react';
import {
  DESTINATION_POINT,
  ORIGIN_POINT,
  type ConnectingRoutePlan,
} from '@/lib/connecting-routes-data';
import { cn } from '@/lib/utils';

interface VisualRouteMapProps {
  routes: ConnectingRoutePlan[];
  activeRoute: ConnectingRoutePlan;
  onSelectRoute: (routeId: string) => void;
  isDark: boolean;
}

function buildCurvedPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  bendX: number,
  bendY: number
): string {
  const cx = (x1 + x2) / 2 + bendX;
  const cy = (y1 + y2) / 2 + bendY;
  return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
}

export const VisualRouteMap: React.FC<VisualRouteMapProps> = ({
  routes,
  activeRoute,
  onSelectRoute,
  isDark,
}) => {
  const [mapMode, setMapMode] = useState<'corridor' | 'google'>('corridor');

  const origin = ORIGIN_POINT;
  const hub = activeRoute.hubPoint;
  const dest = DESTINATION_POINT;

  const hubWaypoint = encodeURIComponent(`${activeRoute.hubStationName} Railway Station`);
  const googleMapsExternalUrl = `https://www.google.com/maps/dir/?api=1&origin=New+Delhi+Railway+Station&waypoints=${hubWaypoint}&destination=Mumbai+Central+Railway+Station&travelmode=transit`;
  const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const googleMapsEmbedUrl = googleMapsApiKey
    ? `https://www.google.com/maps/embed/v1/directions?key=${googleMapsApiKey}&origin=New+Delhi+Railway+Station&waypoints=${hubWaypoint}&destination=Mumbai+Central+Railway+Station&mode=transit`
    : `https://maps.google.com/maps?saddr=New+Delhi+Railway+Station&daddr=${hubWaypoint}+to:Mumbai+Central+Railway+Station&output=embed`;

  // Dynamic Bezier offsets per hub so paths sweep naturally across the map
  const leg1Bend =
    hub.code === 'KOTA'
      ? { x: -24, y: -6 }
      : hub.code === 'VGLJ'
        ? { x: 20, y: -6 }
        : { x: 16, y: -6 };

  const leg2Bend =
    hub.code === 'KOTA'
      ? { x: 26, y: 20 }
      : hub.code === 'VGLJ'
        ? { x: 36, y: 26 }
        : { x: 28, y: 24 };

  const leg1Path = buildCurvedPath(origin.x, origin.y, hub.x, hub.y, leg1Bend.x, leg1Bend.y);
  const leg2Path = buildCurvedPath(hub.x, hub.y, dest.x, dest.y, leg2Bend.x, leg2Bend.y);

  // Colors tuned for NextGen Clean (Light) and National Luxury Transit (Dark)
  const seaFill = isDark ? '#0A1324' : '#CAE4F4';
  const landFill = isDark ? '#15223B' : '#EFE7D2';
  const landAltFill = isDark ? '#192946' : '#E7DEC6';
  const regionStroke = isDark ? 'rgba(232, 193, 102, 0.16)' : '#CBBFA2';
  const coastStroke = isDark ? 'rgba(232, 193, 102, 0.28)' : '#9EC3DA';
  const leg1Stroke = isDark ? '#E8C166' : '#1E3A5F';
  const leg2Stroke = isDark ? '#F3D58D' : '#1E3A5F';
  const nodeOuter = isDark ? '#0B1120' : '#FFFFFF';
  const primaryText = isDark ? '#F8FAFC' : '#0F1E3D';
  const secondaryText = isDark ? '#CBD5E1' : '#475569';
  const pillBg = isDark ? 'rgba(11, 17, 32, 0.88)' : 'rgba(255, 255, 255, 0.94)';
  const pillBorder = isDark ? 'rgba(232, 193, 102, 0.34)' : '#CBD5E1';

  return (
    <section
      aria-label="Visual Route Map"
      className={cn(
        'premium-card overflow-hidden transition-all',
        isDark
          ? 'bg-[#131C31]/85 border-[#E8C166]/20'
          : 'bg-white border-[#E5E7EB]'
      )}
    >
      {/* Card Header */}
      <div
        className={cn(
          'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 px-5 py-3.5 border-b',
          isDark ? 'border-[#E8C166]/15' : 'border-slate-100'
        )}
      >
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              className={cn(
                'text-[15px] font-bold tracking-tight',
                isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
              )}
            >
              Visual Route Map
            </h2>
            <span
              className={cn(
                'text-xs font-semibold font-mono-num tabular-nums whitespace-nowrap',
                isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
              )}
            >
              {activeRoute.totalDistance} • {activeRoute.totalDuration} overall
            </span>
          </div>
          <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-300' : 'text-slate-600')}>
            Visual Journey Route:{' '}
            <span className={cn('font-semibold', isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]')}>
              New Delhi (NDLS) → {activeRoute.hubStationName} ({activeRoute.hubStationCode}) → Mumbai Central (MMCT)
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Map Mode Segmented Toggle */}
          <div
            role="group"
            aria-label="Map view mode"
            className={cn(
              'inline-flex items-center rounded-full p-0.5 border transition-colors',
              isDark
                ? 'bg-[#0B1120] border-[#E8C166]/25'
                : 'bg-[#F4F7FC] border-[#0F1E3D]/15'
            )}
          >
            <button
              type="button"
              onClick={() => setMapMode('corridor')}
              aria-pressed={mapMode === 'corridor'}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer',
                mapMode === 'corridor'
                  ? isDark
                    ? 'bg-[#E8C166] text-[#0B1120] shadow-sm'
                    : 'bg-[#0F1E3D] text-[#F4F7FC] shadow-sm'
                  : isDark
                    ? 'text-slate-300 hover:text-[#E8C166]'
                    : 'text-[#0F1E3D]/70 hover:text-[#0F1E3D]'
              )}
            >
              <MapPin
                size={12}
                className={cn(
                  mapMode === 'corridor'
                    ? isDark
                      ? 'text-[#0B1120]'
                      : 'text-[#D97706]'
                    : 'opacity-75'
                )}
              />
              <span>Rail Corridor</span>
            </button>
            <button
              type="button"
              onClick={() => setMapMode('google')}
              aria-pressed={mapMode === 'google'}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer',
                mapMode === 'google'
                  ? isDark
                    ? 'bg-[#E8C166] text-[#0B1120] shadow-sm'
                    : 'bg-[#0F1E3D] text-[#F4F7FC] shadow-sm'
                  : isDark
                    ? 'text-slate-300 hover:text-[#E8C166]'
                    : 'text-[#0F1E3D]/70 hover:text-[#0F1E3D]'
              )}
            >
              <MapIcon
                size={12}
                className={cn(
                  mapMode === 'google'
                    ? isDark
                      ? 'text-[#0B1120]'
                      : 'text-[#D97706]'
                    : 'opacity-75'
                )}
              />
              <span>Google Maps</span>
            </button>
          </div>

          {/* Open in Google Maps External Link */}
          <a
            href={googleMapsExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap',
              isDark
                ? 'bg-[#0B1120]/80 border-[#E8C166]/30 text-[#E8C166] hover:bg-[#E8C166]/10 hover:border-[#E8C166]'
                : 'bg-[#F4F7FC] border-[#D97706]/35 text-[#0F1E3D] hover:bg-[#D97706]/10 hover:border-[#D97706]'
            )}
          >
            <span>Open in Google Maps</span>
            <ExternalLink
              size={12}
              className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'}
            />
          </a>
        </div>
      </div>

      {/* Interactive Map Canvas */}
      <div className="relative p-3 sm:p-4">
        {mapMode === 'google' ? (
          <div
            className={cn(
              'relative w-full overflow-hidden rounded-xl border',
              isDark ? 'border-[#E8C166]/20 bg-[#0B1120]' : 'border-[#0F1E3D]/15 bg-[#F4F7FC]'
            )}
          >
            <iframe
              key={googleMapsEmbedUrl}
              src={googleMapsEmbedUrl}
              title={`Live Google Maps route from New Delhi to Mumbai Central via ${activeRoute.hubStationName}`}
              className="h-[340px] sm:h-[380px] w-full rounded-xl border-0 block"
              style={
                isDark
                  ? { filter: 'invert(90%) hue-rotate(180deg) contrast(95%)' }
                  : undefined
              }
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />

            {/* Slim Floating Hub-Switcher Bar */}
            <div
              className={cn(
                'absolute bottom-3 left-1/2 -translate-x-1/2 z-10 max-w-[calc(100%-1.5rem)] flex items-center gap-1.5 rounded-full px-2 py-1.5 border backdrop-blur-md shadow-lg overflow-x-auto',
                isDark
                  ? 'bg-[#0B1120]/90 border-[#E8C166]/30'
                  : 'bg-[#F4F7FC]/95 border-[#0F1E3D]/15'
              )}
            >
              <span
                className={cn(
                  'hidden sm:inline-block pl-2 pr-1 text-[11px] font-semibold whitespace-nowrap',
                  isDark ? 'text-slate-300' : 'text-[#0F1E3D]/70'
                )}
              >
                Hub:
              </span>
              {routes.map((route) => {
                const isActive = route.id === activeRoute.id;
                return (
                  <button
                    key={route.id}
                    type="button"
                    onClick={() => onSelectRoute(route.id)}
                    aria-pressed={isActive}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer',
                      isActive
                        ? isDark
                          ? 'bg-[#E8C166] text-[#0B1120] shadow-sm'
                          : 'bg-[#0F1E3D] text-[#F4F7FC] shadow-sm ring-1 ring-[#D97706]/50'
                        : isDark
                          ? 'text-slate-200 hover:bg-white/10 hover:text-[#E8C166]'
                          : 'text-[#0F1E3D]/80 hover:bg-[#0F1E3D]/10'
                    )}
                  >
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        isActive
                          ? isDark
                            ? 'bg-[#0B1120]'
                            : 'bg-[#D97706]'
                          : isDark
                            ? 'bg-[#E8C166]/60'
                            : 'bg-[#D97706]/70'
                      )}
                    />
                    <span>{route.hubStationName}</span>
                    <span className="opacity-70 font-mono-num">({route.hubStationCode})</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
        <div
          className={cn(
            'relative w-full overflow-hidden rounded-xl border',
            isDark ? 'border-[#E8C166]/20 bg-[#0A1324]' : 'border-slate-200/90 bg-[#CAE4F4]'
          )}
        >
          <svg
            viewBox="0 0 820 310"
            className="w-full h-auto block select-none"
            role="img"
            aria-label={`Interactive rail route map from New Delhi to Mumbai Central via ${activeRoute.hubStationName}`}
          >
            <defs>
              <linearGradient id="routeLegGradLight" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0F1E3D" />
                <stop offset="100%" stopColor="#2563EB" />
              </linearGradient>
              <linearGradient id="routeLegGradDark" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F3D58D" />
                <stop offset="100%" stopColor="#E8C166" />
              </linearGradient>
              <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Sea / Canvas Backdrop */}
            <rect x="0" y="0" width="820" height="310" fill={seaFill} />

            {/* Subtle Lat/Lon Grid */}
            <g stroke={isDark ? 'rgba(148,163,184,0.06)' : 'rgba(15,30,61,0.05)'} strokeWidth="1">
              <line x1="0" y1="80" x2="820" y2="80" />
              <line x1="0" y1="160" x2="820" y2="160" />
              <line x1="0" y1="240" x2="820" y2="240" />
              <line x1="200" y1="0" x2="200" y2="310" />
              <line x1="410" y1="0" x2="410" y2="310" />
              <line x1="620" y1="0" x2="620" y2="310" />
            </g>

            {/* Indian Subcontinent (North, West, Central & Deccan Region Silhouette) */}
            <path
              d="M 248 0 L 820 0 L 820 310 L 188 310 L 182 288 L 176 268 L 172 246 L 166 226 L 154 218 L 146 226 L 136 240 L 116 246 L 94 242 L 74 226 L 68 206 L 84 196 L 96 190 L 76 184 L 62 174 L 78 164 L 106 164 L 118 148 L 102 128 L 112 104 L 142 86 L 168 62 L 198 34 L 222 10 Z"
              fill={landFill}
              stroke={coastStroke}
              strokeWidth="1.8"
            />

            {/* Sub-regional geographic shading (Rajasthan / MP / Maharashtra / UP) */}
            <path
              d="M 118 148 L 184 114 L 246 84 L 288 124 L 266 174 L 196 188 L 152 174 Z"
              fill={landAltFill}
              opacity="0.72"
            />
            <path
              d="M 332 16 L 442 32 L 548 74 L 594 128 L 512 166 L 408 156 L 348 112 L 320 64 Z"
              fill={landAltFill}
              opacity="0.6"
            />
            <path
              d="M 266 174 L 408 156 L 520 182 L 548 258 L 418 310 L 196 310 L 176 268 L 210 218 Z"
              fill={landAltFill}
              opacity="0.48"
            />

            {/* Subtle State / Corridor Boundary Lines */}
            <g
              fill="none"
              stroke={regionStroke}
              strokeWidth="1.1"
              strokeDasharray="4 4"
            >
              <path d="M 150 92 L 248 112 L 298 154 L 258 202 L 166 226" />
              <path d="M 298 154 L 418 148 L 502 186 L 580 158" />
              <path d="M 338 42 L 372 108 L 440 132 L 544 122" />
              <path d="M 176 268 L 274 256 L 386 278 L 494 242" />
              <path d="M 598 46 L 648 94 L 690 152 L 642 224" />
            </g>

            {/* Decorative Subtle River / Contour Lines */}
            <path
              d="M 366 106 Q 430 120 510 108 T 654 134"
              fill="none"
              stroke={isDark ? 'rgba(96, 165, 250, 0.22)' : 'rgba(96, 165, 250, 0.35)'}
              strokeWidth="1.3"
            />

            {/* Subtle Heritage Monument Silhouette near Agra (Taj Corridor) */}
            <g
              transform="translate(304, 128)"
              opacity={activeRoute.hubStationCode === 'AGC' ? 0.85 : 0.4}
            >
              <rect
                x="0"
                y="12"
                width="24"
                height="12"
                rx="1.5"
                fill={isDark ? '#2B3B5E' : '#D5CCB4'}
                stroke={isDark ? '#E8C166' : '#8D8167'}
                strokeWidth="0.9"
              />
              <path
                d="M 6 12 C 6 4, 18 4, 18 12 Z"
                fill={isDark ? '#384D78' : '#E7E0CD'}
                stroke={isDark ? '#E8C166' : '#8D8167'}
                strokeWidth="0.9"
              />
              <line
                x1="12"
                y1="2"
                x2="12"
                y2="5"
                stroke={isDark ? '#E8C166' : '#8D8167'}
                strokeWidth="1"
              />
              <rect x="2" y="6" width="2.2" height="16" fill={isDark ? '#E8C166' : '#9E9278'} opacity="0.65" />
              <rect x="19.8" y="6" width="2.2" height="16" fill={isDark ? '#E8C166' : '#9E9278'} opacity="0.65" />
            </g>

            {/* Inactive Alternate Hub Dashed Preview Arcs */}
            {routes
              .filter((r) => r.id !== activeRoute.id)
              .map((alt) => (
                <g key={alt.id} opacity="0.35">
                  <path
                    d={buildCurvedPath(origin.x, origin.y, alt.hubPoint.x, alt.hubPoint.y, 0, 0)}
                    fill="none"
                    stroke={isDark ? '#94A3B8' : '#64748B'}
                    strokeWidth="1.4"
                    strokeDasharray="3 4"
                  />
                  <path
                    d={buildCurvedPath(alt.hubPoint.x, alt.hubPoint.y, dest.x, dest.y, 10, 14)}
                    fill="none"
                    stroke={isDark ? '#94A3B8' : '#64748B'}
                    strokeWidth="1.4"
                    strokeDasharray="3 4"
                  />
                </g>
              ))}

            {/* Active Route Paths (Leg 1 & Leg 2) */}
            <g filter={isDark ? 'url(#goldGlow)' : undefined}>
              {/* Outer soft rail track halo */}
              <path
                d={leg1Path}
                fill="none"
                stroke={isDark ? 'rgba(232,193,102,0.22)' : 'rgba(37,99,235,0.18)'}
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d={leg2Path}
                fill="none"
                stroke={isDark ? 'rgba(232,193,102,0.22)' : 'rgba(37,99,235,0.18)'}
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Main solid rail line */}
              <path
                d={leg1Path}
                fill="none"
                stroke={isDark ? 'url(#routeLegGradDark)' : leg1Stroke}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d={leg2Path}
                fill="none"
                stroke={isDark ? 'url(#routeLegGradDark)' : leg2Stroke}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </g>

            {/* Clickable Alternate Hub Pins */}
            {routes
              .filter((r) => r.id !== activeRoute.id)
              .map((alt) => (
                <g
                  key={alt.id}
                  onClick={() => onSelectRoute(alt.id)}
                  className="cursor-pointer group"
                  role="button"
                  tabIndex={0}
                  aria-label={`Switch route to ${alt.alternateLabel}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectRoute(alt.id);
                    }
                  }}
                >
                  <circle
                    cx={alt.hubPoint.x}
                    cy={alt.hubPoint.y}
                    r="11"
                    fill="transparent"
                  />
                  <circle
                    cx={alt.hubPoint.x}
                    cy={alt.hubPoint.y}
                    r="4.8"
                    fill={nodeOuter}
                    stroke={isDark ? '#E8C166' : '#475569'}
                    strokeWidth="2"
                  />
                  <rect
                    x={alt.hubPoint.x - 23}
                    y={alt.hubPoint.y + 8}
                    width="46"
                    height="15"
                    rx="7.5"
                    fill={pillBg}
                    stroke={pillBorder}
                    strokeWidth="0.9"
                  />
                  <text
                    x={alt.hubPoint.x}
                    y={alt.hubPoint.y + 18.5}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="700"
                    fill={secondaryText}
                  >
                    {alt.hubStationCode}
                  </text>
                </g>
              ))}

            {/* Origin Node: NDLS */}
            <g>
              <circle cx={origin.x} cy={origin.y} r="9" fill={isDark ? 'rgba(232,193,102,0.22)' : 'rgba(15,30,61,0.14)'} />
              <circle
                cx={origin.x}
                cy={origin.y}
                r="5.5"
                fill={nodeOuter}
                stroke={isDark ? '#E8C166' : '#0F1E3D'}
                strokeWidth="2.6"
              />
              {/* Stylized Train Badge (Vande Bharat / Origin) */}
              <g transform={`translate(${origin.x + 12}, ${origin.y - 12})`}>
                <rect
                  x="0"
                  y="0"
                  width="36"
                  height="16"
                  rx="4"
                  fill={isDark ? '#1E293B' : '#FFFFFF'}
                  stroke={isDark ? '#E8C166' : '#0F1E3D'}
                  strokeWidth="1.1"
                />
                <path
                  d="M 4 11 L 8 4 L 30 4 L 32 11 Z"
                  fill={isDark ? '#E8C166' : '#1E40AF'}
                />
                <rect x="9" y="5.5" width="7" height="3" rx="0.8" fill={isDark ? '#0B1120' : '#E0F2FE'} />
                <rect x="18" y="5.5" width="7" height="3" rx="0.8" fill={isDark ? '#0B1120' : '#E0F2FE'} />
              </g>

              <text
                x={origin.x - 14}
                y={origin.y - 4}
                textAnchor="end"
                fontSize="12"
                fontWeight="700"
                fill={primaryText}
              >
                New Delhi (NDLS)
              </text>
              <text
                x={origin.x - 14}
                y={origin.y + 10}
                textAnchor="end"
                fontSize="9.5"
                fontWeight="500"
                fill={secondaryText}
              >
                {activeRoute.leg1.departureTime} Departure
              </text>
            </g>

            {/* Active Hub Node */}
            <g>
              <circle
                cx={hub.x}
                cy={hub.y}
                r="11"
                fill={isDark ? 'rgba(52,211,153,0.22)' : 'rgba(16,185,129,0.2)'}
              />
              <circle
                cx={hub.x}
                cy={hub.y}
                r="6"
                fill={isDark ? '#34D399' : '#10B981'}
                stroke={nodeOuter}
                strokeWidth="2.4"
              />
              <text
                x={hub.x + 14}
                y={hub.y - 2}
                textAnchor="start"
                fontSize="12"
                fontWeight="700"
                fill={primaryText}
              >
                {activeRoute.hubStationName} ({activeRoute.hubStationCode})
              </text>
              <text
                x={hub.x + 14}
                y={hub.y + 12}
                textAnchor="start"
                fontSize="9"
                fontWeight="500"
                fill={secondaryText}
              >
                {activeRoute.leg1.arrivalTime} Arrival | {activeRoute.bufferDuration} Safe Transfer • {activeRoute.leg2.departureTime} Departure
              </text>

              {/* Inline Transfer Buffer Pill */}
              <g transform={`translate(${hub.x + 14}, ${hub.y + 19})`}>
                <rect
                  x="0"
                  y="0"
                  width="196"
                  height="21"
                  rx="10.5"
                  fill={pillBg}
                  stroke={isDark ? 'rgba(52,211,153,0.45)' : '#A7F3D0'}
                  strokeWidth="1"
                />
                <circle
                  cx="12"
                  cy="10.5"
                  r="4.5"
                  fill="none"
                  stroke={isDark ? '#34D399' : '#059669'}
                  strokeWidth="1.2"
                />
                <path
                  d="M 12 8.2 V 10.7 L 13.6 11.7"
                  fill="none"
                  stroke={isDark ? '#34D399' : '#059669'}
                  strokeWidth="1.1"
                  strokeLinecap="round"
                />
                <text
                  x="22"
                  y="13.5"
                  fontSize="9.2"
                  fontWeight="600"
                  fill={isDark ? '#A7F3D0' : '#065F46'}
                >
                  {activeRoute.bufferDuration} Buffer • {activeRoute.bufferLabelShort}
                </text>
              </g>
            </g>

            {/* Leg 1 Distance / Duration Label */}
            <g transform={`translate(${activeRoute.leg1LabelPos.x}, ${activeRoute.leg1LabelPos.y})`}>
              <rect
                x="-4"
                y="-11"
                width="148"
                height="18"
                rx="6"
                fill={pillBg}
                stroke={pillBorder}
                strokeWidth="0.9"
              />
              <text x="5" y="1" fontSize="9.2" fontWeight="700" fill={primaryText}>
                Leg 1: {activeRoute.leg1DistanceKm.toLocaleString('en-IN')} km • {activeRoute.leg1.duration}
              </text>
            </g>

            {/* Leg 2 Distance / Duration Label */}
            <g transform={`translate(${activeRoute.leg2LabelPos.x}, ${activeRoute.leg2LabelPos.y})`}>
              <rect
                x="-4"
                y="-11"
                width="160"
                height="18"
                rx="6"
                fill={pillBg}
                stroke={pillBorder}
                strokeWidth="0.9"
              />
              <text x="5" y="1" fontSize="9.2" fontWeight="700" fill={primaryText}>
                Leg 2: {activeRoute.leg2DistanceKm.toLocaleString('en-IN')} km • {activeRoute.leg2.duration}
              </text>
            </g>

            {/* Destination Node: MMCT */}
            <g>
              <circle
                cx={dest.x}
                cy={dest.y}
                r="9"
                fill={isDark ? 'rgba(232,193,102,0.22)' : 'rgba(15,30,61,0.14)'}
              />
              <circle
                cx={dest.x}
                cy={dest.y}
                r="5.5"
                fill={nodeOuter}
                stroke={isDark ? '#E8C166' : '#0F1E3D'}
                strokeWidth="2.6"
              />
              {/* Stylized Train Badge (Rajdhani / Destination) */}
              <g transform={`translate(${dest.x - 54}, ${dest.y - 8})`}>
                <rect
                  x="0"
                  y="0"
                  width="40"
                  height="16"
                  rx="4"
                  fill={isDark ? '#1E293B' : '#FFFFFF'}
                  stroke={isDark ? '#E8C166' : '#991B1B'}
                  strokeWidth="1.1"
                />
                <path d="M 4 11 L 6 4 L 34 4 L 36 11 Z" fill="#DC2626" />
                <rect x="8" y="5.5" width="7" height="3" rx="0.8" fill="#FEF2F2" />
                <rect x="17" y="5.5" width="7" height="3" rx="0.8" fill="#FEF2F2" />
                <rect x="26" y="5.5" width="6" height="3" rx="0.8" fill="#FDE68A" />
              </g>
              <text
                x={dest.x + 14}
                y={dest.y - 1}
                textAnchor="start"
                fontSize="12"
                fontWeight="700"
                fill={primaryText}
              >
                Mumbai Central (MMCT)
              </text>
              <text
                x={dest.x + 14}
                y={dest.y + 13}
                textAnchor="start"
                fontSize="9.5"
                fontWeight="500"
                fill={secondaryText}
              >
                {activeRoute.leg2.arrivalTime} Arrival
              </text>
            </g>
          </svg>

          {/* Subtle Interactive Hint Chip on Map */}
          <div
            className={cn(
              'hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium border absolute bottom-2.5 right-2.5 backdrop-blur-md',
              isDark
                ? 'bg-[#0B1120]/80 border-[#E8C166]/25 text-slate-300'
                : 'bg-white/90 border-slate-200 text-slate-600'
            )}
          >
            <Clock size={11} className={isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'} />
            <span>Click any hub pin to compare routes</span>
          </div>
        </div>
        )}
      </div>
    </section>
  );
};
