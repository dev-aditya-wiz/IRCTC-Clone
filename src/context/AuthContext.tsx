'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface ClientAuthUser {
  id: string;
  irctcId: string;
  email: string;
  fullName: string;
  role: string;
}

interface AuthContextValue {
  user: ClientAuthUser | null;
  isLoading: boolean;
  isRefreshing: boolean;
  lastRefreshedAt: number | null;
  login: (params: {
    identifier: string;
    secret: string;
    method: 'password' | 'otp';
  }) => Promise<{ ok: boolean; error?: string }>;
  register: (params: {
    fullName: string;
    email: string;
    mobile: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  isRefreshing: false,
  lastRefreshedAt: null,
  login: async () => ({ ok: false }),
  register: async () => ({ ok: false }),
  logout: async () => {},
  refreshSession: async () => false,
});

const SILENT_REFRESH_INTERVAL_MS = 9 * 60 * 1000; // Rotate before 15-min JWT expires

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClientAuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<number | null>(null);

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = (await res.json()) as {
        authenticated: boolean;
        silentlyRefreshed?: boolean;
        user: ClientAuthUser | null;
      };
      setUser(data.user ?? null);
      if (data.authenticated) {
        setLastRefreshedAt(Date.now());
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/auth/refresh', { method: 'POST' });
      if (!res.ok) {
        setUser(null);
        return false;
      }
      const data = (await res.json()) as {
        authenticated: boolean;
        user: ClientAuthUser | null;
      };
      setUser(data.user ?? null);
      setLastRefreshedAt(Date.now());
      return Boolean(data.authenticated);
    } catch {
      return false;
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  // Silent refresh loop + tab visibility refresh so 10 AM Tatkal never logs out
  useEffect(() => {
    if (!user) return;
    const interval = window.setInterval(() => {
      void refreshSession();
    }, SILENT_REFRESH_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshSession();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [user, refreshSession]);

  const login = useCallback(
    async (params: { identifier: string; secret: string; method: 'password' | 'otp' }) => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        });
        const data = (await res.json()) as {
          user?: ClientAuthUser;
          error?: string;
        };
        if (!res.ok || !data.user) {
          return { ok: false, error: data.error || 'Sign-in failed.' };
        }
        setUser(data.user);
        setLastRefreshedAt(Date.now());
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error during sign-in.' };
      }
    },
    []
  );

  const register = useCallback(
    async (params: { fullName: string; email: string; mobile: string; password: string }) => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        });
        const data = (await res.json()) as {
          user?: ClientAuthUser;
          error?: string;
        };
        if (!res.ok || !data.user) {
          return { ok: false, error: data.error || 'Registration failed.' };
        }
        setUser(data.user);
        setLastRefreshedAt(Date.now());
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error during registration.' };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setLastRefreshedAt(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isRefreshing,
        lastRefreshedAt,
        login,
        register,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
