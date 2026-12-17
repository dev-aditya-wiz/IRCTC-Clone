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
      className={`group inline-flex items-center gap-2 rounded-full border pl-1.5 pr-3 py-1 text-xs font-semibold transition-all duration-200 cursor-pointer active:scale-95 ${
        isDark
          ? 'border-[#E8C166]/30 bg-[#131C31]/90 text-[#F8FAFC] hover:border-[#E8C166]/65 hover:shadow-[inset_0_0_0_1px_rgba(232,193,102,0.28)]'
          : 'border-slate-200 bg-white text-[#0F1E3D] hover:border-[#0F1E3D]/25 hover:shadow-[inset_0_0_0_1px_rgba(15,30,61,0.08)]'
      }`}
    >
      <span
        className={`relative flex h-5 w-5 items-center justify-center rounded-full transition-colors duration-[260ms] ${
          isDark ? 'bg-[#0B1120] ring-1 ring-[#E8C166]/25' : 'bg-[#0F1E3D]'
        }`}
      >
        <Sun
          size={12}
          aria-hidden="true"
          className={`absolute text-[#D97706] transition-all duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
            isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'
          }`}
        />
        <Moon
          size={12}
          aria-hidden="true"
          className={`absolute text-[#E8C166] transition-all duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
            isDark ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'
          }`}
        />
      </span>
      <span className="hidden sm:inline tracking-tight">{isDark ? 'Light' : 'Dark'}</span>
    </button>
  );
}
