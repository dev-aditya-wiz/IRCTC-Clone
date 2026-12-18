'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Search,
  Menu,
  User,
  LogOut,
  ShieldCheck,
  ChevronDown,
  ArrowLeft,
  Check,
  Globe,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  useLanguage,
  type LanguageCode,
  type TranslationDictionary,
} from '@/context/LanguageContext';
import { BharatRailLogo } from '@/components/BharatRailLogo';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { CommandFinder } from '@/components/ui/CommandFinder';
import { ActiveJourneyStrip } from '@/components/ui/ActiveJourneyStrip';
import { AccountMenuDrawer } from '@/components/ui/AccountMenuDrawer';

type NavLabelKey =
  | 'trains'
  | 'pnrStatus'
  | 'liveTrack'
  | 'myTrips'
  | 'connecting'
  | 'meals'
  | 'mobilePwa';

const NAV_LINKS: ReadonlyArray<{
  labelKey: NavLabelKey;
  href: string;
  minBp: 'lg' | 'xl' | '2xl';
}> = [
  { labelKey: 'trains', href: '/', minBp: 'lg' },
  { labelKey: 'pnrStatus', href: '/pnr-command/4829104821', minBp: 'lg' },
  { labelKey: 'liveTrack', href: '/vacancy', minBp: 'lg' },
  { labelKey: 'myTrips', href: '/trips', minBp: 'lg' },
  { labelKey: 'connecting', href: '/connecting-routes', minBp: 'xl' },
  { labelKey: 'meals', href: '/station-hub', minBp: '2xl' },
  { labelKey: 'mobilePwa', href: '/mobile-demo', minBp: '2xl' },
];

const WIDEST_LABELS: Record<keyof TranslationDictionary, string> = Object.keys(
  TRANSLATIONS.en
).reduce(
  (acc, key) => {
    const k = key as keyof TranslationDictionary;
    const candidates = [TRANSLATIONS.en[k], TRANSLATIONS.hi[k], TRANSLATIONS.gu[k]];
    acc[k] = candidates.reduce((a, b) => (b.length > a.length ? b : a), '');
    return acc;
  },
  {} as Record<keyof TranslationDictionary, string>
);

function StableTranslatedText({
  labelKey,
  value,
}: {
  labelKey: keyof TranslationDictionary;
  value: string;
}) {
  return (
    <span className="inline-grid items-center justify-items-start">
      <span className="col-start-1 row-start-1 whitespace-nowrap">{value}</span>
      <span
        aria-hidden="true"
        className="col-start-1 row-start-1 invisible h-0 overflow-hidden whitespace-nowrap font-semibold pointer-events-none select-none"
      >
        {WIDEST_LABELS[labelKey]}
      </span>
    </span>
  );
}

