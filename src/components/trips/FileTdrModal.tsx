'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, FileText, ShieldCheck, X } from 'lucide-react';

import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

export type TdrReasonKey = 'DELAY_3H' | 'AC_FAILURE' | 'PARTIAL_JOURNEY';

export interface TdrTripCandidate {
  id: string;
  pnr: string;
  trainNumber: string;
  trainName: string;
  routeLabel: string;
  farePaid: number;
}

export interface FileTdrSubmission {
  tripId: string;
  pnr: string;
  trainNumber: string;
  trainName: string;
  routeLabel: string;
  reasonKey: TdrReasonKey;
  reasonLabel: string;
  refundMode: 'RWALLET' | 'BANK';
  remarks: string;
  claimAmount: number;
}

interface FileTdrModalProps {
  open: boolean;
  onClose: () => void;
  candidates: TdrTripCandidate[];
  initialTripId?: string | null;
  onSubmit: (payload: FileTdrSubmission) => void;
}

const TDR_REASONS: ReadonlyArray<{
  key: TdrReasonKey;
  label: string;
  desc: string;
  refundPct: number;
}> = [
  {
    key: 'DELAY_3H',
    label: 'Train Delay > 3 Hours (Passenger Not Travelled)',
    desc: '100% full fare refund under Bharat Rail late-running rule.',
    refundPct: 1,
  },
  {
    key: 'AC_FAILURE',
    label: 'AC Failure in Coach',
    desc: 'Difference of fare between AC class & Sleeper refunded.',
    refundPct: 0.45,
  },
  {
    key: 'PARTIAL_JOURNEY',
    label: 'Partial Journey / Terminated Short of Destination',
    desc: 'Pro-rata fare refund for untravelled distance.',
    refundPct: 0.6,
  },
];

