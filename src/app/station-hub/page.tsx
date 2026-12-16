'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Accessibility,
  Armchair,
  ArrowRight,
  Bath,
  BedDouble,
  BellRing,
  Briefcase,
  CalendarClock,
  ChevronDown,
  Globe,
  Lock,
  LogOut,
  MapPin,
  Menu,
  PhoneCall,
  Search,
  ShieldCheck,
  Tv,
  UserCheck,
  Users,
  Utensils,
  Wifi,
  X,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';

import { IrctcLogo } from '@/components/IrctcLogo';
import { CommandFinder } from '@/components/ui/CommandFinder';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { InstantReserveModal } from '@/components/station-hub/InstantReserveModal';
import { MyBookingsModal } from '@/components/station-hub/MyBookingsModal';
import { StationConcourseIllustration } from '@/components/station-hub/StationConcourseIllustration';
import { StationServiceIcon } from '@/components/station-hub/StationServiceIcon';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import {
  CHECKIN_TIME_OPTIONS,
  DURATION_OPTIONS,
  GUEST_COUNT_OPTIONS,
  STATION_HUB_SERVICES,
  STATION_HUB_STATIONS,
  formatInr,
  getStationMeta,
  type StationCode,
  type StationHubBookingRecord,
  type StationHubCategory,
  type StationHubServiceItem,
} from '@/lib/station-hub-data';
import { cn } from '@/lib/utils';

type FeatureIconKey = StationHubServiceItem['features'][number]['iconKey'];

function renderFeatureIcon(iconKey: FeatureIconKey) {
  switch (iconKey) {
    case 'wifi':
      return <Wifi size={15} />;
    case 'buffet':
      return <Utensils size={15} />;
    case 'shower':
      return <Bath size={15} />;
    case 'recliner':
      return <Armchair size={15} />;
    case 'bed':
      return <BedDouble size={15} />;
    case 'bath':
      return <Bath size={15} />;
    case 'tv':
      return <Tv size={15} />;
    case 'room-service':
      return <BellRing size={15} />;
    case 'locker':
      return <Lock size={15} />;
    case 'luggage':
      return <Briefcase size={15} />;
    case 'wheelchair':
      return <Accessibility size={15} />;
    case 'porter':
      return <UserCheck size={15} />;
  }
}

