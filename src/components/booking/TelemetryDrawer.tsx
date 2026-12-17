'use client';

import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Database,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Users,
  Webhook,
  X,
} from 'lucide-react';
import type { TatkalTelemetrySnapshot } from '@/lib/types';
import { cn } from '@/lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
  telemetry: TatkalTelemetrySnapshot | null;
  activeBookingId: string | null;
  activeLockToken: string | null;
  onRefreshTelemetry: () => Promise<void>;
  onSimulateExpiredRefund: () => Promise<void>;
  onReplayDuplicateWebhook: () => Promise<void>;
  onCancelPassenger: (passengerId: string) => Promise<void>;
  onResetBay: () => Promise<void>;
  isDark: boolean;
}

export function TelemetryDrawer({
  open,
  onClose,
  telemetry,
  activeBookingId,
  activeLockToken,
  onRefreshTelemetry,
  onSimulateExpiredRefund,
  onReplayDuplicateWebhook,
  onCancelPassenger,
  onResetBay,
  isDark,
}: Props) {
  const [busyAction, setBusyAction] = useState<string | null>(null);

  if (!open) return null;

  const runAction = async (label: string, fn: () => Promise<void>) => {
    setBusyAction(label);
    try {
      await fn();
    } finally {
      setBusyAction(null);
    }
  };

  const cancellableConfirmed =
    telemetry?.activeBookings
      .flatMap((b) => b.passengers.map((p) => ({ ...p, pnr: b.pnr })))
      .filter((p) => p.currentStatus === 'CNF' && p.berthNumber !== null) ?? [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <aside
        aria-label="Live FIFO & Lock Telemetry Drawer"
        className={cn(
          'relative h-full w-full max-w-lg overflow-y-auto border-l p-5 sm:p-6 shadow-2xl transition-transform duration-300',
          isDark
            ? 'bg-[#0B1120] border-[#E8C166]/25 text-[#F8FAFC]'
            : 'bg-[#F4F7FC] border-slate-200 text-[#0F1E3D]'
        )}
        style={{ transitionTimingFunction: 'var(--ease-drawer)' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-[#E8C166]/20">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse-dot" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-600 dark:text-[#E8C166]">
                Upgrade 2 · Live Engine Telemetry
              </span>
            </div>
            <h2 className="mt-1 text-lg font-extrabold tracking-tight">
              FIFO &amp; Seat Lock Telemetry
            </h2>
            <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Mode:{' '}
              <span className="font-mono font-semibold">
                {telemetry?.backendMode ?? 'memory-fallback'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void runAction('refresh', onRefreshTelemetry)}
              aria-label="Refresh telemetry"
              className={cn(
                'rounded-lg border p-2 cursor-pointer',
                isDark
                  ? 'border-[#E8C166]/25 text-[#E8C166] hover:bg-white/5'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              )}
            >
              <RefreshCw size={14} className={busyAction === 'refresh' ? 'animate-spin' : ''} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close telemetry drawer"
              className={cn(
                'rounded-lg border p-2 cursor-pointer',
                isDark
                  ? 'border-slate-700 text-slate-300 hover:bg-white/5'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              )}
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {/* 1. Redis Checkout Gate */}
          <div
            className={cn(
              'rounded-xl border p-4',
              isDark ? 'bg-[#131C31]/90 border-[#E8C166]/20' : 'bg-white border-slate-200'
            )}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                <Clock size={14} className="text-amber-500" />
                Redis Checkout Gate (SET NX EX 480)
              </span>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[10px] font-bold',
                  telemetry?.redisGate.active
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : 'bg-slate-500/15 text-slate-400'
                )}
              >
                {telemetry?.redisGate.active
                  ? `LOCKED • ${telemetry.redisGate.ttlSeconds}s TTL`
                  : 'IDLE'}
              </span>
            </div>
            <p className="font-mono text-[11px] break-all opacity-80">
              {telemetry?.redisGate.lockKey ?? 'tatkal:checkout_lock:user_rohan_1:12952:2026-12-10'}
            </p>
            {(telemetry?.redisGate.lockToken || activeLockToken) && (
              <p className="mt-1 font-mono text-[11px] text-amber-500">
                Token: {telemetry?.redisGate.lockToken ?? activeLockToken}
              </p>
            )}
          </div>

          {/* 2. PG FOR UPDATE SKIP LOCKED Bay 4 State */}
          <div
            className={cn(
              'rounded-xl border p-4',
              isDark ? 'bg-[#131C31]/90 border-[#E8C166]/20' : 'bg-white border-slate-200'
            )}
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                <Database size={14} className="text-blue-500" />
                PG seat_inventory (Coach B4 • Bay 4)
              </span>
              <span className="text-[10px] font-mono text-slate-400">SKIP LOCKED + 30s Grace</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(telemetry?.baySeats ?? []).map((s) => (
                <div
                  key={s.berthNumber}
                  className={cn(
                    'rounded-lg border px-2 py-1.5 text-center font-mono text-[11px]',
                    s.status === 'AVAILABLE'
                      ? isDark
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                        : 'border-teal-200 bg-teal-50 text-teal-800'
                      : s.status === 'LOCKED'
                        ? 'border-amber-400 bg-amber-500/15 text-amber-500 font-bold'
                        : isDark
                          ? 'border-slate-700 bg-slate-800/70 text-slate-400'
                          : 'border-slate-200 bg-slate-100 text-slate-500'
                  )}
                >
                  <div>
                    {s.berthNumber} {s.berthType}
                  </div>
                  <div className="text-[9px] uppercase">{s.status}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Immutable FIFO Waitlist Queue */}
          <div
            className={cn(
              'rounded-xl border p-4',
              isDark ? 'bg-[#131C31]/90 border-[#E8C166]/20' : 'bg-white border-slate-200'
            )}
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                <Users size={14} className="text-emerald-500" />
                FIFO waitlist_counters Queue
              </span>
              <span className="font-mono text-[11px] font-bold text-amber-500">
                next_wl_number = {telemetry?.waitlistCounter.nextWlNumber ?? 3}
              </span>
            </div>

            {telemetry?.waitlistQueue && telemetry.waitlistQueue.length > 0 ? (
              <div className="space-y-2">
                {telemetry.waitlistQueue.map((wl) => (
                  <div
                    key={wl.id}
                    className={cn(
                      'flex items-center justify-between rounded-lg border px-3 py-2 text-xs',
                      isDark ? 'border-rose-500/30 bg-rose-500/10' : 'border-rose-200 bg-rose-50/70'
                    )}
                  >
                    <div>
                      <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                        WL #{wl.wlNumber}
                      </span>{' '}
                      <span className="font-semibold">{wl.name}</span>
                      <span className="ml-2 text-[10px] opacity-70 font-mono">PNR {wl.pnr}</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wide text-rose-500">
                      Waiting
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">All waitlisted passengers promoted to CNF.</p>
            )}

            {cancellableConfirmed.length > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700/70">
                <p className="text-[11px] font-semibold mb-2">
                  Test Atomic Cancellation → FIFO Auto-Promotion:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {cancellableConfirmed.map((pax) => (
                    <button
                      key={pax.id}
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => void runAction(`cancel_${pax.id}`, () => onCancelPassenger(pax.id))}
                      className={cn(
                        'rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer transition',
                        isDark
                          ? 'border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                          : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                      )}
                    >
                      Cancel {pax.name.split(' ')[0]} ({pax.coach}-{pax.berthNumber})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 4. Signed Webhook Events & Interactive Chaos Controls */}
          <div
            className={cn(
              'rounded-xl border p-4',
              isDark ? 'bg-[#131C31]/90 border-[#E8C166]/20' : 'bg-white border-slate-200'
            )}
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                <Webhook size={14} className="text-[#1D5BFF] dark:text-[#38BDF8]" />
                Idempotent Webhook Ledger
              </span>
              <span className="text-[10px] font-mono text-emerald-500">HMAC-SHA256</span>
            </div>

            {telemetry?.webhookEvents && telemetry.webhookEvents.length > 0 ? (
              <div className="space-y-1.5 mb-3">
                {telemetry.webhookEvents.map((ev) => (
                  <div
                    key={ev.eventId}
                    className={cn(
                      'flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px]',
                      isDark ? 'border-slate-700 bg-[#0B1120]/60' : 'border-slate-200 bg-slate-50'
                    )}
                  >
                    <div className="truncate pr-2">
                      <span className="font-mono font-semibold">{ev.eventId}</span>
                      <div className="text-[10px] opacity-75">{ev.note}</div>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold',
                        ev.processingStatus === 'PROCESSED'
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-amber-500/15 text-amber-500'
                      )}
                    >
                      {ev.processingStatus}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 mb-3">
                No payment webhooks dispatched yet. Click &ldquo;Pay via Instant UPI&rdquo; to verify.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!activeBookingId || busyAction !== null}
                onClick={() => void runAction('expire', onSimulateExpiredRefund)}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-[11px] font-bold cursor-pointer disabled:opacity-45',
                  isDark
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                    : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                )}
              >
                <ShieldAlert size={13} />
                <span>Simulate Expired-Lock Refund</span>
              </button>

              <button
                type="button"
                disabled={!telemetry?.webhookEvents.length || busyAction !== null}
                onClick={() => void runAction('replay', onReplayDuplicateWebhook)}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-[11px] font-bold cursor-pointer disabled:opacity-45',
                  isDark
                    ? 'border-blue-400/40 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20'
                    : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                )}
              >
                <ShieldCheck size={13} />
                <span>Replay Duplicate Webhook</span>
              </button>
            </div>
          </div>

          {/* 5. Live Atomic Event Stream */}
          <div
            className={cn(
              'rounded-xl border p-4',
              isDark ? 'bg-[#131C31]/90 border-[#E8C166]/20' : 'bg-white border-slate-200'
            )}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                <Activity size={14} className="text-emerald-500" />
                Atomic Event Stream
              </span>
              <button
                type="button"
                onClick={() => void runAction('reset', onResetBay)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-amber-500 cursor-pointer"
              >
                <RotateCcw size={11} />
                <span>Reset Demo Bay</span>
              </button>
            </div>

            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {(telemetry?.eventLogs ?? []).map((log) => (
                <div
                  key={log.id}
                  className={cn(
                    'rounded-lg border px-2.5 py-2 text-[11px]',
                    isDark ? 'border-slate-800 bg-[#0B1120]/70' : 'border-slate-100 bg-slate-50'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 font-mono font-bold">
                      <CheckCircle2
                        size={11}
                        className={
                          log.severity === 'success'
                            ? 'text-emerald-500'
                            : log.severity === 'warning'
                              ? 'text-amber-500'
                              : log.severity === 'error'
                                ? 'text-rose-500'
                                : 'text-blue-500'
                        }
                      />
                      [{log.layer}] {log.action}
                    </span>
                    <span className="font-mono text-[10px] opacity-60">
                      {new Date(log.timestamp).toLocaleTimeString('en-IN')}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] opacity-85 leading-snug">{log.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
