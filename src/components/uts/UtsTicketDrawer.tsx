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

import { BharatRailLogo } from '@/components/BharatRailLogo';
import { PassActionStrip, PerforatedTearLine } from '@/components/pnr/TactileBoardingPass';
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
  issuedIso: string;
  validUntilIso: string;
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
      issuedIso: now.toISOString(),
      validUntilIso: validUntil.toISOString(),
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
            ? 'bg-[#060D1F] border-[#94C5FF]/20 text-[#F8FAFC]'
            : 'bg-[var(--bg-canvas)] border-[#DCE5F2] text-[var(--text-primary)]'
        )}
      >
        {/* Header */}
        <div
          className={cn(
            'flex items-center justify-between px-5 py-4 border-b shrink-0',
            isDark
              ? 'bg-[#0E1A33] border-[#94C5FF]/15'
              : 'bg-white border-[#DCE5F2]'
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-xl border shrink-0',
                isDark
                  ? 'bg-[#F5C451]/15 border-[#F5C451]/35 text-[#F5C451]'
                  : 'bg-[var(--bg-canvas)] border-[#DCE5F2] text-[#EA580C]'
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
                ? 'border-[#F5C451]/25 text-slate-300 hover:text-[#F5C451] hover:bg-white/5'
                : 'border-[#DCE5F2] text-slate-500 hover:bg-slate-100'
            )}
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {issuedPass ? (
            <div className="space-y-4">
              <article
                aria-label={`UTS Digital Pass ${issuedPass.ticketId}`}
                className={cn(
                  'print-pass-target rounded-[22px] border overflow-hidden shadow-lg',
                  isDark
                    ? 'bg-[#0E1A33] border-[#F5C451]/35 text-[#F8FAFC]'
                    : 'bg-white border-[#DCE5F2] text-[var(--text-primary)]'
                )}
              >
                {/* Top Header Band */}
                <div
                  className={cn(
                    'px-4 py-3.5 border-b',
                    isDark
                      ? 'bg-[#060D1F]/90 border-[#94C5FF]/20'
                      : 'bg-[#0B2559] text-white border-[#0B2559]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={cn(
                          'rounded-lg p-1 shrink-0 border',
                          isDark
                            ? 'bg-[#0E1A33] border-[#F5C451]/35'
                            : 'bg-white/95 border-white/20'
                        )}
                      >
                        <BharatRailLogo variant="icon" height={22} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#F5C451]">
                          BHARAT RAIL · UTS PASS
                        </p>
                        <p className="font-mono text-sm font-extrabold tracking-tight text-white truncate">
                          {issuedPass.kind === 'PLATFORM'
                            ? `${issuedPass.stationCode} · PLATFORM`
                            : `${issuedPass.stationCode} → ${issuedPass.destinationCode}`}
                        </p>
                      </div>
                    </div>

                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider shrink-0 border',
                        isDark
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35'
                          : 'bg-emerald-500/20 text-emerald-200 border-emerald-300/35'
                      )}
                    >
                      <CheckCircle2 size={11} />
                      VALID PASS
                    </span>
                  </div>

                  <p className="mt-2 text-[11px] text-slate-300 truncate">
                    {issuedPass.kind === 'PLATFORM'
                      ? `${issuedPass.stationName} (${issuedPass.stationCode}) · Concourse & Platform Entry`
                      : `${issuedPass.stationName} (${issuedPass.stationCode}) to ${issuedPass.destinationName} (${issuedPass.destinationCode})`}
                  </p>
                </div>

                {/* Monospace Assignment Grid */}
                <div className="px-4 py-3.5">
                    <div
                      className={cn(
                        'grid grid-cols-3 gap-px rounded-xl overflow-hidden border',
                        isDark
                          ? 'bg-[#94C5FF]/15 border-[#94C5FF]/20'
                          : 'bg-[#DCE5F2] border-[#DCE5F2]'
                      )}
                    >
                      {[
                        { label: 'PASS ID', value: issuedPass.ticketId, highlight: true },
                        {
                          label: 'TYPE',
                          value: issuedPass.kind === 'PLATFORM' ? 'PLATFORM' : 'II-CLASS',
                          highlight: true,
                        },
                        {
                          label: 'PAX',
                          value: `${issuedPass.passengers} ${issuedPass.passengers === 1 ? 'ADULT' : 'ADULTS'}`,
                          highlight: false,
                        },
                        { label: 'ISSUED', value: issuedPass.issuedAt.toUpperCase(), highlight: false },
                        { label: 'VALID TILL', value: issuedPass.validTill.toUpperCase(), highlight: true },
                        { label: 'PAID', value: `₹${issuedPass.finalFare}`, highlight: true },
                      ].map((cell) => (
                        <div
                          key={cell.label}
                          className={cn(
                            'px-2.5 py-2',
                            isDark ? 'bg-[#060D1F]/85' : 'bg-[var(--bg-canvas)]'
                          )}
                        >
                          <span
                            className={cn(
                              'block font-mono text-[9px] font-bold uppercase tracking-[0.14em]',
                              isDark ? 'text-slate-400' : 'text-[var(--text-muted)]'
                            )}
                          >
                            {cell.label}
                          </span>
                          <span
                            className={cn(
                              'mt-0.5 block font-mono text-[11px] font-extrabold tracking-tight truncate tabular-nums',
                              cell.highlight
                                ? isDark
                                  ? 'text-[#F5C451]'
                                  : 'text-[#0B2559]'
                                : isDark
                                  ? 'text-slate-200'
                                  : 'text-[#435574]'
                            )}
                          >
                            {cell.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Semicircular Notches + Dashed Tear Line */}
                  <PerforatedTearLine
                    isDark={isDark}
                    surfaceClass={isDark ? 'bg-[#0E1A33]' : 'bg-white'}
                  />

                  {/* Scannable QR Code + Action Strip */}
                  <div className="px-4 pt-3.5 pb-4 space-y-3">
                    <div className="flex flex-col items-center text-center">
                      <div className="rounded-xl bg-white p-3 border border-[#DCE5F2] shadow-xs">
                        <QRCodeSVG
                          value={issuedPass.qrPayload}
                          size={156}
                          level="M"
                          bgColor="#FFFFFF"
                          fgColor="#0B2559"
                        />
                      </div>
                      <p className="mt-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                        Paperless CRIS-UTS Concourse QR
                      </p>
                    </div>

                    {issuedPass.usedRWallet && (
                      <div
                        className={cn(
                          'w-full rounded-xl px-3 py-2 flex items-center justify-between text-[11px] font-semibold',
                          isDark
                            ? 'bg-[#F5C451]/10 text-[#F5C451]'
                            : 'bg-orange-50 text-[#EA580C]'
                        )}
                      >
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles size={12} />
                        R-Wallet 3% Instant Rebate Applied
                      </span>
                      <span className="font-mono tabular-nums">-₹{issuedPass.discountAmount}</span>
                    </div>
                  )}

                  <PassActionStrip
                    isDark={isDark}
                    copyLabel="Copy ID"
                    copyValue={issuedPass.ticketId}
                    copyToastMessage={`UTS Pass ${issuedPass.ticketId} copied to clipboard`}
                    whatsappText={[
                      '*Bharat Rail UTS Digital Pass*',
                      `Pass ID: ${issuedPass.ticketId} (${issuedPass.kind === 'PLATFORM' ? 'Platform Ticket' : 'Unreserved II-Class'})`,
                      issuedPass.kind === 'PLATFORM'
                        ? `Station: ${issuedPass.stationName} (${issuedPass.stationCode})`
                        : `Route: ${issuedPass.stationCode} → ${issuedPass.destinationCode}`,
                      `Passengers: ${issuedPass.passengers} · Paid: ₹${issuedPass.finalFare}`,
                      `Valid Till: ${issuedPass.validTill}`,
                    ].join('\n')}
                    onDownloadIcs={() => {
                      const fmtIcs = (iso: string) =>
                        iso.replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
                      const summary =
                        issuedPass.kind === 'PLATFORM'
                          ? `Bharat Rail Platform Pass (${issuedPass.stationCode}) · ${issuedPass.ticketId}`
                          : `Bharat Rail UTS (${issuedPass.stationCode} → ${issuedPass.destinationCode}) · ${issuedPass.ticketId}`;
                      const icsBody = [
                        'BEGIN:VCALENDAR',
                        'VERSION:2.0',
                        'PRODID:-//Bharat Rail//UTS Pass//EN',
                        'BEGIN:VEVENT',
                        `UID:${issuedPass.ticketId}@bharatrail.in`,
                        `DTSTAMP:${fmtIcs(issuedPass.issuedIso)}`,
                        `DTSTART:${fmtIcs(issuedPass.issuedIso)}`,
                        `DTEND:${fmtIcs(issuedPass.validUntilIso)}`,
                        `SUMMARY:${summary}`,
                        `DESCRIPTION:Valid till ${issuedPass.validTill} | Pax: ${issuedPass.passengers} | Fare: INR ${issuedPass.finalFare}`,
                        'END:VEVENT',
                        'END:VCALENDAR',
                      ].join('\r\n');
                      const blob = new Blob([icsBody], { type: 'text/calendar;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const link = document.createElement('a');
                      link.href = url;
                      link.download = `${issuedPass.ticketId}.ics`;
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      URL.revokeObjectURL(url);
                      toast.success('UTS .ics Calendar Pass downloaded');
                    }}
                  />
                </div>
              </article>

              <div className="no-print flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setIssuedPass(null)}
                  className={cn(
                    'flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold cursor-pointer transition-colors',
                    isDark
                      ? 'border-[#F5C451]/30 text-[#F5C451] hover:bg-[#0E1A33]'
                      : 'border-[#C2D0E5] text-[#0B2559] hover:bg-white'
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
                      ? 'bg-[#0E1A33] border-[#94C5FF]/20'
                      : 'bg-white border-[#DCE5F2]'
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
                          ? 'bg-[#F5C451] text-[#060D1F]'
                          : 'bg-[#0B2559] text-white'
                        : isDark
                          ? 'text-slate-300 hover:bg-white/5'
                          : 'text-[#435574] hover:bg-[var(--bg-canvas)]'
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
                          ? 'bg-[#F5C451] text-[#060D1F]'
                          : 'bg-[#0B2559] text-white'
                        : isDark
                          ? 'text-slate-300 hover:bg-white/5'
                          : 'text-[#435574] hover:bg-[var(--bg-canvas)]'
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
                    ? 'bg-[#0E1A33] border-[#94C5FF]/20'
                    : 'bg-white border-[#DCE5F2]'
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
                      className={cn('shrink-0', isDark ? 'text-[#F5C451]' : 'text-[#EA580C]')}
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
                          className={isDark ? 'bg-[#0E1A33] text-white' : 'bg-white text-[var(--text-primary)]'}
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
                        className={cn('shrink-0', isDark ? 'text-[#F5C451]' : 'text-[#0B2559]')}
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
                            className={isDark ? 'bg-[#0E1A33] text-white' : 'bg-white text-[var(--text-primary)]'}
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
                    ? 'bg-[#0E1A33] border-[#94C5FF]/20'
                    : 'bg-white border-[#DCE5F2]'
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
                              ? 'border-[#F5C451] bg-[#F5C451]/15 text-[#F5C451]'
                              : 'border-[#0B2559] bg-[#0B2559] text-white'
                            : isDark
                              ? 'border-white/10 text-slate-300 hover:border-[#F5C451]/40'
                              : 'border-[#DCE5F2] text-[#435574] hover:border-[#C2D0E5]'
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
                      ? 'bg-[#F5C451]/10 border-[#F5C451]/45'
                      : 'bg-orange-50/80 border-[#EA580C]/45'
                    : isDark
                      ? 'bg-[#0E1A33] border-[#94C5FF]/20'
                      : 'bg-white border-[#DCE5F2]'
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Wallet
                        size={14}
                        className={isDark ? 'text-[#F5C451]' : 'text-[#EA580C]'}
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
                      'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors cursor-pointer',
                      useRWalletDiscount
                        ? isDark
                          ? 'bg-[#F5C451]'
                          : 'bg-[#EA580C]'
                        : isDark
                          ? 'bg-slate-700'
                          : 'bg-slate-300'
                    )}
                  >
                    <span
                      className={cn(
                        'pointer-events-none block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200',
                        useRWalletDiscount ? 'translate-x-5' : 'translate-x-0'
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
                    ? 'bg-[#0E1A33] border-[#94C5FF]/20'
                    : 'bg-white border-[#DCE5F2]'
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
                      isDark ? 'text-[#F5C451]' : 'text-[#0B2559]'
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
