'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Navigation,
  QrCode,
  RotateCcw,
  ShieldCheck,
  TrainFront,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';

import { PremiumNavbar } from '@/components/ui/PremiumNavbar';
import { RWalletCard } from '@/components/trips/RWalletCard';
import {
  FileTdrModal,
  type FileTdrSubmission,
  type TdrTripCandidate,
} from '@/components/trips/FileTdrModal';
import { useTheme } from '@/context/ThemeContext';
import { useWallet } from '@/context/WalletContext';
import { cn } from '@/lib/utils';

type TripTab = 'upcoming' | 'past' | 'cancelled';

interface TripRecord {
  id: string;
  pnr: string;
  rawPnr: string;
  trainNumber: string;
  trainName: string;
  fromCode: string;
  fromCity: string;
  toCode: string;
  toCity: string;
  dateLabel: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  coach: string;
  berth: string;
  travelClass: string;
  passengersLabel: string;
  status: 'CONFIRMED' | 'RAC' | 'COMPLETED';
  farePaid: number;
  category: 'upcoming' | 'past';
}

interface RefundTrackerRecord {
  id: string;
  pnr: string;
  trainNumber: string;
  trainName: string;
  routeLabel: string;
  dateLabel: string;
  reasonBadge: string;
  refundAmount: number;
  refundModeLabel: string;
  referenceId: string;
  /** 0 = Ticket Cancelled, 1 = Bharat Rail Verified, 2 = Bank Settlement, 3 = Credited */
  stageIndex: 0 | 1 | 2 | 3;
  stageTimestamps: [string, string, string, string];
}

const REFUND_STAGES = [
  'Ticket Cancelled',
  'Bharat Rail Verified',
  'Bank Settlement',
  'Credited',
] as const;

const INITIAL_TRIPS: TripRecord[] = [
  {
    id: 'trip_4829104821',
    pnr: '482-9104821',
    rawPnr: '4829104821',
    trainNumber: '12952',
    trainName: 'Mumbai Rajdhani Express',
    fromCode: 'NDLS',
    fromCity: 'New Delhi',
    toCode: 'MMCT',
    toCity: 'Mumbai Central',
    dateLabel: '18 Dec 2026',
    departureTime: '16:55',
    arrivalTime: '08:35',
    duration: '15h 40m',
    coach: 'B4',
    berth: '31 (SL)',
    travelClass: '3A · AC 3 Tier',
    passengersLabel: 'Rohan Sharma + 1',
    status: 'CONFIRMED',
    farePaid: 2150,
    category: 'upcoming',
  },
  {
    id: 'trip_4238910452',
    pnr: '423-8910452',
    rawPnr: '4238910452',
    trainNumber: '20901',
    trainName: 'Vande Bharat Express',
    fromCode: 'MMCT',
    fromCity: 'Mumbai Central',
    toCode: 'ADI',
    toCity: 'Ahmedabad Jn',
    dateLabel: '22 Dec 2026',
    departureTime: '06:00',
    arrivalTime: '11:25',
    duration: '5h 25m',
    coach: 'C6',
    berth: '14 (WS)',
    travelClass: 'CC · AC Chair Car',
    passengersLabel: 'Rahul Sharma',
    status: 'CONFIRMED',
    farePaid: 1420,
    category: 'upcoming',
  },
  {
    id: 'trip_3912847510',
    pnr: '391-2847510',
    rawPnr: '3912847510',
    trainNumber: '12002',
    trainName: 'New Delhi Shatabdi Express',
    fromCode: 'NDLS',
    fromCity: 'New Delhi',
    toCode: 'AGC',
    toCity: 'Agra Cantt',
    dateLabel: '08 Dec 2026',
    departureTime: '06:00',
    arrivalTime: '07:45',
    duration: '1h 45m',
    coach: 'C2',
    berth: '42 (AS)',
    travelClass: 'CC · AC Chair Car',
    passengersLabel: 'Rohan Sharma',
    status: 'COMPLETED',
    farePaid: 750,
    category: 'past',
  },
  {
    id: 'trip_2749103824',
    pnr: '274-9103824',
    rawPnr: '2749103824',
    trainNumber: '12954',
    trainName: 'August Kranti Rajdhani',
    fromCode: 'MMCT',
    fromCity: 'Mumbai Central',
    toCode: 'NDLS',
    toCity: 'New Delhi',
    dateLabel: '29 Nov 2026',
    departureTime: '17:10',
    arrivalTime: '09:43',
    duration: '16h 33m',
    coach: 'A2',
    berth: '11 (LB)',
    travelClass: '2A · AC 2 Tier',
    passengersLabel: 'Rohan Sharma + 1',
    status: 'COMPLETED',
    farePaid: 3040,
    category: 'past',
  },
];

