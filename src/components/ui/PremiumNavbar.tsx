'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Search,
  Menu,
  X,
  User,
  LogOut,
  ShieldCheck,
  Bell,
  ChevronDown,
  ArrowLeft,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { IrctcLogo } from '@/components/IrctcLogo';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { CommandFinder } from '@/components/ui/CommandFinder';

const LIGHT_NAV_LINKS = [
  { label: 'Trains', href: '/', minBp: 'lg' },
  { label: 'PNR Status', href: '/pnr-command/4829104821', minBp: 'lg' },
  { label: 'Live Track', href: '/vacancy', minBp: 'lg' },
  { label: 'Connecting', href: '/connecting-routes', minBp: 'xl' },
  { label: 'Meals', href: '/station-hub', minBp: '2xl' },
  { label: 'Mobile PWA', href: '/mobile-demo', minBp: '2xl' },
] as const;

const DARK_NAV_LINKS = [
  { label: 'Book Journey', href: '/', minBp: 'lg' },
  { label: 'Luxury Trains', href: '/search', minBp: 'lg' },
  { label: 'Live Tracking', href: '/pnr-command/4829104821', minBp: 'lg' },
  { label: 'E-Catering', href: '/vacancy', minBp: 'xl' },
  { label: 'Station Hub', href: '/station-hub', minBp: '2xl' },
  { label: 'Connecting', href: '/connecting-routes', minBp: '2xl' },
] as const;

