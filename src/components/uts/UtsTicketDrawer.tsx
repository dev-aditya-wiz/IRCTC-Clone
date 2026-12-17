'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  MapPin,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';

import { STATIONS } from '@/lib/mock-data';
import { useTheme } from '@/context/ThemeContext';
import { useWallet } from '@/context/WalletContext';
import { cn } from '@/lib/utils';

export type UtsTicketKind = 'PLATFORM' | 'UNRESERVED';

interface IssuedUtsTicket {
  ticketId: string;
  kind: UtsTicketKind;
  stationCode: string;
  stationName: string;
  destinationCode?: string;
  destinationName?: string;
  passengers: number;
  baseFare: number;
  discountAmount: number;
  finalFare: number;
  usedRWallet: boolean;
  issuedAt: string;
  validTill: string;
  qrPayload: string;
}

interface UtsTicketDrawerProps {
  open: boolean;
  onClose: () => void;
  defaultStationCode?: string;
}

const UNRESERVED_FARE_MATRIX: Record<string, number> = {
  'NDLS-AGC': 85,
  'NDLS-KOTA': 155,
  'NDLS-RTM': 210,
  'NDLS-BRC': 265,
  'NDLS-ST': 295,
  'NDLS-ADI': 260,
  'NDLS-MMCT': 345,
  'MMCT-ST': 100,
  'MMCT-BRC': 135,
  'MMCT-ADI': 165,
  'ST-BRC': 60,
  'ST-ADI': 95,
  'ADI-BRC': 50,
};

function computeUnreservedUnitFare(fromCode: string, toCode: string): number {
  if (fromCode === toCode) return 45;
  const direct = UNRESERVED_FARE_MATRIX[`${fromCode}-${toCode}`];
  if (direct) return direct;
  const reverse = UNRESERVED_FARE_MATRIX[`${toCode}-${fromCode}`];
  if (reverse) return reverse;
  return 95;
}