const INITIAL_REFUNDS: RefundTrackerRecord[] = [
  {
    id: 'ref_6190482103',
    pnr: '619-0482103',
    trainNumber: '12904',
    trainName: 'Golden Temple Mail',
    routeLabel: 'NDLS → MMCT',
    dateLabel: '15 Dec 2026',
    reasonBadge: 'Passenger Cancelled · 2A',
    refundAmount: 2790,
    refundModeLabel: 'UPI Bank Account (HDFC ••4821)',
    referenceId: 'RF-61904821',
    stageIndex: 2,
    stageTimestamps: [
      '15 Dec, 11:20 AM',
      '15 Dec, 11:24 AM',
      '16 Dec, 09:05 AM',
      'Pending Settlement',
    ],
  },
  {
    id: 'ref_5901128473',
    pnr: '590-1128473',
    trainNumber: '20902',
    trainName: 'Tejas Shatabdi Express',
    routeLabel: 'MMCT → ST',
    dateLabel: '12 Dec 2026',
    reasonBadge: 'Auto-Refund · R-Wallet',
    refundAmount: 1380,
    refundModeLabel: 'Bharat Rail R-Wallet Instant Credit',
    referenceId: 'RF-59011284',
    stageIndex: 3,
    stageTimestamps: [
      '12 Dec, 01:45 PM',
      '12 Dec, 01:47 PM',
      '12 Dec, 02:04 PM',
      '12 Dec, 02:10 PM',
    ],
  },
];

