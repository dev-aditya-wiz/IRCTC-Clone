'use client';

import React, { useState } from 'react';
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
  { label: 'Trains', href: '/' },
  { label: 'PNR Status', href: '/pnr-command/4829104821' },
  { label: 'Live Track', href: '/vacancy' },
  { label: 'Connecting', href: '/connecting-routes' },
  { label: 'Meals', href: '/station-hub' },
  { label: 'Mobile PWA', href: '/mobile-demo' },
];

const DARK_NAV_LINKS = [
  { label: 'Book Journey', href: '/' },
  { label: 'Luxury Trains', href: '/search' },
  { label: 'Live Tracking', href: '/pnr-command/4829104821' },
  { label: 'E-Catering', href: '/vacancy' },
  { label: 'Station Hub', href: '/station-hub' },
  { label: 'Connecting', href: '/connecting-routes' },
];

export function PremiumNavbar() {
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
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between">
              <Link href="/" aria-label="IRCTC NextGen Home">
                <IrctcLogo iconSize={28} layout="horizontal" variant="luxury" />
              </Link>
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-dot" />
                  Tatkal Engine Ready
                </span>
                <ThemeToggle />
              </div>
            </div>
          </div>
        )}

        <nav aria-label="Primary navigation" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left: Logo (Light) or Back + Primary Links (Dark) */}
            <div className="flex items-center gap-4">
              {showBack && (
                <Link
                  href="/"
                  aria-label="Back to home"
                  className={`flex items-center justify-center h-9 w-9 rounded-full border transition-colors ${
                    isDark
                      ? 'border-[#E8C166]/30 text-[#E8C166] hover:bg-white/5'
                      : 'border-slate-200 text-[#0F1E3D] hover:bg-slate-50'
                  }`}
                >
                  <ArrowLeft size={16} />
                </Link>
              )}

              {!isDark && (
                <Link href="/" aria-label="IRCTC Home" className="shrink-0">
                  <IrctcLogo iconSize={36} layout="horizontal" variant="compact" />
                </Link>
              )}

              {/* Desktop nav links */}
              <div className={`hidden lg:flex items-center gap-1 ${!isDark ? 'ml-6' : ''}`}>
                {navLinks.map((link) => {
                  const isActive =
                    link.href === '/'
                      ? pathname === '/'
                      : pathname.startsWith(link.href.split('/').slice(0, 2).join('/'));

                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      className={`relative px-3.5 py-2 text-[13.5px] font-medium rounded-lg transition-colors ${
                        isActive
                          ? isDark
                            ? 'text-[#E8C166]'
                            : 'text-[#0F1E3D] font-semibold'
                          : isDark
                            ? 'text-slate-300 hover:text-white hover:bg-white/5'
                            : 'text-slate-600 hover:text-[#0F1E3D] hover:bg-slate-50'
                      }`}
                    >
                      {link.label}
                      {isActive && (
                        <span
                          className={`absolute bottom-0 left-3.5 right-3.5 h-[2px] rounded-full ${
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
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <button
                type="button"
                onClick={() => setFinderOpen(true)}
                aria-label="Open natural-language command finder"
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  isDark
                    ? 'border-[#E8C166]/25 bg-white/5 text-slate-200 hover:border-[#E8C166]/60'
                    : 'border-slate-200 bg-slate-50/80 text-slate-600 hover:border-slate-300 hover:text-[#0F1E3D]'
                }`}
              >
                <Search size={14} />
                <span className="hidden md:inline">Quick Find</span>
                <kbd
                  className={`hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono ${
                    isDark ? 'bg-white/10 text-[#E8C166]' : 'bg-white text-slate-500 border border-slate-200'
                  }`}
                >
                  ⌘K
                </kbd>
              </button>

              <a
                href="tel:139"
                className={`hidden md:inline-flex items-center gap-1 text-xs font-medium transition-colors ${
                  isDark ? 'text-slate-300 hover:text-[#E8C166]' : 'text-slate-600 hover:text-[#0F1E3D]'
                }`}
              >
                Support
              </a>

              <span
                className={`hidden sm:inline-flex items-center gap-1 text-xs font-semibold ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                EN <ChevronDown size={12} />
              </span>

              {!isDark && <ThemeToggle />}

              {user ? (
                <div className="flex items-center gap-2">
                  <div
                    title={`Silent session active (${user.irctcId})`}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                      isDark
                        ? 'border-[#E8C166]/30 bg-[#131C31] text-[#E8C166]'
                        : 'border-slate-200 bg-[#FAF9F6] text-[#0F1E3D]'
                    }`}
                  >
                    <ShieldCheck
                      size={14}
                      className={isRefreshing ? 'animate-pulse text-amber-500' : 'text-emerald-500'}
                    />
                    <span className="max-w-[100px] truncate">{user.fullName.split(' ')[0]}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    aria-label="Sign out"
                    title="Sign out"
                    className={`p-2 rounded-full border transition-colors cursor-pointer ${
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
                  className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-[13px] font-bold ${
                    isDark ? 'gold-gradient-btn' : 'navy-btn'
                  }`}
                >
                  <User size={14} />
                  <span>Login</span>
                </Link>
              )}

              {isDark && (
                <Link
                  href="/pnr-command/4829104821"
                  aria-label="Live alerts"
                  className="hidden sm:inline-flex p-2 rounded-full text-[#E8C166] hover:bg-white/5 transition-colors"
                >
                  <Bell size={16} />
                </Link>
              )}

              <button
                type="button"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                onClick={() => setMobileOpen((v) => !v)}
                className={`lg:hidden p-2 rounded-lg cursor-pointer ${
                  isDark ? 'text-slate-200 hover:bg-white/10' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div
              className={`lg:hidden py-3 border-t space-y-1 ${
                isDark ? 'border-[#E8C166]/15' : 'border-slate-100'
              }`}
            >
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isDark ? 'text-slate-200 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {isDark && (
                <div className="pt-2 px-3">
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
