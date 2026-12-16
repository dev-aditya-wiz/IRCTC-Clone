'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { Sparkles } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { PremiumNavbar } from '@/components/ui/PremiumNavbar';
import { IrctcLogo } from '@/components/IrctcLogo';
import { HeroTrainScene } from '@/lib/three/HeroTrainScene';
import { HomeSearchBar } from '@/components/home/HomeSearchBar';
import { ServicesShowcase } from '@/components/home/ServicesShowcase';
import { MobileHomeView } from '@/components/mobile/MobileHomeView';

export default function HomePage() {
  const { theme } = useTheme();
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
      <MobileHomeView />

      <div className="hidden md:flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <PremiumNavbar />

      {/* Asymmetric Hero + Overlapping Floating Search Bar */}
      <section ref={heroRef} className="relative pt-10 sm:pt-14 pb-10 sm:pb-14 overflow-hidden">
        <HeroTrainScene isDark={isDark} />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl pt-4 sm:pt-8 pb-10 sm:pb-14">
            <p
              data-hero-enter
              className={`inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] mb-4 ${
                isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
              }`}
            >
              {isDark && <Sparkles size={13} />}
              {isDark
                ? 'The Luxury of Indian Railways'
                : "India's National Railways · Next-Gen Travel"}
            </p>

            {isDark ? (
              <h1
                data-hero-enter
                className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-[-0.02em] leading-[1.08] text-[#F8FAFC] mb-5"
              >
                Journey Across India
                <br />
                in Unrivaled Elegance
              </h1>
            ) : (
              <h1
                data-hero-enter
                className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-[-0.025em] leading-[1.08] text-[#0F1E3D] mb-5"
              >
                Journey Across India,
                <br />
                Reimagined.
              </h1>
            )}

            <p
              data-hero-enter
              className={`text-sm sm:text-base leading-relaxed max-w-md ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {isDark
                ? 'Experience the timeless beauty, heritage, and modern innovation of Indian transit, meticulously redesigned.'
                : 'Seamless booking, real-time live tracking, and premium Vande Bharat travel at your fingertips.'}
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
      <footer
        className={`py-8 border-t ${
          isDark
            ? 'bg-[#0B1120] border-[#E8C166]/15 text-slate-400'
            : 'bg-white border-[#E5E7EB] text-slate-600'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <IrctcLogo iconSize={28} layout="horizontal" variant="compact" />
            <span className="opacity-75">· IRCTC NextGen Platform</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-medium">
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