function TripsHubContent() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { creditRefund } = useWallet();

  const [activeTab, setActiveTab] = useState<TripTab>('upcoming');
  const [refunds, setRefunds] = useState<RefundTrackerRecord[]>(INITIAL_REFUNDS);
  const [tdrModalOpen, setTdrModalOpen] = useState(false);
  const [tdrTripId, setTdrTripId] = useState<string | null>(null);
  const [filedTdrTripIds, setFiledTdrTripIds] = useState<Record<string, string>>({});

  const upcomingTrips = useMemo(
    () => INITIAL_TRIPS.filter((trip) => trip.category === 'upcoming'),
    []
  );
  const pastTrips = useMemo(
    () => INITIAL_TRIPS.filter((trip) => trip.category === 'past'),
    []
  );

  const tdrCandidates: TdrTripCandidate[] = useMemo(
    () =>
      INITIAL_TRIPS.map((t) => ({
        id: t.id,
        pnr: t.pnr,
        trainNumber: t.trainNumber,
        trainName: t.trainName,
        routeLabel: `${t.fromCode} → ${t.toCode}`,
        farePaid: t.farePaid,
      })),
    []
  );

  const openTdrForTrip = (tripId?: string) => {
    setTdrTripId(tripId ?? INITIAL_TRIPS[0].id);
    setTdrModalOpen(true);
  };

  const handleTdrSubmit = (submission: FileTdrSubmission) => {
    const tdrRef = `TDR-2026-${Math.floor(10000 + Math.random() * 89999)}`;
    const nowTime = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const newRefundRecord: RefundTrackerRecord = {
      id: `tdr_${Date.now()}`,
      pnr: submission.pnr,
      trainNumber: submission.trainNumber,
      trainName: submission.trainName,
      routeLabel: submission.routeLabel,
      dateLabel: 'Filed Today',
      reasonBadge: `TDR · ${submission.reasonLabel.split('(')[0].trim()}`,
      refundAmount: submission.claimAmount,
      refundModeLabel:
        submission.refundMode === 'RWALLET'
          ? 'Bharat Rail R-Wallet (Fast-Track)'
          : 'Original UPI / Bank Account',
      referenceId: tdrRef,
      stageIndex: 1,
      stageTimestamps: [
        nowTime,
        nowTime,
        'Verifying with Zonal Railway',
        'Awaiting Settlement',
      ],
    };

    setRefunds((prev) => [newRefundRecord, ...prev]);
    setFiledTdrTripIds((prev) => ({ ...prev, [submission.tripId]: tdrRef }));
    setActiveTab('cancelled');

    toast.success(`TDR Filed Successfully · ${tdrRef}`, {
      description: `PNR ${submission.pnr} • Estimated refund ₹${submission.claimAmount.toLocaleString('en-IN')} moved to Cancelled & Refunds tracker.`,
    });
  };

  const handleSimulateBankCredit = (record: RefundTrackerRecord) => {
    if (record.stageIndex === 3) return;
    const nowTime = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    setRefunds((prev) =>
      prev.map((item) =>
        item.id === record.id
          ? {
              ...item,
              stageIndex: 3,
              stageTimestamps: [
                item.stageTimestamps[0],
                item.stageTimestamps[1] === 'Verifying with Zonal Railway'
                  ? nowTime
                  : item.stageTimestamps[1],
                nowTime,
                nowTime,
              ],
            }
          : item
      )
    );

    creditRefund(
      record.refundAmount,
      `Refund Credited · PNR ${record.pnr}`,
      `${record.trainNumber} ${record.trainName} (${record.routeLabel})`,
      record.referenceId
    );

    toast.success(`₹${record.refundAmount.toLocaleString('en-IN')} Credited to R-Wallet`, {
      description: `PNR ${record.pnr} · Reference ${record.referenceId}`,
    });
  };

  const tabs: ReadonlyArray<{ id: TripTab; label: string; count: number }> = [
    { id: 'upcoming', label: 'Upcoming', count: upcomingTrips.length },
    { id: 'past', label: 'Past', count: pastTrips.length },
    { id: 'cancelled', label: 'Cancelled & Refunds', count: refunds.length },
  ];

  const visibleTrips = activeTab === 'upcoming' ? upcomingTrips : pastTrips;

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col transition-colors duration-200 text-[var(--text-primary)]'
      )}
    >
      <Toaster richColors position="top-right" theme={isDark ? 'dark' : 'light'} />
      <PremiumNavbar />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-24 md:pb-14 flex-1">
        {/* Top Hero Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div>
            <span
              className={cn(
                'eyebrow block mb-1.5',
                isDark ? 'text-[#F5C451]' : 'text-[#EA580C]'
              )}
            >
              PASSENGER JOURNEY HUB · RAILONE PARITY
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              My Trips, Live Refunds &amp; R-Wallet
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              Manage upcoming journeys, track real-time cancellation refunds, file TDR claims, and top up R-Wallet via UPI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openTdrForTrip()}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer',
                isDark
                  ? 'border-[#F5C451]/35 bg-[#0E1A33] text-[#F5C451] hover:bg-[#F5C451]/15'
                  : 'border-[#DCE5F2] bg-white text-[#0B2559] hover:bg-[var(--bg-canvas)] shadow-2xs'
              )}
            >
              <FileText size={14} />
              <span>File TDR Claim</span>
            </button>

            <Link
              href="/search"
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold',
                isDark ? 'gold-gradient-btn' : 'navy-btn'
              )}
            >
              <span>Book New Journey</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_370px] gap-6 items-start">
          {/* LEFT: Trips & Refunds Workspace */}
          <div className="space-y-5 min-w-0">
            {/* Tabs Strip */}
            <div
              role="tablist"
              aria-label="Trip categories"
              className={cn(
                'inline-flex flex-wrap items-center gap-1.5 rounded-2xl border p-1.5',
                isDark
                  ? 'bg-[#0E1A33] border-[#94C5FF]/20'
                  : 'bg-white border-[#DCE5F2] shadow-2xs'
              )}
            >
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap',
                      active
                        ? isDark
                          ? 'bg-[#F5C451] text-[#060D1F] shadow-xs'
                          : 'bg-[#0B2559] text-white shadow-xs'
                        : isDark
                          ? 'text-slate-300 hover:bg-white/5'
                          : 'text-[#435574] hover:bg-[var(--bg-canvas)]'
                    )}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-mono font-extrabold tabular-nums',
                        active
                          ? isDark
                            ? 'bg-[#060D1F]/20 text-[#060D1F]'
                            : 'bg-white/20 text-white'
                          : isDark
                            ? 'bg-white/10 text-slate-300'
                            : 'bg-slate-100 text-[#435574]'
                      )}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Upcoming & Past Trips List */}
            {activeTab !== 'cancelled' && (
              <div className="space-y-4">
                {visibleTrips.length === 0 ? (
                  <div
                    className={cn(
                      'rounded-2xl border border-dashed p-10 text-center',
                      isDark
                        ? 'bg-[#0E1A33]/70 border-[#F5C451]/30'
                        : 'bg-white border-slate-300'
                    )}
                  >
                    <div
                      className={cn(
                        'mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border',
                        isDark
                          ? 'border-[#F5C451]/30 bg-[#060D1F] text-[#F5C451]'
                          : 'border-[#DCE5F2] bg-[var(--bg-canvas)] text-[#0B2559]'
                      )}
                    >
                      <TrainFront size={20} aria-hidden="true" />
                    </div>
                    <p className={cn('text-base font-bold', isDark ? 'text-white' : 'text-[var(--text-primary)]')}>
                      No {activeTab} journeys found
                    </p>
                    <p className={cn('mt-1 text-sm', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
                      Book a train or check your other journey tabs to view tickets and boarding passes.
                    </p>
                  </div>
                ) : (
                visibleTrips.map((trip) => {
                  const tdrRef = filedTdrTripIds[trip.id];
                  return (
                    <article
                      key={trip.id}
                      className={cn(
                        'premium-card p-5 space-y-4',
                        isDark
                          ? 'bg-[#0E1A33]/90 border-[#94C5FF]/16'
                          : 'bg-white border-[#DCE5F2]'
                      )}
                    >
                      {/* Top Row */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider',
                                trip.status === 'CONFIRMED'
                                  ? isDark
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : isDark
                                    ? 'bg-white/10 text-slate-300 border border-white/10'
                                    : 'bg-slate-100 text-[#435574] border border-slate-200'
                              )}
                            >
                              <CheckCircle2 size={11} />
                              {trip.status}
                            </span>

                            <span className="font-mono text-xs font-bold text-[var(--text-muted)] tabular-nums">
                              PNR {trip.pnr}
                            </span>

                            {tdrRef && (
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold',
                                  isDark
                                    ? 'bg-[#F5C451]/15 text-[#F5C451]'
                                    : 'bg-orange-50 text-[#EA580C]'
                                )}
                              >
                                <FileText size={10} />
                                TDR Filed ({tdrRef})
                              </span>
                            )}
                          </div>

                          <h2 className="mt-2 text-base sm:text-lg font-extrabold tracking-tight flex items-center gap-2">
                            <TrainFront
                              size={17}
                              className={isDark ? 'text-[#F5C451]' : 'text-[#EA580C]'}
                            />
                            <span>
                              {trip.trainNumber} · {trip.trainName}
                            </span>
                          </h2>
                        </div>

                        <div className="text-left sm:text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)]">
                            <CalendarDays size={13} />
                            {trip.dateLabel}
                          </span>
                          <p
                            className={cn(
                              'font-mono text-base font-extrabold tabular-nums mt-0.5',
                              isDark ? 'text-[#F5C451]' : 'text-[#0B2559]'
                            )}
                          >
                            ₹{trip.farePaid.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      {/* Route & Coach Grid */}
                      <div
                        className={cn(
                          'grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_auto] gap-3 items-center rounded-xl border p-3.5',
                          isDark
                            ? 'bg-[#060D1F]/65 border-white/10'
                            : 'bg-[var(--bg-canvas)] border-[#DCE5F2]'
                        )}
                      >
                        <div>
                          <span className="text-lg font-extrabold font-mono tabular-nums">
                            {trip.departureTime}
                          </span>
                          <p className="text-xs font-bold">
                            {trip.fromCity} ({trip.fromCode})
                          </p>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                          <span className="h-px w-6 bg-current opacity-30 hidden sm:block" />
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Clock size={11} />
                            {trip.duration}
                          </span>
                          <span className="h-px w-6 bg-current opacity-30 hidden sm:block" />
                        </div>

                        <div>
                          <span className="text-lg font-extrabold font-mono tabular-nums">
                            {trip.arrivalTime}
                          </span>
                          <p className="text-xs font-bold">
                            {trip.toCity} ({trip.toCode})
                          </p>
                        </div>

                        <div
                          className={cn(
                            'sm:border-l sm:pl-4 text-xs',
                            isDark ? 'sm:border-white/10' : 'sm:border-slate-200'
                          )}
                        >
                          <p className="font-bold font-mono">
                            Coach {trip.coach} · Berth {trip.berth}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {trip.travelClass} · {trip.passengersLabel}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/pnr-command/${trip.rawPnr}`}
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold',
                              isDark ? 'gold-gradient-btn' : 'navy-btn'
                            )}
                          >
                            <Navigation size={13} />
                            <span>Live PNR Command</span>
                          </Link>

                          <Link
                            href={`/pass/${trip.rawPnr}`}
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors',
                              isDark
                                ? 'border-[#F5C451]/30 text-[#F5C451] hover:bg-[#F5C451]/10'
                                : 'border-[#DCE5F2] text-[#0B2559] hover:bg-[var(--bg-canvas)]'
                            )}
                          >
                            <QrCode size={13} />
                            <span>QR Boarding Pass</span>
                          </Link>
                        </div>

                        <button
                          type="button"
                          onClick={() => openTdrForTrip(trip.id)}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer',
                            isDark
                              ? 'border-white/15 text-slate-200 hover:border-[#F5C451]/45 hover:text-[#F5C451]'
                              : 'border-[#DCE5F2] text-[#435574] hover:bg-[var(--bg-canvas)]'
                          )}
                        >
                          <FileText size={13} />
                          <span>{tdrRef ? 'File Another TDR' : 'File TDR'}</span>
                        </button>
                      </div>
                    </article>
                  );
                })
                )}
              </div>
            )}

            {/* Cancelled & Refunds Tab + Live Refund Progress Tracker */}
            {activeTab === 'cancelled' && (
              <div className="space-y-4">
                {refunds.length === 0 ? (
                  <div
                    className={cn(
                      'rounded-2xl border border-dashed p-10 text-center',
                      isDark
                        ? 'bg-[#0E1A33]/70 border-[#F5C451]/30'
                        : 'bg-white border-slate-300'
                    )}
                  >
                    <p className={cn('text-base font-bold', isDark ? 'text-white' : 'text-[var(--text-primary)]')}>
                      No cancelled tickets or active refunds
                    </p>
                    <p className={cn('mt-1 text-sm', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
                      Any cancelled journeys or TDR claims will appear here with live settlement tracking.
                    </p>
                  </div>
                ) : (
                refunds.map((record) => {
                  const isCredited = record.stageIndex === 3;
                  return (
                    <article
                      key={record.id}
                      className={cn(
                        'premium-card p-5 space-y-5',
                        isDark
                          ? 'bg-[#0E1A33]/90 border-[#94C5FF]/16'
                          : 'bg-white border-[#DCE5F2]'
                      )}
                    >
                      {/* Header */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider',
                                isCredited
                                  ? isDark
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : isDark
                                    ? 'bg-[#F5C451]/15 text-[#F5C451] border border-[#F5C451]/35'
                                    : 'bg-orange-50 text-[#EA580C] border border-[#EA580C]/30'
                              )}
                            >
                              <RotateCcw size={11} />
                              {isCredited ? 'Refund Credited' : 'Settlement In Progress'}
                            </span>

                            <span className="font-mono text-xs font-bold text-[var(--text-muted)] tabular-nums">
                              PNR {record.pnr}
                            </span>

                            <span
                              className={cn(
                                'rounded-md px-2 py-0.5 text-[10.5px] font-semibold',
                                isDark
                                  ? 'bg-white/5 text-slate-300'
                                  : 'bg-slate-100 text-[#435574]'
                              )}
                            >
                              {record.reasonBadge}
                            </span>
                          </div>

                          <h2 className="mt-2 text-base font-extrabold tracking-tight">
                            {record.trainNumber} · {record.trainName}{' '}
                            <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">
                              ({record.routeLabel})
                            </span>
                          </h2>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            {record.refundModeLabel} · Ref {record.referenceId}
                          </p>
                        </div>

                        <div className="text-left sm:text-right">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Refund Amount
                          </span>
                          <p className="text-xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                            ₹{record.refundAmount.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      {/* 4-Step Live Refund Progress Tracker */}
                      <div
                        className={cn(
                          'rounded-2xl border p-4',
                          isDark
                            ? 'bg-[#060D1F]/70 border-white/10'
                            : 'bg-[var(--bg-canvas)] border-[#DCE5F2]'
                        )}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span
                            className={cn(
                              'text-[10px] font-bold uppercase tracking-[0.14em]',
                              isDark ? 'text-[#F5C451]' : 'text-[#EA580C]'
                            )}
                          >
                            Live Refund Progress Tracker
                          </span>
                          <span className="text-[11px] font-mono font-semibold text-[var(--text-muted)] tabular-nums">
                            Step {record.stageIndex + 1} of 4
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          {REFUND_STAGES.map((stageLabel, idx) => {
                            const completed = idx < record.stageIndex || (idx === 3 && isCredited);
                            const current = idx === record.stageIndex && !isCredited;

                            return (
                              <div key={stageLabel} className="relative flex sm:flex-col items-start gap-2.5 sm:gap-2">
                                <div className="flex items-center w-auto sm:w-full gap-2">
                                  <span
                                    className={cn(
                                      'flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold shrink-0 transition-colors',
                                      completed
                                        ? isDark
                                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                                          : 'bg-emerald-600 border-emerald-600 text-white'
                                        : current
                                          ? isDark
                                            ? 'bg-[#F5C451]/20 border-[#F5C451] text-[#F5C451] animate-pulse'
                                            : 'bg-orange-50 border-[#EA580C] text-[#EA580C] animate-pulse'
                                          : isDark
                                            ? 'bg-[#0E1A33] border-slate-700 text-slate-500'
                                            : 'bg-white border-slate-300 text-slate-400'
                                    )}
                                  >
                                    {completed ? <Check size={13} strokeWidth={3} /> : idx + 1}
                                  </span>

                                  {idx < REFUND_STAGES.length - 1 && (
                                    <span
                                      aria-hidden="true"
                                      className={cn(
                                        'hidden sm:block h-[2px] flex-1 rounded-full',
                                        idx < record.stageIndex
                                          ? 'bg-emerald-500'
                                          : isDark
                                            ? 'bg-slate-700'
                                            : 'bg-slate-200'
                                      )}
                                    />
                                  )}
                                </div>

                                <div className="min-w-0">
                                  <p
                                    className={cn(
                                      'text-xs font-bold leading-snug',
                                      completed || current
                                        ? ''
                                        : 'text-[var(--text-muted)]'
                                    )}
                                  >
                                    {stageLabel}
                                  </p>
                                  <p className="text-[10.5px] font-mono text-[var(--text-muted)] mt-0.5 tabular-nums">
                                    {record.stageTimestamps[idx]}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Footer action */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-[var(--text-muted)] inline-flex items-center gap-1.5">
                          <ShieldCheck size={13} className="text-emerald-500" />
                          Bharat Rail Automated Settlement Audit Trail
                        </span>

                        {!isCredited && (
                          <button
                            type="button"
                            onClick={() => handleSimulateBankCredit(record)}
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer',
                              isDark ? 'gold-gradient-btn' : 'navy-btn'
                            )}
                          >
                            <CheckCircle2 size={13} />
                            <span>Instant Credit to R-Wallet</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })
                )}
              </div>
            )}
          </div>

          {/* RIGHT: Interactive R-Wallet Card */}
          <RWalletCard />
        </div>
      </div>

      <FileTdrModal
        open={tdrModalOpen}
        onClose={() => setTdrModalOpen(false)}
        candidates={tdrCandidates}
        initialTripId={tdrTripId}
        onSubmit={handleTdrSubmit}
      />
    </div>
  );
}

function TripsPageSkeleton() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Navbar Skeleton */}
      <header className="sticky top-0 z-50 h-16 border-b border-[var(--border-card)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="skeleton-shimmer h-9 w-9 rounded-full" />
            <div className="skeleton-shimmer h-7 w-32 rounded-lg" />
          </div>
          <div className="flex items-center gap-2">
            <div className="skeleton-shimmer h-8 w-8 rounded-full" />
            <div className="skeleton-shimmer h-8 w-24 rounded-full" />
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-14 flex-1">
        {/* Top Hero Header Skeleton */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div className="space-y-2">
            <div className="skeleton-shimmer h-3.5 w-52 rounded" />
            <div className="skeleton-shimmer h-8 w-80 max-w-full rounded-lg" />
            <div className="skeleton-shimmer h-4 w-96 max-w-full rounded" />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="skeleton-shimmer h-10 w-32 rounded-xl" />
            <div className="skeleton-shimmer h-10 w-36 rounded-xl" />
          </div>
        </div>

        {/* Main 2-Column Layout Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_370px] gap-6 items-start">
          <div className="space-y-5">
            <div className="skeleton-shimmer h-12 w-96 max-w-full rounded-2xl" />
            {[1, 2].map((card) => (
              <div
                key={card}
                className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="skeleton-shimmer h-5 w-24 rounded-full" />
                      <div className="skeleton-shimmer h-4 w-28 rounded" />
                    </div>
                    <div className="skeleton-shimmer h-6 w-64 rounded-md" />
                  </div>
                  <div className="space-y-1.5 flex flex-col items-end">
                    <div className="skeleton-shimmer h-3.5 w-24 rounded" />
                    <div className="skeleton-shimmer h-5 w-16 rounded" />
                  </div>
                </div>
                <div className="skeleton-shimmer h-16 w-full rounded-xl" />
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex gap-2">
                    <div className="skeleton-shimmer h-9 w-36 rounded-xl" />
                    <div className="skeleton-shimmer h-9 w-36 rounded-xl" />
                  </div>
                  <div className="skeleton-shimmer h-9 w-24 rounded-xl" />
                </div>
              </div>
            ))}
          </div>

          {/* Right R-Wallet Card Skeleton */}
          <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="skeleton-shimmer h-5 w-36 rounded" />
              <div className="skeleton-shimmer h-6 w-20 rounded-full" />
            </div>
            <div className="skeleton-shimmer h-28 w-full rounded-2xl" />
            <div className="grid grid-cols-3 gap-2">
              <div className="skeleton-shimmer h-9 rounded-xl" />
              <div className="skeleton-shimmer h-9 rounded-xl" />
              <div className="skeleton-shimmer h-9 rounded-xl" />
            </div>
            <div className="skeleton-shimmer h-10 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TripsPage() {
  return (
    <Suspense fallback={<TripsPageSkeleton />}>
      <TripsHubContent />
    </Suspense>
  );
}
