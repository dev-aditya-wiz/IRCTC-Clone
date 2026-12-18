'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Activity,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Train as TrainIcon,
  UserPlus,
  Wallet,
  Zap,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';

import { PremiumNavbar } from '@/components/ui/PremiumNavbar';
import CountdownTimer from '@/components/ui/CountdownTimer';
import { AddPassengerModal } from '@/components/booking/AddPassengerModal';
import { CoachBerthSelector } from '@/components/booking/CoachBerthSelector';
import { GoldenHourWindowBanner } from '@/components/booking/GoldenHourWindowBanner';
import { TelemetryDrawer } from '@/components/booking/TelemetryDrawer';
import { MobileTatkalCheckout } from '@/components/mobile/MobileTatkalCheckout';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useWallet } from '@/context/WalletContext';
import { MOCK_TRAINS, SAVED_PASSENGERS, STATIONS } from '@/lib/mock-data';
import type {
  BaySeatState,
  BookingPassengerRecord,
  Passenger,
  TatkalTelemetrySnapshot,
} from '@/lib/types';
import { cn } from '@/lib/utils';

const BOOKING_STEPS = [
  'Train & Class',
  'Select Quota',
  'Passenger Details & Berths',
  'Review & Pay',
] as const;

const DEFAULT_BAY_SEATS: BaySeatState[] = [
  { berthNumber: 25, coach: 'B4', berthType: 'LB', berthTypeFull: 'Lower', status: 'AVAILABLE', price: 2040 },
  { berthNumber: 26, coach: 'B4', berthType: 'MB', berthTypeFull: 'Middle', status: 'AVAILABLE', price: 2040 },
  { berthNumber: 27, coach: 'B4', berthType: 'UB', berthTypeFull: 'Upper', status: 'BOOKED', price: 2040 },
  { berthNumber: 28, coach: 'B4', berthType: 'LB', berthTypeFull: 'Lower', status: 'BOOKED', price: 2040 },
  { berthNumber: 29, coach: 'B4', berthType: 'MB', berthTypeFull: 'Middle', status: 'AVAILABLE', price: 2040 },
  { berthNumber: 30, coach: 'B4', berthType: 'UB', berthTypeFull: 'Upper', status: 'BOOKED', price: 2040 },
  { berthNumber: 31, coach: 'B4', berthType: 'SL', berthTypeFull: 'Side Lower', status: 'AVAILABLE', price: 2040 },
  { berthNumber: 32, coach: 'B4', berthType: 'SU', berthTypeFull: 'Side Upper', status: 'AVAILABLE', price: 2040 },
];

function preferredBerthCode(pref: string): 'LB' | 'MB' | 'UB' | 'SL' | 'SU' | null {
  const upper = pref.toUpperCase();
  if (upper.includes('SL') || upper.includes('SIDE LOWER')) return 'SL';
  if (upper.includes('SU') || upper.includes('SIDE UPPER')) return 'SU';
  if (upper.includes('LB') || upper.includes('LOWER')) return 'LB';
  if (upper.includes('MB') || upper.includes('MIDDLE')) return 'MB';
  if (upper.includes('UB') || upper.includes('UPPER')) return 'UB';
  return null;
}

