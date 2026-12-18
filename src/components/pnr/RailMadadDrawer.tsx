'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  HeartPulse,
  LifeBuoy,
  PhoneCall,
  ShieldAlert,
  Sparkles,
  UtensilsCrossed,
  Wind,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

import type { PnrCommandDetails } from '@/lib/pnr-command-data';
import { cn } from '@/lib/utils';

export type RailMadadCategory =
  | 'Medical Emergency'
  | 'Security (139)'
  | 'Coach Cleanliness'
  | 'AC / Electrical'
  | 'Catering Issue';

interface RailMadadTicket {
  ticketId: string;
  category: RailMadadCategory;
  pnr: string;
  trainNumber: string;
  coach: string;
  berth: string;
  remarks: string;
  assignedUnit: string;
  etaLabel: string;
  createdAt: string;
}

interface RailMadadDrawerProps {
  open: boolean;
  onClose: () => void;
  details: PnrCommandDetails;
  isDark: boolean;
}

const CATEGORIES: ReadonlyArray<{
  id: RailMadadCategory;
  subtitle: string;
  assignedUnit: string;
  etaLabel: string;
  urgent?: boolean;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  {
    id: 'Medical Emergency',
    subtitle: 'Onboard doctor / next station ambulance',
    assignedUnit: 'Divisional Medical Control & Train Supdt.',
    etaLabel: 'Immediate (Next Halt ST)',
    urgent: true,
    icon: HeartPulse,
  },
  {
    id: 'Security (139)',
    subtitle: 'RPF escort, theft, or passenger safety',
    assignedUnit: 'RPF Escort Squad · Coach Patrol',
    etaLabel: '~4 mins response',
    urgent: true,
    icon: ShieldAlert,
  },
  {
    id: 'Coach Cleanliness',
    subtitle: 'OBHS washroom, berth, or aisle cleaning',
    assignedUnit: 'On-Board Housekeeping (OBHS)',
    etaLabel: '~10 mins response',
    icon: Sparkles,
  },
  {
    id: 'AC / Electrical',
    subtitle: 'Cooling issue, charging socket, or cabin light',
    assignedUnit: 'AC Escort Mechanic (ACC)',
    etaLabel: '~12 mins response',
    icon: Wind,
  },
  {
    id: 'Catering Issue',
    subtitle: 'Meal quality, hygiene, or pantry overcharge',
    assignedUnit: 'Bharat Rail Pantry Manager',
    etaLabel: '~15 mins response',
    icon: UtensilsCrossed,
  },
];

