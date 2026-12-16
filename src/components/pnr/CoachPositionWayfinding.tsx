'use client';

import React from 'react';
import { Footprints, MapPin, MoveHorizontal, TrainFront } from 'lucide-react';
import { TRAIN_RAKE_COACHES, type PnrCommandDetails } from '@/lib/pnr-command-data';
import { cn } from '@/lib/utils';

interface CoachPositionWayfindingProps {
  details: PnrCommandDetails;
  isDark: boolean;
}

export const CoachPositionWayfinding: React.FC<CoachPositionWayfindingProps> = ({
  details,
  isDark,
}) => {
  return (
    <section
      id="coach-wayfinding-section"
      aria-label="Coach Position and Platform Wayfinding"
      className={cn(
        'premium-card p-5 transition-all',
        isDark
          ? 'bg-[#131C31]/85 border-[#E8C166]/20'
          : 'bg-white border-[#E5E7EB]'
      )}
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div>
          <h2
            className={cn(
              'text-[13px] font-extrabold tracking-wider uppercase',
              isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
            )}
          >
            COACH POSITION &amp; PLATFORM WAYFINDING
          </h2>
          <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-300' : 'text-slate-600')}>
            Train {details.trainNumber} Coach Composition • Arriving {details.platform} at Surat Station
          </p>
        </div>

        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold shrink-0',
            isDark
              ? 'bg-[#0B1120]/70 border-[#E8C166]/25 text-[#E8C166]'
              : 'bg-[#FAF9F6] border-slate-200 text-slate-700'
          )}
        >
          <TrainFront size={13} />
          <span>Platform Route 4 at Surat Station</span>
        </span>
      </div>

      {/* Horizontal Train Rake Schematic */}
      <div className="mt-4 overflow-x-auto no-scrollbar pb-1">
        <div className="min-w-[700px] pt-7">
          {/* Train Coaches Row */}
          <div className="relative flex items-end justify-between gap-1.5 px-1">
            {TRAIN_RAKE_COACHES.map((coach) => {
              const isUser = Boolean(coach.isUserCoach);

              if (coach.kind === 'loco') {
                return (
                  <div key={coach.id} className="flex flex-col items-center shrink-0 w-[94px]">
                    <span
                      className={cn(
                        'text-[10px] font-bold tracking-tight mb-1.5 font-mono-num',
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      )}
                    >
                      {coach.label}
                    </span>
                    <svg viewBox="0 0 94 38" className="w-full h-9" aria-hidden="true">
                      {/* Overhead Pantograph */}
                      <path
                        d="M 28 6 L 34 2 L 42 6 M 56 6 L 62 2 L 68 6"
                        fill="none"
                        stroke={isDark ? '#E8C166' : '#64748B'}
                        strokeWidth="1.4"
                      />
                      {/* Locomotive Body */}
                      <path
                        d="M 10 30 L 4 22 L 12 9 H 88 C 91 9 92 11 92 14 V 30 Z"
                        fill={isDark ? '#1E293B' : '#E2E8F0'}
                        stroke={isDark ? '#E8C166' : '#475569'}
                        strokeWidth="1.4"
                      />
                      <rect x="6" y="18" width="84" height="4" fill={isDark ? '#E8C166' : '#DC2626'} opacity="0.85" />
                      <rect x="16" y="12" width="10" height="5" rx="1" fill={isDark ? '#0B1120' : '#1E3A8A'} />
                      <rect x="34" y="12" width="12" height="5" rx="1" fill={isDark ? '#94A3B8' : '#64748B'} />
                      <rect x="52" y="12" width="12" height="5" rx="1" fill={isDark ? '#94A3B8' : '#64748B'} />
                      <rect x="70" y="12" width="12" height="5" rx="1" fill={isDark ? '#94A3B8' : '#64748B'} />
                      {/* Bogie Wheels */}
                      <circle cx="22" cy="32" r="3.2" fill={isDark ? '#94A3B8' : '#334155'} />
                      <circle cx="34" cy="32" r="3.2" fill={isDark ? '#94A3B8' : '#334155'} />
                      <circle cx="64" cy="32" r="3.2" fill={isDark ? '#94A3B8' : '#334155'} />
                      <circle cx="76" cy="32" r="3.2" fill={isDark ? '#94A3B8' : '#334155'} />
                    </svg>
                  </div>
                );
              }

              return (
                <div
                  key={coach.id}
                  className={cn(
                    'relative flex flex-col items-center flex-1 min-w-[60px]',
                    isUser && 'z-10'
                  )}
                >
                  {isUser ? (
                    <div
                      className={cn(
                        'absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[9.5px] font-extrabold shadow-sm',
                        isDark
                          ? 'bg-[#E8C166] text-[#0B1120]'
                          : 'bg-[#4338CA] text-white'
                      )}
                    >
                      YOUR COACH • {details.coach} (Berth {details.berth})
                    </div>
                  ) : (
                    <span
                      className={cn(
                        'text-[10px] font-bold tracking-tight mb-1.5 font-mono-num',
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      )}
                    >
                      {coach.label}
                    </span>
                  )}

                  <svg
                    viewBox="0 0 66 36"
                    className={cn('w-full h-9', isUser && 'drop-shadow-md')}
                    aria-label={isUser ? `Your coach ${details.coach}` : `Coach ${coach.id}`}
                  >
                    {/* Coach Shell */}
                    <rect
                      x="2"
                      y="7"
                      width="62"
                      height="22"
                      rx="3"
                      fill={
                        isUser
                          ? isDark
                            ? '#E8C166'
                            : '#4F46E5'
                          : isDark
                            ? '#1E293B'
                            : '#E5E7EB'
                      }
                      stroke={
                        isUser
                          ? isDark
                            ? '#F3D58D'
                            : '#3730A3'
                          : isDark
                            ? 'rgba(232,193,102,0.3)'
                            : '#94A3B8'
                      }
                      strokeWidth="1.4"
                    />
                    {/* Roof */}
                    <rect
                      x="4"
                      y="5"
                      width="58"
                      height="3"
                      rx="1.5"
                      fill={
                        isUser
                          ? isDark
                            ? '#D4A338'
                            : '#3730A3'
                          : isDark
                            ? '#334155'
                            : '#CBD5E1'
                      }
                    />
                    {/* Windows */}
                    {[8, 18, 28, 38, 48].map((wx) => (
                      <rect
                        key={wx}
                        x={wx}
                        y="12"
                        width="7.5"
                        height="6"
                        rx="1"
                        fill={
                          isUser
                            ? isDark
                              ? '#0B1120'
                              : '#E0E7FF'
                            : isDark
                              ? '#0F172A'
                              : '#FFFFFF'
                        }
                      />
                    ))}
                    {/* Stripe */}
                    <rect
                      x="3"
                      y="21"
                      width="60"
                      height="2.5"
                      fill={
                        isUser
                          ? isDark
                            ? '#0B1120'
                            : '#A5B4FC'
                          : isDark
                            ? '#E8C166'
                            : '#64748B'
                      }
                      opacity={isUser ? 0.55 : 0.4}
                    />
                    {/* Wheels */}
                    <circle cx="15" cy="31" r="2.8" fill={isDark ? '#94A3B8' : '#334155'} />
                    <circle cx="24" cy="31" r="2.8" fill={isDark ? '#94A3B8' : '#334155'} />
                    <circle cx="42" cy="31" r="2.8" fill={isDark ? '#94A3B8' : '#334155'} />
                    <circle cx="51" cy="31" r="2.8" fill={isDark ? '#94A3B8' : '#334155'} />
                  </svg>
                </div>
              );
            })}
          </div>

          {/* Rail Track Hairline */}
          <div
            className={cn(
              'mt-0.5 h-1 rounded-full',
              isDark ? 'bg-slate-700' : 'bg-slate-300'
            )}
          />

          {/* Platform 4 Walkway Bar */}
          <div
            className={cn(
              'mt-2.5 rounded-xl border px-4 py-2.5 flex items-center justify-between gap-4',
              isDark
                ? 'bg-[#0B1120]/70 border-[#E8C166]/20'
                : 'bg-[#F8FAFC] border-slate-200'
            )}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-lg border',
                  isDark
                    ? 'bg-[#131C31] border-[#E8C166]/30 text-[#E8C166]'
                    : 'bg-white border-slate-200 text-slate-700'
                )}
              >
                <MoveHorizontal size={14} />
              </div>
              <div>
                <p
                  className={cn(
                    'text-[11.5px] font-bold',
                    isDark ? 'text-slate-100' : 'text-[#0F1E3D]'
                  )}
                >
                  Platform Escalator &amp; Lift • 35m from {details.coach}
                </p>
                <p className={cn('text-[10.5px]', isDark ? 'text-slate-400' : 'text-slate-500')}>
                  ← 35m to Platform Escalator
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-center">
              <MapPin
                size={15}
                className={cn(isDark ? 'text-[#E8C166]' : 'text-[#4338CA]')}
              />
              <span
                className={cn(
                  'text-[11px] font-bold',
                  isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
                )}
              >
                Your Position on {details.platform}
              </span>
            </div>

            <div className="flex items-center gap-2 text-right">
              <Footprints
                size={14}
                className={isDark ? 'text-slate-300' : 'text-slate-600'}
              />
              <span
                className={cn(
                  'text-[11.5px] font-semibold',
                  isDark ? 'text-slate-200' : 'text-slate-700'
                )}
              >
                Foot Over Bridge (FOB) • 25m
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Caption */}
      <p className={cn('mt-3 text-xs', isDark ? 'text-slate-300' : 'text-slate-600')}>
        Your Coach <strong className={isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'}>{details.coach}</strong> aligns 35m from the central {details.platform} Escalator for effortless exit.
      </p>
    </section>
  );
};
