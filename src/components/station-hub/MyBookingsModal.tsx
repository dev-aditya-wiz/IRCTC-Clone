'use client';

import React, { useEffect } from 'react';
import { CalendarClock, CheckCircle2, Copy, MapPin, Ticket, X } from 'lucide-react';
import { toast } from 'sonner';
import { formatInr, type StationHubBookingRecord } from '@/lib/station-hub-data';
import { cn } from '@/lib/utils';

interface MyBookingsModalProps {
  open: boolean;
  onClose: () => void;
  bookings: StationHubBookingRecord[];
  isDark: boolean;
}

export function MyBookingsModal({
  open,
  onClose,
  bookings,
  isDark,
}: MyBookingsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async (code: string) => {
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
      aria-labelledby="my-hub-bookings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          'relative w-full max-w-xl rounded-2xl border p-6 shadow-2xl max-h-[85vh] flex flex-col',
          isDark
            ? 'bg-[#131C31] border-[#E8C166]/30 text-[#F8FAFC]'
            : 'bg-white border-[#E5E7EB] text-[#0F1E3D]'
        )}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[var(--border-card)]">
          <div>
            <h2 id="my-hub-bookings-title" className="text-lg font-bold">
              My Station Hub Bookings
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Active lounge passes, retiring room vouchers & transit assist orders
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close my bookings"
            className={cn(
              'rounded-full p-2 cursor-pointer transition-colors',
              isDark ? 'text-slate-400 hover:bg-white/10' : 'text-slate-500 hover:bg-slate-100'
            )}
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 overflow-y-auto space-y-3 pr-1">
          {bookings.length === 0 ? (
            <div
              className={cn(
                'rounded-xl border border-dashed p-8 text-center',
                isDark ? 'border-white/15 bg-[#0B1120]/60' : 'border-slate-200 bg-[#FAF9F6]'
              )}
            >
              <Ticket size={28} className="mx-auto text-[var(--text-muted)] mb-2" />
              <p className="text-sm font-semibold">No Station Hub bookings yet</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Select any lounge, retiring room, or cloakroom card and click Instant Reserve to
                generate a PNR-linked voucher.
              </p>
            </div>
          ) : (
            bookings.map((booking) => (
              <div
                key={booking.id}
                className={cn(
                  'rounded-xl border p-4 space-y-2.5',
                  isDark
                    ? 'bg-[#0B1120] border-[#E8C166]/25'
                    : 'bg-[#FAF9F6] border-slate-200'
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-500">
                        <CheckCircle2 size={12} /> Confirmed
                      </span>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        PNR {booking.pnr}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold mt-0.5">{booking.serviceTitle}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleCopy(booking.voucherCode)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold cursor-pointer',
                      isDark
                        ? 'border-[#E8C166]/35 bg-[#131C31] text-[#E8C166]'
                        : 'border-amber-200 bg-white text-[#D96B27]'
                    )}
                  >
                    {booking.voucherCode}
                    <Copy size={11} />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} /> {booking.stationName} ({booking.stationCode}) •{' '}
                    {booking.platformNote}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock size={12} /> {booking.checkInTime} • {booking.durationHours}h
                  </span>
                  <span className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                    {formatInr(booking.totalFare)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
