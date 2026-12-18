'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import type { ConnectingRoutePlan } from '@/lib/connecting-routes-data';
import { cn } from '@/lib/utils';

interface SmartAnalyticsSidebarProps {
  routes: ConnectingRoutePlan[];
  activeRoute: ConnectingRoutePlan;
  onSelectRoute: (routeId: string) => void;
  isDark: boolean;
}

export const SmartAnalyticsSidebar: React.FC<SmartAnalyticsSidebarProps> = ({
  routes,
  activeRoute,
  onSelectRoute,
  isDark,
}) => {
  // Semi-circular arc gauge geometry (matching Connecting Trains.png 96% gauge)
  const radius = 26;
  const circumference = Math.PI * radius; // 180-degree semi-circle
  const pct = Math.max(0, Math.min(100, activeRoute.historicalOnTime));
  const strokeDashoffset = circumference * (1 - pct / 100);

  return (
    <aside className="space-y-4" aria-label="Smart Connection Analytics and Alternates">
      {/* 1. Smart Connection Analytics Card */}
      <section
        className={cn(
          'premium-card p-5 transition-all',
          isDark
            ? 'bg-[#131C31]/85 border-[#E8C166]/20'
            : 'bg-white border-[#E5E7EB]'
        )}
      >
        <h2
          className={cn(
            'text-[15px] font-bold tracking-tight',
            isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
          )}
        >
          Smart Connection Analytics
        </h2>

        {/* Buffer Reliability Gauge Box */}
        <div
          className={cn(
            'mt-3.5 flex items-center justify-between gap-3 rounded-xl border p-3.5',
            isDark
              ? 'bg-[#0B1120]/55 border-[#E8C166]/15'
              : 'bg-[#F4F7FC] border-slate-200/80'
          )}
        >
          <div className="flex items-start gap-2.5">
            <Clock
              size={16}
              className={cn('mt-0.5 shrink-0', isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]')}
            />
            <div>
              <p
                className={cn(
                  'text-[13px] font-bold',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                )}
              >
                Buffer Reliability
              </p>
              <p
                className={cn(
                  'text-xs mt-0.5 font-mono-num tabular-nums',
                  isDark ? 'text-slate-300' : 'text-slate-600'
                )}
              >
                {pct}% success rate
              </p>
            </div>
          </div>

          {/* Circular / Semi-Circular SVG Reliability Gauge */}
          <div className="relative flex flex-col items-center justify-center shrink-0">
            <svg
              width="72"
              height="42"
              viewBox="0 0 72 42"
              aria-label={`Buffer reliability ${pct}%`}
              role="img"
            >
              {/* Track Arc */}
              <path
                d="M 10 35 A 26 26 0 0 1 62 35"
                fill="none"
                stroke={isDark ? 'rgba(148,163,184,0.22)' : '#E2E8F0'}
                strokeWidth="6"
                strokeLinecap="round"
              />
              {/* Progress Arc */}
              <path
                d="M 10 35 A 26 26 0 0 1 62 35"
                fill="none"
                stroke={isDark ? '#E8C166' : '#1E4E68'}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.23, 1, 0.32, 1)' }}
              />
              <text
                x="36"
                y="34"
                textAnchor="middle"
                fontSize="12.5"
                fontWeight="800"
                className="font-mono-num tabular-nums"
                fill={isDark ? '#F8FAFC' : '#0F1E3D'}
              >
                {pct}%
              </text>
            </svg>
          </div>
        </div>

        {/* Connection Guarantee Box */}
        <div
          className={cn(
            'mt-3 rounded-xl border p-3.5',
            isDark
              ? 'bg-[#0B1120]/55 border-[#E8C166]/15'
              : 'bg-[#F4F7FC] border-slate-200/80'
          )}
        >
          <div className="flex items-start gap-2.5">
            <ShieldCheck
              size={16}
              className={cn('mt-0.5 shrink-0', isDark ? 'text-emerald-400' : 'text-emerald-600')}
            />
            <div>
              <p
                className={cn(
                  'text-[13px] font-bold',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                )}
              >
                Connection Guarantee
              </p>
              <p
                className={cn(
                  'text-xs leading-relaxed mt-1',
                  isDark ? 'text-slate-300' : 'text-slate-600'
                )}
              >
                Bharat Rail Covered — If Leg 1 is delayed, alternate transport or full refund is automatically initiated.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Alternate 1-Stop Connections Card */}
      <section
        className={cn(
          'premium-card p-5 transition-all',
          isDark
            ? 'bg-[#131C31]/85 border-[#E8C166]/20'
            : 'bg-white border-[#E5E7EB]'
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            className={cn(
              'text-[15px] font-bold tracking-tight',
              isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
            )}
          >
            Alternate 1-Stop Connections
          </h2>
          <span
            className={cn(
              'text-[11px] font-semibold font-mono-num tabular-nums',
              isDark ? 'text-[#E8C166]' : 'text-slate-500'
            )}
          >
            {routes.length} Hubs
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          {routes.map((route) => {
            const isActive = route.id === activeRoute.id;
            return (
              <button
                key={route.id}
                type="button"
                onClick={() => onSelectRoute(route.id)}
                aria-pressed={isActive}
                className={cn(
                  'w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer active:scale-[0.99]',
                  isActive
                    ? isDark
                      ? 'bg-[#E8C166]/10 border-[#E8C166] shadow-[0_0_0_1px_rgba(232,193,102,0.35)]'
                      : 'bg-blue-50/60 border-[#2563EB] shadow-[0_0_0_1px_rgba(37,99,235,0.2)]'
                    : isDark
                      ? 'bg-[#0B1120]/50 border-slate-700/60 hover:border-[#E8C166]/45'
                      : 'bg-[#F4F7FC] border-slate-200/90 hover:border-slate-300 hover:bg-slate-50'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={cn(
                      'text-[13px] font-bold leading-snug',
                      isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                    )}
                  >
                    {route.alternateLabel} — {route.alternateTrainsSummary} •{' '}
                    <span className="font-mono-num tabular-nums">
                      Total: {route.totalDuration} • ₹{route.totalFare.toLocaleString('en-IN')}
                    </span>
                  </p>
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'text-xs font-medium font-mono-num tabular-nums',
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    )}
                  >
                    {route.seatsLeft} seats left • {route.bufferDuration} buffer
                  </span>

                  <div className="flex items-center gap-1.5">
                    {route.isRecommended && (
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold',
                          isDark
                            ? 'bg-[#E8C166]/20 text-[#E8C166]'
                            : 'bg-emerald-100 text-emerald-800'
                        )}
                      >
                        <Sparkles size={10} />
                        Best
                      </span>
                    )}
                    {isActive && (
                      <CheckCircle2
                        size={14}
                        className={isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'}
                      />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Station Amenities Card */}
      <section
        id="station-guide-card"
        className={cn(
          'premium-card p-5 transition-all',
          isDark
            ? 'bg-[#131C31]/85 border-[#E8C166]/20'
            : 'bg-white border-[#E5E7EB]'
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <h2
            className={cn(
              'text-[14.5px] font-bold tracking-tight',
              isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
            )}
          >
            {activeRoute.amenitiesHeadline}
          </h2>
          <Link
            href={`/station-hub?station=${activeRoute.hubStationCode}`}
            className={cn(
              'inline-flex items-center gap-0.5 text-[11px] font-semibold shrink-0 hover:underline',
              isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'
            )}
          >
            Hub
            <ArrowUpRight size={12} />
          </Link>
        </div>

        <p
          className={cn(
            'mt-1.5 text-xs leading-relaxed',
            isDark ? 'text-slate-300' : 'text-slate-600'
          )}
        >
          {activeRoute.amenities.join(' • ')}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {activeRoute.amenities.map((item) => (
            <span
              key={item}
              className={cn(
                'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium border',
                isDark
                  ? 'bg-[#0B1120]/60 border-[#E8C166]/20 text-slate-200'
                  : 'bg-[#F4F7FC] border-slate-200 text-slate-700'
              )}
            >
              {item}
            </span>
          ))}
        </div>
      </section>
    </aside>
  );
};
