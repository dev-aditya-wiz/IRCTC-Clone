'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
      title={isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
      className="group inline-flex items-center gap-2 rounded-full border pl-1.5 pr-3 py-1 text-xs font-semibold transition-all duration-200 cursor-pointer active:scale-95 border-slate-200/80 bg-white text-[#0B2559] hover:border-[#0F1E3D]/25 hover:shadow-[inset_0_0_0_1px_rgba(15,30,61,0.08)] dark:border-slate-800/80 dark:bg-[#131C31]/90 dark:text-[#F8FAFC] dark:hover:border-[#E8C166]/65 dark:hover:shadow-[inset_0_0_0_1px_rgba(232,193,102,0.28)]"
    >
      <span className="relative flex h-5 w-5 items-center justify-center rounded-full transition-colors duration-[260ms] bg-[#0F1E3D] dark:bg-[#0B1120] dark:ring-1 dark:ring-[#E8C166]/25">
        <Sun
          size={12}
          aria-hidden="true"
          className="absolute text-[#D97706] transition-all duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none opacity-0 -rotate-90 scale-50 dark:opacity-100 dark:rotate-0 dark:scale-100"
        />
        <Moon
          size={12}
          aria-hidden="true"
          className="absolute text-[#E8C166] transition-all duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none opacity-100 rotate-0 scale-100 dark:opacity-0 dark:rotate-90 dark:scale-50"
        />
      </span>
      <span className="hidden sm:inline dark:hidden tracking-tight">Dark</span>
      <span className="hidden sm:dark:inline tracking-tight">Light</span>
    </button>
  );
}