function PremiumNavbarInner() {
  const { theme } = useTheme();
  const { user, logout, isRefreshing } = useAuth();
  const isDark = theme === 'dark';
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [finderOpen, setFinderOpen] = useState(false);

  const navLinks = isDark ? DARK_NAV_LINKS : LIGHT_NAV_LINKS;
  const showBack = pathname !== '/';

  return (
    <>
      <header
        className={`sticky top-0 left-0 right-0 z-50 transition-colors duration-200 ${
          isDark
            ? 'bg-[#0B1120]/90 backdrop-blur-xl border-b border-[#E8C166]/20'
            : 'bg-white/95 backdrop-blur-xl border-b border-[#E5E7EB]'
        }`}
      >
        {/* Dark Mode top brand bar matching Dark_Home_Page.png */}
        {isDark && (
          <div className="border-b border-[#E8C166]/15 bg-[#0B1120]">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between gap-4">
              <Link href="/" aria-label="IRCTC NextGen Home" className="shrink-0 whitespace-nowrap">
                <IrctcLogo iconSize={28} layout="horizontal" variant="luxury" />
              </Link>
              <div className="flex items-center gap-3 text-xs text-slate-300 shrink-0">
                <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-400 whitespace-nowrap shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-dot" />
                  Tatkal Engine Ready
                </span>
                <ThemeToggle />
              </div>
            </div>
          </div>
        )}

        <nav aria-label="Primary navigation" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 h-16">
            {/* Left: Logo (Light) or Back + Primary Links (Dark) */}
            <div className="flex items-center gap-3 xl:gap-4 shrink-0">
              {showBack && (
                <Link
                  href="/"
                  aria-label="Back to home"
                  className={`flex items-center justify-center h-9 w-9 rounded-full border transition-colors shrink-0 ${
                    isDark
                      ? 'border-[#E8C166]/30 text-[#E8C166] hover:bg-white/5'
                      : 'border-slate-200 text-[#0F1E3D] hover:bg-slate-50'
                  }`}
                >
                  <ArrowLeft size={16} />
                </Link>
              )}

              {!isDark && (
                <Link href="/" aria-label="IRCTC Home" className="shrink-0 whitespace-nowrap">
                  <IrctcLogo iconSize={34} layout="horizontal" variant="compact" />
                </Link>
              )}

              {/* Desktop nav links */}
              <div className={`hidden lg:flex items-center gap-2 xl:gap-3.5 ${!isDark ? 'ml-1 xl:ml-3' : ''}`}>
                {navLinks.map((link) => {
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
                      key={link.label}
                      href={link.href}
                      className={`relative px-2 py-2 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 items-center ${bpClass} ${
                        isActive
                          ? isDark
                            ? 'text-[#E8C166] font-semibold'
                            : 'text-[#0F1E3D] font-semibold'
                          : isDark
                            ? 'text-slate-300 hover:text-white hover:bg-white/5'
                            : 'text-slate-600 hover:text-[#0F1E3D] hover:bg-slate-50'
                      }`}
                    >
                      <span>{link.label}</span>
                      {isActive && (
                        <span
                          className={`absolute bottom-0 left-2 right-2 h-[2px] rounded-full ${
                            isDark ? 'bg-[#E8C166]' : 'bg-[#D97706]'
                          }`}
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setFinderOpen(true)}
                aria-label="Open natural-language command finder"
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isDark
                    ? 'border-[#E8C166]/25 bg-white/5 text-slate-200 hover:border-[#E8C166]/60'
                    : 'border-slate-200 bg-slate-50/80 text-slate-600 hover:border-slate-300 hover:text-[#0F1E3D]'
                }`}
              >
                <Search size={14} className="shrink-0" />
                <span className="hidden xl:inline whitespace-nowrap">Quick Find</span>
                <kbd
                  className={`hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono whitespace-nowrap shrink-0 ${
                    isDark ? 'bg-white/10 text-[#E8C166]' : 'bg-white text-slate-500 border border-slate-200'
                  }`}
                >
                  ⌘K
                </kbd>
              </button>

              <a
                href="tel:139"
                className={`hidden xl:inline-flex items-center gap-1 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isDark ? 'text-slate-300 hover:text-[#E8C166]' : 'text-slate-600 hover:text-[#0F1E3D]'
                }`}
              >
                Support
              </a>

              <span
                className={`hidden sm:inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                EN <ChevronDown size={12} className="shrink-0" />
              </span>

              {!isDark && <ThemeToggle />}

              {user ? (
                <div className="flex items-center gap-2 shrink-0">
                  <div
                    title={`Silent session active (${user.irctcId})`}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 ${
                      isDark
                        ? 'border-[#E8C166]/30 bg-[#131C31] text-[#E8C166]'
                        : 'border-slate-200 bg-[#FAF9F6] text-[#0F1E3D]'
                    }`}
                  >
                    <ShieldCheck
                      size={14}
                      className={`shrink-0 ${isRefreshing ? 'animate-pulse text-amber-500' : 'text-emerald-500'}`}
                    />
                    <span className="max-w-[96px] truncate">{user.fullName.split(' ')[0]}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    aria-label="Sign out"
                    title="Sign out"
                    className={`p-2 rounded-full border transition-colors cursor-pointer shrink-0 ${
                      isDark
                        ? 'border-[#E8C166]/20 text-slate-300 hover:text-white hover:bg-white/5'
                        : 'border-slate-200 text-slate-500 hover:text-[#0F1E3D] hover:bg-slate-50'
                    }`}
                  >
                    <LogOut size={14} />
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0 ${
                    isDark ? 'gold-gradient-btn' : 'navy-btn'
                  }`}
                >
                  <User size={14} className="shrink-0" />
                  <span>Login</span>
                </Link>
              )}

              {isDark && (
                <Link
                  href="/pnr-command/4829104821"
                  aria-label="Live alerts"
                  className="hidden sm:inline-flex p-2 rounded-full text-[#E8C166] hover:bg-white/5 transition-colors shrink-0"
                >
                  <Bell size={16} />
                </Link>
              )}

              <button
                type="button"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                onClick={() => setMobileOpen((v) => !v)}
                className={`2xl:hidden p-2 rounded-lg cursor-pointer shrink-0 ${
                  isDark ? 'text-slate-200 hover:bg-white/10' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div
              className={`2xl:hidden py-3 border-t flex flex-wrap gap-1.5 ${
                isDark ? 'border-[#E8C166]/15' : 'border-slate-100'
              }`}
            >
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`inline-flex items-center px-3 py-2 rounded-xl text-[13px] font-medium whitespace-nowrap shrink-0 ${
                    isDark ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {isDark && (
                <div className="pt-1 px-2">
                  <ThemeToggle />
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Subtle brushed-gold accent line in Dark Mode */}
        {isDark && (
          <div
            aria-hidden="true"
            className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#E8C166]/60 to-transparent"
          />
        )}
      </header>

      <CommandFinder open={finderOpen} onOpenChange={setFinderOpen} />
    </>
  );
}

export function PremiumNavbar() {
  return (
    <Suspense fallback={<div className="h-16 border-b border-slate-200/60" />}>
      <PremiumNavbarInner />
    </Suspense>
  );
}