function StationHubContent() {
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const isDark = theme === 'dark';
  const searchParams = useSearchParams();

  const initialStation = useMemo(() => {
    const param = searchParams.get('station');
    return param ? getStationMeta(param).code : 'NDLS';
  }, [searchParams]);

  const [stationCode, setStationCode] = useState<StationCode>(initialStation);
  const [checkInTime, setCheckInTime] = useState<string>(CHECKIN_TIME_OPTIONS[0]);
  const [durationHours, setDurationHours] = useState<number>(DURATION_OPTIONS[0].hours);
  const [guestsCount, setGuestsCount] = useState<number>(GUEST_COUNT_OPTIONS[0]);
  const [highlightedCategory, setHighlightedCategory] =
    useState<StationHubCategory | null>(null);

  const [selectedService, setSelectedService] = useState<StationHubServiceItem | null>(
    null
  );
  const [reserveModalOpen, setReserveModalOpen] = useState(false);
  const [myBookingsOpen, setMyBookingsOpen] = useState(false);
  const [finderOpen, setFinderOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bookings, setBookings] = useState<StationHubBookingRecord[]>([]);

  const servicesSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setStationCode(initialStation);
  }, [initialStation]);

  const fetchBookings = useCallback(async (code: StationCode) => {
    try {
      const res = await fetch(`/api/station-hub/reserve?station=${code}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok: boolean;
        bookings?: StationHubBookingRecord[];
      };
      if (data.ok && Array.isArray(data.bookings)) {
        setBookings(data.bookings);
      }
    } catch {
      // Graceful silent ignore in offline preview
    }
  }, []);

  useEffect(() => {
    void fetchBookings(stationCode);
  }, [stationCode, fetchBookings]);

  const selectedStation = useMemo(() => getStationMeta(stationCode), [stationCode]);

  const scrollToServices = (category: StationHubCategory | null = null) => {
    setHighlightedCategory(category);
    servicesSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHighlightedCategory(null);
    scrollToServices(null);
    toast.success(`Showing services at ${selectedStation.name} (${selectedStation.code})`, {
      description: `${checkInTime} • ${durationHours} hrs • ${guestsCount} ${
        guestsCount === 1 ? 'Guest' : 'Guests'
      }`,
    });
  };

  const handleOpenReserve = (service: StationHubServiceItem) => {
    setSelectedService(service);
    setReserveModalOpen(true);
  };

  const handleBookingConfirmed = (newBooking: StationHubBookingRecord) => {
    setBookings((prev) => [newBooking, ...prev.filter((b) => b.id !== newBooking.id)]);
  };

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col transition-colors duration-200',
        isDark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#FAF9F6] text-[#0F1E3D]'
      )}
    >
      <Toaster richColors position="top-right" theme={isDark ? 'dark' : 'light'} />

      {/* ================================================================
          HEADER
         ================================================================ */}
      <header
        className={cn(
          'sticky top-0 z-40 border-b backdrop-blur-xl transition-colors',
          isDark
            ? 'bg-[#0B1120]/92 border-[#E8C166]/20'
            : 'bg-white/95 border-[#E5E7EB]'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Left Brand Lockup */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group"
            aria-label="IRCTC Station Hub — Back to Home"
          >
            <IrctcLogo iconSize={34} showText={false} />
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    'text-[13.5px] sm:text-[14.5px] font-extrabold tracking-tight leading-none',
                    isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                  )}
                >
                  IRCTC STATION HUB
                </span>
                <span
                  className={cn(
                    'hidden xl:inline-block text-xs font-normal opacity-40',
                    isDark ? 'text-[#E8C166]' : 'text-slate-400'
                  )}
                >
                  |
                </span>
              </div>
              <span
                className={cn(
                  'text-[10px] font-medium tracking-wide leading-tight mt-0.5',
                  isDark ? 'text-[#E8C166]' : 'text-slate-500'
                )}
              >
                Indian Railways Hospitality
              </span>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav
            aria-label="Station Hub navigation"
            className="hidden lg:flex items-center gap-1 xl:gap-2"
          >
            <button
              type="button"
              onClick={() => scrollToServices('LOUNGE')}
              className={cn(
                'px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer',
                highlightedCategory === 'LOUNGE'
                  ? isDark
                    ? 'text-[#E8C166] bg-white/5'
                    : 'text-[#D96B27] bg-[#FFF5EB]'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-white/5'
                    : 'text-slate-600 hover:text-[#0F1E3D] hover:bg-slate-50'
              )}
            >
              Executive Lounges
            </button>
            <button
              type="button"
              onClick={() => scrollToServices('RETIRING_ROOM')}
              className={cn(
                'px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer',
                highlightedCategory === 'RETIRING_ROOM'
                  ? isDark
                    ? 'text-[#E8C166] bg-white/5'
                    : 'text-[#D96B27] bg-[#FFF5EB]'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-white/5'
                    : 'text-slate-600 hover:text-[#0F1E3D] hover:bg-slate-50'
              )}
            >
              Retiring Rooms
            </button>
            <button
              type="button"
              onClick={() => scrollToServices('CLOAKROOM')}
              className={cn(
                'px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer',
                highlightedCategory === 'CLOAKROOM'
                  ? isDark
                    ? 'text-[#E8C166] bg-white/5'
                    : 'text-[#D96B27] bg-[#FFF5EB]'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-white/5'
                    : 'text-slate-600 hover:text-[#0F1E3D] hover:bg-slate-50'
              )}
            >
              Cloakroom &amp; Assist
            </button>
            <button
              type="button"
              onClick={() => scrollToServices(null)}
              className={cn(
                'px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer',
                isDark
                  ? 'text-slate-300 hover:text-white hover:bg-white/5'
                  : 'text-slate-600 hover:text-[#0F1E3D] hover:bg-slate-50'
              )}
            >
              Station Amenities
            </button>
            <button
              type="button"
              onClick={() => setMyBookingsOpen(true)}
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer',
                isDark
                  ? 'text-slate-300 hover:text-white hover:bg-white/5'
                  : 'text-slate-600 hover:text-[#0F1E3D] hover:bg-slate-50'
              )}
            >
              <span>My Bookings</span>
              {bookings.length > 0 && (
                <span
                  className={cn(
                    'inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums',
                    isDark
                      ? 'bg-[#E8C166] text-[#0B1120]'
                      : 'bg-[#D96B27] text-white'
                  )}
                >
                  {bookings.length}
                </span>
              )}
            </button>
            <Link
              href="/pnr-command/4829104821"
              className={cn(
                'px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors',
                isDark
                  ? 'text-slate-300 hover:text-[#E8C166] hover:bg-white/5'
                  : 'text-slate-600 hover:text-[#0F1E3D] hover:bg-slate-50'
              )}
            >
              PNR Status
            </Link>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setFinderOpen(true)}
              aria-label="Open Quick Find command palette"
              className={cn(
                'p-2 rounded-full transition-colors cursor-pointer',
                isDark
                  ? 'text-slate-300 hover:bg-white/10 hover:text-[#E8C166]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F1E3D]'
              )}
            >
              <Search size={16} />
            </button>

            <span
              className={cn(
                'hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-1.5 py-1',
                isDark ? 'text-slate-300' : 'text-slate-600'
              )}
            >
              <Globe size={14} />
              EN
            </span>

            <a
              href="tel:139"
              className={cn(
                'hidden md:inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs transition-colors',
                isDark
                  ? 'text-slate-300 hover:text-[#E8C166]'
                  : 'text-slate-600 hover:text-[#0F1E3D]'
              )}
            >
              <PhoneCall size={14} className={isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'} />
              <span className="leading-tight">
                <span className="block text-[9px] uppercase tracking-wider opacity-70">
                  Helpdesk
                </span>
                <span className="font-bold font-mono tabular-nums text-[12px]">139</span>
              </span>
            </a>

            <ThemeToggle />

            {user ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold',
                    isDark
                      ? 'border-[#E8C166]/35 bg-[#131C31] text-[#E8C166]'
                      : 'border-slate-200 bg-[#FAF9F6] text-[#0F1E3D]'
                  )}
                >
                  <ShieldCheck size={13} className="text-emerald-500" />
                  <span className="max-w-[90px] truncate">{user.fullName.split(' ')[0]}</span>
                </span>
                <button
                  type="button"
                  onClick={() => void logout()}
                  aria-label="Sign out"
                  className={cn(
                    'p-1.5 rounded-full border cursor-pointer transition-colors',
                    isDark
                      ? 'border-white/15 text-slate-300 hover:bg-white/10'
                      : 'border-slate-200 text-slate-500 hover:bg-slate-100'
                  )}
                >
                  <LogOut size={13} />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className={cn(
                  'hidden sm:inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-bold shadow-sm transition-all active:scale-[0.98]',
                  isDark
                    ? 'gold-gradient-btn'
                    : 'bg-[#D96B27] text-white hover:bg-[#C25B1D]'
                )}
              >
                Sign In / Register
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle mobile menu"
              className={cn(
                'lg:hidden p-2 rounded-lg border cursor-pointer',
                isDark
                  ? 'border-white/15 text-slate-200'
                  : 'border-slate-200 text-[#0F1E3D]'
              )}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className={cn(
              'lg:hidden border-t px-4 py-3 space-y-2',
              isDark ? 'bg-[#0B1120] border-[#E8C166]/20' : 'bg-white border-slate-200'
            )}
          >
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => scrollToServices('LOUNGE')}
                className="text-left px-3 py-2 rounded-lg bg-[var(--bg-subtle)]"
              >
                Executive Lounges
              </button>
              <button
                type="button"
                onClick={() => scrollToServices('RETIRING_ROOM')}
                className="text-left px-3 py-2 rounded-lg bg-[var(--bg-subtle)]"
              >
                Retiring Rooms
              </button>
              <button
                type="button"
                onClick={() => scrollToServices('CLOAKROOM')}
                className="text-left px-3 py-2 rounded-lg bg-[var(--bg-subtle)]"
              >
                Cloakroom &amp; Assist
              </button>
              <button
                type="button"
                onClick={() => {
                  setMyBookingsOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="text-left px-3 py-2 rounded-lg bg-[var(--bg-subtle)]"
              >
                My Bookings ({bookings.length})
              </button>
              <Link
                href="/pnr-command/4829104821"
                className="text-left px-3 py-2 rounded-lg bg-[var(--bg-subtle)]"
              >
                PNR Status
              </Link>
              <Link
                href="/login"
                className={cn(
                  'text-center px-3 py-2 rounded-lg font-bold',
                  isDark ? 'gold-gradient-btn' : 'bg-[#D96B27] text-white'
                )}
              >
                Sign In / Register
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ================================================================
          WARM HOSPITALITY HERO + ARCHITECTURAL CONCOURSE ILLUSTRATION
         ================================================================ */}
      <section
        className={cn(
          'relative overflow-hidden transition-colors',
          isDark
            ? 'bg-gradient-to-b from-[#0E172A] via-[#0B1120] to-[#0B1120]'
            : 'bg-gradient-to-r from-[#F7EFE6] via-[#F6ECE1] to-[#EFE0CE]'
        )}
      >
        {/* Right-aligned Architectural Railway Concourse Illustration */}
        <div className="absolute inset-y-0 right-0 w-full md:w-[66%] lg:w-[60%] opacity-40 md:opacity-100">
          <StationConcourseIllustration isDark={isDark} stationCode={selectedStation.code} />
        </div>

        {/* Left gradient scrim ensuring crisp editorial headline readability */}
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 pointer-events-none',
            isDark
              ? 'bg-gradient-to-r from-[#0B1120] via-[#0B1120]/88 to-transparent'
              : 'bg-gradient-to-r from-[#F6ECE1] via-[#F6ECE1]/90 to-transparent md:w-[62%]'
          )}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:pt-16 sm:pb-28">
          <div className="max-w-lg animate-fade-up">
            <h1
              className={cn(
                'text-3xl sm:text-[42px] font-extrabold tracking-tight leading-[1.12]',
                isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
              )}
            >
              Rest &amp; Rejuvenate
              <br />
              on Your Transit
            </h1>
            <p
              className={cn(
                'mt-4 text-sm sm:text-[15.5px] leading-relaxed max-w-md',
                isDark ? 'text-slate-300' : 'text-slate-600'
              )}
            >
              Book premium executive lounges, AC retiring suites, and transit assist at major
              Indian railway stations.
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================
          FLOATING SEARCH BAR
         ================================================================ */}
      <div className="relative z-20 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-14">
        <form
          onSubmit={handleSearchSubmit}
          className={cn(
            'rounded-2xl border p-4 sm:p-5 transition-colors',
            isDark
              ? 'bg-[#131C31]/95 backdrop-blur-xl border-[#E8C166]/25 shadow-[0_18px_50px_rgba(0,0,0,0.55)]'
              : 'bg-white border-[#E5E7EB] shadow-[0_14px_40px_rgba(15,30,61,0.08)]'
          )}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-center">
            {/* Station Selector */}
            <div
              className={cn(
                'lg:col-span-3 lg:pr-4 lg:border-r',
                isDark ? 'lg:border-white/10' : 'lg:border-slate-200'
              )}
            >
              <label
                htmlFor="station-hub-select"
                className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1"
              >
                Station
              </label>
              <div className="relative flex items-center gap-2">
                <MapPin
                  size={16}
                  className={cn(
                    'shrink-0',
                    isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
                  )}
                />
                <select
                  id="station-hub-select"
                  value={stationCode}
                  onChange={(e) => setStationCode(e.target.value as StationCode)}
                  className={cn(
                    'w-full appearance-none bg-transparent pr-6 text-sm font-semibold focus:outline-none cursor-pointer',
                    isDark ? 'text-white' : 'text-[#0F1E3D]'
                  )}
                >
                  {STATION_HUB_STATIONS.map((st) => (
                    <option
                      key={st.code}
                      value={st.code}
                      className={isDark ? 'bg-[#131C31] text-white' : 'bg-white text-[#0F1E3D]'}
                    >
                      {st.name} ({st.code})
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-0 text-[var(--text-muted)]"
                />
              </div>
            </div>

            {/* Check-in Time Picker */}
            <div
              className={cn(
                'lg:col-span-2 lg:pr-4 lg:border-r',
                isDark ? 'lg:border-white/10' : 'lg:border-slate-200'
              )}
            >
              <label
                htmlFor="station-hub-checkin"
                className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1"
              >
                Check-in Time
              </label>
              <div className="relative flex items-center gap-2">
                <CalendarClock
                  size={16}
                  className={cn(
                    'shrink-0',
                    isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
                  )}
                />
                <select
                  id="station-hub-checkin"
                  value={checkInTime}
                  onChange={(e) => setCheckInTime(e.target.value)}
                  className={cn(
                    'w-full appearance-none bg-transparent pr-5 text-sm font-semibold focus:outline-none cursor-pointer',
                    isDark ? 'text-white' : 'text-[#0F1E3D]'
                  )}
                >
                  {CHECKIN_TIME_OPTIONS.map((slot) => (
                    <option
                      key={slot}
                      value={slot}
                      className={isDark ? 'bg-[#131C31] text-white' : 'bg-white text-[#0F1E3D]'}
                    >
                      {slot}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-0 text-[var(--text-muted)]"
                />
              </div>
            </div>

            {/* Interactive Duration Chips via .map() */}
            <div
              className={cn(
                'lg:col-span-3 lg:pr-4 lg:border-r',
                isDark ? 'lg:border-white/10' : 'lg:border-slate-200'
              )}
            >
              <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1.5">
                Duration
              </span>
              <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Stay duration">
                {DURATION_OPTIONS.map((opt) => {
                  const selected = durationHours === opt.hours;
                  return (
                    <button
                      key={opt.hours}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setDurationHours(opt.hours)}
                      className={cn(
                        'rounded-full px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer tabular-nums border',
                        selected
                          ? isDark
                            ? 'border-[#E8C166] bg-[#E8C166]/15 text-[#E8C166]'
                            : 'border-[#0F1E3D] bg-[#FAF9F6] text-[#0F1E3D] shadow-xs'
                          : isDark
                            ? 'border-white/15 text-slate-300 hover:border-[#E8C166]/40'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Guests Selector */}
            <div className="lg:col-span-2">
              <label
                htmlFor="station-hub-guests"
                className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1"
              >
                Guests
              </label>
              <div className="relative flex items-center gap-2">
                <Users
                  size={16}
                  className={cn(
                    'shrink-0',
                    isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
                  )}
                />
                <select
                  id="station-hub-guests"
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className={cn(
                    'w-full appearance-none bg-transparent pr-5 text-sm font-semibold focus:outline-none cursor-pointer',
                    isDark ? 'text-white' : 'text-[#0F1E3D]'
                  )}
                >
                  {GUEST_COUNT_OPTIONS.map((count) => (
                    <option
                      key={count}
                      value={count}
                      className={isDark ? 'bg-[#131C31] text-white' : 'bg-white text-[#0F1E3D]'}
                    >
                      {count} {count === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-0 text-[var(--text-muted)]"
                />
              </div>
            </div>

            {/* Search CTA */}
            <div className="lg:col-span-2">
              <button
                type="submit"
                className={cn(
                  'w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-xs sm:text-[13px] font-bold transition-all cursor-pointer active:scale-[0.98]',
                  isDark
                    ? 'bg-[#D96B27] text-white hover:bg-[#EA7B3C] shadow-[0_6px_20px_rgba(217,107,39,0.35)]'
                    : 'bg-[#D96B27] text-white hover:bg-[#C25B1D] shadow-sm'
                )}
              >
                <span>Search Lounges &amp; Rooms</span>
                <ArrowRight size={14} className="shrink-0" />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ================================================================
          AVAILABLE SERVICES — 3-COLUMN CARD GRID
         ================================================================ */}
      <section
        id="available-services"
        ref={servicesSectionRef}
        className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 pb-14 flex-1"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <h2
              className={cn(
                'text-xl sm:text-2xl font-extrabold tracking-tight',
                isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
              )}
            >
              Available Services at {selectedStation.name} {selectedStation.code}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              Verified IRCTC hospitality amenities, instant confirmation with PNR
            </p>
          </div>

          {highlightedCategory && (
            <button
              type="button"
              onClick={() => setHighlightedCategory(null)}
              className={cn(
                'self-start sm:self-auto rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition-colors',
                isDark
                  ? 'border-[#E8C166]/35 text-[#E8C166] hover:bg-white/5'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-100'
              )}
            >
              Show All Amenities
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STATION_HUB_SERVICES.map((service) => {
            const platformBadge = service.platformByStation[selectedStation.code];
            const isHighlighted = highlightedCategory === service.category;
            const availableUnits = service.availableUnitsByStation[selectedStation.code];

            const badgeClass =
              service.badgeTone === 'popular'
                ? isDark
                  ? 'bg-[#E8C166]/15 text-[#E8C166] border border-[#E8C166]/30'
                  : 'bg-[#FFF3DC] text-[#B45309]'
                : service.badgeTone === 'comfort'
                  ? isDark
                    ? 'bg-[#D96B27]/20 text-[#FDBA74] border border-[#D96B27]/35'
                    : 'bg-[#FDECE2] text-[#C2410C]'
                  : isDark
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-[#E2F4F3] text-[#0F766E]';

            return (
              <article
                key={service.id}
                className={cn(
                  'premium-card flex flex-col justify-between p-6 transition-all',
                  isHighlighted &&
                    (isDark
                      ? 'ring-2 ring-[#E8C166] border-[#E8C166]'
                      : 'ring-2 ring-[#D96B27] border-[#D96B27]')
                )}
              >
                <div>
                  {/* Top Badge */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-md px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.09em]',
                        badgeClass
                      )}
                    >
                      {service.badgeText} • {platformBadge}
                    </span>
                  </div>

                  {/* Custom Service SVG Icon */}
                  <div className="mt-5 mb-4 flex items-center justify-between">
                    <StationServiceIcon category={service.category} isDark={isDark} />
                    <span
                      className={cn(
                        'text-[11px] font-mono tabular-nums font-medium px-2 py-0.5 rounded-full',
                        isDark
                          ? 'bg-white/5 text-slate-300'
                          : 'bg-slate-100 text-slate-600'
                      )}
                    >
                      {availableUnits} left
                    </span>
                  </div>

                  {/* Title & Pricing Row */}
                  <div className="flex items-start justify-between gap-3">
                    <h3
                      className={cn(
                        'text-base sm:text-[17px] font-bold leading-snug',
                        isDark ? 'text-white' : 'text-[#0F1E3D]'
                      )}
                    >
                      {service.title}
                    </h3>
                    <div className="text-right shrink-0">
                      <div
                        className={cn(
                          'font-mono text-base sm:text-[17px] font-extrabold tabular-nums whitespace-nowrap',
                          isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
                        )}
                      >
                        {service.pricePrefix ? `${service.pricePrefix} ` : ''}
                        {formatInr(service.basePrice)}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {service.priceUnit}
                      </div>
                    </div>
                  </div>

                  {/* Divider */}
                  <div
                    className={cn(
                      'my-4 h-px w-full',
                      isDark ? 'bg-white/10' : 'bg-slate-100'
                    )}
                  />

                  {/* 4 Feature Items */}
                  <ul className="space-y-2.5">
                    {service.features.map((feat) => (
                      <li
                        key={feat.label}
                        className={cn(
                          'flex items-center gap-2.5 text-[13px]',
                          isDark ? 'text-slate-300' : 'text-slate-600'
                        )}
                      >
                        <span
                          className={cn(
                            'shrink-0',
                            isDark ? 'text-[#E8C166]' : 'text-slate-500'
                          )}
                        >
                          {renderFeatureIcon(feat.iconKey)}
                        </span>
                        <span>{feat.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Instant Reserve CTA */}
                <button
                  type="button"
                  onClick={() => handleOpenReserve(service)}
                  className={cn(
                    'mt-6 w-full rounded-xl py-3 text-sm font-bold cursor-pointer transition-all active:scale-[0.98]',
                    isDark
                      ? 'gold-gradient-btn'
                      : 'navy-btn border border-[#D4A338]/40'
                  )}
                >
                  Instant Reserve
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          TRUST STRIP FOOTER
         ================================================================ */}
      <footer
        className={cn(
          'border-t py-6 transition-colors',
          isDark
            ? 'border-[#E8C166]/15 bg-[#0B1120] text-slate-400'
            : 'border-[#E5E7EB] bg-[#FAF9F6] text-slate-500'
        )}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="text-center sm:text-left font-medium">
            IRCTC Verified Partners • 24/7 Assistance • Full Refund Policy • Secure PNR Booking
          </p>
          <div className="flex items-center gap-4 font-medium">
            <Link href="/" className="hover:underline">
              Train Search
            </Link>
            <Link href="/vacancy" className="hover:underline">
              Live Vacancy
            </Link>
            <Link href="/connecting-routes" className="hover:underline">
              Connecting Routes
            </Link>
            <Link href="/pnr-command/4829104821" className="hover:underline">
              PNR Command
            </Link>
          </div>
        </div>
      </footer>

      {/* Modals & Command Finder */}
      <InstantReserveModal
        open={reserveModalOpen}
        onClose={() => setReserveModalOpen(false)}
        service={selectedService}
        station={selectedStation}
        checkInTime={checkInTime}
        durationHours={durationHours}
        guestsCount={guestsCount}
        defaultPassengerName={user?.fullName ?? ''}
        isDark={isDark}
        onBookingConfirmed={handleBookingConfirmed}
      />

      <MyBookingsModal
        open={myBookingsOpen}
        onClose={() => setMyBookingsOpen(false)}
        bookings={bookings}
        isDark={isDark}
      />

      <CommandFinder open={finderOpen} onOpenChange={setFinderOpen} />
    </div>
  );
}

export default function StationHubPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center text-sm font-medium">
          Loading IRCTC Station Hub...
        </div>
      }
    >
      <StationHubContent />
    </Suspense>
  );
}