function formatJourneyDateLabel(iso: string): string {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return 'Wed, 10 Dec';
  const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

function BookingPageContent() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === 'dark';
  const { user } = useAuth();
  const { balance: walletBalance } = useWallet();
  const searchParams = useSearchParams();

  // Route & train context from URL or defaults matching Booking_page.png
  const trainNumber = searchParams.get('train') || '12952';
  const classCode = (searchParams.get('class') || '3A').toUpperCase();
  const journeyDate = searchParams.get('date') || '2026-12-10';
  const fromCode = (searchParams.get('from') || 'NDLS').toUpperCase();
  const toCode = (searchParams.get('to') || 'MMCT').toUpperCase();
  const quotaLabel = searchParams.get('quota') || 'Tatkal';

  const trainInfo = useMemo(
    () => MOCK_TRAINS.find((t) => t.number === trainNumber) ?? MOCK_TRAINS[0],
    [trainNumber]
  );
  const fromStation = STATIONS.find((s) => s.code === fromCode);
  const toStation = STATIONS.find((s) => s.code === toCode);

  // Live Tatkal window clock
  const [liveTimeLabel, setLiveTimeLabel] = useState('11:02:14 AM');
  useEffect(() => {
    const updateClock = () => {
      setLiveTimeLabel(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Stepper state: defaults to Step 3 (Passenger Details & Berths)
  const [currentStep, setCurrentStep] = useState<number>(3);

  // Saved passengers (1-Click Tatkal)
  const [passengers, setPassengers] = useState<Passenger[]>(SAVED_PASSENGERS);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Coach B4 Bay 4 berths + passenger-to-berth mapping (25 LB -> Rohan, 31 SL -> Ananya)
  const [baySeats, setBaySeats] = useState<BaySeatState[]>(DEFAULT_BAY_SEATS);
  const [selectedAssignments, setSelectedAssignments] = useState<Record<number, string>>({
    25: 'p1',
    31: 'p2',
  });

  // Preferences & Contact — ZERO DARK PATTERNS: insuranceOpted MUST default to false
  const [autoUpgrade, setAutoUpgrade] = useState(true);
  const [lowerBerthOnly, setLowerBerthOnly] = useState(false);
  const [insuranceOpted, setInsuranceOpted] = useState(false);
  const [editingContact, setEditingContact] = useState(false);
  const [mobile, setMobile] = useState('+91 98765 43210');
  const [email, setEmail] = useState('rohan.k@email.com');

  // Backend lock / webhook / telemetry state
  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const [telemetry, setTelemetry] = useState<TatkalTelemetrySnapshot | null>(null);
  const [isLocking, setIsLocking] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  const [activeBooking, setActiveBooking] = useState<{
    bookingId: string;
    pnr: string;
    lockToken: string;
    lockExpiresAt: string;
    ttlSeconds: number;
    status: 'PENDING_LOCK' | 'CONFIRMED' | 'REFUND_INITIATED';
    allocatedPassengers: BookingPassengerRecord[];
    lastEventId?: string;
    message?: string;
  } | null>(null);

  const selectedPassengers = useMemo(
    () => passengers.filter((p) => p.selected),
    [passengers]
  );

  const passengerNamesById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of passengers) map[p.id] = p.name;
    return map;
  }, [passengers]);

  const fetchTelemetry = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/bookings/telemetry?train=${encodeURIComponent(trainNumber)}&date=${encodeURIComponent(journeyDate)}`,
        { cache: 'no-store' }
      );
      if (!res.ok) return;
      const data = (await res.json()) as TatkalTelemetrySnapshot;
      setTelemetry(data);
      if (data.baySeats.length > 0) {
        setBaySeats(data.baySeats);
      }
    } catch {
      // Keep UI responsive even if telemetry fetch fails
    }
  }, [trainNumber, journeyDate]);

  useEffect(() => {
    void fetchTelemetry();
  }, [fetchTelemetry]);

  // Fare breakdown (matches ₹5,135 for 2 Adults in 3A Tatkal on Mumbai Rajdhani)
  const fareBreakdown = useMemo(() => {
    const paxCount = Math.max(1, selectedPassengers.length);
    const isTatkal = quotaLabel.toLowerCase().includes('tatkal');
    const basePerPax =
      classCode === '1A'
        ? 4250
        : classCode === '2A'
          ? 3040
          : classCode === 'CC'
            ? 1290
            : classCode === 'EC'
              ? 2340
              : classCode === 'SL'
                ? 620
                : 2040;
    const baseFare = basePerPax * paxCount;
    const tatkalCharges = isTatkal ? (classCode === '1A' ? 250 : 200) * paxCount : 0;
    const cateringCharges = trainNumber === '12952' || trainNumber === '12954' ? 310 * paxCount : 0;
    const convenienceFeeGst = 35;
    const insuranceCharges = insuranceOpted ? Number((0.35 * paxCount).toFixed(2)) : 0;
    const totalAmount = Number(
      (baseFare + tatkalCharges + cateringCharges + convenienceFeeGst + insuranceCharges).toFixed(2)
    );
    return {
      paxCount,
      baseFare,
      tatkalCharges,
      cateringCharges,
      convenienceFeeGst,
      insuranceCharges,
      totalAmount,
    };
  }, [selectedPassengers.length, classCode, quotaLabel, trainNumber, insuranceOpted]);

  const formatInr = (val: number) => {
    if (Number.isInteger(val)) return `₹${val.toLocaleString('en-IN')}`;
    return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Toggle saved passenger card + auto-assign / release berth
  const togglePassenger = (paxId: string) => {
    const target = passengers.find((p) => p.id === paxId);
    if (!target) return;

    const nextSelected = !target.selected;
    if (nextSelected && selectedPassengers.length >= 6) {
      toast.error('Maximum 6 passengers allowed per Tatkal PNR.');
      return;
    }

    setPassengers((prev) =>
      prev.map((p) => (p.id === paxId ? { ...p, selected: nextSelected } : p))
    );

    if (!nextSelected) {
      // Unassign any berth held by this passenger
      setSelectedAssignments((prev) => {
        const next = { ...prev };
        for (const [berthKey, assignedId] of Object.entries(next)) {
          if (assignedId === paxId) {
            delete next[Number(berthKey)];
          }
        }
        return next;
      });
    } else {
      // Auto-assign best matching available berth
      setSelectedAssignments((prev) => {
        const alreadyAssigned = Object.values(prev).includes(paxId);
        if (alreadyAssigned) return prev;

        const prefType = preferredBerthCode(target.berthPreference);
        const availableSeats = baySeats.filter(
          (s) => s.status === 'AVAILABLE' && !prev[s.berthNumber]
        );
        const preferredSeat =
          (prefType ? availableSeats.find((s) => s.berthType === prefType) : undefined) ??
          availableSeats[0];

        if (!preferredSeat) return prev;
        return { ...prev, [preferredSeat.berthNumber]: paxId };
      });
    }
  };

  // Handle 1-Tap Saved Master List quick fill (Rohan Sharma, Priya Sharma, Family Pair)
  const applyMasterPreset = (preset: 'rohan' | 'priya' | 'family') => {
    const presets: Record<'rohan' | 'priya', Passenger> = {
      rohan: {
        id: 'master_rohan_sharma',
        name: 'Rohan Sharma',
        age: 28,
        gender: 'M',
        relation: 'Self',
        berthPreference: 'Lower Berth (LB)',
        tags: ['1-Tap Master'],
        selected: true,
      },
      priya: {
        id: 'master_priya_sharma',
        name: 'Priya Sharma',
        age: 26,
        gender: 'F',
        relation: 'Spouse',
        berthPreference: 'Upper Berth (UB)',
        tags: ['1-Tap Master'],
        selected: true,
      },
    };

    const targets: Passenger[] =
      preset === 'family' ? [presets.rohan, presets.priya] : [presets[preset]];

    setPassengers((prev) => {
      const next = [...prev];
      for (const item of targets) {
        const idx = next.findIndex((p) => p.id === item.id || p.name === item.name);
        if (idx >= 0) {
          next[idx] = { ...next[idx], selected: true };
        } else {
          next.unshift(item);
        }
      }
      return next;
    });

    setSelectedAssignments((prev) => {
      const next = { ...prev };
      for (const item of targets) {
        if (Object.values(next).includes(item.id)) continue;
        const prefType = preferredBerthCode(item.berthPreference);
        const availableSeats = baySeats.filter(
          (s) => s.status === 'AVAILABLE' && !next[s.berthNumber]
        );
        const match =
          (prefType ? availableSeats.find((s) => s.berthType === prefType) : undefined) ??
          availableSeats[0];
        if (match) {
          next[match.berthNumber] = item.id;
        }
      }
      return next;
    });

    toast.success(
      preset === 'family'
        ? 'Family Pair auto-filled in 1 tap'
        : `${targets[0].name} auto-filled in 1 tap`
    );
  };

  // Handle adding a new passenger from modal
  const handleAddPassenger = (newPax: Passenger) => {
    setPassengers((prev) => [...prev, newPax]);
    setSelectedAssignments((prev) => {
      const prefType = preferredBerthCode(newPax.berthPreference);
      const availableSeats = baySeats.filter(
        (s) => s.status === 'AVAILABLE' && !prev[s.berthNumber]
      );
      const match =
        (prefType ? availableSeats.find((s) => s.berthType === prefType) : undefined) ??
        availableSeats[0];
      if (!match) return prev;
      return { ...prev, [match.berthNumber]: newPax.id };
    });
    toast.success(`${newPax.name} added & selected for 1-Click Tatkal.`);
  };

  // Interactive Coach Berth Selector click
  const handleToggleBerth = (berthNumber: number) => {
    const currentAssignee = selectedAssignments[berthNumber];
    if (currentAssignee) {
      // Deselect this berth
      setSelectedAssignments((prev) => {
        const next = { ...prev };
        delete next[berthNumber];
        return next;
      });
      return;
    }

    if (selectedPassengers.length === 0) {
      toast.error('Select at least one passenger first.');
      return;
    }

    // Find first selected passenger without a berth, or cycle onto the last selected passenger
    const assignedPaxIds = new Set(Object.values(selectedAssignments));
    const unassigned = selectedPassengers.find((p) => !assignedPaxIds.has(p.id));
    const targetPax = unassigned ?? selectedPassengers[selectedPassengers.length - 1];

    setSelectedAssignments((prev) => {
      const next = { ...prev };
      // If reassigning an already-assigned passenger, free their previous berth first
      if (!unassigned) {
        for (const [bKey, pid] of Object.entries(next)) {
          if (pid === targetPax.id) delete next[Number(bKey)];
        }
      }
      next[berthNumber] = targetPax.id;
      return next;
    });
  };

  // Auto-assign available berths in the same bay for 2+ selected passengers
  const handleSeatTogether = () => {
    if (selectedPassengers.length < 2) return;

    const availableSeats = baySeats
      .filter((s) => s.status === 'AVAILABLE')
      .sort((a, b) => a.berthNumber - b.berthNumber);

    if (availableSeats.length === 0) {
      toast.error('No available berths left in this bay to seat together.');
      return;
    }

    const berthsPerBay = classCode === '2A' ? 6 : classCode === '1A' ? 4 : 8;
    const seatsByBay = new Map<number, BaySeatState[]>();
    for (const seat of availableSeats) {
      const bayNo = Math.max(1, Math.floor((seat.berthNumber - 1) / berthsPerBay) + 1);
      const group = seatsByBay.get(bayNo) ?? [];
      group.push(seat);
      seatsByBay.set(bayNo, group);
    }

    const sortedBays = Array.from(seatsByBay.entries()).sort((a, b) => b[1].length - a[1].length);
    const [bestBayNumber, bestBaySeats] = sortedBays[0];
    const pool =
      bestBaySeats.length >= selectedPassengers.length ? [...bestBaySeats] : [...availableSeats];

    const nextAssignments: Record<number, string> = {};
    const assignedSummaries: string[] = [];

    for (const pax of selectedPassengers) {
      if (pool.length === 0) break;
      const prefCode = preferredBerthCode(pax.berthPreference);
      const prefIdx = prefCode ? pool.findIndex((s) => s.berthType === prefCode) : -1;
      const chosen = pool.splice(prefIdx >= 0 ? prefIdx : 0, 1)[0];
      nextAssignments[chosen.berthNumber] = pax.id;
      assignedSummaries.push(`${chosen.berthNumber} (${chosen.berthType})`);
    }

    setSelectedAssignments(nextAssignments);

    if (bestBaySeats.length >= selectedPassengers.length) {
      toast.success(
        `Seated ${selectedPassengers.length} passengers together in Bay ${bestBayNumber}`,
        {
          description: `Coach B4 • Berths ${assignedSummaries.join(', ')}`,
        }
      );
    } else {
      toast.info('Assigned closest available berths together', {
        description: `Only ${bestBaySeats.length} seats open in Bay ${bestBayNumber}: ${assignedSummaries.join(', ')}`,
      });
    }
  };

  // Step 1: Lock seats atomically via POST /api/bookings/lock (Redis SET NX EX 480 + PG FOR UPDATE SKIP LOCKED)
  const acquireBookingLock = async (): Promise<{ bookingId: string; lockToken: string } | null> => {
    if (selectedPassengers.length === 0) {
      toast.error('Select at least 1 passenger to continue.');
      return null;
    }

    setIsLocking(true);
    try {
      const selectedBerths = Object.keys(selectedAssignments).map(Number);
      const idempotencyKey = `tatkal_${trainNumber}_${journeyDate}_${selectedPassengers
        .map((p) => p.id)
        .join('-')}_${selectedBerths.join('-')}_${Date.now()}`;

      const res = await fetch('/api/bookings/lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id ?? 'user_rohan_1',
          trainNumber,
          trainName: trainInfo.name,
          journeyDate,
          fromStation: fromCode,
          toStation: toCode,
          classCode,
          quota: quotaLabel,
          coach: 'B4',
          passengers: selectedPassengers.map((p) => ({
            id: p.id,
            name: p.name,
            age: p.age,
            gender: p.gender,
            berthPreference: p.berthPreference,
          })),
          selectedBerths,
          insuranceOpted,
          autoUpgrade,
          lowerBerthOnly,
          mobile,
          email,
          idempotencyKey,
          replaceLockToken: activeBooking?.status === 'PENDING_LOCK' ? activeBooking.lockToken : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || 'Failed to lock berths.');
        if (data.telemetry) setTelemetry(data.telemetry);
        return null;
      }

      if (data.telemetry) {
        setTelemetry(data.telemetry);
        if (data.telemetry.baySeats?.length) setBaySeats(data.telemetry.baySeats);
      }

      setActiveBooking({
        bookingId: data.bookingId,
        pnr: data.pnr,
        lockToken: data.lockToken,
        lockExpiresAt: data.lockExpiresAt,
        ttlSeconds: data.ttlSeconds ?? 480,
        status: 'PENDING_LOCK',
        allocatedPassengers: data.passengers ?? [],
        message: '8-minute Redis + PostgreSQL SKIP LOCKED hold active.',
      });

      setCurrentStep(4);
      toast.success(`Seats locked for 8 mins! PNR Hold ${data.pnr}`);
      return { bookingId: data.bookingId, lockToken: data.lockToken };
    } catch {
      toast.error('Network error while acquiring seat lock.');
      return null;
    } finally {
      setIsLocking(false);
    }
  };

  // Step 2: Capture Instant UPI payment via HMAC-signed webhook
  const executeInstantUpiPayment = async (opts?: {
    simulateExpiredLock?: boolean;
    eventIdOverride?: string;
    bookingIdOverride?: string;
    lockTokenOverride?: string;
  }) => {
    const targetBookingId = opts?.bookingIdOverride ?? activeBooking?.bookingId;
    const targetLockToken = opts?.lockTokenOverride ?? activeBooking?.lockToken;
    if (!targetBookingId || !targetLockToken) return;

    setIsPaying(true);
    try {
      const res = await fetch('/api/bookings/checkout-sim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: targetBookingId,
          lockToken: targetLockToken,
          amount: fareBreakdown.totalAmount,
          eventId: opts?.eventIdOverride,
          simulateExpiredLock: opts?.simulateExpiredLock ?? false,
        }),
      });
      const data = await res.json();

      if (data.telemetry) {
        setTelemetry(data.telemetry);
        if (data.telemetry.baySeats?.length) setBaySeats(data.telemetry.baySeats);
      }

      if (!res.ok || !data.ok) {
        toast.error(data.error || 'Payment webhook verification failed.');
        return;
      }

      setActiveBooking((prev) =>
        prev
          ? {
              ...prev,
              pnr: data.pnr ?? prev.pnr,
              status: data.outcome === 'REFUND_INITIATED' ? 'REFUND_INITIATED' : 'CONFIRMED',
              lastEventId: data.eventId ?? prev.lastEventId,
              message: data.message,
            }
          : prev
      );

      if (data.deduplicated) {
        toast.info(data.message || 'Duplicate webhook safely deduplicated.');
      } else if (data.outcome === 'REFUND_INITIATED') {
        toast.warning(data.message || 'Lock expired — automatic refund initiated.');
      } else {
        toast.success(`PNR ${data.pnr} Confirmed via Instant UPI!`);
      }
    } catch {
      toast.error('Network error during UPI payment verification.');
    } finally {
      setIsPaying(false);
    }
  };

  // Combined 1-Click flow for "Pay via Instant UPI" CTA from Step 3
  const handlePrimaryPayClick = async () => {
    if (activeBooking && activeBooking.status === 'PENDING_LOCK') {
      await executeInstantUpiPayment();
      return;
    }
    await acquireBookingLock();
  };

  // 1-Tap Mobile Swipe-to-Pay: atomically locks berths AND captures Instant UPI webhook
  const handleMobileSwipePay = async () => {
    if (activeBooking && activeBooking.status === 'PENDING_LOCK') {
      await executeInstantUpiPayment();
      return;
    }
    const locked = await acquireBookingLock();
    if (locked) {
      await executeInstantUpiPayment({
        bookingIdOverride: locked.bookingId,
        lockTokenOverride: locked.lockToken,
      });
    }
  };

  const handleCancelPassenger = async (passengerId: string) => {
    try {
      const res = await fetch(`/api/passengers/${encodeURIComponent(passengerId)}/cancel`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || 'Cancellation failed.');
        return;
      }
      if (data.telemetry) {
        setTelemetry(data.telemetry);
        if (data.telemetry.baySeats?.length) setBaySeats(data.telemetry.baySeats);
      }
      setActiveBooking((prev) =>
        prev
          ? {
              ...prev,
              allocatedPassengers: prev.allocatedPassengers.map((p) =>
                p.id === passengerId ? { ...p, currentStatus: 'CAN' } : p
              ),
            }
          : prev
      );

      if (data.promotedPassenger) {
        toast.success(
          `Cancelled berth ${data.freedBerth?.coach}-${data.freedBerth?.berthNumber}. FIFO Auto-Promoted WL #${data.promotedPassenger.wlNumber} (${data.promotedPassenger.name}) → CNF!`
        );
      } else {
        toast.info(
          `Passenger cancelled and berth ${data.freedBerth?.coach}-${data.freedBerth?.berthNumber} released.`
        );
      }
    } catch {
      toast.error('Network error while cancelling passenger.');
    }
  };

  const handleResetBay = async () => {
    const res = await fetch('/api/bookings/telemetry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset' }),
    });
    const data = await res.json();
    if (data.telemetry) {
      setTelemetry(data.telemetry);
      setBaySeats(data.telemetry.baySeats);
    }
    setActiveBooking(null);
    setSelectedAssignments({ 25: 'p1', 31: 'p2' });
    setPassengers(SAVED_PASSENGERS);
    setCurrentStep(3);
    toast.info('Reset Bay 4 & FIFO queue to initial state.');
  };

  const availableSeatCount = useMemo(() => {
    const bayAvail = baySeats.filter((s) => s.status === 'AVAILABLE').length;
    const classAvail = trainInfo.classes.find((c) => c.code === classCode)?.count ?? 42;
    return Math.max(bayAvail, classAvail);
  }, [baySeats, trainInfo.classes, classCode]);

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col transition-colors duration-200 text-[var(--text-primary)]'
      )}
    >
      <Toaster richColors position="bottom-right" />

      <MobileTatkalCheckout
        isDark={isDark}
        trainInfo={trainInfo}
        classCode={classCode}
        availableCount={availableSeatCount}
        passengers={passengers}
        onTogglePassenger={togglePassenger}
        onOpenAddPassenger={() => setAddModalOpen(true)}
        onOpenTelemetry={() => setTelemetryOpen(true)}
        fareBreakdown={fareBreakdown}
        formatInr={formatInr}
        ttlSeconds={activeBooking?.ttlSeconds ?? 522}
        lockKey={activeBooking?.lockToken ?? 'mobile_prelock'}
        isLocking={isLocking}
        isPaying={isPaying}
        activeBooking={activeBooking}
        onSwipeComplete={handleMobileSwipePay}
      />

      <div className="hidden md:flex md:flex-col md:flex-1">
      <PremiumNavbar />

      {/* =====================================================================
          4-STEP PROGRESS STEPPER + TATKAL TELEMETRY SUB-BAR
         ===================================================================== */}
      <div
        className={cn(
          'sticky top-16 z-30 border-b py-3 backdrop-blur-xl transition-colors',
          isDark ? 'border-[#94C5FF]/15 bg-[#060D1F]/92' : 'border-[#DCE5F2] bg-white/92'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <ol className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 text-xs sm:text-[13px]">
            {BOOKING_STEPS.map((label, idx) => {
              const stepNo = idx + 1;
              const isActive = stepNo === currentStep;
              const isDone = stepNo < currentStep;

              return (
                <li key={label} className="flex items-center gap-1.5 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (stepNo === 3 || (stepNo === 4 && activeBooking)) {
                        setCurrentStep(stepNo);
                      }
                    }}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 transition-colors',
                      isActive
                        ? isDark
                          ? 'bg-[#F5C451]/15 border-[#F5C451]/50 text-[#FDE08D] font-bold'
                          : 'bg-[#E8F4F2] border-[#BBE2DC] text-[#0B2559] font-bold shadow-xs'
                        : isDone
                          ? isDark
                            ? 'border-transparent text-slate-300 font-medium'
                            : 'border-transparent text-[#435574] font-medium'
                          : isDark
                            ? 'border-transparent text-slate-500 font-medium'
                            : 'border-transparent text-slate-400 font-medium',
                      (stepNo === 3 || (stepNo === 4 && activeBooking)) && 'cursor-pointer'
                    )}
                  >
                    {isActive ? (
                      <CheckCircle2
                        size={14}
                        className={isDark ? 'text-[#F5C451]' : 'text-[#10B981]'}
                      />
                    ) : null}
                    <span>
                      {stepNo}. {label}
                    </span>
                  </button>

                  {idx < BOOKING_STEPS.length - 1 ? (
                    <ArrowRight
                      size={13}
                      className={isDark ? 'text-slate-600' : 'text-slate-300'}
                    />
                  ) : null}
                </li>
              );
            })}
          </ol>

          {/* Right: Live Tatkal Pill, Bell, FIFO Telemetry, eWallet */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className={cn(
                'hidden lg:inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums whitespace-nowrap shrink-0',
                isDark
                  ? 'border-[#F5C451]/40 bg-orange-500/15 text-[#FDE08D]'
                  : 'border-orange-200 bg-[#FFF7ED] text-[#EA580C]'
              )}
            >
              <Zap size={13} className="fill-[#EA580C] text-[#EA580C] shrink-0" />
              <span>
                Tatkal <span className="hidden 2xl:inline">Window </span>Active
              </span>
              <span className="opacity-50">•</span>
              <span className="font-mono font-bold">{liveTimeLabel}</span>
            </div>

            <button
              type="button"
              onClick={() => setTelemetryOpen(true)}
              aria-label="Open Live FIFO and Lock Telemetry Drawer"
              title="Open Live FIFO / Lock Telemetry Drawer"
              className={cn(
                'relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                isDark
                  ? 'border-[#94C5FF]/20 bg-[#0E1A33] text-[#F5C451] hover:border-[#F5C451]/60'
                  : 'border-[#DCE5F2] bg-white text-[#435574] hover:bg-[var(--bg-canvas)]'
              )}
            >
              <Bell size={14} />
              <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-[#EA580C] animate-pulse-dot" />
            </button>

            <button
              type="button"
              onClick={() => setTelemetryOpen(true)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0',
                isDark
                  ? 'border-[#94C5FF]/25 bg-[#0E1A33] text-[#F5C451] hover:bg-[#13254D]'
                  : 'border-[#DCE5F2] bg-white text-[#0B2559] hover:bg-[var(--bg-canvas)]'
              )}
            >
              <Activity size={13} className="text-emerald-500 shrink-0" />
              <span>FIFO Telemetry</span>
            </button>

            <Link
              href="/trips"
              title="Open My Trips & R-Wallet"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold tabular-nums whitespace-nowrap shrink-0 transition-colors',
                isDark
                  ? 'border-[#94C5FF]/20 bg-[#0E1A33] text-[#F8FAFC] hover:border-[#F5C451]/55'
                  : 'border-[#DCE5F2] bg-white text-[#0B2559] hover:border-[#C2D0E5]'
              )}
            >
              <Wallet size={13} className={cn('shrink-0', isDark ? 'text-[#F5C451]' : 'text-[#435574]')} />
              <span>₹{walletBalance.toLocaleString('en-IN')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* =====================================================================
          MAIN TWO-COLUMN WORKSPACE
         ===================================================================== */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-7 sm:py-8 flex-1">
        {/* Page Heading */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                  isDark
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                    : 'border-emerald-200 bg-emerald-50 text-[#059669]'
                )}
              >
                <ShieldCheck size={12} aria-hidden="true" />
                <span>{t.guestPreviewBadge}</span>
              </span>
            </div>
            <h1
              className={cn(
                'text-2xl sm:text-[28px] font-extrabold tracking-tight',
                isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
              )}
            >
              Passenger Details &amp; Seat Preference
            </h1>
            <p className={cn('mt-1 text-sm', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
              Confirm traveler information and pick coach berths for Tatkal Booking
            </p>
          </div>

          {activeBooking ? (
            <button
              type="button"
              onClick={() => setTelemetryOpen(true)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer',
                isDark
                  ? 'border-[#F5C451]/40 bg-[#0E1A33] text-[#F5C451]'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              )}
            >
              <ShieldCheck size={15} className="text-emerald-500" />
              <span>
                Active PNR: <span className="font-mono">{activeBooking.pnr}</span> ({activeBooking.status})
              </span>
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (Cards 1, 2, 3 OR Step 4 Confirmed Ticket & Payment Panel) */}
          <div className="lg:col-span-8 space-y-6">
            {currentStep === 3 ? (
              <>
                {/* CARD 1: Quick-Select Saved Passengers (1-Click Tatkal) */}
                <section
                  aria-labelledby="saved-pax-heading"
                  className={cn(
                    'rounded-2xl border p-5 sm:p-6 transition-colors',
                    isDark
                      ? 'bg-[#0E1A33]/88 backdrop-blur-xl border-[#94C5FF]/16 shadow-[var(--shadow-card)]'
                      : 'bg-white border-[#DCE5F2] shadow-[var(--shadow-card)]'
                  )}
                >
                  <h2
                    id="saved-pax-heading"
                    className={cn(
                      'text-[17px] font-bold tracking-tight mb-3',
                      isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
                    )}
                  >
                    Quick-Select Saved Passengers (1-Click Tatkal)
                  </h2>

                  {/* 1-Tap Saved Master List Pill Bar */}
                  <div
                    role="group"
                    aria-label="1-Tap Saved Master List"
                    className={cn(
                      'mb-4 rounded-xl border px-3 py-2.5 flex flex-wrap items-center gap-2',
                      isDark
                        ? 'bg-[#060D1F]/65 border-[#94C5FF]/16'
                        : 'bg-[#F4F7FC] border-[#DCE5F2]'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider shrink-0',
                        isDark ? 'text-[#F5C451]' : 'text-[#EA580C]'
                      )}
                    >
                      <Zap size={12} className="fill-current" aria-hidden="true" />
                      {t.masterListLabel}
                    </span>

                    <button
                      type="button"
                      onClick={() => applyMasterPreset('rohan')}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition-colors cursor-pointer',
                        passengers.some((p) => p.id === 'master_rohan_sharma' && p.selected)
                          ? isDark
                            ? 'border-[#F5C451] bg-[#F5C451]/15 text-[#F5C451]'
                            : 'border-[#1D5BFF] bg-[#1D5BFF] text-white'
                          : isDark
                            ? 'border-slate-700 bg-[#0E1A33] text-slate-200 hover:border-[#F5C451]/50'
                            : 'border-[#DCE5F2] bg-white text-[#0B2559] hover:border-[#1D5BFF]'
                      )}
                    >
                      <span>Rohan Sharma (M, 28, LB)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => applyMasterPreset('priya')}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition-colors cursor-pointer',
                        passengers.some((p) => p.id === 'master_priya_sharma' && p.selected)
                          ? isDark
                            ? 'border-[#F5C451] bg-[#F5C451]/15 text-[#F5C451]'
                            : 'border-[#1D5BFF] bg-[#1D5BFF] text-white'
                          : isDark
                            ? 'border-slate-700 bg-[#0E1A33] text-slate-200 hover:border-[#F5C451]/50'
                            : 'border-[#DCE5F2] bg-white text-[#0B2559] hover:border-[#1D5BFF]'
                      )}
                    >
                      <span>Priya Sharma (F, 26, UB)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => applyMasterPreset('family')}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors cursor-pointer',
                        isDark
                          ? 'border-[#F5C451]/45 bg-[#F5C451]/12 text-[#F5C451] hover:bg-[#F5C451]/20'
                          : 'border-[#EA580C]/40 bg-orange-50 text-[#EA580C] hover:bg-orange-100/80'
                      )}
                    >
                      <UserPlus size={12} aria-hidden="true" />
                      <span>{t.addFamilyPair}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
                    {passengers.map((p) => {
                      const isSelected = Boolean(p.selected);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => togglePassenger(p.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            'relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer min-h-[104px]',
                            isSelected
                              ? isDark
                                ? 'border-2 border-[#F5C451] bg-[#13254D]/90 shadow-[0_6px_18px_rgba(245,196,81,0.16)]'
                                : 'border-2 border-[#0B2559] bg-white shadow-sm'
                              : isDark
                                ? 'border-slate-700/80 bg-[#060D1F]/60 hover:border-[#F5C451]/45'
                                : 'border-[#DCE5F2] bg-white hover:border-[#C2D0E5]'
                          )}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <span
                                className={cn(
                                  'text-[13px] font-bold leading-snug',
                                  isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
                                )}
                              >
                                {p.name}
                              </span>

                              {isSelected ? (
                                <span
                                  className={cn(
                                    'flex h-4 w-4 shrink-0 items-center justify-center rounded-full',
                                    isDark ? 'bg-emerald-500 text-white' : 'bg-[#0F766E] text-white'
                                  )}
                                >
                                  <Check size={11} strokeWidth={3} />
                                </span>
                              ) : (
                                <span
                                  className={cn(
                                    'h-4 w-4 shrink-0 rounded-full border',
                                    isDark ? 'border-slate-600' : 'border-slate-300'
                                  )}
                                />
                              )}
                            </div>

                            <p
                              className={cn(
                                'mt-0.5 text-[11px] font-medium',
                                isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'
                              )}
                            >
                              {p.age} {p.gender} • {p.relation ?? 'Traveler'}
                            </p>
                          </div>

                          <div className="mt-2.5 flex flex-wrap gap-1">
                            <span
                              className={cn(
                                'inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-semibold',
                                isDark
                                  ? 'border-slate-700 bg-[#060D1F]/80 text-slate-300'
                                  : 'border-[#DCE5F2] bg-[var(--bg-canvas)] text-[#435574]'
                              )}
                            >
                              {p.berthPreference}
                            </span>

                            {(p.tags ?? []).map((tag) => (
                              <span
                                key={tag}
                                className={cn(
                                  'inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-semibold',
                                  isDark
                                    ? 'border-[#F5C451]/35 bg-[#F5C451]/10 text-[#F5C451]'
                                    : 'border-teal-200 bg-[#E6F7F4] text-[#0E746B]'
                                )}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </button>
                      );
                    })}

                    {/* Dashed + Add New Passenger Card */}
                    <button
                      type="button"
                      onClick={() => setAddModalOpen(true)}
                      className={cn(
                        'flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed p-3.5 text-center transition-colors cursor-pointer min-h-[104px]',
                        isDark
                          ? 'border-slate-700 bg-[#060D1F]/40 text-slate-300 hover:border-[#F5C451]/60 hover:text-[#F5C451]'
                          : 'border-[#C2D0E5] bg-[var(--bg-canvas)]/50 text-[#435574] hover:border-[#0B2559] hover:text-[#0B2559]'
                      )}
                    >
                      <UserPlus size={18} />
                      <span className="text-xs font-bold">+ Add New Passenger</span>
                    </button>
                  </div>

                  {/* Selected Count Pill */}
                  <div className="mt-4">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
                        isDark
                          ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                          : 'border-emerald-200 bg-[#ECFDF5] text-[#065F46]'
                      )}
                    >
                      <CheckCircle2 size={14} className="text-emerald-500" />
                      <span>
                        {selectedPassengers.length}{' '}
                        {selectedPassengers.length === 1 ? 'Passenger' : 'Passengers'} selected for
                        fast auto-fill booking
                      </span>
                    </span>
                  </div>
                </section>

                {/* CARD 2: Interactive Coach Berth Selector */}
                <CoachBerthSelector
                  coach="B4"
                  classCode={classCode}
                  baySeats={baySeats}
                  selectedAssignments={selectedAssignments}
                  passengerNamesById={passengerNamesById}
                  selectedPassengerCount={selectedPassengers.length}
                  onSeatTogether={handleSeatTogether}
                  onToggleBerth={handleToggleBerth}
                  isDark={isDark}
                />

                {/* CARD 3: Preferences & Contact */}
                <section
                  aria-labelledby="prefs-heading"
                  className={cn(
                    'rounded-2xl border p-5 sm:p-6 transition-colors',
                    isDark
                      ? 'bg-[#0E1A33]/88 backdrop-blur-xl border-[#94C5FF]/16 shadow-[var(--shadow-card)]'
                      : 'bg-white border-[#DCE5F2] shadow-[var(--shadow-card)]'
                  )}
                >
                  <h2
                    id="prefs-heading"
                    className={cn(
                      'text-[17px] font-bold tracking-tight mb-4',
                      isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
                    )}
                  >
                    Preferences &amp; Contact
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6 items-center">
                    {/* Auto-Upgradation Toggle */}
                    <label className="flex items-center gap-3 cursor-pointer select-none">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={autoUpgrade}
                        onClick={() => setAutoUpgrade((v) => !v)}
                        className={cn(
                          'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors cursor-pointer',
                          autoUpgrade
                            ? isDark
                              ? 'bg-[#F5C451]'
                              : 'bg-[#0F766E]'
                            : isDark
                              ? 'bg-slate-700'
                              : 'bg-slate-300'
                        )}
                      >
                        <span
                          className={cn(
                            'pointer-events-none block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200',
                            autoUpgrade ? 'translate-x-4' : 'translate-x-0',
                            isDark && autoUpgrade && 'bg-[#060D1F]'
                          )}
                        />
                      </button>
                      <span className={cn('text-sm font-medium', isDark ? 'text-slate-200' : 'text-[#435574]')}>
                        Consider for Auto-Upgradation
                      </span>
                    </label>

                    {/* Book only if lower berths allotted */}
                    <label className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={lowerBerthOnly}
                        onChange={(e) => setLowerBerthOnly(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 accent-[#0B2559] dark:accent-[#F5C451]"
                      />
                      <span className={cn('text-sm font-medium', isDark ? 'text-slate-200' : 'text-[#435574]')}>
                        Book only if lower berths are allotted
                      </span>
                    </label>

                    {/* Travel Insurance — NEVER PRE-CHECKED */}
                    <label className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={insuranceOpted}
                        onChange={(e) => setInsuranceOpted(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 accent-[#0B2559] dark:accent-[#F5C451]"
                      />
                      <span className={cn('text-sm font-medium', isDark ? 'text-slate-200' : 'text-[#435574]')}>
                        Add Travel Insurance (₹0.35/pax) • Cover up to ₹10 Lakhs
                      </span>
                    </label>

                    {/* Editable Mobile & Email */}
                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px]">
                      {editingContact ? (
                        <div className="flex flex-wrap items-center gap-2 w-full">
                          <input
                            type="tel"
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value)}
                            aria-label="Mobile number"
                            className={cn(
                              'w-36 rounded-lg border px-2.5 py-1.5 text-xs font-mono outline-none',
                              isDark
                                ? 'bg-[#060D1F] border-[#94C5FF]/25 text-white'
                                : 'bg-white border-[#C2D0E5] text-[var(--text-primary)]'
                            )}
                          />
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            aria-label="Email address"
                            className={cn(
                              'flex-1 min-w-[160px] rounded-lg border px-2.5 py-1.5 text-xs outline-none',
                              isDark
                                ? 'bg-[#060D1F] border-[#94C5FF]/25 text-white'
                                : 'bg-white border-[#C2D0E5] text-[var(--text-primary)]'
                            )}
                          />
                          <button
                            type="button"
                            onClick={() => setEditingContact(false)}
                            className={cn(
                              'rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer',
                              isDark ? 'gold-gradient-btn' : 'navy-btn'
                            )}
                          >
                            Done
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className={isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'}>
                            <strong className={isDark ? 'text-slate-200' : 'text-[var(--text-primary)]'}>
                              Mobile:
                            </strong>{' '}
                            <span className="tabular-nums">{mobile}</span>
                          </span>
                          <span className="opacity-40">•</span>
                          <span className={isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'}>
                            <strong className={isDark ? 'text-slate-200' : 'text-[var(--text-primary)]'}>
                              Email:
                            </strong>{' '}
                            {email}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingContact(true)}
                            aria-label="Edit mobile and email"
                            className={cn(
                              'inline-flex items-center gap-1 rounded-md p-1 transition-colors cursor-pointer',
                              isDark
                                ? 'text-[#F5C451] hover:bg-white/5'
                                : 'text-slate-500 hover:text-[#0B2559] hover:bg-slate-100'
                            )}
                          >
                            <Pencil size={13} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </section>
              </>
            ) : (
              /* STEP 4: Review, Atomic Lock Status & Instant UPI Payment Confirmation */
              <section
                className={cn(
                  'rounded-2xl border p-6 space-y-5',
                  isDark
                    ? 'bg-[#0E1A33]/88 backdrop-blur-xl border-[#94C5FF]/20 shadow-[var(--shadow-card)]'
                    : 'bg-white border-[#DCE5F2] shadow-[var(--shadow-card)]'
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCE5F2] dark:border-[#94C5FF]/15">
                  <div>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider',
                        activeBooking?.status === 'CONFIRMED'
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : activeBooking?.status === 'REFUND_INITIATED'
                            ? 'bg-orange-500/15 text-[#EA580C]'
                            : 'bg-blue-500/15 text-[#1D5BFF] dark:text-[#38BDF8]'
                      )}
                    >
                      {activeBooking?.status === 'CONFIRMED'
                        ? 'PNR Confirmed · Payment Verified'
                        : activeBooking?.status === 'REFUND_INITIATED'
                          ? 'Auto-Refund Initiated · Lock Expired'
                          : '8-Min Seat Lock Acquired · Ready for UPI Capture'}
                    </span>
                    <h2 className="mt-2 text-xl font-extrabold tracking-tight">
                      PNR:{' '}
                      <span className="font-mono text-[#1D5BFF] dark:text-[#F5C451]">
                        {activeBooking?.pnr}
                      </span>
                    </h2>
                    <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                      Lock Token: <span className="font-mono">{activeBooking?.lockToken}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className={cn(
                      'rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer',
                      isDark
                        ? 'border-slate-700 text-slate-300 hover:bg-white/5'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    ← Back to Berths
                  </button>
                </div>

                {/* Passenger-Level Allocation Table */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Atomic Berth Allocation (FOR UPDATE SKIP LOCKED)
                  </h3>
                  {(activeBooking?.allocatedPassengers ?? []).map((pax) => (
                    <div
                      key={pax.id}
                      className={cn(
                        'flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm',
                        isDark ? 'border-slate-700/80 bg-[#0B1120]/60' : 'border-slate-200 bg-slate-50/70'
                      )}
                    >
                      <div>
                        <p className="font-bold">
                          {pax.name}{' '}
                          <span className="text-xs font-normal opacity-70">
                            ({pax.age} {pax.gender})
                          </span>
                        </p>
                        <p className="text-xs font-mono opacity-80 mt-0.5">
                          {pax.currentStatus === 'CAN'
                            ? 'CANCELLED'
                            : pax.coach && pax.berthNumber
                              ? `CNF • Coach ${pax.coach} • Berth ${pax.berthNumber} (${pax.berthType})`
                              : `WL #${pax.wlNumber}`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                            pax.currentStatus === 'CNF'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : pax.currentStatus === 'CAN'
                                ? 'bg-slate-500/20 text-slate-400'
                                : 'bg-rose-500/15 text-rose-500'
                          )}
                        >
                          {pax.currentStatus}
                        </span>

                        {activeBooking?.status === 'CONFIRMED' && pax.currentStatus === 'CNF' && (
                          <button
                            type="button"
                            onClick={() => void handleCancelPassenger(pax.id)}
                            className={cn(
                              'rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer',
                              isDark
                                ? 'border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                                : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                            )}
                          >
                            Cancel Pax (Test FIFO WL)
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Payment / Webhook Action Bar */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {activeBooking?.status === 'PENDING_LOCK' && (
                    <>
                      <button
                        type="button"
                        disabled={isPaying}
                        onClick={() => void executeInstantUpiPayment()}
                        className={cn(
                          'inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold cursor-pointer disabled:opacity-60',
                          isDark ? 'gold-gradient-btn' : 'navy-btn'
                        )}
                      >
                        <Zap size={15} />
                        <span>
                          {isPaying
                            ? 'Verifying Signed UPI Webhook...'
                            : `Authorize & Capture ${formatInr(fareBreakdown.totalAmount)} UPI`}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={isPaying}
                        onClick={() => void executeInstantUpiPayment({ simulateExpiredLock: true })}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-xl border px-4 py-3 text-xs font-bold cursor-pointer',
                          isDark
                            ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                            : 'border-amber-300 bg-amber-50 text-amber-800'
                        )}
                      >
                        <ShieldAlert size={14} />
                        <span>Test Expired-Lock Auto-Refund</span>
                      </button>
                    </>
                  )}

                  {activeBooking?.status === 'CONFIRMED' && (
                    <>
                      <Link
                        href={`/pnr-command/${activeBooking.pnr}`}
                        className={cn(
                          'inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold',
                          isDark ? 'gold-gradient-btn' : 'navy-btn'
                        )}
                      >
                        <span>Open PNR Command Center</span>
                        <ExternalLink size={14} />
                      </Link>

                      <button
                        type="button"
                        onClick={() => setTelemetryOpen(true)}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-xl border px-4 py-3 text-xs font-bold cursor-pointer',
                          isDark
                            ? 'border-[#F5C451]/35 text-[#F5C451] hover:bg-white/5'
                            : 'border-[#DCE5F2] bg-[var(--bg-canvas)] text-[#0B2559] hover:bg-slate-100'
                        )}
                      >
                        <Activity size={14} />
                        <span>Inspect Lock &amp; FIFO Telemetry</span>
                      </button>
                    </>
                  )}

                  {activeBooking?.status === 'REFUND_INITIATED' && (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-semibold text-[#EA580C]">
                        {activeBooking.message}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveBooking(null);
                          setCurrentStep(3);
                        }}
                        className={cn(
                          'rounded-xl px-4 py-2 text-xs font-bold cursor-pointer',
                          isDark ? 'gold-gradient-btn' : 'navy-btn'
                        )}
                      >
                        Start Fresh Booking
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT COLUMN: Sticky Trip Summary Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div
              className={cn(
                'rounded-2xl border p-5 sm:p-6 transition-colors',
                isDark
                  ? 'bg-[#0E1A33]/90 backdrop-blur-xl border-[#94C5FF]/20 shadow-[0_12px_40px_rgba(0,0,0,0.55)]'
                  : 'bg-white border-[#DCE5F2] shadow-[var(--shadow-card)]'
              )}
            >
              <h2
                className={cn(
                  'text-lg font-extrabold tracking-tight mb-3',
                  isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
                )}
              >
                Trip Summary
              </h2>

              {/* Train Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p
                    className={cn(
                      'text-sm font-extrabold tracking-tight tabular-nums',
                      isDark ? 'text-[#F8FAFC]' : 'text-[var(--text-primary)]'
                    )}
                  >
                    {trainInfo.number} • {trainInfo.name}
                  </p>
                  <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
                    {trainInfo.type} • AC {classCode === '2A' ? '2 Tier' : '3 Tier'} ({classCode}) •{' '}
                    {quotaLabel} Quota
                  </p>
                </div>
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                    isDark
                      ? 'border-[#F5C451]/25 bg-[#060D1F] text-[#F5C451]'
                      : 'border-[#DCE5F2] bg-[var(--bg-canvas)] text-[#0B2559]'
                  )}
                >
                  <TrainIcon size={16} />
                </span>
              </div>

              {/* Timeline */}
              <div className="mt-4 flex items-center justify-between gap-2">
                <div>
                  <p className={cn('text-base font-extrabold tabular-nums', isDark ? 'text-white' : 'text-[var(--text-primary)]')}>
                    {trainInfo.departureTime}
                  </p>
                  <p className={cn('text-[11px] font-medium', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
                    {fromStation?.city ?? trainInfo.departureStationName} ({fromCode})
                  </p>
                </div>

                <div className="flex-1 flex flex-col items-center px-2">
                  <span className={cn('text-[11px] font-medium tabular-nums mb-1', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
                    {trainInfo.duration}
                  </span>
                  <div className="flex w-full items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                    <span className={cn('h-px flex-1', isDark ? 'bg-[#F5C451]/30' : 'bg-[#DCE5F2]')} />
                    <span className={cn('h-1.5 w-1.5 rounded-full', isDark ? 'bg-[#F5C451]' : 'bg-[#0B2559]')} />
                  </div>
                </div>

                <div className="text-right">
                  <p className={cn('text-base font-extrabold tabular-nums', isDark ? 'text-white' : 'text-[var(--text-primary)]')}>
                    {trainInfo.arrivalTime}
                  </p>
                  <p className={cn('text-[11px] font-medium', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
                    {toStation?.city ?? trainInfo.arrivalStationName} ({toCode})
                  </p>
                </div>
              </div>

              <p className={cn('mt-3 mb-4 text-xs font-medium', isDark ? 'text-slate-400' : 'text-[var(--text-muted)]')}>
                {formatJourneyDateLabel(journeyDate)} • Platform 3 • Run Status:{' '}
                <span className="font-bold text-emerald-600 dark:text-emerald-400">On Time</span>
              </p>

              {/* Warm Golden-Hour Train Window Banner */}
              <GoldenHourWindowBanner isDark={isDark} />

              {/* Transparent Itemized Fare Breakdown */}
              <div className="space-y-2 text-xs sm:text-[13px] mb-4">
                <div className="flex items-center justify-between">
                  <span className={isDark ? 'text-slate-300' : 'text-[var(--text-secondary)]'}>
                    Base Fare ({fareBreakdown.paxCount}{' '}
                    {fareBreakdown.paxCount === 1 ? 'Adult' : 'Adults'})
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatInr(fareBreakdown.baseFare)}
                  </span>
                </div>

                {fareBreakdown.tatkalCharges > 0 && (
                  <div className="flex items-center justify-between">
                    <span className={isDark ? 'text-slate-300' : 'text-[var(--text-secondary)]'}>
                      Tatkal Charges
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatInr(fareBreakdown.tatkalCharges)}
                    </span>
                  </div>
                )}

                {fareBreakdown.cateringCharges > 0 && (
                  <div className="flex items-center justify-between">
                    <span className={isDark ? 'text-slate-300' : 'text-[var(--text-secondary)]'}>
                      Catering Charges (Opted)
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatInr(fareBreakdown.cateringCharges)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className={isDark ? 'text-slate-300' : 'text-[var(--text-secondary)]'}>
                    Bharat Rail Convenience Fee &amp; GST
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatInr(fareBreakdown.convenienceFeeGst)}
                  </span>
                </div>

                {insuranceOpted && (
                  <div className="flex items-center justify-between">
                    <span className={isDark ? 'text-slate-300' : 'text-[var(--text-secondary)]'}>
                      Travel Insurance ({fareBreakdown.paxCount} × ₹0.35)
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatInr(fareBreakdown.insuranceCharges)}
                    </span>
                  </div>
                )}

                <div
                  className={cn(
                    'pt-3 mt-2 border-t flex items-baseline justify-between',
                    isDark ? 'border-[#94C5FF]/20' : 'border-[#DCE5F2]'
                  )}
                >
                  <div>
                    <span className="text-sm font-bold">Total Amount</span>
                    <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      No hidden charges • Inclusive of GST
                    </p>
                  </div>
                  <span
                    className={cn(
                      'text-2xl font-extrabold tabular-nums tracking-tight',
                      isDark ? 'text-[#F5C451]' : 'text-[#0B2559]'
                    )}
                  >
                    {formatInr(fareBreakdown.totalAmount)}
                  </span>
                </div>
              </div>

              {/* Primary Pay CTA Button */}
              <button
                type="button"
                disabled={isLocking || isPaying || activeBooking?.status === 'CONFIRMED'}
                onClick={() => void handlePrimaryPayClick()}
                className={cn(
                  'w-full rounded-xl px-4 py-3.5 text-sm font-bold flex items-center justify-between gap-3 cursor-pointer disabled:opacity-60',
                  isDark
                    ? 'gold-gradient-btn'
                    : quotaLabel.toLowerCase().includes('tatkal')
                      ? 'saffron-tatkal-btn'
                      : 'navy-btn'
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <Zap size={16} className="fill-current" />
                  <span>
                    {activeBooking?.status === 'CONFIRMED'
                      ? `Confirmed • PNR ${activeBooking.pnr}`
                      : isLocking
                        ? 'Locking Seats (SKIP LOCKED)...'
                        : isPaying
                          ? 'Verifying Instant UPI...'
                          : activeBooking?.status === 'PENDING_LOCK'
                            ? `Confirm ${formatInr(fareBreakdown.totalAmount)} Instant UPI`
                            : `Pay ${formatInr(fareBreakdown.totalAmount)} via Instant UPI`}
                  </span>
                </span>

                <span className="flex items-center gap-1 shrink-0">
                  <span className="rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-extrabold text-[#0B2559]">
                    UPI
                  </span>
                  <span className="rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-extrabold text-[#1D5BFF]">
                    GPay
                  </span>
                  <span className="rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-extrabold text-[#6D28D9]">
                    Pe
                  </span>
                </span>
              </button>

              {/* Live CountdownTimer Pill */}
              <div className="mt-3 flex justify-center">
                <div
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs',
                    isDark
                      ? 'border-[#F5C451]/35 bg-orange-500/10 text-[#FDE08D]'
                      : 'border-orange-200 bg-[#FFF7ED] text-[#EA580C]'
                  )}
                >
                  <Clock size={13} className="text-[#EA580C] dark:text-[#F5C451]" />
                  <span>Tatkal session expires in</span>
                  <CountdownTimer
                    key={activeBooking?.lockToken ?? 'prelock'}
                    initialSeconds={activeBooking?.ttlSeconds ?? 462}
                    className="font-mono font-bold"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handlePrimaryPayClick()}
                className={cn(
                  'mt-3 w-full text-center text-xs font-medium hover:underline cursor-pointer',
                  isDark ? 'text-slate-400 hover:text-[#F5C451]' : 'text-[var(--text-muted)] hover:text-[#0B2559]'
                )}
              >
                Pay via Net Banking, Debit/Credit Card, or Wallets →
              </button>
            </div>
          </aside>
        </div>
      </div>
      </div>

      {/* Add Passenger Modal */}
      <AddPassengerModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={handleAddPassenger}
        isDark={isDark}
      />

      {/* Upgrade 2: Live FIFO/Lock Telemetry Drawer */}
      <TelemetryDrawer
        open={telemetryOpen}
        onClose={() => setTelemetryOpen(false)}
        telemetry={telemetry}
        activeBookingId={activeBooking?.bookingId ?? null}
        activeLockToken={activeBooking?.lockToken ?? null}
        onRefreshTelemetry={fetchTelemetry}
        onSimulateExpiredRefund={async () => {
          if (!activeBooking) return;
          await executeInstantUpiPayment({ simulateExpiredLock: true });
        }}
        onReplayDuplicateWebhook={async () => {
          const lastEv = telemetry?.webhookEvents[0];
          if (!lastEv || !lastEv.bookingId) return;
          const matchingBkg = telemetry?.activeBookings.find((b) => b.id === lastEv.bookingId);
          await executeInstantUpiPayment({
            eventIdOverride: lastEv.eventId,
            bookingIdOverride: lastEv.bookingId,
            lockTokenOverride: matchingBkg?.lockToken ?? activeBooking?.lockToken ?? 'replay_lck',
          });
        }}
        onCancelPassenger={handleCancelPassenger}
        onResetBay={handleResetBay}
        isDark={isDark}
      />
    </div>
  );
}

function BookingPageSkeleton() {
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
            <div className="skeleton-shimmer h-8 w-24 rounded-full" />
            <div className="skeleton-shimmer h-8 w-8 rounded-full" />
          </div>
        </div>
      </header>

      {/* Stepper Sub-Bar Skeleton */}
      <div className="border-b border-[var(--border-card)] bg-[var(--bg-surface)] py-3">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="skeleton-shimmer h-7 w-32 rounded-full" />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="skeleton-shimmer h-7 w-36 rounded-full" />
            <div className="skeleton-shimmer h-7 w-24 rounded-full" />
          </div>
        </div>
      </div>

      {/* Main Two-Column Workspace Skeleton */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-7 sm:py-8 flex-1">
        <div className="mb-6 space-y-2">
          <div className="skeleton-shimmer h-8 w-80 rounded-lg" />
          <div className="skeleton-shimmer h-4 w-96 max-w-full rounded" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            {/* Saved Passengers Card Skeleton */}
            <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
              <div className="skeleton-shimmer h-5 w-72 rounded" />
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="skeleton-shimmer h-[104px] rounded-xl" />
                ))}
              </div>
              <div className="skeleton-shimmer h-7 w-64 rounded-full" />
            </div>

            {/* Coach Berth Selector Card Skeleton */}
            <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="skeleton-shimmer h-5 w-60 rounded" />
                  <div className="skeleton-shimmer h-3.5 w-48 rounded" />
                </div>
                <div className="skeleton-shimmer h-7 w-44 rounded-full" />
              </div>
              <div className="skeleton-shimmer h-8 w-full rounded-xl" />
              <div className="skeleton-shimmer h-56 w-full rounded-2xl" />
            </div>

            {/* Preferences Card Skeleton */}
            <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
              <div className="skeleton-shimmer h-5 w-48 rounded" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="skeleton-shimmer h-6 w-56 rounded" />
                <div className="skeleton-shimmer h-6 w-60 rounded" />
                <div className="skeleton-shimmer h-6 w-64 rounded" />
                <div className="skeleton-shimmer h-6 w-52 rounded" />
              </div>
            </div>
          </div>

          {/* Sticky Trip Summary Card Skeleton */}
          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
              <div className="skeleton-shimmer h-6 w-32 rounded" />
              <div className="flex items-center justify-between">
                <div className="space-y-1.5">
                  <div className="skeleton-shimmer h-4 w-44 rounded" />
                  <div className="skeleton-shimmer h-3.5 w-52 rounded" />
                </div>
                <div className="skeleton-shimmer h-8 w-8 rounded-lg" />
              </div>
              <div className="skeleton-shimmer h-14 w-full rounded-xl" />
              <div className="skeleton-shimmer h-16 w-full rounded-xl" />
              <div className="space-y-2.5 pt-2">
                <div className="skeleton-shimmer h-4 w-full rounded" />
                <div className="skeleton-shimmer h-4 w-full rounded" />
                <div className="skeleton-shimmer h-4 w-full rounded" />
              </div>
              <div className="skeleton-shimmer h-12 w-full rounded-xl" />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<BookingPageSkeleton />}>
      <BookingPageContent />
    </Suspense>
  );
}