export function RailMadadDrawer({
  open,
  onClose,
  details,
  isDark,
}: RailMadadDrawerProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<RailMadadCategory>('Coach Cleanliness');
  const [coach, setCoach] = useState(details.coach);
  const [berth, setBerth] = useState(details.berth);
  const [remarks, setRemarks] = useState('');
  const [tickets, setTickets] = useState<RailMadadTicket[]>([]);

  useEffect(() => {
    setCoach(details.coach);
    setBerth(details.berth);
  }, [details.coach, details.berth]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const dispatchComplaint = (category: RailMadadCategory, customRemarks?: string) => {
    const meta = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[2];
    const ticketId = `RM-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 899999)}`;
    const nowLabel = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const newTicket: RailMadadTicket = {
      ticketId,
      category,
      pnr: details.formattedPnr,
      trainNumber: details.trainNumber,
      coach: coach.trim() || details.coach,
      berth: berth.trim() || details.berth,
      remarks: customRemarks?.trim() || `${category} reported in ${coach}/${berth}`,
      assignedUnit: meta.assignedUnit,
      etaLabel: meta.etaLabel,
      createdAt: nowLabel,
    };

    setTickets((prev) => [newTicket, ...prev]);
    setRemarks('');

    toast.success(`RailMadad Ticket ${ticketId} Dispatched`, {
      description: `${category} • Train ${details.trainNumber} (${newTicket.coach} / Berth ${newTicket.berth})`,
    });
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="railmadad-drawer-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'relative h-full w-full max-w-md border-l shadow-2xl flex flex-col overflow-hidden transition-colors',
          isDark
            ? 'bg-[#0B1120] border-[#E8C166]/25 text-[#F8FAFC]'
            : 'bg-[#F4F7FC] border-[#E5E7EB] text-[#0F1E3D]'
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
                  : 'bg-[#F4F7FC] border-slate-200 text-[#D97706]'
              )}
            >
              <LifeBuoy size={18} />
            </div>
            <div className="min-w-0">
              <h2
                id="railmadad-drawer-title"
                className="text-sm font-extrabold tracking-tight truncate"
              >
                RailMadad 1-Tap Assistance
              </h2>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                Direct Onboard Staff &amp; Helpline 139 Dispatch
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close RailMadad drawer"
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
          {/* Auto-Filled Journey Context */}
          <div
            className={cn(
              'rounded-xl border p-3.5 space-y-3',
              isDark
                ? 'bg-[#131C31] border-[#E8C166]/25'
                : 'bg-white border-slate-200'
            )}
          >
            <div className="flex items-center justify-between">
              <span
                className={cn(
                  'text-[10px] font-bold uppercase tracking-[0.14em]',
                  isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
                )}
              >
                Auto-Filled Active Journey
              </span>
              <a
                href="tel:139"
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold border',
                  isDark
                    ? 'border-[#E8C166]/30 text-[#E8C166] bg-[#E8C166]/10'
                    : 'border-slate-200 text-[#0F1E3D] bg-[#F4F7FC]'
                )}
              >
                <PhoneCall size={10} />
                <span>Call 139</span>
              </a>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div
                className={cn(
                  'rounded-lg border px-2.5 py-2',
                  isDark ? 'bg-[#0B1120]/70 border-white/10' : 'bg-[#F4F7FC] border-slate-200'
                )}
              >
                <span className="block text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">
                  Active PNR
                </span>
                <span className="font-mono font-bold tabular-nums">{details.formattedPnr}</span>
              </div>
              <div
                className={cn(
                  'rounded-lg border px-2.5 py-2',
                  isDark ? 'bg-[#0B1120]/70 border-white/10' : 'bg-[#F4F7FC] border-slate-200'
                )}
              >
                <span className="block text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">
                  Train Number
                </span>
                <span className="font-mono font-bold tabular-nums">
                  {details.trainNumber}
                </span>
              </div>
              <label
                className={cn(
                  'rounded-lg border px-2.5 py-1.5 block',
                  isDark ? 'bg-[#0B1120]/70 border-white/10' : 'bg-[#F4F7FC] border-slate-200'
                )}
              >
                <span className="block text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">
                  Coach
                </span>
                <input
                  type="text"
                  value={coach}
                  onChange={(e) => setCoach(e.target.value.toUpperCase())}
                  maxLength={5}
                  className="w-full bg-transparent font-mono font-bold text-xs outline-none mt-0.5"
                />
              </label>
              <label
                className={cn(
                  'rounded-lg border px-2.5 py-1.5 block',
                  isDark ? 'bg-[#0B1120]/70 border-white/10' : 'bg-[#F4F7FC] border-slate-200'
                )}
              >
                <span className="block text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">
                  Berth
                </span>
                <input
                  type="text"
                  value={berth}
                  onChange={(e) => setBerth(e.target.value)}
                  maxLength={4}
                  className="w-full bg-transparent font-mono font-bold text-xs outline-none mt-0.5 tabular-nums"
                />
              </label>
            </div>
          </div>

          {/* Quick Categories (1-Tap Selection + Instant Dispatch) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Quick Assistance Categories
              </span>
              <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                Tap to select or dispatch
              </span>
            </div>

            <div className="space-y-2">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const active = selectedCategory === cat.id;

                return (
                  <div
                    key={cat.id}
                    className={cn(
                      'rounded-xl border p-3 transition-all flex items-center justify-between gap-3',
                      active
                        ? isDark
                          ? 'bg-[#131C31] border-[#E8C166] ring-1 ring-[#E8C166]/40'
                          : 'bg-white border-[#0F1E3D] ring-1 ring-[#0F1E3D]/15 shadow-xs'
                        : isDark
                          ? 'bg-[#131C31]/70 border-[#E8C166]/15 hover:border-[#E8C166]/45'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <div
                        className={cn(
                          'flex h-9 w-9 items-center justify-center rounded-lg border shrink-0',
                          cat.urgent
                            ? isDark
                              ? 'bg-rose-500/15 border-rose-400/35 text-rose-300'
                              : 'bg-rose-50 border-rose-200 text-rose-600'
                            : isDark
                              ? 'bg-[#0B1120] border-[#E8C166]/25 text-[#E8C166]'
                              : 'bg-[#F4F7FC] border-slate-200 text-[#0F1E3D]'
                        )}
                      >
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{cat.id}</p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {cat.subtitle}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        dispatchComplaint(cat.id);
                      }}
                      className={cn(
                        'shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-bold cursor-pointer transition-transform active:scale-95',
                        cat.urgent
                          ? 'bg-rose-600 hover:bg-rose-700 text-white'
                          : isDark
                            ? 'bg-[#E8C166]/15 text-[#E8C166] hover:bg-[#E8C166]/25 border border-[#E8C166]/30'
                            : 'bg-[#0F1E3D] text-white hover:bg-[#1A2D54]'
                      )}
                    >
                      1-Tap Send
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Optional Note + Submit Selected */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              dispatchComplaint(selectedCategory, remarks);
            }}
            className={cn(
              'rounded-xl border p-3.5 space-y-3',
              isDark
                ? 'bg-[#131C31] border-[#E8C166]/20'
                : 'bg-white border-slate-200'
            )}
          >
            <label
              htmlFor="railmadad-remarks"
              className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]"
            >
              Details for {selectedCategory} (Optional)
            </label>
            <textarea
              id="railmadad-remarks"
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={`Add seat/issue details for ${coach}, Berth ${berth}...`}
              className={cn(
                'w-full rounded-lg border px-3 py-2 text-xs outline-none resize-none',
                isDark
                  ? 'bg-[#0B1120] border-white/10 text-white placeholder:text-slate-500 focus:border-[#E8C166]'
                  : 'bg-[#F4F7FC] border-slate-200 text-[#0F1E3D] placeholder:text-slate-400 focus:border-[#2563EB]'
              )}
            />
            <button
              type="submit"
              className={cn(
                'w-full rounded-xl py-3 px-4 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer',
                isDark ? 'gold-gradient-btn' : 'navy-btn'
              )}
            >
              <LifeBuoy size={15} />
              <span>Generate RailMadad Ticket · {selectedCategory}</span>
            </button>
          </form>

          {/* Active Generated Tickets */}
          {tickets.length > 0 && (
            <div className="space-y-2.5">
              <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Active Session Tickets ({tickets.length})
              </span>
              {tickets.map((ticket) => (
                <div
                  key={ticket.ticketId}
                  className={cn(
                    'rounded-xl border p-3.5 space-y-2',
                    isDark
                      ? 'bg-[#131C31] border-emerald-500/35'
                      : 'bg-white border-emerald-200'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 size={14} />
                      {ticket.ticketId}
                    </span>
                    <span className="text-[10.5px] font-mono text-[var(--text-muted)] tabular-nums">
                      {ticket.createdAt}
                    </span>
                  </div>
                  <p className="text-xs font-bold">
                    {ticket.category} · {ticket.coach} / Berth {ticket.berth}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Assigned: {ticket.assignedUnit} · {ticket.etaLabel}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