export function FileTdrModal({
  open,
  onClose,
  candidates,
  initialTripId,
  onSubmit,
}: FileTdrModalProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [selectedTripId, setSelectedTripId] = useState<string>(
    initialTripId || candidates[0]?.id || ''
  );
  const [reasonKey, setReasonKey] = useState<TdrReasonKey>('DELAY_3H');
  const [refundMode, setRefundMode] = useState<'RWALLET' | 'BANK'>('RWALLET');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (!open) return;
    setSelectedTripId(initialTripId || candidates[0]?.id || '');
  }, [open, initialTripId, candidates]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activeTrip =
    candidates.find((c) => c.id === selectedTripId) ?? candidates[0];
  const activeReason =
    TDR_REASONS.find((r) => r.key === reasonKey) ?? TDR_REASONS[0];
  const estimatedRefund = activeTrip
    ? Math.round(activeTrip.farePaid * activeReason.refundPct)
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrip) return;

    onSubmit({
      tripId: activeTrip.id,
      pnr: activeTrip.pnr,
      trainNumber: activeTrip.trainNumber,
      trainName: activeTrip.trainName,
      routeLabel: activeTrip.routeLabel,
      reasonKey,
      reasonLabel: activeReason.label,
      refundMode,
      remarks: remarks.trim(),
      claimAmount: estimatedRefund,
    });
    setRemarks('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="file-tdr-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'w-full max-w-lg rounded-2xl border overflow-hidden shadow-2xl',
          isDark
            ? 'bg-[#131C31] border-[#E8C166]/30 text-[#F8FAFC]'
            : 'bg-white border-slate-200 text-[#0F1E3D]'
        )}
      >
        {/* Header */}
        <div
          className={cn(
            'flex items-center justify-between px-5 py-4 border-b',
            isDark
              ? 'bg-[#0B1120]/70 border-[#E8C166]/20'
              : 'bg-[#F4F7FC] border-slate-100'
          )}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-xl border',
                isDark
                  ? 'bg-[#E8C166]/15 border-[#E8C166]/35 text-[#E8C166]'
                  : 'bg-amber-50 border-[#D97706]/30 text-[#D97706]'
              )}
            >
              <FileText size={17} />
            </div>
            <div>
              <h2 id="file-tdr-title" className="text-sm font-extrabold tracking-tight">
                File Ticket Deposit Receipt (TDR)
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                Online Refund Claim · Bharat Rail Automated Verification
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close File TDR modal"
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer',
              isDark
                ? 'border-[#E8C166]/25 text-slate-300 hover:text-[#E8C166]'
                : 'border-slate-200 text-slate-500 hover:bg-slate-100'
            )}
          >
            <X size={15} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* Select Journey */}
          <div>
            <label
              htmlFor="tdr-trip-select"
              className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1.5"
            >
              Select PNR / Journey
            </label>
            <select
              id="tdr-trip-select"
              value={activeTrip?.id ?? ''}
              onChange={(e) => setSelectedTripId(e.target.value)}
              className={cn(
                'w-full rounded-xl border px-3.5 py-2.5 text-xs font-bold outline-none cursor-pointer',
                isDark
                  ? 'bg-[#0B1120] border-[#E8C166]/25 text-white'
                  : 'bg-[#F4F7FC] border-slate-200 text-[#0F1E3D]'
              )}
            >
              {candidates.map((c) => (
                <option
                  key={c.id}
                  value={c.id}
                  className={isDark ? 'bg-[#131C31] text-white' : 'bg-white text-[#0F1E3D]'}
                >
                  PNR {c.pnr} · {c.trainNumber} {c.trainName} ({c.routeLabel})
                </option>
              ))}
            </select>
          </div>

          {/* TDR Reason */}
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-2">
              TDR Filing Reason
            </span>
            <div className="space-y-2" role="radiogroup" aria-label="TDR filing reason">
              {TDR_REASONS.map((reason) => {
                const selected = reasonKey === reason.key;
                return (
                  <button
                    key={reason.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setReasonKey(reason.key)}
                    className={cn(
                      'w-full text-left rounded-xl border p-3 transition-all cursor-pointer flex items-start justify-between gap-3',
                      selected
                        ? isDark
                          ? 'bg-[#0B1120] border-[#E8C166] ring-1 ring-[#E8C166]/35'
                          : 'bg-[#F4F7FC] border-[#0F1E3D] ring-1 ring-[#0F1E3D]/15'
                        : isDark
                          ? 'bg-[#0B1120]/45 border-white/10 hover:border-[#E8C166]/40'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                    )}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold">{reason.label}</p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {reason.desc}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 text-[11px] font-mono font-bold tabular-nums px-2 py-0.5 rounded-full',
                        isDark
                          ? 'bg-[#E8C166]/15 text-[#E8C166]'
                          : 'bg-amber-100 text-[#B45309]'
                      )}
                    >
                      {Math.round(reason.refundPct * 100)}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Refund Destination */}
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-2">
              Refund Settlement Mode
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRefundMode('RWALLET')}
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-left text-xs font-bold cursor-pointer transition-colors',
                  refundMode === 'RWALLET'
                    ? isDark
                      ? 'border-[#E8C166] bg-[#E8C166]/15 text-[#E8C166]'
                      : 'border-[#0F1E3D] bg-[#0F1E3D] text-white'
                    : isDark
                      ? 'border-white/10 text-slate-300'
                      : 'border-slate-200 text-slate-600'
                )}
              >
                <span className="block">R-Wallet Credit</span>
                <span className="block text-[10px] font-normal opacity-80">
                  Fastest verification
                </span>
              </button>
              <button
                type="button"
                onClick={() => setRefundMode('BANK')}
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-left text-xs font-bold cursor-pointer transition-colors',
                  refundMode === 'BANK'
                    ? isDark
                      ? 'border-[#E8C166] bg-[#E8C166]/15 text-[#E8C166]'
                      : 'border-[#0F1E3D] bg-[#0F1E3D] text-white'
                    : isDark
                      ? 'border-white/10 text-slate-300'
                      : 'border-slate-200 text-slate-600'
                )}
              >
                <span className="block">Original Bank / UPI</span>
                <span className="block text-[10px] font-normal opacity-80">
                  3–5 banking days
                </span>
              </button>
            </div>
          </div>

          {/* Optional Remarks */}
          <div>
            <label
              htmlFor="tdr-remarks"
              className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1.5"
            >
              Coach / Incident Remarks (Optional)
            </label>
            <input
              id="tdr-remarks"
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Coach B4 AC unit tripped after Vadodara"
              className={cn(
                'w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none',
                isDark
                  ? 'bg-[#0B1120] border-white/10 text-white placeholder:text-slate-500 focus:border-[#E8C166]'
                  : 'bg-[#F4F7FC] border-slate-200 text-[#0F1E3D] placeholder:text-slate-400 focus:border-[#2563EB]'
              )}
            />
          </div>

          {/* Estimate Summary */}
          <div
            className={cn(
              'rounded-xl border p-3.5 flex items-center justify-between text-xs',
              isDark
                ? 'bg-[#0B1120]/70 border-[#E8C166]/20'
                : 'bg-[#F4F7FC] border-slate-200'
            )}
          >
            <div className="flex items-center gap-2 text-[var(--text-muted)]">
              <AlertTriangle size={14} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
              <span>Estimated Eligible Refund</span>
            </div>
            <span
              className={cn(
                'font-mono text-base font-extrabold tabular-nums',
                isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
              )}
            >
              ₹{estimatedRefund.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className={cn(
                'flex-1 rounded-xl border py-3 text-xs font-bold cursor-pointer transition-colors',
                isDark
                  ? 'border-white/15 text-slate-300 hover:bg-white/5'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              )}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={cn(
                'flex-[1.5] inline-flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-xs font-bold cursor-pointer',
                isDark ? 'gold-gradient-btn' : 'navy-btn'
              )}
            >
              <ShieldCheck size={15} />
              <span>Submit TDR Claim</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
