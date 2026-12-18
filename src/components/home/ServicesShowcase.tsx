'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { UtsTicketDrawer } from '@/components/uts/UtsTicketDrawer';

function LiveTrainSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
      <circle cx="24" cy="14" r="6" className="stroke-[#EA580C] dark:stroke-[#F5C451]" strokeWidth="2" />
      <circle cx="24" cy="14" r="2" className="fill-[#EA580C] dark:fill-[#F5C451]" />
      <rect x="10" y="25" width="28" height="13" rx="4" className="stroke-[#0B1F47] dark:stroke-[#F8FAFC]" strokeWidth="2" />
      <path d="M15 30H21M27 30H33" className="stroke-[#0B1F47] dark:stroke-[#F8FAFC]" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 42H36" className="stroke-[#1D5BFF] dark:stroke-[#38BDF8]" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PnrPredictionSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
      <rect x="8" y="13" width="32" height="22" rx="4" className="stroke-[#0B1F47] dark:stroke-[#F8FAFC]" strokeWidth="2" />
      <path
        d="M15 27L21 21L26 25L33 18"
        className="stroke-[#10B981] dark:stroke-[#34D399]"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="33" cy="18" r="2.2" className="fill-[#EA580C] dark:fill-[#F5C451]" />
    </svg>
  );
}

function CoachPositionSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
      <rect x="7" y="22" width="14" height="12" rx="2.5" className="stroke-[#0B1F47] dark:stroke-[#F8FAFC]" strokeWidth="2" />
      <rect x="27" y="22" width="14" height="12" rx="2.5" className="stroke-[#0B1F47] dark:stroke-[#F8FAFC]" strokeWidth="2" />
      <path d="M21 28H27" className="stroke-[#EA580C] dark:stroke-[#F5C451]" strokeWidth="2" />
      <path d="M14 14H34" className="stroke-[#EA580C] dark:stroke-[#F5C451]" strokeWidth="1.8" strokeDasharray="3 3" />
      <circle cx="14" cy="14" r="3" className="fill-[#EA580C] dark:fill-[#F5C451]" />
      <circle cx="34" cy="14" r="3" className="fill-[#1D5BFF] dark:fill-[#38BDF8]" />
    </svg>
  );
}

function UtsTicketSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
      <rect x="9" y="10" width="30" height="28" rx="4" className="stroke-[#0B1F47] dark:stroke-[#F8FAFC]" strokeWidth="2" />
      <rect x="15" y="16" width="7" height="7" rx="1" className="stroke-[#EA580C] dark:stroke-[#F5C451]" strokeWidth="2" />
      <rect x="26" y="16" width="7" height="7" rx="1" className="stroke-[#0B1F47] dark:stroke-[#F8FAFC]" strokeWidth="2" />
      <rect x="15" y="27" width="7" height="6" rx="1" className="stroke-[#0B1F47] dark:stroke-[#F8FAFC]" strokeWidth="2" />
      <path d="M26 28H33M26 32H31" className="stroke-[#EA580C] dark:stroke-[#F5C451]" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ServicesShowcase() {
  const { t } = useLanguage();
  const [utsOpen, setUtsOpen] = useState(false);

  const cards = [
    {
      title: 'Live Train Status',
      desc: 'Track real-time GPS location, delays, and arriving platform.',
      cta: 'Check status',
      href: '/pnr-command/4829104821',
      icon: <LiveTrainSvg />,
    },
    {
      title: 'PNR Prediction',
      desc: 'Check waitlist confirmation probability and historical trends.',
      cta: 'Forecast PNR',
      href: '/pnr-command/4829104821',
      icon: <PnrPredictionSvg />,
    },
    {
      title: 'Coach Position',
      desc: 'Locate your exact coach position, berth map, and platform stop.',
      cta: 'View layout',
      href: '/vacancy',
      icon: <CoachPositionSvg />,
    },
  ];

  return (
    <>
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7">
            <span className="eyebrow block mb-1.5 text-[#EA580C] dark:text-[#F5C451]">
              {t.railUtilities}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] dark:text-[#F8FAFC]">
              {t.quickServices}
            </h2>
            <p className="text-sm mt-1 text-[var(--text-secondary)] dark:text-slate-300">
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
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#EA580C] dark:via-[#F5C451] to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                />
                <div className="relative z-[2] shrink-0 rounded-xl border p-2 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105 bg-[var(--bg-canvas)] border-[#DCE5F2] dark:bg-[#060D1F]/70 dark:border-[#94C5FF]/20">
                  {card.icon}
                </div>
                <div className="relative z-[2] min-w-0 flex-1">
                  <h3 className="text-base font-bold tracking-tight text-[var(--text-primary)] dark:text-[#F8FAFC]">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm mt-1 leading-relaxed text-[var(--text-secondary)] dark:text-slate-300">
                    {card.desc}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors text-[#0B2559] group-hover:text-[#EA580C] dark:text-[#F5C451] dark:group-hover:text-[#FDE08D]">
                    <span>{card.cta}</span>
                    <ArrowRight
                      size={13}
                      className="rail-arrow text-[#EA580C] dark:text-[#F5C451]"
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
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#EA580C] dark:via-[#F5C451] to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              />
              <div className="relative z-[2] shrink-0 rounded-xl border p-2 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105 bg-[var(--bg-canvas)] border-[#DCE5F2] dark:bg-[#060D1F]/70 dark:border-[#94C5FF]/20">
                <UtsTicketSvg />
              </div>
              <div className="relative z-[2] min-w-0 flex-1">
                <h3 className="text-base font-bold tracking-tight text-[var(--text-primary)] dark:text-[#F8FAFC]">
                  UTS &amp; Platform Pass
                </h3>
                <p className="text-xs sm:text-sm mt-1 leading-relaxed text-[var(--text-secondary)] dark:text-slate-300">
                  Instant paperless platform &amp; unreserved QR tickets with 3% R-Wallet bonus.
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors text-[#0B2559] group-hover:text-[#EA580C] dark:text-[#F5C451] dark:group-hover:text-[#FDE08D]">
                  <span>Issue QR ticket</span>
                  <ArrowRight
                    size={13}
                    className="rail-arrow text-[#EA580C] dark:text-[#F5C451]"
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
