'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  ShieldCheck,
  Ticket,
  TrainFront,
} from 'lucide-react';
import {
  formatMinutesAsDuration,
  type ConnectingLegPlan,
  type ConnectingRoutePlan,
} from '@/lib/connecting-routes-data';
import type { FocusedRouteStop } from '@/components/connecting/VisualRouteMap';
import { cn } from '@/lib/utils';

interface RecommendedJourneyCardProps {
  activeRoute: ConnectingRoutePlan;
  journeyDate: string;
  isDark: boolean;
  focusedStop: FocusedRouteStop | null;
  onSelectStop: (stop: FocusedRouteStop | null) => void;
  amenitiesOpen: boolean;
  onToggleAmenities: () => void;
}

interface RouteLegCardProps {
  legNumber: 1 | 2;
  leg: ConnectingLegPlan;
  isDark: boolean;
  focusedStop: FocusedRouteStop | null;
  onSelectStop: (stop: FocusedRouteStop | null) => void;
}

function RouteLegCard({
  legNumber,
  leg,
  isDark,
  focusedStop,
  onSelectStop,
}: RouteLegCardProps) {
  const [stopsOpen, setStopsOpen] = useState(false);
  const isLeg1 = legNumber === 1;
  const isOnTime = leg.liveStatus.state === 'ON_TIME' || leg.liveStatus.delayMinutes === 0;

  return (
    <div
      className={cn(
        'rounded-xl border p-3.5 transition-colors',
        isDark
          ? 'bg-[#060D1F]/60 border-[#94C5FF]/15'
          : 'bg-[#F4F7FC]/75 border-[#DCE5F2]'
      )}
    >
      {/* Top Row: Leg Badge + Train + Confirmed Pill */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={cn(
              'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
              isLeg1
                ? isDark
                  ? 'bg-[#1D5BFF]/20 border-[#1D5BFF]/45 text-[#60A5FA]'
                  : 'bg-[#1D5BFF]/10 border-[#1D5BFF]/25 text-[#1D5BFF]'
                : isDark
                  ? 'bg-[#EA580C]/20 border-[#EA580C]/45 text-[#FB923C]'
                  : 'bg-[#EA580C]/10 border-[#EA580C]/25 text-[#EA580C]'
            )}
          >
            <TrainFront size={16} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  'text-[10.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded',
                  isLeg1
                    ? isDark
                      ? 'bg-[#1D5BFF]/20 text-[#93C5FD]'
                      : 'bg-[#1D5BFF]/10 text-[#1D5BFF]'
                    : isDark
                      ? 'bg-[#EA580C]/20 text-[#FDBA74]'
                      : 'bg-[#EA580C]/10 text-[#EA580C]'
                )}
              >
                Leg {legNumber}
              </span>
              <h3
                className={cn(
                  'text-[13.5px] font-bold tracking-tight truncate',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0B2559]'
                )}
              >
                {leg.trainName}
              </h3>
              <span
                className={cn(
                  'text-xs font-semibold font-mono-num tabular-nums',
                  isDark ? 'text-slate-400' : 'text-[#435574]'
                )}
              >
                ({leg.trainNumber})
              </span>
            </div>

            {/* Schedule Line */}
            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
              <span
                className={cn(
                  'font-bold font-mono-num tabular-nums',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0B2559]'
                )}
              >
                {leg.departureTime}
              </span>
              <span className={isDark ? 'text-slate-400' : 'text-[#435574]'}>
                {leg.fromStation}
              </span>
              <ArrowRight
                size={12}
                className={isDark ? 'text-[#F5C451]' : 'text-[#435574]'}
              />
              <span
                className={cn(
                  'font-bold font-mono-num tabular-nums',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0B2559]'
                )}
              >
                {leg.arrivalTime}
              </span>
              <span className={isDark ? 'text-slate-400' : 'text-[#435574]'}>
                {leg.toStation}
              </span>
              <span
                className={cn(
                  'font-mono-num tabular-nums',
                  isDark ? 'text-slate-400' : 'text-[#435574]'
                )}
              >
                · {leg.duration} · {leg.classCode}
              </span>
            </div>
          </div>
        </div>

        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shrink-0 tabular-nums',
            isDark
              ? 'bg-[#34D399]/12 border-[#34D399]/35 text-[#34D399]'
              : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
          )}
        >
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              isDark ? 'bg-[#34D399]' : 'bg-[#059669]'
            )}
          />
          {leg.status} · {leg.availableBerths} {isLeg1 ? 'seats' : 'berths'}
        </span>
      </div>

      {/* Live Status & Delay Reason Pill */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <div
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11.5px] font-medium',
            isOnTime
              ? isDark
                ? 'bg-[#34D399]/10 border-[#34D399]/25 text-[#34D399]'
                : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
              : isDark
                ? 'bg-[#F5C451]/12 border-[#F5C451]/30 text-[#F5C451]'
                : 'bg-[#FFF7ED] border-[#FDBA74] text-[#EA580C]'
          )}
        >
          {isOnTime ? (
            <CheckCircle2 size={13} className="shrink-0" />
          ) : (
            <AlertTriangle size={13} className="shrink-0" />
          )}
          <span className="tabular-nums">
            {isOnTime ? 'On Time' : `Delayed ${leg.liveStatus.delayMinutes}m`} ·{' '}
            {leg.liveStatus.reason}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setStopsOpen((prev) => !prev)}
          aria-expanded={stopsOpen}
          className={cn(
            'inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer',
            isDark
              ? 'text-slate-300 hover:bg-white/10 hover:text-[#F5C451]'
              : 'text-[#0B2559] hover:bg-white hover:text-[#1D5BFF]'
          )}
        >
          <span>
            {stopsOpen ? 'Hide stops' : `Show stops (${leg.stops.length})`}
          </span>
          <ChevronDown
            size={13}
            className={cn(
              'transition-transform duration-200',
              stopsOpen && 'rotate-180'
            )}
          />
        </button>
      </div>

      {/* Expandable Intermediate Stops Accordion */}
      {stopsOpen && (
        <div
          className={cn(
            'mt-3 pt-3 border-t space-y-1',
            isDark ? 'border-[#94C5FF]/14' : 'border-[#DCE5F2]'
          )}
        >
          {leg.stops.map((stop, idx) => {
            const isSelected =
              focusedStop?.leg === legNumber &&
              focusedStop.stationCode === stop.stationCode;
            const isFirst = idx === 0;
            const isLast = idx === leg.stops.length - 1;
            const timingText =
              stop.arrivalTime && stop.departureTime
                ? `${stop.arrivalTime} / ${stop.departureTime}`
                : stop.departureTime
                  ? `Dep ${stop.departureTime}`
                  : `Arr ${stop.arrivalTime ?? '--'}`;

            return (
              <button
                key={`${legNumber}-${stop.stationCode}`}
                type="button"
                onClick={() =>
                  onSelectStop({ leg: legNumber, stationCode: stop.stationCode })
                }
                className={cn(
                  'w-full flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer',
                  isSelected
                    ? isDark
                      ? 'bg-[#F5C451]/12 border-[#F5C451]/45 text-[#F8FAFC]'
                      : 'bg-[#1D5BFF]/8 border-[#1D5BFF]/40 text-[#0B2559]'
                    : isDark
                      ? 'bg-transparent border-transparent hover:bg-white/5 hover:border-[#94C5FF]/15 text-slate-300'
                      : 'bg-transparent border-transparent hover:bg-white hover:border-[#DCE5F2] text-[#0B2559]'
                )}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full shrink-0',
                      isFirst || isLast
                        ? isLeg1
                          ? 'bg-[#1D5BFF]'
                          : 'bg-[#EA580C]'
                        : isDark
                          ? 'bg-slate-400'
                          : 'bg-[#435574]'
                    )}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="font-semibold truncate">
                        {stop.stationName}
                      </span>
                      <span
                        className={cn(
                          'text-[10.5px] font-mono-num',
                          isDark ? 'text-slate-400' : 'text-[#435574]'
                        )}
                      >
                        ({stop.stationCode})
                      </span>
                    </div>
                    <div
                      className={cn(
                        'text-[10.5px] tabular-nums',
                        isDark ? 'text-slate-400' : 'text-[#435574]'
                      )}
                    >
                      {stop.platform} ·{' '}
                      {stop.haltMinutes > 0
                        ? `${stop.haltMinutes}m halt`
                        : isFirst
                          ? 'Origin'
                          : 'Arrival'}{' '}
                      · {stop.distanceKm.toLocaleString('en-IN')} km
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 text-right">
                  <span className="font-mono-num tabular-nums font-semibold text-[11.5px]">
                    {timingText}
                  </span>
                  <MapPin
                    size={12}
                    className={cn(
                      isSelected
                        ? isDark
                          ? 'text-[#F5C451]'
                          : 'text-[#1D5BFF]'
                        : 'opacity-45'
                    )}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export const RecommendedJourneyCard: React.FC<RecommendedJourneyCardProps> = ({
  activeRoute,
  journeyDate,
  isDark,
  focusedStop,
  onSelectStop,
  amenitiesOpen,
  onToggleAmenities,
}) => {
  const { leg1, leg2 } = activeRoute;

  const bookingParams = new URLSearchParams({
    train: leg2.trainNumber,
    leg1: leg1.trainNumber,
    leg2: leg2.trainNumber,
    hub: activeRoute.hubStationCode,
    from: leg1.fromStation,
    to: leg2.toStation,
    class: leg2.classCode,
    date: journeyDate,
    quota: 'General',
    combinedFare: String(activeRoute.totalFare),
    pnrMode: 'single',
  });

  const bookingHref = `/booking?${bookingParams.toString()}`;

  const leg1Delay = leg1.liveStatus.delayMinutes;
  const effectiveBuffer = activeRoute.effectiveBufferMinutes;
  const effectiveLabel = formatMinutesAsDuration(effectiveBuffer);
  const isBufferSafe = effectiveBuffer >= 45;

  return (
    <div className="space-y-4">
      <section
        aria-label="Selected 1-Stop Journey Timeline"
        className={cn(
          'rounded-2xl border overflow-hidden transition-colors',
          isDark
            ? 'bg-[#0E1A33] border-[#94C5FF]/18 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
            : 'bg-white border-[#DCE5F2] shadow-[0_8px_28px_-6px_rgba(11,37,89,0.09)]'
        )}
      >
        {/* Selected Journey Header with Compact Analytics Badges */}
        <div
          className={cn(
            'px-4 py-3.5 border-b',
            isDark ? 'border-[#94C5FF]/14' : 'border-[#DCE5F2]'
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                className={cn(
                  'text-[15px] font-extrabold tracking-tight',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0B2559]'
                )}
              >
                Via {activeRoute.hubStationName} ({activeRoute.hubStationCode})
              </h2>
              <p
                className={cn(
                  'text-xs mt-0.5 tabular-nums',
                  isDark ? 'text-slate-400' : 'text-[#435574]'
                )}
              >
                {activeRoute.alternateTrainsSummary} · {activeRoute.totalDuration}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums',
                  isDark
                    ? 'bg-[#34D399]/14 border-[#34D399]/35 text-[#34D399]'
                    : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
                )}
              >
                {activeRoute.historicalOnTime}% On-Time
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                  isDark
                    ? 'bg-[#F5C451]/14 border-[#F5C451]/35 text-[#F5C451]'
                    : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D5BFF]'
                )}
              >
                <ShieldCheck size={11} />
                Protected Connection
              </span>
            </div>
          </div>
        </div>

        {/* Timeline Body: Leg 1 -> Transfer Buffer -> Leg 2 */}
        <div className="p-4 space-y-3">
          <RouteLegCard
            legNumber={1}
            leg={leg1}
            isDark={isDark}
            focusedStop={focusedStop}
            onSelectStop={onSelectStop}
          />

          {/* Green Transfer Buffer Card + Collapsible Amenities */}
          <div
            id="station-guide-card"
            className={cn(
              'rounded-xl border px-3.5 py-3 transition-colors',
              isDark
                ? 'bg-[#059669]/15 border-[#34D399]/35'
                : 'bg-[#ECFDF5] border-[#A7F3D0]'
            )}
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <div
                  className={cn(
                    'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                    isDark
                      ? 'bg-[#34D399]/20 text-[#34D399]'
                      : 'bg-[#059669]/15 text-[#059669]'
                  )}
                >
                  <Clock size={14} />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      className={cn(
                        'text-[13px] font-bold tabular-nums',
                        isDark ? 'text-[#34D399]' : 'text-[#059669]'
                      )}
                    >
                      {activeRoute.bufferDuration} Planned Transfer ·{' '}
                      {activeRoute.bufferPlatform}
                    </p>
                  </div>

                  <p
                    className={cn(
                      'text-[11.5px] mt-0.5 font-medium tabular-nums',
                      isDark ? 'text-slate-200' : 'text-[#065F46]'
                    )}
                  >
                    {leg1Delay > 0 ? (
                      <>
                        Live adjusted buffer:{' '}
                        <strong>{effectiveLabel}</strong> ({isBufferSafe ? 'Safe' : 'Tight'} after{' '}
                        {leg1Delay}m Leg 1 delay)
                      </>
                    ) : (
                      <>
                        Live adjusted buffer:{' '}
                        <strong>{effectiveLabel}</strong> (Safe · Leg 1 running on time)
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Collapsible Transfer Guide & Amenities Toggle */}
            <div
              className={cn(
                'mt-2.5 pt-2 border-t',
                isDark ? 'border-[#34D399]/20' : 'border-[#A7F3D0]'
              )}
            >
              <button
                type="button"
                onClick={onToggleAmenities}
                aria-expanded={amenitiesOpen}
                className={cn(
                  'w-full flex items-center justify-between gap-2 text-left text-[11.5px] font-semibold cursor-pointer',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#065F46]'
                )}
              >
                <span>{activeRoute.amenitiesHeadline}</span>
                <ChevronDown
                  size={14}
                  className={cn(
                    'shrink-0 transition-transform duration-200',
                    amenitiesOpen && 'rotate-180'
                  )}
                />
              </button>

              {amenitiesOpen && (
                <div className="mt-2.5 space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {activeRoute.amenities.map((amenity) => (
                      <span
                        key={amenity}
                        className={cn(
                          'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium',
                          isDark
                            ? 'bg-[#060D1F]/70 border-[#34D399]/30 text-slate-200'
                            : 'bg-white border-[#A7F3D0] text-[#065F46]'
                        )}
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/station-hub?station=${activeRoute.hubStationCode}`}
                    className={cn(
                      'inline-flex items-center gap-1 text-[11px] font-bold hover:underline',
                      isDark ? 'text-[#F5C451]' : 'text-[#059669]'
                    )}
                  >
                    <span>Open {activeRoute.hubStationCode} Station Hub</span>
                    <ArrowUpRight size={12} />
                  </Link>
                </div>
              )}
            </div>
          </div>

          <RouteLegCard
            legNumber={2}
            leg={leg2}
            isDark={isDark}
            focusedStop={focusedStop}
            onSelectStop={onSelectStop}
          />
        </div>
      </section>

      {/* Sticky Combined Fare & Booking Summary Bar */}
      <div
        className={cn(
          'lg:sticky lg:bottom-3 lg:z-20 rounded-2xl border px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 backdrop-blur-xl transition-colors',
          isDark
            ? 'bg-[#0E1A33]/95 border-[#94C5FF]/22 shadow-[0_14px_36px_rgba(0,0,0,0.6)]'
            : 'bg-white/95 border-[#DCE5F2] shadow-[0_12px_30px_-6px_rgba(11,37,89,0.16)]'
        )}
      >
        <div>
          <p
            className={cn(
              'text-[11px] font-semibold uppercase tracking-wider',
              isDark ? 'text-slate-400' : 'text-[#435574]'
            )}
          >
            Total Combined Fare
          </p>
          <div className="flex items-baseline gap-2">
            <span
              className={cn(
                'text-xl font-extrabold font-mono-num tabular-nums',
                isDark ? 'text-[#F5C451]' : 'text-[#0B2559]'
              )}
            >
              ₹{activeRoute.totalFare.toLocaleString('en-IN')}
            </span>
            <span
              className={cn(
                'text-[11px] font-mono-num tabular-nums',
                isDark ? 'text-slate-400' : 'text-[#435574]'
              )}
            >
              (₹{leg1.fare.toLocaleString('en-IN')} + ₹
              {leg2.fare.toLocaleString('en-IN')})
            </span>
          </div>
        </div>

        <Link
          href={bookingHref}
          className={cn(
            'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all active:scale-[0.98]',
            isDark
              ? 'bg-[#F5C451] text-[#060D1F] hover:bg-[#FDE08D]'
              : 'bg-[#0B2559] text-white hover:bg-[#1D5BFF]'
          )}
        >
          <Ticket size={15} />
          <span>Book Combined Ticket</span>
        </Link>
      </div>
    </div>
  );
};
