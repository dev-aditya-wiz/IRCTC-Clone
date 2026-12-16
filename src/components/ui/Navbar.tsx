'use client';

import React, { Suspense, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Moon, Search, Sun, Ticket, Train, X } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

const NAV_ITEMS: ReadonlyArray<{
  name: string;
  href: string;
  icon?: typeof Train;
  overflowOnLg: boolean;
}> = [
  { name: 'Trains', href: '/', icon: Train, overflowOnLg: false },
  { name: 'PNR Status', href: '/pnr-command/4829104821', icon: Ticket, overflowOnLg: false },
  { name: 'Live Track', href: '/vacancy', icon: Train, overflowOnLg: false },
  { name: 'Connecting', href: '/connecting-routes', overflowOnLg: false },
  { name: 'Meals', href: '/station-hub', overflowOnLg: true },
  { name: 'Mobile PWA', href: '/mobile-demo', overflowOnLg: true },
];

function NavbarInner() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/90 dark:bg-[#0B1120]/90 dark:border-[#E8C166]/20 backdrop-blur-lg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top utility bar */}
        <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-[#E8C166]/15 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse-dot dark:bg-emerald-400" />
              <span className="font-semibold">Tatkal Window Active</span>
            </span>
            <span className="font-mono font-bold tabular-nums whitespace-nowrap shrink-0 dark:text-[#E8C166]">
              11:02:14 AM
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 shrink-0">
            <a
              href="tel:139"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:text-emerald-700 dark:hover:text-emerald-400"
            >
              <span>Helpdesk</span>
              <span className="bg-slate-100 px-1.5 py-0.5 rounded font-mono font-bold tabular-nums text-slate-700 dark:bg-[#131C31] dark:text-[#E8C166]">
                139
              </span>
            </a>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex items-center justify-center p-1 rounded-md hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer shrink-0"
            >
              {theme === 'light' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F1E3D] dark:bg-[#E8C166]/20 text-white dark:text-[#E8C166] shrink-0">
              <Train size={18} />
            </div>
            <div className="text-left leading-tight whitespace-nowrap">
              <span className="block text-[14px] font-bold text-slate-900 dark:text-white tracking-tight">
                IRCTC NEXTGEN
              </span>
              <span className="block text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-medium">
                Indian Railways
              </span>
            </div>
          </Link>

          {/* Primary nav */}
          <div className="hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] font-medium">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href.split('/').slice(0, 2).join('/'));

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition whitespace-nowrap shrink-0 ${
                    item.overflowOnLg ? 'hidden xl:inline-flex' : 'inline-flex'
                  } ${
                    isActive
                      ? 'bg-[#0F1E3D] text-white dark:bg-[#E8C166] dark:text-[#0B1120] font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  {Icon && <Icon className="size-3.5 shrink-0" />}
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              aria-label="Search"
              className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer shrink-0"
            >
              <Search className="h-4 w-4" />
            </button>
            <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-slate-200 dark:border-[#E8C166]/30 text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 dark:bg-[#131C31]/40">
              <span className="text-slate-700 dark:text-slate-200">₹1,240</span>
            </span>
            <button
              type="button"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 dark:border-[#E8C166]/30 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#131C31]/60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Image src="/favicon.ico" alt="" width={20} height={20} className="h-5 w-5 rounded-full shrink-0" />
              <span>Rohan Kapoor</span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400 shrink-0" />
            </button>
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-[13px] bg-[#0F1E3D] text-white font-semibold dark:bg-[#E8C166] dark:text-[#0B1120] hover:bg-slate-800 dark:hover:bg-[#FDE68A] whitespace-nowrap shrink-0"
            >
              Login
            </Link>
            <button
              type="button"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((v) => !v)}
              className="xl:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="xl:hidden py-3 border-t border-slate-100 dark:border-[#E8C166]/15 flex flex-wrap gap-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
              >
                {item.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={<div className="h-24 border-b border-slate-200/60" />}>
      <NavbarInner />
    </Suspense>
  );
}