export function UtsTicketDrawer({
  open,
  onClose,
  defaultStationCode = 'NDLS',
}: UtsTicketDrawerProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { balance, payWithWallet } = useWallet();

  const [stationCode, setStationCode] = useState<string>(defaultStationCode);
  const [destinationCode, setDestinationCode] = useState<string>(
    defaultStationCode === 'MMCT' ? 'ST' : 'AGC'
  );
  const [ticketKind, setTicketKind] = useState<UtsTicketKind>('PLATFORM');
  const [passengers, setPassengers] = useState<number>(1);
  const [useRWalletDiscount, setUseRWalletDiscount] = useState<boolean>(true);
  const [issuedPass, setIssuedPass] = useState<IssuedUtsTicket | null>(null);

  useEffect(() => {
    if (!open) return;
    setStationCode(defaultStationCode);
    if (defaultStationCode === destinationCode) {
      const fallback = STATIONS.find((s) => s.code !== defaultStationCode)?.code ?? 'MMCT';
      setDestinationCode(fallback);
    }
  }, [open, defaultStationCode, destinationCode]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const originStation = useMemo(
    () => STATIONS.find((s) => s.code === stationCode) ?? STATIONS[0],
    [stationCode]
  );

  const destinationStation = useMemo(
    () =>
      STATIONS.find((s) => s.code === destinationCode && s.code !== stationCode) ??
      STATIONS.find((s) => s.code !== stationCode) ??
      STATIONS[1],
    [destinationCode, stationCode]
  );

  const unitFare = useMemo(() => {
    if (ticketKind === 'PLATFORM') return 10;
    return computeUnreservedUnitFare(originStation.code, destinationStation.code);
  }, [ticketKind, originStation.code, destinationStation.code]);

  const baseFare = unitFare * passengers;
  const discountAmount = useRWalletDiscount ? Math.max(1, Math.round(baseFare * 0.03)) : 0;
  const finalFare = Math.max(1, baseFare - discountAmount);
  const insufficientWallet = useRWalletDiscount && balance < finalFare;

  const handleIssuePass = (e: React.FormEvent) => {
    e.preventDefault();

    const ticketId = `UTS-${Math.floor(100000 + Math.random() * 899999)}`;
    const now = new Date();
    const validUntil = new Date(
      now.getTime() + (ticketKind === 'PLATFORM' ? 2 : 3) * 60 * 60 * 1000
    );

    const formatClock = (d: Date) =>
      d.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });

    if (useRWalletDiscount) {
      const routeTitle =
        ticketKind === 'PLATFORM'
          ? `UTS Platform Ticket · ${originStation.code}`
          : `Unreserved UTS · ${originStation.code} → ${destinationStation.code}`;
      const sub = `${passengers} ${passengers === 1 ? 'Passenger' : 'Passengers'} · 3% R-Wallet Rebate`;
      const result = payWithWallet(finalFare, routeTitle, sub, ticketId);
      if (!result.ok) {
        toast.error('Insufficient R-Wallet balance', {
          description: result.error,
        });
        return;
      }
    }

    const qrPayload = JSON.stringify({
      v: 'CRIS-UTS-QR-v1',
      id: ticketId,
      type: ticketKind === 'PLATFORM' ? 'PLATFORM_TICKET' : 'UNRESERVED_II',
      stn: originStation.code,
      dst: ticketKind === 'UNRESERVED' ? destinationStation.code : originStation.code,
      pax: passengers,
      fare: finalFare,
      rwallet: useRWalletDiscount,
      issued: now.toISOString(),
    });

    setIssuedPass({
      ticketId,
      kind: ticketKind,
      stationCode: originStation.code,
      stationName: originStation.city,
      destinationCode: ticketKind === 'UNRESERVED' ? destinationStation.code : undefined,
      destinationName: ticketKind === 'UNRESERVED' ? destinationStation.city : undefined,
      passengers,
      baseFare,
      discountAmount,
      finalFare,
      usedRWallet: useRWalletDiscount,
      issuedAt: formatClock(now),
      validTill: formatClock(validUntil),
      qrPayload,
    });

    toast.success(`UTS QR Pass Issued · ${ticketId}`, {
      description:
        ticketKind === 'PLATFORM'
          ? `${originStation.city} (${originStation.code}) Platform Pass · ₹${finalFare} paid`
          : `${originStation.code} → ${destinationStation.code} Unreserved · ₹${finalFare} paid`,
    });
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="uts-drawer-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'relative h-full w-full max-w-md border-l shadow-2xl flex flex-col overflow-hidden transition-colors',
          isDark
            ? 'bg-[#0B1120] border-[#E8C166]/25 text-[#F8FAFC]'
            : 'bg-[#FAF9F6] border-[#E5E7EB] text-[#0F1E3D]'
        )}
      >
        {/* Header */}
        <div
          className={cn(
            'flex items-center justify-between px-5 py-4 border-b shrink-0',
            isDark
              ? 'bg-[#131C31] border-[#E8C166]/20'
              : 'bg-white border-slate-200'
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-xl border shrink-0',
                isDark
                  ? 'bg-[#E8C166]/15 border-[#E8C166]/35 text-[#E8C166]'
                  : 'bg-[#FAF9F6] border-slate-200 text-[#D97706]'
              )}
            >
              <QrCode size={18} />
            </div>
            <div className="min-w-0">
              <h2 id="uts-drawer-title" className="text-sm font-extrabold tracking-tight truncate">
                UTS Unreserved &amp; Platform Pass
              </h2>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                Paperless QR Ticket · Instant Concourse Entry
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close UTS ticket drawer"
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer shrink-0',
              isDark
                ? 'border-[#E8C166]/25 text-slate-300 hover:text-[#E8C166] hover:bg-white/5'
                : 'border-slate-200 text-slate-500 hover:bg-slate-100'
            )}
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {issuedPass ? (
            <div className="space-y-4">
              <div
                className={cn(
                  'rounded-2xl border p-5 flex flex-col items-center text-center shadow-sm',
                  isDark
                    ? 'bg-[#131C31] border-[#E8C166]/30'
                    : 'bg-white border-slate-200'
                )}
              >
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider mb-3',
                    isDark
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  )}
                >
                  <CheckCircle2 size={13} />
                  Active Paperless UTS Pass
                </span>

                <div className="rounded-xl bg-white p-3.5 border border-slate-200 shadow-xs">
                  <QRCodeSVG
                    value={issuedPass.qrPayload}
                    size={168}
                    level="M"
                    bgColor="#FFFFFF"
                    fgColor="#0F1E3D"
                  />
                </div>

                <p className="mt-3 font-mono text-sm font-extrabold tracking-wider tabular-nums">
                  {issuedPass.ticketId}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {issuedPass.kind === 'PLATFORM'
                    ? `${issuedPass.stationName} (${issuedPass.stationCode}) · Platform Entry`
                    : `${issuedPass.stationCode} → ${issuedPass.destinationCode} · II-Class Unreserved`}
                </p>

                <div
                  className={cn(
                    'mt-4 w-full grid grid-cols-3 gap-2 rounded-xl border p-3 text-left text-xs',
                    isDark
                      ? 'bg-[#0B1120]/70 border-white/10'
                      : 'bg-[#FAF9F6] border-slate-200'
                  )}
                >
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Pax
                    </span>
                    <span className="font-bold tabular-nums">
                      {issuedPass.passengers}{' '}
                      {issuedPass.passengers === 1 ? 'Adult' : 'Adults'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Valid Till
                    </span>
                    <span className="font-mono font-bold tabular-nums">
                      {issuedPass.validTill}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Paid
                    </span>
                    <span
                      className={cn(
                        'font-mono font-extrabold tabular-nums',
                        isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
                      )}
                    >
                      ₹{issuedPass.finalFare}
                    </span>
                  </div>
                </div>

                {issuedPass.usedRWallet && (
                  <div
                    className={cn(
                      'mt-3 w-full rounded-xl px-3 py-2 flex items-center justify-between text-[11px] font-semibold',
                      isDark
                        ? 'bg-[#E8C166]/10 text-[#E8C166]'
                        : 'bg-amber-50 text-[#B45309]'
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles size={12} />
                      R-Wallet 3% Instant Rebate Applied
                    </span>
                    <span className="font-mono tabular-nums">-₹{issuedPass.discountAmount}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setIssuedPass(null)}
                  className={cn(
                    'flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold cursor-pointer transition-colors',
                    isDark
                      ? 'border-[#E8C166]/30 text-[#E8C166] hover:bg-[#131C31]'
                      : 'border-slate-300 text-[#0F1E3D] hover:bg-white'
                  )}
                >
                  <RefreshCw size={13} />
                  <span>Book Another Pass</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className={cn(
                    'flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer',
                    isDark ? 'gold-gradient-btn' : 'navy-btn'
                  )}
                >
                  <ShieldCheck size={14} />
                  <span>Done</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleIssuePass} className="space-y-4">
              {/* Ticket Type Segmented Control */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-2">
                  Ticket Type
                </span>
                <div
                  role="radiogroup"
                  aria-label="UTS Ticket Type"
                  className={cn(
                    'grid grid-cols-2 gap-2 p-1 rounded-xl border',
                    isDark
                      ? 'bg-[#131C31] border-[#E8C166]/20'
                      : 'bg-white border-slate-200'
                  )}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={ticketKind === 'PLATFORM'}
                    onClick={() => setTicketKind('PLATFORM')}
                    className={cn(
                      'rounded-lg px-3 py-2 text-xs font-bold transition-all cursor-pointer flex flex-col items-start',
                      ticketKind === 'PLATFORM'
                        ? isDark
                          ? 'bg-[#E8C166] text-[#0B1120]'
                          : 'bg-[#0F1E3D] text-white'
                        : isDark
                          ? 'text-slate-300 hover:bg-white/5'
                          : 'text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    <span>Platform Ticket</span>
                    <span
                      className={cn(
                        'text-[10px] font-normal mt-0.5',
                        ticketKind === 'PLATFORM'
                          ? 'opacity-85'
                          : 'text-[var(--text-muted)]'
                      )}
                    >
                      ₹10 / person · 2h validity
                    </span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={ticketKind === 'UNRESERVED'}
                    onClick={() => setTicketKind('UNRESERVED')}
                    className={cn(
                      'rounded-lg px-3 py-2 text-xs font-bold transition-all cursor-pointer flex flex-col items-start',
                      ticketKind === 'UNRESERVED'
                        ? isDark
                          ? 'bg-[#E8C166] text-[#0B1120]'
                          : 'bg-[#0F1E3D] text-white'
                        : isDark
                          ? 'text-slate-300 hover:bg-white/5'
                          : 'text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    <span>Unreserved UTS</span>
                    <span
                      className={cn(
                        'text-[10px] font-normal mt-0.5',
                        ticketKind === 'UNRESERVED'
                          ? 'opacity-85'
                          : 'text-[var(--text-muted)]'
                      )}
                    >
                      II-Class · Instant QR
                    </span>
                  </button>
                </div>
              </div>

              {/* Station Picker */}
              <div
                className={cn(
                  'rounded-xl border p-3.5 space-y-3',
                  isDark
                    ? 'bg-[#131C31] border-[#E8C166]/20'
                    : 'bg-white border-slate-200'
                )}
              >
                <div>
                  <label
                    htmlFor="uts-station-select"
                    className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1"
                  >
                    {ticketKind === 'PLATFORM' ? 'Station' : 'Origin Station'}
                  </label>
                  <div className="relative flex items-center gap-2">
                    <MapPin
                      size={15}
                      className={cn('shrink-0', isDark ? 'text-[#E8C166]' : 'text-[#D97706]')}
                    />
                    <select
                      id="uts-station-select"
                      value={stationCode}
                      onChange={(e) => setStationCode(e.target.value)}
                      className="w-full bg-transparent text-sm font-bold outline-none cursor-pointer"
                    >
                      {STATIONS.map((s) => (
                        <option
                          key={s.code}
                          value={s.code}
                          className={isDark ? 'bg-[#131C31] text-white' : 'bg-white text-[#0F1E3D]'}
                        >
                          {s.city} ({s.code}) — {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {ticketKind === 'UNRESERVED' && (
                  <div
                    className={cn(
                      'pt-3 border-t',
                      isDark ? 'border-white/10' : 'border-slate-100'
                    )}
                  >
                    <label
                      htmlFor="uts-dest-select"
                      className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1"
                    >
                      Destination Station
                    </label>
                    <div className="relative flex items-center gap-2">
                      <Ticket
                        size={15}
                        className={cn('shrink-0', isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]')}
                      />
                      <select
                        id="uts-dest-select"
                        value={destinationStation.code}
                        onChange={(e) => setDestinationCode(e.target.value)}
                        className="w-full bg-transparent text-sm font-bold outline-none cursor-pointer"
                      >
                        {STATIONS.filter((s) => s.code !== stationCode).map((s) => (
                          <option
                            key={s.code}
                            value={s.code}
                            className={isDark ? 'bg-[#131C31] text-white' : 'bg-white text-[#0F1E3D]'}
                          >
                            {s.city} ({s.code}) — {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Passenger Count (1-4) */}
              <div
                className={cn(
                  'rounded-xl border p-3.5',
                  isDark
                    ? 'bg-[#131C31] border-[#E8C166]/20'
                    : 'bg-white border-slate-200'
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    <Users size={12} />
                    Passengers (Max 4)
                  </span>
                  <span className="text-xs font-mono font-bold tabular-nums">
                    ₹{unitFare} / pax
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Passenger count">
                  {[1, 2, 3, 4].map((count) => {
                    const active = passengers === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setPassengers(count)}
                        className={cn(
                          'h-10 rounded-xl border text-sm font-bold tabular-nums transition-all cursor-pointer',
                          active
                            ? isDark
                              ? 'border-[#E8C166] bg-[#E8C166]/15 text-[#E8C166]'
                              : 'border-[#0F1E3D] bg-[#0F1E3D] text-white'
                            : isDark
                              ? 'border-white/10 text-slate-300 hover:border-[#E8C166]/40'
                              : 'border-slate-200 text-slate-700 hover:border-slate-300'
                        )}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* R-Wallet 3% Discount Toggle */}
              <div
                className={cn(
                  'rounded-xl border p-3.5 transition-colors',
                  useRWalletDiscount
                    ? isDark
                      ? 'bg-[#E8C166]/10 border-[#E8C166]/45'
                      : 'bg-amber-50/80 border-[#D97706]/45'
                    : isDark
                      ? 'bg-[#131C31] border-[#E8C166]/20'
                      : 'bg-white border-slate-200'
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Wallet
                        size={14}
                        className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'}
                      />
                      <span className="text-xs font-bold">
                        Pay via R-Wallet · Save 3%
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                      Available balance: ₹{balance.toLocaleString('en-IN')}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={useRWalletDiscount}
                    aria-label="Toggle R-Wallet 3% discount"
                    onClick={() => setUseRWalletDiscount((v) => !v)}
                    className={cn(
                      'relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer',
                      useRWalletDiscount
                        ? isDark
                          ? 'bg-[#E8C166]'
                          : 'bg-[#D97706]'
                        : isDark
                          ? 'bg-slate-700'
                          : 'bg-slate-300'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
                        useRWalletDiscount ? 'translate-x-[22px]' : 'translate-x-0.5'
                      )}
                    />
                  </button>
                </div>

                {insufficientWallet && (
                  <p className="mt-2 text-[11px] font-semibold text-rose-500 flex items-center justify-between">
                    <span>Insufficient R-Wallet balance.</span>
                    <Link href="/trips" onClick={onClose} className="underline">
                      Top up in My Trips
                    </Link>
                  </p>
                )}
              </div>

              {/* Fare Breakdown */}
              <div
                className={cn(
                  'rounded-xl border p-3.5 space-y-2 text-xs',
                  isDark
                    ? 'bg-[#131C31] border-[#E8C166]/20'
                    : 'bg-white border-slate-200'
                )}
              >
                <div className="flex items-center justify-between text-[var(--text-muted)]">
                  <span>
                    Base Fare ({passengers} × ₹{unitFare})
                  </span>
                  <span className="font-mono tabular-nums">₹{baseFare}</span>
                </div>
                {useRWalletDiscount && (
                  <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>R-Wallet 3% Bonus Rebate</span>
                    <span className="font-mono tabular-nums">-₹{discountAmount}</span>
                  </div>
                )}
                <div
                  className={cn(
                    'pt-2 border-t flex items-center justify-between text-sm font-extrabold',
                    isDark ? 'border-white/10' : 'border-slate-100'
                  )}
                >
                  <span>Total Payable</span>
                  <span
                    className={cn(
                      'font-mono text-base tabular-nums',
                      isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
                    )}
                  >
                    ₹{finalFare}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={insufficientWallet}
                className={cn(
                  'w-full rounded-xl py-3.5 px-4 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
                  isDark ? 'gold-gradient-btn' : 'navy-btn'
                )}
              >
                <QrCode size={16} />
                <span>Issue Instant QR Pass · ₹{finalFare}</span>
              </button>

              <p className="text-[11px] text-center text-[var(--text-muted)] flex items-center justify-center gap-1.5">
                <Clock size={12} />
                Valid immediately for station entry &amp; TTE inspection
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
