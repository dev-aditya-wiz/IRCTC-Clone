'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import { UtsTicketDrawer } from '@/components/uts/UtsTicketDrawer';

function LiveTrainSvg({ isDark }: { isDark: boolean }) {
  const primary = isDark ? '#F8FAFC' : '#0F1E3D';
  const accent = isDark ? '#E8C166' : '#D97706';
  const rail = isDark ? '#60A5FA' : '#2563EB';
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
      <circle cx="24" cy="14" r="6" stroke={accent} strokeWidth="2" />
      <circle cx="24" cy="14" r="2" fill={accent} />
      <rect x="10" y="25" width="28" height="13" rx="4" stroke={primary} strokeWidth="2" />
      <path d="M15 30H21M27 30H33" stroke={primary} strokeWidth="2" strokeLinecap="round" />
      <path d="M12 42H36" stroke={rail} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PnrPredictionSvg({ isDark }: { isDark: boolean }) {
  const primary = isDark ? '#F8FAFC' : '#0F1E3D';
  const accent = isDark ? '#E8C166' : '#D97706';
  const emerald = isDark ? '#34D399' : '#10B981';
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
      <rect x="8" y="13" width="32" height="22" rx="4" stroke={primary} strokeWidth="2" />
      <path d="M15 27L21 21L26 25L33 18" stroke={emerald} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="33" cy="18" r="2.2" fill={accent} />
    </svg>
  );
}

function CoachPositionSvg({ isDark }: { isDark: boolean }) {
  const primary = isDark ? '#F8FAFC' : '#0F1E3D';
  const accent = isDark ? '#E8C166' : '#D97706';
  const rail = isDark ? '#60A5FA' : '#2563EB';
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
      <rect x="7" y="22" width="14" height="12" rx="2.5" stroke={primary} strokeWidth="2" />
      <rect x="27" y="22" width="14" height="12" rx="2.5" stroke={primary} strokeWidth="2" />
      <path d="M21 28H27" stroke={accent} strokeWidth="2" />
      <path d="M14 14H34" stroke={accent} strokeWidth="1.8" strokeDasharray="3 3" />
      <circle cx="14" cy="14" r="3" fill={accent} />
      <circle cx="34" cy="14" r="3" fill={rail} />
    </svg>
  );
}

function UtsTicketSvg({ isDark }: { isDark: boolean }) {
  const primary = isDark ? '#F8FAFC' : '#0F1E3D';
  const accent = isDark ? '#E8C166' : '#D97706';
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
      <rect x="9" y="10" width="30" height="28" rx="4" stroke={primary} strokeWidth="2" />
      <rect x="15" y="16" width="7" height="7" rx="1" stroke={accent} strokeWidth="2" />
      <rect x="26" y="16" width="7" height="7" rx="1" stroke={primary} strokeWidth="2" />
      <rect x="15" y="27" width="7" height="6" rx="1" stroke={primary} strokeWidth="2" />
      <path d="M26 28H33M26 32H31" stroke={accent} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ServicesShowcase() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === 'dark';
  const [utsOpen, setUtsOpen] = useState(false);

  const cards = [
    {
      title: 'Live Train Status',
      desc: 'Track real-time GPS location, delays, and arriving platform.',
      cta: 'Check status',
      href: '/pnr-command/4829104821',
      icon: <LiveTrainSvg isDark={isDark} />,
    },
    {
      title: 'PNR Prediction',
      desc: 'Check waitlist confirmation probability and historical trends.',
      cta: 'Forecast PNR',
      href: '/pnr-command/4829104821',
      icon: <PnrPredictionSvg isDark={isDark} />,
    },
    {
      title: 'Coach Position',
      desc: 'Locate your exact coach position, berth map, and platform stop.',
      cta: 'View layout',
      href: '/vacancy',
      icon: <CoachPositionSvg isDark={isDark} />,
    },
  ];

  return (
    <>
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7">
            <span
              className={`eyebrow block mb-1.5 ${
                isDark ? 'text-[#E8C166]' : 'text-[#B45309]'
              }`}
            >
              {t.railUtilities}
            </span>
            <h2
              className={`text-xl sm:text-2xl font-bold tracking-tight ${
                isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
              }`}
            >
              {t.quickServices}
            </h2>
            <p
              className={`text-sm mt-1 ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {t.quickServicesSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {cards.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="premium-card rail-arrow-hover group relative overflow-hidden p-6 flex items-start gap-4"
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${
                    isDark ? 'via-[#E8C166]' : 'via-[#D97706]'
                  }`}
                />
                <div
                  className={`relative z-[2] shrink-0 rounded-xl border p-2 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105 ${
                    isDark
                      ? 'bg-[#0B1120]/70 border-[#E8C166]/20'
                      : 'bg-[#FAF9F6] border-slate-200/80'
                  }`}
                >
                  {card.icon}
                </div>
                <div className="relative z-[2] min-w-0 flex-1">
                  <h3
                    className={`text-base font-bold tracking-tight ${
                      isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                    }`}
                  >
                    {card.title}
                  </h3>
                  <p
                    className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {card.desc}
                  </p>
                  <span
                    className={`mt-3 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                      isDark
                        ? 'text-[#E8C166] group-hover:text-[#F3D58D]'
                        : 'text-[#0F1E3D] group-hover:text-[#B45309]'
                    }`}
                  >
                    <span>{card.cta}</span>
                    <ArrowRight
                      size={13}
                      className={`rail-arrow ${isDark ? 'text-[#E8C166]' : 'text-[#D97706]'}`}
                    />
                  </span>
                </div>
              </Link>
            ))}

            <button
              type="button"
              onClick={() => setUtsOpen(true)}
              className="premium-card rail-arrow-hover group relative overflow-hidden p-6 flex items-start gap-4 text-left cursor-pointer"
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${
                  isDark ? 'via-[#E8C166]' : 'via-[#D97706]'
                }`}
              />
              <div
                className={`relative z-[2] shrink-0 rounded-xl border p-2 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105 ${
                  isDark
                    ? 'bg-[#0B1120]/70 border-[#E8C166]/20'
                    : 'bg-[#FAF9F6] border-slate-200/80'
                }`}
              >
                <UtsTicketSvg isDark={isDark} />
              </div>
              <div className="relative z-[2] min-w-0 flex-1">
                <h3
                  className={`text-base font-bold tracking-tight ${
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  }`}
                >
                  UTS &amp; Platform Pass
                </h3>
                <p
                  className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  Instant paperless platform &amp; unreserved QR tickets with 3% R-Wallet bonus.
                </p>
                <span
                  className={`mt-3 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                    isDark
                      ? 'text-[#E8C166] group-hover:text-[#F3D58D]'
                      : 'text-[#0F1E3D] group-hover:text-[#B45309]'
                  }`}
                >
                  <span>Issue QR ticket</span>
                  <ArrowRight
                    size={13}
                    className={`rail-arrow ${isDark ? 'text-[#E8C166]' : 'text-[#D97706]'}`}
                  />
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      <UtsTicketDrawer open={utsOpen} onClose={() => setUtsOpen(false)} />
    </>
  );
}
