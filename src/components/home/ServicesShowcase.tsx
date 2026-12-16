'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

function LiveTrainSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
      <circle cx="24" cy="14" r="6" stroke="#D97706" strokeWidth="2" />
      <circle cx="24" cy="14" r="2" fill="#D97706" />
      <rect x="10" y="25" width="28" height="13" rx="4" stroke="#0F1E3D" strokeWidth="2" />
      <path d="M15 30H21M27 30H33" stroke="#0F1E3D" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 42H36" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PnrPredictionSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
      <rect x="8" y="13" width="32" height="22" rx="4" stroke="#0F1E3D" strokeWidth="2" />
      <path d="M15 27L21 21L26 25L33 18" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="33" cy="18" r="2.2" fill="#D97706" />
    </svg>
  );
}

function CoachPositionSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
      <rect x="7" y="22" width="14" height="12" rx="2.5" stroke="#0F1E3D" strokeWidth="2" />
      <rect x="27" y="22" width="14" height="12" rx="2.5" stroke="#0F1E3D" strokeWidth="2" />
      <path d="M21 28H27" stroke="#D97706" strokeWidth="2" />
      <path d="M14 14H34" stroke="#D97706" strokeWidth="1.8" strokeDasharray="3 3" />
      <circle cx="14" cy="14" r="3" fill="#D97706" />
      <circle cx="34" cy="14" r="3" fill="#2563EB" />
    </svg>
  );
}

function LuxuryPalaceSvg() {
  return (
    <svg viewBox="0 0 140 96" className="w-32 h-24 shrink-0 opacity-90" fill="none" aria-hidden="true">
      <path d="M24 52V36L34 28L44 36V52M54 52V28L70 16L86 28V52M96 52V36L106 28L116 36V52" stroke="#E8C166" strokeWidth="1.3" />
      <rect x="14" y="54" width="112" height="24" rx="5" stroke="#E8C166" strokeWidth="1.4" />
      <path d="M24 62H40M48 62H64M72 62H88M96 62H112" stroke="#E8C166" strokeWidth="1.3" />
      <path d="M10 82H130" stroke="#E8C166" strokeWidth="1.2" strokeOpacity="0.6" />
    </svg>
  );
}

function RadarTrackingSvg() {
  return (
    <svg viewBox="0 0 140 96" className="w-32 h-24 shrink-0 opacity-90" fill="none" aria-hidden="true">
      <circle cx="70" cy="48" r="38" stroke="#E8C166" strokeWidth="1" strokeOpacity="0.3" />
      <circle cx="70" cy="48" r="24" stroke="#E8C166" strokeWidth="1" strokeOpacity="0.45" />
      <path d="M28 74C46 58 58 64 72 44C84 26 96 34 112 18" stroke="#E8C166" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="72" cy="44" r="4.5" fill="#E8C166" />
      <circle cx="112" cy="18" r="3.5" fill="#F3D58D" />
    </svg>
  );
}

function ClocheCateringSvg() {
  return (
    <svg viewBox="0 0 140 96" className="w-32 h-24 shrink-0 opacity-90" fill="none" aria-hidden="true">
      <path d="M36 62C36 44 51 32 70 32C89 32 104 44 104 62H36Z" stroke="#E8C166" strokeWidth="1.4" />
      <circle cx="70" cy="27" r="3.5" stroke="#E8C166" strokeWidth="1.3" />
      <path d="M26 68H114" stroke="#E8C166" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M62 20C60 16 64 13 62 10M70 18C68 14 72 11 70 8M78 20C76 16 80 13 78 10" stroke="#E8C166" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.7" />
      <path d="M18 32V68M122 32V68" stroke="#E8C166" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function ServicesShowcase() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (isDark) {
    const darkCards = [
      {
        title: "Maharajas' Luxury Trains",
        desc: "Explore India's premier royal rail journeys and seamless 1-stop corridor connections.",
        cta: 'Explore Royal Journeys',
        href: '/connecting-routes',
        art: <LuxuryPalaceSvg />,
      },
      {
        title: 'Live Radar Tracking',
        desc: 'Real-time GPS tracking, coach wayfinding, and PNR confirmation forecasting.',
        cta: 'Track Live',
        href: '/pnr-command/4829104821',
        art: <RadarTrackingSvg />,
      },
      {
        title: 'Instant E-Catering',
        desc: 'Pre-order gourmet regional meals delivered directly to your berth at major halts.',
        cta: 'Order Meals',
        href: '/station-hub',
        art: <ClocheCateringSvg />,
      },
    ];

    return (
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-6">
            <span className="eyebrow text-[#E8C166] tracking-[0.2em]">
              Curated Rail Services
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-[#E8C166]/35 to-transparent" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {darkCards.map((card) => (
              <div
                key={card.title}
                className="glass-card rounded-2xl p-6 flex items-center justify-between gap-4 hover:border-[#E8C166]/45 transition-colors"
              >
                <div className="flex flex-col justify-between min-w-0">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#F8FAFC] mb-1.5">
                      {card.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-300 mb-4">
                      {card.desc}
                    </p>
                  </div>
                  <Link
                    href={card.href}
                    className="inline-flex w-fit items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[#E8C166]/35 bg-[#E8C166]/10 text-[#E8C166] hover:bg-[#E8C166]/20 transition-colors"
                  >
                    <span>{card.cta}</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
                {card.art}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const lightCards = [
    {
      title: 'Live Train Status',
      desc: 'Track real-time GPS location, delays, and arriving platform.',
      href: '/pnr-command/4829104821',
      icon: <LiveTrainSvg />,
    },
    {
      title: 'PNR Prediction',
      desc: 'Check waitlist confirmation probability and historical trends.',
      href: '/pnr-command/4829104821',
      icon: <PnrPredictionSvg />,
    },
    {
      title: 'Coach Position',
      desc: 'Locate your exact coach position, berth map, and platform stop.',
      href: '/vacancy',
      icon: <CoachPositionSvg />,
    },
  ];

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F1E3D]">
            Quick Services
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Essential utilities for your rail journey
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {lightCards.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="premium-card p-6 flex items-start gap-4 group hover:-translate-y-0.5"
            >
              {card.icon}
              <div className="min-w-0">
                <h3 className="text-base font-bold text-[#0F1E3D] group-hover:text-[#2563EB] transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
