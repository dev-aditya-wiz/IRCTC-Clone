'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Train, Ticket } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

const NAV_ITEMS = [
  { name: 'Trains', href: '/', icon: Train },
  { name: 'PNR Status', href: '/pnr-command', icon: Ticket },
  { name: 'Live Track', href: '#', icon: Train },
  { name: 'Holidays', href: '#' },
  { name: 'Meals', href: '#' },
  { name: 'Information', href: '#' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/80 dark:bg-[#0B1120]/80 dark:border-[#E8C166]/20 backdrop-blur-lg">
      <div className="mx-auto max-w-7xl px-4">
        {/* Top utility bar */}
        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-[#E8C166]/15 bg-slate-50 dark:bg-[#0D1426] text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-4 sm:gap-6">
            <span className="flex items-center gap-1">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse-dot dark:bg-emerald-400" />
              <span className="font-semibold">Tatkal Window Active</span>
            </span>
            <span className="mono font-bold dark:text-[#E8C166]">11:02:14 AM</span>
          </div>
          <div className="hidden sm:flex items-center gap-4">
            <a href="#" className="hover:text-emerald-700 dark:hover:text-emerald-400">
              Helpdesk <span className="bg-slate-100 px-1.5 py-0 rounded text-slate-500 dark:bg-[#131C31] dark:text-slate-300">139</span>
            </a>
            <span className="text-slate-300">|</span>
            <button onClick={toggleTheme} className="hover:text-emerald-700 dark:hover:text-emerald-400">
              {theme === 'light' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between py-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F1E3D] dark:bg-[#E8C166]/20 text-white dark:text-[#0B1120]">
              <Train size={18} />
            </div>
            <div className="text-left">
              <span className="font-bold text-slate-900 dark:text-white tracking-tight">IRCTC NEXTGEN</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-medium">
                Indian Railways
              </span>
            </div>
          </Link>

          {/* Primary nav */}
          <div className="hidden sm:flex items-center gap-6 text-sm font-medium">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`px-3 py-2 rounded-md transition ${
                  pathname === item.href
                    ? 'bg-[#0F1E3D] text-white dark:bg-[#E8C166] dark:text-[#0B1120]'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.icon && <item.icon className="mr-1.5 size-4" />}
                {item.name}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 cursor-pointer text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400" />
            <span className="flex items-center gap-1 px-3 py-2 rounded-full border border-slate-100 dark:border-[#E8C166]/30 text-sm font-semibold dark:bg-[#131C31]/40">
              <span className="text-slate-600 dark:text-slate-300">₹1,240</span>
            </span>
            <div className="relative">
              <button className="flex items-center gap-2 px-3 py-2 rounded-full border border-slate-100 dark:border-[#E8C166]/30 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#131C31]/60">
                <Image src="/favicon.ico" alt="" width={24} height={24} className="h-6 w-6 rounded-full" />
                <span className="hidden sm:inline">Rohan Kapoor</span>
                <span className="ml-1 h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
              </button>
            </div>
            <Link href="/login" className="px-4 py-2.5 rounded-lg bg-[#0F1E3D] text-white font-semibold dark:bg-[#E8C166] dark:text-[#0B1120] hover:bg-slate-800 dark:hover:bg-[#FDE68A]">
              Login
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

function Sun({ size }: { size: number }) {
  return <span className="relative flex h-full w-full items-center justify-center"><span className="absolute inset-0 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg></span></span>
}

function Moon({ size }: { size: number }) {
  return <span className="relative flex h-full w-full items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79"/></svg></span>
}