function PremiumNavbarInner() {
  const { user, logout, isRefreshing } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const pathname = usePathname();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [finderOpen, setFinderOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!langMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [langMenuOpen]);

  const showBack = pathname !== '/';
  const currentLangOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  const handleLanguageSelect = (code: LanguageCode) => {
    setLanguage(code);
    setLangMenuOpen(false);
  };

  return (
    <>
      <header
        className={`sticky top-0 left-0 right-0 z-50 transition-[background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          scrolled
            ? 'bg-white/90 dark:bg-[#060D1F]/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shadow-[0_6px_24px_-6px_rgba(11,37,89,0.08)] dark:shadow-[0_8px_28px_-6px_rgba(0,0,0,0.55)]'
            : 'bg-white/90 dark:bg-[#060D1F]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80'
        }`}
      >
        <nav aria-label="Primary navigation" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 h-16">
            {/* Left: Back + Compact Logo + Primary Links (identical geometry in Light & Dark) */}
            <div className="flex items-center gap-3 xl:gap-4 shrink-0">
              {showBack && (
                <Link
                  href="/"
                  aria-label="Back to home"
                  className="flex items-center justify-center h-9 w-9 rounded-full border transition-colors shrink-0 border-slate-200/80 text-[#0B2559] hover:bg-[#F4F7FC] dark:border-slate-800/80 dark:text-[#F5C451] dark:hover:bg-white/5"
                >
                  <ArrowLeft size={16} />
                </Link>
              )}

              <Link href="/" aria-label="Bharat Rail Home" className="shrink-0 whitespace-nowrap flex items-center">
                <BharatRailLogo variant="compact" className="h-9 sm:h-10 w-auto" />
              </Link>

              {/* Desktop nav links */}
              <div className="hidden lg:flex items-center gap-1.5 xl:gap-3 ml-1 xl:ml-2">
                {NAV_LINKS.map((link) => {
                  const isActive =
                    link.href === '/'
                      ? pathname === '/'
                      : pathname.startsWith(link.href.split('/').slice(0, 2).join('/'));
                  const bpClass =
                    link.minBp === '2xl'
                      ? 'hidden 2xl:inline-flex'
                      : link.minBp === 'xl'
                        ? 'hidden xl:inline-flex'
                        : 'inline-flex';

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={isActive ? 'page' : undefined}
                      data-active={isActive ? 'true' : undefined}
                      className={`rail-nav-link px-2 py-2 text-[13px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 items-center ${bpClass} ${
                        isActive
                          ? 'text-[#0B2559] dark:text-[#F5C451] font-semibold'
                          : 'text-[#0B2559]/75 hover:text-[#0B2559] dark:text-[#F8FAFC]/80 dark:hover:text-[#F8FAFC]'
                      }`}
                    >
                      <StableTranslatedText labelKey={link.labelKey} value={t[link.labelKey]} />
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Right controls (identical layout in Light & Dark) */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setFinderOpen(true)}
                aria-label="Open natural-language command finder"
                className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer whitespace-nowrap shrink-0 border-slate-200/80 bg-[var(--bg-canvas)] text-[#0B2559] hover:border-[#0B2559]/25 hover:bg-white hover:shadow-xs dark:border-slate-800/80 dark:bg-white/5 dark:text-[#F8FAFC] dark:hover:border-[#F5C451]/60 dark:hover:bg-white/[0.08]"
              >
                <Search size={14} className="shrink-0" />
                <span className="hidden xl:inline-grid items-center justify-items-start">
                  <StableTranslatedText labelKey="quickFind" value={t.quickFind} />
                </span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded border text-[10px] font-mono whitespace-nowrap shrink-0 transition-all duration-150 group-active:translate-y-[1px] group-active:shadow-none bg-white text-[#0B2559] border-slate-200/80 shadow-[0_1px_0_rgba(11,37,89,0.12)] dark:bg-white/10 dark:text-[#F5C451] dark:border-slate-800/80 dark:shadow-[0_1px_0_rgba(0,0,0,0.55)]">
                  ⌘K
                </kbd>
              </button>

              <a
                href="tel:139"
                className="hidden xl:inline-flex items-center gap-1 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 text-[#0B2559]/80 hover:text-[#0B2559] dark:text-[#F8FAFC]/80 dark:hover:text-[#F5C451]"
              >
                <StableTranslatedText labelKey="support" value={t.support} />
              </a>

              {/* Working Language Switcher (EN / हिन्दी / ગુજરાતી) — Fixed Width for Zero Layout Shift */}
              <div ref={langDropdownRef} className="relative hidden sm:block shrink-0">
                <button
                  type="button"
                  onClick={() => setLangMenuOpen((prev) => !prev)}
                  aria-haspopup="listbox"
                  aria-expanded={langMenuOpen}
                  aria-label="Switch interface language"
                  className="w-[86px] inline-flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border-slate-200/80 bg-white text-[#0B2559] hover:border-[#0B2559]/25 dark:border-slate-800/80 dark:bg-white/5 dark:text-[#F8FAFC] dark:hover:border-[#F5C451]/55"
                >
                  <span className="truncate">{currentLangOption.shortLabel}</span>
                  <ChevronDown
                    size={12}
                    className={`shrink-0 transition-transform duration-150 ${
                      langMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {langMenuOpen && (
                  <div
                    role="listbox"
                    aria-label="Language options"
                    className="absolute right-0 mt-2 w-44 rounded-xl border p-1.5 shadow-xl z-50 bg-white border-slate-200/80 text-[#0B2559] dark:bg-[#0E1A33] dark:border-slate-800/80 dark:text-[#F8FAFC]"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => {
                      const active = opt.code === language;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => handleLanguageSelect(opt.code)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[var(--bg-canvas)] text-[#0B2559] ring-1 ring-[#EA580C]/35 dark:bg-[#F5C451]/15 dark:text-[#F5C451] dark:ring-0'
                              : 'text-[#435574] hover:bg-[var(--bg-canvas)] dark:text-slate-300 dark:hover:bg-white/5'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <Globe size={12} className="opacity-70 shrink-0" />
                            <span>{opt.nativeLabel}</span>
                          </span>
                          {active && (
                            <Check
                              size={13}
                              className="text-[#EA580C] dark:text-[#F5C451]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <ThemeToggle />

              {user ? (
                <div className="flex items-center gap-2 shrink-0">
                  <div
                    title={`Silent session active (${user.irctcId})`}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 border-slate-200/80 bg-[var(--bg-canvas)] text-[#0B2559] dark:border-[#F5C451]/30 dark:bg-[#0E1A33] dark:text-[#F5C451]"
                  >
                    <ShieldCheck
                      size={14}
                      className={`shrink-0 ${isRefreshing ? 'animate-pulse text-[#EA580C]' : 'text-emerald-500'}`}
                    />
                    <span className="max-w-[96px] truncate">{user.fullName.split(' ')[0]}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    aria-label="Sign out"
                    title="Sign out"
                    className="p-2 rounded-full border transition-colors cursor-pointer shrink-0 border-slate-200/80 text-slate-500 hover:text-[#0B2559] hover:bg-[var(--bg-canvas)] dark:border-slate-800/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/5"
                  >
                    <LogOut size={14} />
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="rail-track-btn navy-btn inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0"
                >
                  <User size={14} className="shrink-0" />
                  <StableTranslatedText labelKey="login" value={t.login} />
                </Link>
              )}

              <button
                type="button"
                aria-label="Open passenger account & hub menu"
                aria-expanded={drawerOpen}
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center justify-center h-9 w-9 rounded-full border transition-colors cursor-pointer shrink-0 border-slate-200/80 bg-white text-[#0B2559] hover:border-[#0B2559]/25 hover:bg-[var(--bg-canvas)] dark:border-slate-800/80 dark:bg-white/5 dark:text-[#F8FAFC] dark:hover:border-[#F5C451]/60 dark:hover:bg-white/10"
              >
                <Menu size={18} />
              </button>
            </div>
          </div>
        </nav>
      </header>

      <ActiveJourneyStrip />

      <CommandFinder open={finderOpen} onOpenChange={setFinderOpen} />

      <AccountMenuDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}

export function PremiumNavbar() {
  return (
    <Suspense
      fallback={
        <div className="h-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#060D1F]/90" />
      }
    >
      <PremiumNavbarInner />
    </Suspense>
  );
}
