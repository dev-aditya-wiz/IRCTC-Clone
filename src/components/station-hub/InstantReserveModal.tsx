'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  calculateStationHubFare,
  formatInr,
  type StationHubBookingRecord,
  type StationHubServiceItem,
  type StationHubStation,
} from '@/lib/station-hub-data';
import { cn } from '@/lib/utils';

interface InstantReserveModalProps {
  open: boolean;
  onClose: () => void;
  service: StationHubServiceItem | null;
  station: StationHubStation;
  checkInTime: string;
  durationHours: number;
  guestsCount: number;
  defaultPassengerName?: string;
  isDark: boolean;
  onBookingConfirmed: (booking: StationHubBookingRecord) => void;
}

export function InstantReserveModal({
  open,
  onClose,
  service,
  station,
  checkInTime,
  durationHours,
  guestsCount,
  defaultPassengerName = '',
  isDark,
  onBookingConfirmed,
}: InstantReserveModalProps) {
  const [pnr, setPnr] = useState('');
  const [passengerName, setPassengerName] = useState(defaultPassengerName);
  const [specialNote, setSpecialNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<StationHubBookingRecord | null>(null);

  useEffect(() => {
    if (open) {
      setErrorMsg(null);
      setConfirmedBooking(null);
      setPassengerName(defaultPassengerName);
      setSpecialNote('');
    }
  }, [open, defaultPassengerName, service?.id]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !service) return null;

  const cleanPnr = pnr.replace(/[-\s]/g, '');
  const isPnrValid = /^\d{10}$/.test(cleanPnr);
  const computedFare = calculateStationHubFare(service, durationHours, guestsCount);
  const platformNote = service.platformByStation[station.code];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPnrValid) {
      setErrorMsg('Please enter a valid 10-digit PNR number (digits only).');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/station-hub/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pnr: cleanPnr,
          serviceId: service.id,
          stationCode: station.code,
          durationHours,
          guestsCount,
          checkInTime,
          passengerName: passengerName.trim() || 'Verified PNR Guest',
          specialNote: specialNote.trim() || undefined,
        }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        booking?: StationHubBookingRecord;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.booking) {
        const errText = data.error || 'Could not confirm Station Hub booking.';
        setErrorMsg(errText);
        toast.error(errText);
        return;
      }

      setConfirmedBooking(data.booking);
      onBookingConfirmed(data.booking);
      toast.success(`Voucher ${data.booking.voucherCode} Confirmed!`, {
        description: `${service.title} at ${station.name} (${station.code}) • PNR ${data.booking.pnr}`,
      });
    } catch {
      setErrorMsg('Network error while confirming reservation. Please retry.');
      toast.error('Network error while confirming reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyVoucher = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Voucher code copied', { description: code });
    } catch {
      toast.info(`Voucher Code: ${code}`);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="station-hub-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-up"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          'relative w-full max-w-lg rounded-2xl border p-6 shadow-2xl transition-colors',
          isDark
            ? 'bg-[#131C31] border-[#E8C166]/30 text-[#F8FAFC]'
            : 'bg-white border-[#E5E7EB] text-[#0F1E3D]'
        )}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close reservation modal"
          className={cn(
            'absolute right-4 top-4 rounded-full p-2 transition-colors cursor-pointer',
            isDark
              ? 'text-slate-400 hover:bg-white/10 hover:text-white'
              : 'text-slate-500 hover:bg-slate-100 hover:text-[#0F1E3D]'
          )}
        >
          <X size={18} />
        </button>

        {confirmedBooking ? (
          /* CONFIRMED VOUCHER VIEW */
          <div className="space-y-5">
            <div className="flex items-start gap-3 pr-8">
              <span
                className={cn(
                  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                  isDark
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-emerald-50 text-emerald-600'
                )}
              >
                <CheckCircle2 size={24} />
              </span>
              <div>
                <p
                  className={cn(
                    'text-[11px] font-bold uppercase tracking-[0.14em]',
                    isDark ? 'text-emerald-300' : 'text-emerald-700'
                  )}
                >
                  Instant Confirmation Issued
                </p>
                <h2
                  id="station-hub-modal-title"
                  className="text-xl font-bold tracking-tight mt-0.5"
                >
                  {confirmedBooking.serviceTitle}
                </h2>
              </div>
            </div>

            {/* Voucher Pass Card */}
            <div
              className={cn(
                'rounded-xl border p-4 space-y-3',
                isDark
                  ? 'bg-[#0B1120] border-[#E8C166]/35'
                  : 'bg-[#F4F7FC] border-[#E5E7EB]'
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)] font-semibold">
                    Hospitality Voucher Code
                  </p>
                  <p
                    className={cn(
                      'font-mono text-xl font-bold tracking-wider tabular-nums mt-0.5',
                      isDark ? 'text-[#E8C166]' : 'text-[#D96B27]'
                    )}
                  >
                    {confirmedBooking.voucherCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyVoucher(confirmedBooking.voucherCode)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    isDark
                      ? 'border-[#E8C166]/30 bg-[#131C31] text-[#E8C166] hover:bg-white/5'
                      : 'border-slate-200 bg-white text-[#0F1E3D] hover:bg-slate-50'
                  )}
                >
                  <Copy size={13} />
                  Copy Code
                </button>
              </div>

              <div
                className={cn(
                  'grid grid-cols-2 gap-3 pt-3 border-t text-xs',
                  isDark ? 'border-white/10' : 'border-slate-200'
                )}
              >
                <div>
                  <span className="text-[var(--text-muted)] block">Linked PNR</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {confirmedBooking.pnr}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block">Station & Wing</span>
                  <span className="font-semibold">
                    {confirmedBooking.stationName} ({confirmedBooking.stationCode})
                  </span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block">Check-in & Duration</span>
                  <span className="font-semibold">
                    {confirmedBooking.checkInTime} • {confirmedBooking.durationHours} hrs
                  </span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block">Total Paid</span>
                  <span className="font-mono font-bold tabular-nums">
                    {formatInr(confirmedBooking.totalFare)} ({confirmedBooking.guestsCount}{' '}
                    {confirmedBooking.guestsCount === 1 ? 'Guest' : 'Guests'})
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-emerald-500" />
                Present voucher at {confirmedBooking.platformNote}
              </span>
              <span className="font-mono uppercase text-[10px]">
                Store: {confirmedBooking.persistence}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className={cn(
                'w-full rounded-xl py-3 text-sm font-bold cursor-pointer transition-all',
                isDark
                  ? 'gold-gradient-btn'
                  : 'bg-[#0F1E3D] text-white hover:bg-[#1A2D54]'
              )}
            >
              Done
            </button>
          </div>
        ) : (
          /* PNR VALIDATION & RESERVATION FORM */
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pr-8">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-[0.12em] uppercase',
                  isDark
                    ? 'bg-[#E8C166]/15 text-[#E8C166] border-[#E8C166]/30'
                    : 'bg-[#FFF3E8] text-[#D96B27] border-transparent'
                )}
              >
                <Sparkles size={11} />
                {service.badgeText} • {platformNote}
              </span>
              <h2
                id="station-hub-modal-title"
                className="text-xl font-bold tracking-tight mt-2"
              >
                {service.title}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Instant confirmation linked to your Indian Railways PNR
              </p>
            </div>

            {/* Summary Strip */}
            <div
              className={cn(
                'grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-xl border p-3 text-xs',
                isDark
                  ? 'bg-[#0B1120] border-[#E8C166]/20'
                  : 'bg-[#F4F7FC] border-[#E5E7EB]'
              )}
            >
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
                  <MapPin size={10} /> Station
                </span>
                <span className="font-semibold block mt-0.5">{station.code}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
                  <Clock size={10} /> Check-in
                </span>
                <span className="font-semibold block mt-0.5 truncate">{checkInTime}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
                  <Users size={10} /> Stay
                </span>
                <span className="font-semibold block mt-0.5">
                  {durationHours}h • {guestsCount} {guestsCount === 1 ? 'Guest' : 'Guests'}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
                  Total Fare
                </span>
                <span
                  className={cn(
                    'font-mono font-bold tabular-nums text-sm block mt-0.5',
                    isDark ? 'text-[#E8C166]' : 'text-[#D96B27]'
                  )}
                >
                  {formatInr(computedFare)}
                </span>
              </div>
            </div>

            {/* 10-Digit PNR Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="hub-pnr-input"
                  className="text-xs font-semibold flex items-center gap-1.5"
                >
                  <Ticket size={13} />
                  10-Digit PNR Number
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setPnr('4829104821');
                    setErrorMsg(null);
                  }}
                  className={cn(
                    'text-[11px] font-semibold underline-offset-2 hover:underline cursor-pointer',
                    isDark ? 'text-[#E8C166]' : 'text-[#D96B27]'
                  )}
                >
                  Use Demo PNR 4829104821
                </button>
              </div>
              <input
                id="hub-pnr-input"
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={pnr}
                onChange={(e) => {
                  const onlyDigits = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setPnr(onlyDigits);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Enter 10-digit PNR (e.g. 4829104821)"
                className={cn(
                  'w-full rounded-xl border px-3.5 py-2.5 font-mono text-sm tabular-nums tracking-wider transition-colors focus:outline-none',
                  isDark
                    ? 'bg-[#0B1120] border-[#E8C166]/30 text-white placeholder:text-slate-500 focus:border-[#E8C166]'
                    : 'bg-white border-slate-300 text-[#0F1E3D] placeholder:text-slate-400 focus:border-[#D96B27]'
                )}
              />
              <div className="flex items-center justify-between text-[11px]">
                <span
                  className={cn(
                    isPnrValid
                      ? 'text-emerald-500 font-medium'
                      : 'text-[var(--text-muted)]'
                  )}
                >
                  {isPnrValid
                    ? '✓ Valid 10-digit PNR format verified'
                    : `${cleanPnr.length}/10 digits required`}
                </span>
              </div>
            </div>

            {/* Guest Name & Optional Assist Note */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="hub-guest-name" className="text-xs font-semibold block mb-1">
                  Primary Guest Name
                </label>
                <input
                  id="hub-guest-name"
                  type="text"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className={cn(
                    'w-full rounded-xl border px-3 py-2 text-sm focus:outline-none',
                    isDark
                      ? 'bg-[#0B1120] border-white/15 text-white placeholder:text-slate-500 focus:border-[#E8C166]'
                      : 'bg-white border-slate-300 text-[#0F1E3D] placeholder:text-slate-400 focus:border-[#D96B27]'
                  )}
                />
              </div>
              <div>
                <label htmlFor="hub-special-note" className="text-xs font-semibold block mb-1">
                  Preference / Coach Note
                </label>
                <input
                  id="hub-special-note"
                  type="text"
                  value={specialNote}
                  onChange={(e) => setSpecialNote(e.target.value)}
                  placeholder={
                    service.category === 'CLOAKROOM'
                      ? 'e.g. Platform 1 wheelchair pickup'
                      : 'e.g. Quiet bay / near shower'
                  }
                  className={cn(
                    'w-full rounded-xl border px-3 py-2 text-sm focus:outline-none',
                    isDark
                      ? 'bg-[#0B1120] border-white/15 text-white placeholder:text-slate-500 focus:border-[#E8C166]'
                      : 'bg-white border-slate-300 text-[#0F1E3D] placeholder:text-slate-400 focus:border-[#D96B27]'
                  )}
                />
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs font-medium text-rose-500"
              >
                {errorMsg}
              </p>
            )}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className={cn(
                  'rounded-xl border px-4 py-2.5 text-sm font-semibold cursor-pointer transition-colors',
                  isDark
                    ? 'border-white/15 text-slate-300 hover:bg-white/5'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                )}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={cn(
                  'flex-1 rounded-xl py-2.5 px-5 text-sm font-bold cursor-pointer transition-all disabled:opacity-60',
                  isDark
                    ? 'gold-gradient-btn'
                    : 'bg-[#D96B27] text-white hover:bg-[#C25B1D] shadow-sm'
                )}
              >
                {submitting
                  ? 'Confirming Reservation...'
                  : `Confirm & Pay ${formatInr(computedFare)}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
