'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { Toaster } from 'sonner';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import { PremiumNavbar } from '@/components/ui/PremiumNavbar';
import { BharatRailLogo } from '@/components/BharatRailLogo';
import { HeroTrainScene } from '@/lib/three/HeroTrainScene';
import { HomeSearchBar } from '@/components/home/HomeSearchBar';
import { ServicesShowcase } from '@/components/home/ServicesShowcase';
import { MobileHomeView } from '@/components/mobile/MobileHomeView';

export default function HomePage() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === 'dark';
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-enter]', {
        y: 18,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <Toaster richColors position="top-right" theme={isDark ? 'dark' : 'light'} />
      <MobileHomeView />

      <div className="hidden md:flex min-h-screen flex-col bg-[#F4F7FC] text-[#0B1F47] dark:bg-[#060D1F] dark:text-[#F8FAFC]">
        <PremiumNavbar />

      {/* Asymmetric Hero + Elevated Glass Search Bar */}
      <section ref={heroRef} className="relative pt-8 sm:pt-10 pb-6 sm:pb-8 overflow-hidden bg-[#F4F7FC] dark:bg-[#060D1F]">
        <HeroTrainScene isDark={isDark} />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl pt-3 sm:pt-5 pb-8 sm:pb-10">
            <p
              data-hero-enter
              className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] mb-4 min-h-[18px] text-[#EA580C] dark:text-[#F5C451]"
            >
              {t.heroEyebrow}
            </p>

            <h1
              data-hero-enter
              className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-[-0.025em] leading-[1.08] mb-5 min-h-[86px] sm:min-h-[108px] lg:min-h-[118px] text-[#0B1F47] dark:text-[#F8FAFC]"
            >
              {t.heroTitleLine1}
              <br />
              {t.heroTitleLine2}
            </h1>

            <p
              data-hero-enter
              className="text-sm sm:text-base leading-relaxed max-w-md min-h-[48px] text-[#435574] dark:text-slate-300"
            >
              {t.heroSubtitle}
            </p>
          </div>

          <div data-hero-enter>
            <HomeSearchBar />
          </div>
        </div>
      </section>

      {/* Bottom Services Section */}
      <div className="flex-1">
        <ServicesShowcase />
      </div>

      {/* Footer */}
      <footer className="py-8 border-t bg-white border-[#DCE5F2] text-[#435574] dark:bg-[#060D1F] dark:border-[#94C5FF]/15 dark:text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <BharatRailLogo variant="compact" className="h-8 w-auto" />
            <span className="opacity-75">· Bharat Rail Platform</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <Link href="/trips" className="hover:underline">
              {t.myTrips}
            </Link>
            <Link href="/search" className="hover:underline">
              Train Matrix
            </Link>
            <Link href="/booking" className="hover:underline">
              1-Click Tatkal
            </Link>
            <Link href="/vacancy" className="hover:underline">
              Live Vacancy
            </Link>
            <Link href="/connecting-routes" className="hover:underline">
              Connecting Routes
            </Link>
            <Link href="/station-hub" className="hover:underline">
              Station Hub
            </Link>
            <Link href="/mobile-demo" className="hover:underline">
              Mobile PWA
            </Link>
          </div>
        </div>
      </footer>
      </div>
    </>
  );
}
