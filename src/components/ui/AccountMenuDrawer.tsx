'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Armchair,
  Check,
  ChevronRight,
  Clock,
  FileText,
  Globe,
  Headset,
  LogOut,
  PhoneCall,
  Plus,
  QrCode,
  RotateCcw,
  ShieldCheck,
  TrainFront,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { BharatRailLogo } from '@/components/BharatRailLogo';
import { useAuth } from '@/context/AuthContext';
import { useWallet } from '@/context/WalletContext';
import {
  LANGUAGE_OPTIONS,
  useLanguage,
  type LanguageCode,
  type TranslationDictionary,
} from '@/context/LanguageContext';
import { cn } from '@/lib/utils';

export interface AccountMenuDrawerProps {
  open: boolean;
  onClose: () => void;
}

type NavLabelKey =
  | 'trains'
  | 'pnrStatus'
  | 'liveTrack'
  | 'myTrips'
  | 'connecting'
  | 'meals'
  | 'mobilePwa';

const MOBILE_NAV_LINKS: ReadonlyArray<{
  labelKey: NavLabelKey;
  href: string;
}> = [
  { labelKey: 'trains', href: '/' },
  { labelKey: 'pnrStatus', href: '/pnr-command/4829104821' },
  { labelKey: 'liveTrack', href: '/vacancy' },
  { labelKey: 'myTrips', href: '/trips' },
  { labelKey: 'connecting', href: '/connecting-routes' },
  { labelKey: 'meals', href: '/station-hub' },
  { labelKey: 'mobilePwa', href: '/mobile-demo' },
];

const QUICK_PASSENGER_TOOLS = [
  {
    title: 'Saved Master Passengers (1-Click Tatkal)',
    subtitle: 'Pre-filled co-passengers & IDs',
    href: '/booking',
    icon: Users,
  },
  {
    title: 'UTS & Platform QR Pass',
    subtitle: 'Paperless unreserved & platform tickets',
    href: '/station-hub',
    icon: QrCode,
  },
  {
    title: 'Station Lounges & Cloakrooms',
    subtitle: 'Executive waiting halls & locker booking',
    href: '/station-hub',
    icon: Armchair,
  },
  {
    title: 'Refunds & File TDR',
    subtitle: 'Track refund status & file claims',
    href: '/trips',
    icon: RotateCcw,
  },
] as const;

function getInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'IR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AccountMenuDrawer({ open, onClose }: AccountMenuDrawerProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { user, logout, isRefreshing } = useAuth();
  const { balance } = useWallet();
  const { language, setLanguage, t } = useLanguage();
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);
  const [shouldRender, setShouldRender] = useState(open);
  const [isVisible, setIsVisible] = useState(false);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  useEffect(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    if (open) {
      setShouldRender(true);
      frameRef.current = window.requestAnimationFrame(() => {
        setIsVisible(true);
        closeBtnRef.current?.focus({ preventScroll: true });
      });
    } else {
      setIsVisible(false);
      closeTimerRef.current = window.setTimeout(() => {
        setShouldRender(false);
      }, 280);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const handleLanguageSelect = (code: LanguageCode) => {
    setLanguage(code);
  };

  if (!mounted || !shouldRender) return null;

  const formattedBalance = `₹${balance.toLocaleString('en-IN')}`;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex justify-end"
      aria-hidden={!open}
    >
      {/* Backdrop Overlay */}
      <div
        onClick={onClose}
        className={cn(
          'fixed inset-0 backdrop-blur-sm transition-opacity duration-280 ease-[var(--ease-drawer)]',
          isDark ? 'bg-[#0B1120]/75' : 'bg-[#0F1E3D]/35',
          isVisible ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* Slide-Over Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Passenger Hub Drawer"
        className={cn(
          'relative z-10 flex h-full w-full max-w-[380px] flex-col border-l shadow-2xl transition-transform duration-300 ease-[var(--ease-drawer)] tabular-nums',
          isDark
            ? 'bg-[#0B1120] border-[#E8C166]/20 text-[#F8FAFC]'
            : 'bg-[#F4F7FC] border-[#E5E7EB] text-[#0F1E3D]',
          isVisible ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        {/* Top Bar */}
        <div
          className={cn(
            'flex items-center justify-between px-5 py-4 border-b shrink-0',
            isDark ? 'border-[#E8C166]/15 bg-[#131C31]/70' : 'border-[#E5E7EB] bg-white/85'
          )}
        >
          <div className="flex items-center gap-2.5">
            <BharatRailLogo variant="icon" height={28} />
            <div>
              <p
                className={cn(
                  'eyebrow text-[10px]',
                  isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
                )}
              >
                BHARAT RAIL
              </p>
              <h2
                className={cn(
                  'font-display text-base font-bold tracking-tight',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                )}
              >
                Passenger Hub
              </h2>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close passenger hub"
            className={cn(
              'inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer',
              isDark
                ? 'border-[#E8C166]/25 bg-[#0B1120] text-slate-200 hover:border-[#E8C166]/60 hover:text-[#E8C166]'
                : 'border-[#E5E7EB] bg-[#F4F7FC] text-[#0F1E3D] hover:bg-slate-100'
            )}
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* 1. User Profile Header */}
          <section
            aria-label="Passenger profile"
            className={cn(
              'premium-card p-4',
              isDark ? 'bg-[#131C31] border-[#E8C166]/20' : 'bg-white border-[#E5E7EB]'
            )}
          >
            {user ? (
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={cn(
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold tracking-wide border',
                      isDark
                        ? 'bg-[#E8C166]/15 border-[#E8C166]/40 text-[#E8C166]'
                        : 'bg-[#0F1E3D] border-[#0F1E3D] text-[#F4F7FC]'
                    )}
                  >
                    {getInitials(user.fullName)}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        'text-sm font-bold truncate',
                        isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                      )}
                    >
                      {user.fullName}
                    </p>
                    <p
                      className={cn(
                        'text-xs font-mono truncate mt-0.5',
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      )}
                    >
                      {user.irctcId}
                    </p>
                    <span
                      className={cn(
                        'mt-2 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold',
                        isDark
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      )}
                    >
                      <ShieldCheck
                        size={12}
                        className={cn(isRefreshing && 'animate-pulse')}
                      />
                      KYC Verified
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void logout();
                    onClose();
                  }}
                  aria-label="Sign out"
                  title="Sign out"
                  className={cn(
                    'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                    isDark
                      ? 'border-[#E8C166]/20 text-slate-300 hover:bg-white/5 hover:text-[#E8C166]'
                      : 'border-[#E5E7EB] text-slate-600 hover:bg-slate-50 hover:text-[#0F1E3D]'
                  )}
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border',
                      isDark
                        ? 'bg-[#0B1120] border-[#E8C166]/30 text-[#E8C166]'
                        : 'bg-[#F4F7FC] border-[#E5E7EB] text-[#0F1E3D]'
                    )}
                  >
                    <User size={18} />
                  </div>
                  <div>
                    <p
                      className={cn(
                        'text-sm font-bold',
                        isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                      )}
                    >
                      Guest Traveler
                    </p>
                    <p
                      className={cn(
                        'text-xs',
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      )}
                    >
                      Sync bookings, Master List &amp; Tatkal express checkout
                    </p>
                  </div>
                </div>

                <Link
                  href="/login"
                  onClick={onClose}
                  className={cn(
                    'rail-track-btn w-full inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold',
                    isDark ? 'gold-gradient-btn' : 'navy-btn'
                  )}
                >
                  <User size={14} />
                  <span>Sign In / Register</span>
                </Link>
              </div>
            )}
          </section>

          {/* 2. R-Wallet Card */}
          <section
            aria-label="R-Wallet balance"
            className={cn(
              'premium-card p-4',
              isDark ? 'bg-[#131C31] border-[#E8C166]/20' : 'bg-white border-[#E5E7EB]'
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-lg border',
                    isDark
                      ? 'bg-[#0B1120] border-[#E8C166]/30 text-[#E8C166]'
                      : 'bg-[#F4F7FC] border-[#E5E7EB] text-[#D97706]'
                  )}
                >
                  <Wallet size={14} />
                </span>
                <span
                  className={cn(
                    'text-xs font-bold tracking-tight',
                    isDark ? 'text-slate-200' : 'text-[#0F1E3D]'
                  )}
                >
                  Bharat Rail R-Wallet
                </span>
              </div>

              <span
                className={cn(
                  'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold',
                  isDark
                    ? 'bg-[#E8C166]/15 border-[#E8C166]/35 text-[#E8C166]'
                    : 'bg-[#D97706]/10 border-[#D97706]/30 text-[#D97706]'
                )}
              >
                3% UTS Bonus
              </span>
            </div>

            <div className="mt-3 flex items-end justify-between gap-3">
              <div>
                <p
                  className={cn(
                    'text-[11px] font-medium',
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  )}
                >
                  Available Balance
                </p>
                <p
                  className={cn(
                    'text-2xl font-extrabold tracking-tight font-mono-num tabular-nums mt-0.5',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  {formattedBalance}
                </p>
              </div>

              <Link
                href="/trips"
                onClick={onClose}
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0',
                  isDark
                    ? 'bg-[#E8C166] border-[#E8C166] text-[#0B1120] hover:bg-[#F3D58D]'
                    : 'bg-[#0F1E3D] border-[#0F1E3D] text-white hover:bg-[#1A2D54]'
                )}
              >
                <Plus size={13} />
                <span>Add Money</span>
              </Link>
            </div>
          </section>

          {/* 3. My Bookings & Pending Confirmations */}
          <section aria-label="My Bookings and Pending Confirmations" className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <p
                className={cn(
                  'eyebrow text-[10px]',
                  isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
                )}
              >
                My Bookings &amp; Confirmations
              </p>
              <Link
                href="/trips"
                onClick={onClose}
                className={cn(
                  'text-[11px] font-semibold hover:underline',
                  isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
                )}
              >
                View all
              </Link>
            </div>

            {/* Upcoming Confirmed */}
            <Link
              href="/pnr-command/4829104821"
              onClick={onClose}
              className={cn(
                'premium-card block p-3.5 group',
                isDark ? 'bg-[#131C31] border-[#E8C166]/20' : 'bg-white border-[#E5E7EB]'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider',
                    isDark ? 'text-emerald-300' : 'text-emerald-700'
                  )}
                >
                  <TrainFront size={12} />
                  Upcoming Confirmed
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold',
                    isDark
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-emerald-50 text-emerald-700'
                  )}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse-dot" />
                  On Time
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <p
                  className={cn(
                    'text-xs font-bold leading-snug font-mono-num tabular-nums',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  12952 Mumbai Rajdhani · PNR 482-9104821 · B4-31 · On Time
                </p>
                <ChevronRight
                  size={15}
                  className={cn(
                    'shrink-0 transition-transform group-hover:translate-x-0.5',
                    isDark ? 'text-[#E8C166]' : 'text-slate-400'
                  )}
                />
              </div>
            </Link>

            {/* Pending to Confirm (WL / RAC) */}
            <Link
              href="/trips"
              onClick={onClose}
              className={cn(
                'premium-card block p-3.5 group',
                isDark
                  ? 'bg-[#131C31] border-[#E8C166]/35'
                  : 'bg-[#FFFBEB]/70 border-[#D97706]/35'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider',
                    isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
                  )}
                >
                  <Clock size={12} />
                  Pending to Confirm (WL / RAC)
                </span>
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[10px] font-bold font-mono-num tabular-nums',
                    isDark
                      ? 'bg-[#E8C166]/15 text-[#E8C166]'
                      : 'bg-[#D97706]/15 text-[#D97706]'
                  )}
                >
                  84% Likely
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <p
                  className={cn(
                    'text-xs font-bold leading-snug font-mono-num tabular-nums',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  12954 August Kranti · WL 4 · 84% Likely to Confirm
                </p>
                <ChevronRight
                  size={15}
                  className={cn(
                    'shrink-0 transition-transform group-hover:translate-x-0.5',
                    isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
                  )}
                />
              </div>

              <div
                className={cn(
                  'mt-2.5 h-1.5 w-full overflow-hidden rounded-full',
                  isDark ? 'bg-[#0B1120]' : 'bg-[#D97706]/15'
                )}
              >
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    isDark ? 'bg-[#E8C166]' : 'bg-[#D97706]'
                  )}
                  style={{ width: '84%' }}
                />
              </div>
            </Link>
          </section>

          {/* 4. Quick Passenger Tools */}
          <section aria-label="Quick Passenger Tools" className="space-y-2">
            <p
              className={cn(
                'eyebrow text-[10px] px-0.5',
                isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
              )}
            >
              Quick Passenger Tools
            </p>

            <div
              className={cn(
                'premium-card divide-y',
                isDark
                  ? 'bg-[#131C31] border-[#E8C166]/20 divide-[#E8C166]/10'
                  : 'bg-white border-[#E5E7EB] divide-slate-100'
              )}
            >
              {QUICK_PASSENGER_TOOLS.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Link
                    key={tool.title}
                    href={tool.href}
                    onClick={onClose}
                    className={cn(
                      'flex items-center justify-between gap-3 px-3.5 py-3 transition-colors group',
                      isDark ? 'hover:bg-white/[0.04]' : 'hover:bg-[#F4F7FC]'
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                          isDark
                            ? 'bg-[#0B1120] border-[#E8C166]/25 text-[#E8C166]'
                            : 'bg-[#F4F7FC] border-[#E5E7EB] text-[#0F1E3D]'
                        )}
                      >
                        <Icon size={15} />
                      </span>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            'text-xs font-semibold truncate',
                            isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                          )}
                        >
                          {tool.title}
                        </p>
                        <p
                          className={cn(
                            'text-[11px] truncate',
                            isDark ? 'text-slate-400' : 'text-slate-500'
                          )}
                        >
                          {tool.subtitle}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      size={14}
                      className={cn(
                        'shrink-0 transition-transform group-hover:translate-x-0.5',
                        isDark ? 'text-slate-400 group-hover:text-[#E8C166]' : 'text-slate-400 group-hover:text-[#0F1E3D]'
                      )}
                    />
                  </Link>
                );
              })}
            </div>
          </section>

          {/* 5. Mobile-Only Navigation (below lg) */}
          <section
            aria-label="Mobile Navigation"
            className="lg:hidden space-y-2.5 pt-1"
          >
            <p
              className={cn(
                'eyebrow text-[10px] px-0.5',
                isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
              )}
            >
              Navigation &amp; Language
            </p>

            <div
              className={cn(
                'premium-card p-3 space-y-3',
                isDark ? 'bg-[#131C31] border-[#E8C166]/20' : 'bg-white border-[#E5E7EB]'
              )}
            >
              <nav aria-label="Mobile links" className="grid grid-cols-2 gap-1.5">
                {MOBILE_NAV_LINKS.map((link) => {
                  const isActive =
                    link.href === '/'
                      ? pathname === '/'
                      : pathname.startsWith(link.href.split('/').slice(0, 2).join('/'));
                  const label = t[link.labelKey as keyof TranslationDictionary];

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={onClose}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold border transition-colors',
                        isActive
                          ? isDark
                            ? 'bg-[#E8C166]/15 border-[#E8C166]/45 text-[#E8C166]'
                            : 'bg-[#0F1E3D] border-[#0F1E3D] text-white'
                          : isDark
                            ? 'bg-[#0B1120]/60 border-[#E8C166]/10 text-slate-200 hover:border-[#E8C166]/30'
                            : 'bg-[#F4F7FC] border-[#E5E7EB] text-[#0F1E3D] hover:border-slate-300'
                      )}
                    >
                      <span className="truncate">{label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div
                className={cn(
                  'pt-2.5 border-t flex items-center justify-between gap-2',
                  isDark ? 'border-[#E8C166]/15' : 'border-slate-100'
                )}
              >
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 text-[11px] font-semibold',
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  )}
                >
                  <Globe size={12} />
                  Language
                </span>

                <div className="flex items-center gap-1.5">
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const active = opt.code === language;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => handleLanguageSelect(opt.code)}
                        aria-pressed={active}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer',
                          active
                            ? isDark
                              ? 'border-[#E8C166] bg-[#E8C166]/15 text-[#E8C166]'
                              : 'border-[#0F1E3D] bg-[#0F1E3D] text-white'
                            : isDark
                              ? 'border-[#E8C166]/20 text-slate-300 hover:border-[#E8C166]/45'
                              : 'border-[#E5E7EB] text-slate-600 hover:border-slate-300'
                        )}
                      >
                        {active && <Check size={10} />}
                        <span>{opt.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* 6. 24×7 Support & Help Footer */}
        <footer
          className={cn(
            'shrink-0 border-t px-4 py-3.5 space-y-2',
            isDark ? 'border-[#E8C166]/15 bg-[#131C31]/90' : 'border-[#E5E7EB] bg-white'
          )}
        >
          <p
            className={cn(
              'eyebrow text-[10px]',
              isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
            )}
          >
            24×7 Support &amp; Help
          </p>

          <div className="grid grid-cols-1 gap-1.5">
            <a
              href="tel:139"
              onClick={onClose}
              className={cn(
                'flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-colors',
                isDark
                  ? 'border-[#E8C166]/20 bg-[#0B1120]/70 text-[#F8FAFC] hover:border-[#E8C166]/50'
                  : 'border-[#E5E7EB] bg-[#F4F7FC] text-[#0F1E3D] hover:border-slate-300'
              )}
            >
              <span className="inline-flex items-center gap-2">
                <PhoneCall size={13} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
                <span>RailMadad / Helpline 139</span>
              </span>
              <span
                className={cn(
                  'text-[10px] font-mono font-bold',
                  isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
                )}
              >
                24×7
              </span>
            </a>

            <div className="grid grid-cols-2 gap-1.5">
              <Link
                href="/pnr-command/4829104821"
                onClick={onClose}
                className={cn(
                  'flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition-colors',
                  isDark
                    ? 'border-[#E8C166]/15 bg-[#0B1120]/50 text-slate-200 hover:border-[#E8C166]/40'
                    : 'border-[#E5E7EB] bg-[#F4F7FC] text-[#0F1E3D] hover:border-slate-300'
                )}
              >
                <Headset size={12} className="shrink-0" />
                <span className="truncate">Live Grievance Desk</span>
              </Link>

              <Link
                href="/trips"
                onClick={onClose}
                className={cn(
                  'flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition-colors',
                  isDark
                    ? 'border-[#E8C166]/15 bg-[#0B1120]/50 text-slate-200 hover:border-[#E8C166]/40'
                    : 'border-[#E5E7EB] bg-[#F4F7FC] text-[#0F1E3D] hover:border-slate-300'
                )}
              >
                <FileText size={12} className="shrink-0" />
                <span className="truncate">Cancellation &amp; Refund Policy</span>
              </Link>
            </div>
          </div>
        </footer>
      </aside>
    </div>,
    document.body
  );
}
