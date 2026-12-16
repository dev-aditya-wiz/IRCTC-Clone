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
      aria-label={isDark ? 'Switch to NextGen Clean light theme' : 'Switch to National Luxury Transit dark theme'}
      title={isDark ? 'Switch to Light Mode (NextGen Clean)' : 'Switch to Dark Mode (National Luxury Transit)'}
      className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer active:scale-[0.97] ${
        isDark
          ? 'border-[#E8C166]/30 bg-[#131C31]/85 text-[#E8C166] hover:border-[#E8C166]/60'
          : 'border-slate-200 bg-white text-[#0F1E3D] hover:border-slate-300'
      }`}
    >
      {isDark ? <Sun size={14} /> : <Moon size={14} />}
      <span className="hidden sm:inline">{isDark ? 'Light' : 'Luxury'}</span>
    </button>
  );
}
