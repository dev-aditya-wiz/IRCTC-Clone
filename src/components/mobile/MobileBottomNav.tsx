'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Briefcase, Home, Route, User } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  {
    label: 'Home',
    href: '/',
    icon: Home,
    match: (path: string) => path === '/',
  },
  {
    label: 'My Trips',
    href: '/trips',
    icon: Briefcase,
    match: (path: string) => path.startsWith('/trips') || path.startsWith('/pass') || path.startsWith('/booking'),
  },
  {
    label: 'Live Tracking',
    href: '/pnr-command/4829104821',
    icon: Route,
    match: (path: string) =>
      path.startsWith('/pnr-command') ||
      path.startsWith('/vacancy') ||
      path.startsWith('/connecting-routes'),
  },
  {
    label: 'Profile',
    href: '/login',
    icon: User,
    match: (path: string) => path.startsWith('/login') || path.startsWith('/station-hub'),
  },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Dedicated mobile sub-flows (/booking Swipe-to-Pay & /pass/[pnr] Digital Pass)
  // use full-screen back-header chrome matching Mobile.png screens 02 and 03.
  if (pathname.startsWith('/booking') || pathname.startsWith('/pass/')) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className={cn(
        'md:hidden fixed bottom-0 inset-x-0 z-40 border-t pb-safe backdrop-blur-xl transition-colors',
        isDark
          ? 'bg-[#0B1120]/95 border-[#E8C166]/20 shadow-[0_-8px_28px_rgba(0,0,0,0.5)]'
          : 'bg-white/95 border-[#E5E7EB] shadow-[0_-4px_20px_rgba(15,30,61,0.06)]'
      )}
    >
      <div className="grid grid-cols-4 h-16 max-w-md mx-auto">
        {NAV_ITEMS.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;

          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-transform active:scale-95',
                active
                  ? isDark
                    ? 'text-[#E8C166]'
                    : 'text-[#0F1E3D]'
                  : isDark
                    ? 'text-slate-400'
                    : 'text-slate-500'
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-0 h-[2.5px] w-9 rounded-b-full',
                    isDark ? 'bg-[#E8C166]' : 'bg-[#0F1E3D]'
                  )}
                />
              )}
              <Icon size={19} strokeWidth={active ? 2.3 : 1.85} />
              <span className="leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
