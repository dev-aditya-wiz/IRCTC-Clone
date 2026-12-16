'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, Star, Ticket, TrainFront } from 'lucide-react';
import type { ConnectingRoutePlan } from '@/lib/connecting-routes-data';
import { cn } from '@/lib/utils';

interface RecommendedJourneyCardProps {
  activeRoute: ConnectingRoutePlan;
  journeyDate: string;
  isDark: boolean;
}

export const RecommendedJourneyCard: React.FC<RecommendedJourneyCardProps> = ({
  activeRoute,
  journeyDate,
  isDark,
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

  return (
    <section
      aria-label="Recommended 1-Stop Journey"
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
          'px-5 py-4 border-b',
          isDark ? 'border-[#E8C166]/15' : 'border-slate-100'
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            className={cn(
              'text-[16px] font-bold tracking-tight',
              isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
            )}
          >
            {activeRoute.isRecommended
              ? 'Recommended 1-Stop Journey'
              : `Selected 1-Stop Journey via ${activeRoute.hubStationCode}`}
          </h2>

          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
              isDark
                ? 'bg-[#E8C166]/15 text-[#E8C166] border border-[#E8C166]/30'
                : 'bg-amber-50 text-amber-800 border border-amber-200/80'
            )}
          >
            Single PNR Guarantee
          </span>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
          <Star
            size={12}
            className={cn('fill-current', isDark ? 'text-[#E8C166]' : 'text-amber-500')}
          />
          <span
            className={cn(
              'font-bold uppercase tracking-wide text-[11px]',
              isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
            )}
          >
            {activeRoute.isRecommended ? 'RECOMMENDED OPTION' : 'VERIFIED ALTERNATE'}
          </span>
          <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
            • Guaranteed Safe 1-Stop Connection • Total Duration:{' '}
            <strong className={cn('font-mono-num tabular-nums', isDark ? 'text-slate-200' : 'text-slate-800')}>
              {activeRoute.totalDuration}
            </strong>
          </span>
        </div>
      </div>

      {/* Legs & Transfer Strip */}
      <div className="p-5 space-y-3.5">
        {/* Leg 1 Row */}
        <div
          className={cn(
            'flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors',
            isDark
              ? 'bg-[#0B1120]/55 border-slate-700/60'
              : 'bg-[#FAF9F6]/70 border-slate-200/80'
          )}
        >
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border',
                isDark
                  ? 'bg-[#131C31] border-[#E8C166]/30 text-[#E8C166]'
                  : 'bg-blue-50 border-blue-200 text-[#1E3A8A]'
              )}
            >
              <TrainFront size={19} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    'text-[14px] font-bold',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  Leg 1: {leg1.trainName}{' '}
                  <span className="font-mono-num tabular-nums">({leg1.trainNumber})</span>
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className={cn('font-bold font-mono-num tabular-nums', isDark ? 'text-slate-100' : 'text-[#0F1E3D]')}>
                    {leg1.departureTime}
                  </span>
                  <span className={cn('text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    {leg1.fromStation}
                  </span>
                </div>
                <ArrowRight size={13} className={isDark ? 'text-[#E8C166]' : 'text-slate-400'} />
                <div className="flex items-center gap-1.5">
                  <span className={cn('font-bold font-mono-num tabular-nums', isDark ? 'text-slate-100' : 'text-[#0F1E3D]')}>
                    {leg1.arrivalTime}
                  </span>
                  <span className={cn('text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    {leg1.toStation} ({leg1.toStationName})
                  </span>
                </div>
                <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                  • {leg1.duration} duration • {leg1.className}
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0 self-start md:self-center">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border',
                isDark
                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                  : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
              )}
            >
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Confirmed ({leg1.availableBerths} berths available)
            </span>
          </div>
        </div>

        {/* Emerald Transfer Buffer Strip */}
        <div
          className={cn(
            'flex items-center gap-3 rounded-xl border px-4 py-3',
            isDark
              ? 'bg-emerald-950/35 border-emerald-500/35'
              : 'bg-[#ECFDF5] border-[#A7F3D0]'
          )}
        >
          <div
            className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
              isDark
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-emerald-100 text-emerald-700'
            )}
          >
            <Clock size={16} />
          </div>
          <div className="min-w-0">
            <p
              className={cn(
                'text-[13px] font-bold',
                isDark ? 'text-emerald-200' : 'text-[#065F46]'
              )}
            >
              {activeRoute.bufferDuration} Safe Transfer Buffer at {activeRoute.hubStationName} ({activeRoute.hubStationCode})
            </p>
            <p
              className={cn(
                'text-[11.5px] mt-0.5',
                isDark ? 'text-emerald-300/85' : 'text-emerald-800/85'
              )}
            >
              {activeRoute.bufferPlatform === 'PF 2 to PF 3'
                ? 'Same Platform Transfer (PF 2 to PF 3)'
                : `Platform Transfer (${activeRoute.bufferPlatform})`}{' '}
              • {activeRoute.historicalOnTime}% Historical On-Time Connection •{' '}
              {activeRoute.isRecommended ? 'Recommended Connection' : 'Verified Safe Connection'}
            </p>
          </div>
        </div>

        {/* Leg 2 Row */}
        <div
          className={cn(
            'flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors',
            isDark
              ? 'bg-[#0B1120]/55 border-slate-700/60'
              : 'bg-[#FAF9F6]/70 border-slate-200/80'
          )}
        >
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border',
                isDark
                  ? 'bg-[#131C31] border-rose-400/35 text-rose-300'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              )}
            >
              <TrainFront size={19} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    'text-[14px] font-bold',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  Leg 2: {leg2.trainName}{' '}
                  <span className="font-mono-num tabular-nums">({leg2.trainNumber})</span>
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className={cn('font-bold font-mono-num tabular-nums', isDark ? 'text-slate-100' : 'text-[#0F1E3D]')}>
                    {leg2.departureTime}
                  </span>
                  <span className={cn('text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    {leg2.fromStation}
                  </span>
                </div>
                <ArrowRight size={13} className={isDark ? 'text-[#E8C166]' : 'text-slate-400'} />
                <div className="flex items-center gap-1.5">
                  <span className={cn('font-bold font-mono-num tabular-nums', isDark ? 'text-slate-100' : 'text-[#0F1E3D]')}>
                    {leg2.arrivalTime}
                  </span>
                  <span className={cn('text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    {leg2.toStation} ({leg2.toStationName})
                  </span>
                </div>
                <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                  • {leg2.duration} duration • {leg2.className}
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0 self-start md:self-center">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border',
                isDark
                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                  : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
              )}
            >
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Confirmed ({leg2.availableBerths} berths available)
            </span>
          </div>
        </div>
      </div>

      {/* Footer: Combined Fare & CTA */}
      <div
        className={cn(
          'flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 border-t',
          isDark
            ? 'bg-[#0B1120]/50 border-[#E8C166]/15'
            : 'bg-[#FAF9F6] border-slate-100'
        )}
      >
        <div>
          <div className="flex items-baseline gap-2">
            <span
              className={cn(
                'text-[17px] font-extrabold tracking-tight',
                isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
              )}
            >
              Total Combined Fare:{' '}
              <span className={cn('font-mono-num tabular-nums', isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]')}>
                ₹{activeRoute.totalFare.toLocaleString('en-IN')}
              </span>
            </span>
          </div>
          <p className={cn('text-xs mt-0.5 font-mono-num tabular-nums', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Leg 1: ₹{leg1.fare.toLocaleString('en-IN')} + Leg 2: ₹{leg2.fare.toLocaleString('en-IN')} • Single PNR Guarantee
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-1">
          <Link
            href={bookingHref}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all active:scale-[0.98]',
              isDark ? 'gold-gradient-btn' : 'navy-btn'
            )}
          >
            <Ticket size={16} />
            <span>Book Combined Ticket</span>
          </Link>
          <span className={cn('text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Free Missed Connection Insurance Included
          </span>
        </div>
      </div>
    </section>
  );
};
