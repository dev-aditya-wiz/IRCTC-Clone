'use client';

import React, { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react';
import { ThemeMode } from '@/lib/types';

interface ThemeContextType {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => {},
  setTheme: () => {},
});

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>('light');

  useIsomorphicLayoutEffect(() => {
    const root = document.documentElement;
    const isDomDark =
      root.classList.contains('dark') || root.getAttribute('data-theme') === 'dark';
    let saved: string | null = null;
    try {
      saved = localStorage.getItem('irctc_theme');
    } catch {
      saved = null;
    }
    const initialTheme: ThemeMode = isDomDark || saved === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', initialTheme);
    root.classList.toggle('dark', initialTheme === 'dark');
    setThemeState(initialTheme);
  }, []);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    try {
      localStorage.setItem('irctc_theme', mode);
    } catch {
      // Ignore storage failures
    }
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.classList.toggle('dark', mode === 'dark');
  };

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
