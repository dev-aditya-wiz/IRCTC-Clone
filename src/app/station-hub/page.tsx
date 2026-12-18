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
  Lock,
  MapPin,
  QrCode,
  Tv,
  UserCheck,
  Users,
  Utensils,
  Wifi,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';

import { PremiumNavbar } from '@/components/ui/PremiumNavbar';
import { SmartInfoDisplayBoard } from '@/components/ui/SmartInfoDisplayBoard';
import { InstantReserveModal } from '@/components/station-hub/InstantReserveModal';
import { MyBookingsModal } from '@/components/station-hub/MyBookingsModal';
import { UtsTicketDrawer } from '@/components/uts/UtsTicketDrawer';
import { StationConcourseIllustration } from '@/components/station-hub/StationConcourseIllustration';
import { StationServiceIcon } from '@/components/station-hub/StationServiceIcon';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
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
  const { t } = useLanguage();
  const { user } = useAuth();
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
  const [utsDrawerOpen, setUtsDrawerOpen] = useState(false);
  const [platformDisplayMode, setPlatformDisplayMode] = useState(false);
  const [bookings, setBookings] = useState<StationHubBookingRecord[]>([]);

  const servicesSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setStationCode(initialStation);
  }, [initialStation]);

  useEffect(() => {
    if (searchParams.get('uts') === '1') {
      const frame = window.requestAnimationFrame(() => setUtsDrawerOpen(true));
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, [searchParams]);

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
        'min-h-screen flex flex-col transition-colors duration-200 text-[var(--text-primary)]'
      )}
    >
      <Toaster richColors position="top-right" theme={isDark ? 'dark' : 'light'} />

      {/* ================================================================
          UNIFIED HOMEPAGE SHELL + STATION HUB SUB-BAR
         ================================================================ */}
      <PremiumNavbar />

      <div
        className={cn(
          'sticky top-16 z-30 border-b backdrop-blur-xl transition-colors',
          isDark
            ? 'bg-[#060D1F]/90 border-[#94C5FF]/15'
            : 'bg-white/95 border-[#DCE5F2]'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
            <span
              className={cn(
                'text-[13.5px] font-extrabold tracking-tight',
                isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
              )}
            >
              Bharat Rail Station Hub
            </span>
            <span
              className={cn(
                'hidden sm:inline text-xs font-medium',
                isDark ? 'text-[#F5C451]' : 'text-[var(--text-muted)]'
              )}
            >
              · Indian Railways Hospitality
            </span>
          </div>

          <nav
            aria-label="Station Hub navigation"
            className="flex items-center gap-1.5 sm:gap-3 overflow-x-auto no-scrollbar"
          >
            <button
              type="button"
              onClick={() => scrollToServices('LOUNGE')}
              className={cn(
                'inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0',
                highlightedCategory === 'LOUNGE'
                  ? isDark
                    ? 'text-[#F5C451] bg-white/5'
                    : 'text-[#EA580C] bg-orange-50'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-white/5'
                    : 'text-[#435574] hover:text-[#0B2559] hover:bg-[var(--bg-canvas)]'
              )}
            >
              Executive Lounges
            </button>
            <button
              type="button"
              onClick={() => scrollToServices('RETIRING_ROOM')}
              className={cn(
                'inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0',
                highlightedCategory === 'RETIRING_ROOM'
                  ? isDark
                    ? 'text-[#F5C451] bg-white/5'
                    : 'text-[#EA580C] bg-orange-50'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-white/5'
                    : 'text-[#435574] hover:text-[#0B2559] hover:bg-[var(--bg-canvas)]'
              )}
            >
              Retiring Rooms
            </button>
            <button
              type="button"
              onClick={() => scrollToServices('CLOAKROOM')}
              className={cn(
                'inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0',
                highlightedCategory === 'CLOAKROOM'
                  ? isDark
                    ? 'text-[#F5C451] bg-white/5'
                    : 'text-[#EA580C] bg-orange-50'
                  : isDark
                    ? 'text-slate-300 hover:text-white hover:bg-white/5'
                    : 'text-[#435574] hover:text-[#0B2559] hover:bg-[var(--bg-canvas)]'
              )}
            >
              Cloakroom &amp; Assist
            </button>
            <button
              type="button"
              onClick={() => scrollToServices(null)}
              className={cn(
                'hidden md:inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0',
                isDark
                  ? 'text-slate-300 hover:text-white hover:bg-white/5'
                  : 'text-[#435574] hover:text-[#0B2559] hover:bg-[var(--bg-canvas)]'
              )}
            >
              Station Amenities
            </button>
            <button
              type="button"
              onClick={() => setUtsDrawerOpen(true)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0',
                isDark
                  ? 'border-[#F5C451]/35 bg-[#F5C451]/10 text-[#F5C451] hover:bg-[#F5C451]/20'
                  : 'border-[#EA580C]/35 bg-orange-50 text-[#EA580C] hover:bg-orange-100/70'
              )}
            >
              <QrCode size={13} />
              <span>UTS &amp; Platform Pass</span>
            </button>
            <button
              type="button"
              onClick={() => setMyBookingsOpen(true)}
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0',
                isDark
                  ? 'text-slate-300 hover:text-white hover:bg-white/5'
                  : 'text-[#435574] hover:text-[#0B2559] hover:bg-[var(--bg-canvas)]'
              )}
            >
              <span>My Bookings</span>
              {bookings.length > 0 && (
                <span
                  className={cn(
                    'inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums shrink-0',
                    isDark
                      ? 'bg-[#F5C451] text-[#060D1F]'
                      : 'bg-[#EA580C] text-white'
                  )}
                >
                  {bookings.length}
                </span>
              )}
            </button>
          </nav>
        </div>
      </div>

      {/* ================================================================
          HOSPITALITY HERO + ARCHITECTURAL CONCOURSE ILLUSTRATION
         ================================================================ */}
      <section
        className={cn(
          'relative overflow-hidden transition-colors',
          isDark
            ? 'bg-gradient-to-b from-[#0E1A33] via-[#060D1F] to-[#060D1F]'
            : 'bg-gradient-to-r from-[#EAF0FA] via-[#F4F7FC] to-[#FFEFE3]'
        )}
      >
        {/* Full-bleed Architectural Railway Concourse Scene */}
        <div className="absolute inset-0 opacity-45 md:opacity-100">
          <StationConcourseIllustration isDark={isDark} stationCode={selectedStation.code} />
        </div>

        {/* Left gradient scrim ensuring crisp editorial headline readability */}
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 pointer-events-none',
            isDark
              ? 'bg-gradient-to-r from-[#060D1F] via-[#060D1F]/82 via-35% to-transparent'
              : 'bg-gradient-to-r from-[#F4F7FC] via-[#F4F7FC]/85 via-35% to-transparent'
          )}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:pt-16 sm:pb-28">
          <div className="max-w-lg animate-fade-up">
            <h1
              className={cn(
                'text-3xl sm:text-[42px] font-extrabold tracking-tight leading-[1.12]',
                isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
              )}
            >
              Rest &amp; Rejuvenate
              <br />
              on Your Transit
            </h1>
            <p
              className={cn(
                'mt-4 text-sm sm:text-[15.5px] leading-relaxed max-w-md',
                isDark ? 'text-slate-300' : 'text-[var(--text-secondary)]'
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
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-14">
        <form
          onSubmit={handleSearchSubmit}
          className={cn(
            'rounded-2xl border p-4 sm:p-5 transition-colors',
            isDark
              ? 'bg-[#0E1A33]/95 backdrop-blur-xl border-[#94C5FF]/20 shadow-[0_18px_50px_rgba(0,0,0,0.55)]'
              : 'bg-white border-[#DCE5F2] shadow-[0_14px_40px_rgba(11,37,89,0.08)]'
          )}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 xl:flex xl:items-center gap-4 xl:gap-5">
            {/* Station Selector */}
            <div
              className={cn(
                'lg:col-span-4 xl:flex-1 xl:min-w-[180px] xl:pr-4 xl:border-r',
                isDark ? 'xl:border-white/10' : 'xl:border-[#DCE5F2]'
              )}
            >
              <label
                htmlFor="station-hub-select"
                className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1 whitespace-nowrap"
              >
                Station
              </label>
              <div className="relative flex items-center gap-2">
                <MapPin
                  size={16}
                  className={cn(
                    'shrink-0',
                    isDark ? 'text-[#F5C451]' : 'text-[#0B2559]'
                  )}
                />
                <select
                  id="station-hub-select"
                  value={stationCode}
                  onChange={(e) => setStationCode(e.target.value as StationCode)}
                  className={cn(
                    'w-full appearance-none bg-transparent pr-6 text-sm font-semibold focus:outline-none cursor-pointer truncate',
                    isDark ? 'text-white' : 'text-[var(--text-primary)]'
                  )}
                >
                  {STATION_HUB_STATIONS.map((st) => (
                    <option
                      key={st.code}
                      value={st.code}
                      className={isDark ? 'bg-[#0E1A33] text-white' : 'bg-white text-[var(--text-primary)]'}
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
                'lg:col-span-4 shrink-0 min-w-[185px] xl:pr-4 xl:border-r',
                isDark ? 'xl:border-white/10' : 'xl:border-[#DCE5F2]'
              )}
            >
              <label
                htmlFor="station-hub-checkin"
                className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1 whitespace-nowrap"
              >
                Check-in Time
              </label>
              <div className="relative flex items-center gap-2">
                <CalendarClock
                  size={16}
                  className={cn(
                    'shrink-0',
                    isDark ? 'text-[#F5C451]' : 'text-[#0B2559]'
                  )}
                />
                <select
                  id="station-hub-checkin"
                  value={checkInTime}
                  onChange={(e) => setCheckInTime(e.target.value)}
                  className={cn(
                    'min-w-[165px] w-full appearance-none bg-transparent pr-6 text-sm font-semibold focus:outline-none cursor-pointer whitespace-nowrap',
                    isDark ? 'text-white' : 'text-[var(--text-primary)]'
                  )}
                >
                  {CHECKIN_TIME_OPTIONS.map((slot) => (
                    <option
                      key={slot}
                      value={slot}
                      className={isDark ? 'bg-[#0E1A33] text-white' : 'bg-white text-[var(--text-primary)]'}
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
                'lg:col-span-7 shrink-0 xl:pr-4 xl:border-r',
                isDark ? 'xl:border-white/10' : 'xl:border-[#DCE5F2]'
              )}
            >
              <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1.5 whitespace-nowrap">
                Duration
              </span>
              <div
                className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar"
                role="radiogroup"
                aria-label="Stay duration"
              >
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
                        'rounded-full px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer tabular-nums border whitespace-nowrap shrink-0',
                        selected
                          ? isDark
                            ? 'border-[#F5C451] bg-[#F5C451]/15 text-[#F5C451]'
                            : 'border-[#0B2559] bg-[var(--bg-canvas)] text-[#0B2559] shadow-xs'
                          : isDark
                            ? 'border-white/15 text-slate-300 hover:border-[#F5C451]/40'
                            : 'border-[#DCE5F2] text-[#435574] hover:border-[#C2D0E5]'
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Guests Selector */}
            <div className="lg:col-span-4 shrink-0 min-w-[115px]">
              <label
                htmlFor="station-hub-guests"
                className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1 whitespace-nowrap"
              >
                Guests
              </label>
              <div className="relative flex items-center gap-2">
                <Users
                  size={16}
                  className={cn(
                    'shrink-0',
                    isDark ? 'text-[#F5C451]' : 'text-[#0B2559]'
                  )}
                />
                <select
                  id="station-hub-guests"
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className={cn(
                    'w-full appearance-none bg-transparent pr-6 text-sm font-semibold focus:outline-none cursor-pointer whitespace-nowrap',
                    isDark ? 'text-white' : 'text-[var(--text-primary)]'
                  )}
                >
                  {GUEST_COUNT_OPTIONS.map((count) => (
                    <option
                      key={count}
                      value={count}
                      className={isDark ? 'bg-[#0E1A33] text-white' : 'bg-white text-[var(--text-primary)]'}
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
            <div className="md:col-span-2 lg:col-span-5 xl:col-span-auto shrink-0">
              <button
                type="submit"
                className={cn(
                  'w-full xl:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-[13px] font-bold cursor-pointer whitespace-nowrap shrink-0',
                  isDark ? 'gold-gradient-btn' : 'saffron-tatkal-btn'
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
        className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-14 flex-1"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <h2
              className={cn(
                'text-xl sm:text-2xl font-extrabold tracking-tight',
                isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
              )}
            >
              Available Services at {selectedStation.name} {selectedStation.code}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              Verified Bharat Rail hospitality amenities, instant confirmation with PNR
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            <label
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 cursor-pointer select-none whitespace-nowrap transition-colors',
                platformDisplayMode
                  ? isDark
                    ? 'border-[#F5C451]/60 bg-[#F5C451]/12'
                    : 'border-[#1D5BFF]/40 bg-blue-50/70'
                  : isDark
                    ? 'border-white/15 bg-[#0E1A33]'
                    : 'border-[#DCE5F2] bg-white'
              )}
            >
              <span
                className={cn(
                  'text-xs font-bold tracking-tight',
                  platformDisplayMode
                    ? isDark
                      ? 'text-[#F5C451]'
                      : 'text-[#1D5BFF]'
                    : isDark
                      ? 'text-slate-300'
                      : 'text-[#435574]'
                )}
              >
                {t.platformDisplayMode}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={platformDisplayMode}
                aria-label={t.platformDisplayMode}
                onClick={() => setPlatformDisplayMode((v) => !v)}
                className={cn(
                  'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors cursor-pointer',
                  platformDisplayMode
                    ? isDark
                      ? 'bg-[#F5C451]'
                      : 'bg-[#1D5BFF]'
                    : isDark
                      ? 'bg-slate-700'
                      : 'bg-slate-300'
                )}
              >
                <span
                  className={cn(
                    'pointer-events-none block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200',
                    platformDisplayMode ? 'translate-x-4' : 'translate-x-0',
                    isDark && platformDisplayMode && 'bg-[#060D1F]'
                  )}
                />
              </button>
            </label>

            {highlightedCategory && (
              <button
                type="button"
                onClick={() => setHighlightedCategory(null)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
                  isDark
                    ? 'border-[#F5C451]/35 text-[#F5C451] hover:bg-white/5'
                    : 'border-[#DCE5F2] text-[#435574] hover:bg-white'
                )}
              >
                Show All Amenities
              </button>
            )}
          </div>
        </div>

        {platformDisplayMode && (
          <div className="mb-7">
            <SmartInfoDisplayBoard
              trainNumber="12952"
              trainName="Mumbai Rajdhani Express"
              routeLabel={`Arriving at ${selectedStation.name} (${selectedStation.code})`}
              nextStation={`${selectedStation.name} (${selectedStation.code})`}
              etaTime="14:54"
              initialCountdownSeconds={28 * 60}
              platformNumber={selectedStation.code === 'NDLS' ? '1' : '4'}
              coachCode="B4"
              escalatorDistanceMeters={35}
              connectingHref={`/connecting-routes?from=${selectedStation.code}&to=MMCT`}
              isDark={isDark}
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STATION_HUB_SERVICES.map((service) => {
            const platformBadge = service.platformByStation[selectedStation.code];
            const isHighlighted = highlightedCategory === service.category;
            const availableUnits = service.availableUnitsByStation[selectedStation.code];

            const badgeClass =
              service.badgeTone === 'popular'
                ? isDark
                  ? 'bg-[#F5C451]/15 text-[#F5C451] border border-[#F5C451]/30'
                  : 'bg-[#FFF7ED] text-[#EA580C] border border-transparent'
                : service.badgeTone === 'comfort'
                  ? isDark
                    ? 'bg-[#F97316]/20 text-[#FDBA74] border border-[#F97316]/35'
                    : 'bg-[#FFEDD5] text-[#C2410C] border border-transparent'
                  : isDark
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-[#E2F4F3] text-[#0F766E] border border-transparent';

            return (
              <article
                key={service.id}
                className={cn(
                  'premium-card flex flex-col justify-between p-6 transition-all',
                  isHighlighted &&
                    (isDark
                      ? 'ring-2 ring-[#F5C451] border-[#F5C451]'
                      : 'ring-2 ring-[#EA580C] border-[#EA580C]')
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
                        isDark ? 'text-white' : 'text-[var(--text-primary)]'
                      )}
                    >
                      {service.title}
                    </h3>
                    <div className="text-right shrink-0">
                      <div
                        className={cn(
                          'font-mono text-base sm:text-[17px] font-extrabold tabular-nums whitespace-nowrap',
                          isDark ? 'text-[#F5C451]' : 'text-[#0B2559]'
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
                      isDark ? 'bg-white/10' : 'bg-[#DCE5F2]/70'
                    )}
                  />

                  {/* 4 Feature Items */}
                  <ul className="space-y-2.5">
                    {service.features.map((feat) => (
                      <li
                        key={feat.label}
                        className={cn(
                          'flex items-center gap-2.5 text-[13px]',
                          isDark ? 'text-slate-300' : 'text-[var(--text-secondary)]'
                        )}
                      >
                        <span
                          className={cn(
                            'shrink-0',
                            isDark ? 'text-[#F5C451]' : 'text-slate-500'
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
                    'mt-6 w-full rounded-xl border py-3 text-sm font-bold cursor-pointer transition-all active:scale-[0.98]',
                    isDark
                      ? 'gold-gradient-btn border-transparent'
                      : 'navy-btn border-transparent'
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
            ? 'border-[#94C5FF]/15 bg-[#060D1F] text-slate-400'
            : 'border-[#DCE5F2] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="text-center sm:text-left font-medium">
            Bharat Rail Verified Partners • 24/7 Assistance • Full Refund Policy • Secure PNR Booking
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

      <UtsTicketDrawer
        open={utsDrawerOpen}
        onClose={() => setUtsDrawerOpen(false)}
        defaultStationCode={selectedStation.code}
      />
    </div>
  );
}

export default function StationHubPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center text-sm font-medium">
          Loading Bharat Rail Station Hub...
        </div>
      }
    >
      <StationHubContent />
    </Suspense>
  );
}
