'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Command } from 'cmdk';
import { useRouter } from 'next/navigation';
import {
  Search,
  Train,
  Ticket,
  Grid3X3,
  GitBranch,
  Building2,
  Zap,
  ArrowRight,
  X,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

interface ParsedIntent {
  label: string;
  subtitle: string;
  href: string;
  badge: string;
}

const STATION_ALIASES: Record<string, { code: string; name: string }> = {
  delhi: { code: 'NDLS', name: 'New Delhi' },
  ndls: { code: 'NDLS', name: 'New Delhi' },
  mumbai: { code: 'MMCT', name: 'Mumbai Central' },
  mmct: { code: 'MMCT', name: 'Mumbai Central' },
  ahmedabad: { code: 'ADI', name: 'Ahmedabad' },
  adi: { code: 'ADI', name: 'Ahmedabad' },
  vadodara: { code: 'BRC', name: 'Vadodara' },
  brc: { code: 'BRC', name: 'Vadodara' },
  agra: { code: 'AGC', name: 'Agra Cantt' },
  agc: { code: 'AGC', name: 'Agra Cantt' },
  surat: { code: 'ST', name: 'Surat' },
  kota: { code: 'KOTA', name: 'Kota Jn' },
  bhopal: { code: 'BPL', name: 'Bhopal' },
};

function parseNaturalQuery(raw: string): ParsedIntent | null {
  const q = raw.trim().toLowerCase();
  if (!q) return null;

  // Detect 10-digit PNR
  const pnrMatch = q.replace(/-/g, '').match(/\b(\d{10})\b/);
  if (pnrMatch) {
    return {
      label: `Open PNR Command Center · ${pnrMatch[1]}`,
      subtitle: 'Live coach position, GPS telemetry & e-catering',
      href: `/pnr-command/${pnrMatch[1]}`,
      badge: 'PNR',
    };
  }

  // Detect 5-digit train number for vacancy or search
  const trainMatch = q.match(/\b(\d{5})\b/);
  if (trainMatch && (q.includes('vacan') || q.includes('berth') || q.includes('coach') || /\bb[1-8]\b/.test(q))) {
    const coachMatch = q.match(/\b(b[1-8])\b/i);
    const coach = coachMatch ? coachMatch[1].toUpperCase() : 'B4';
    return {
      label: `Live 72-Berth Vacancy · Train ${trainMatch[1]} (${coach})`,
      subtitle: 'Interactive coach SVG map & segment booking',
      href: `/vacancy?train=${trainMatch[1]}&coach=${coach}`,
      badge: 'Vacancy',
    };
  }

  // Detect station pair ("delhi to mumbai")
  const foundStations: Array<{ code: string; name: string; pos: number }> = [];
  for (const [alias, info] of Object.entries(STATION_ALIASES)) {
    const idx = q.indexOf(alias);
    if (idx !== -1 && !foundStations.some((s) => s.code === info.code)) {
      foundStations.push({ ...info, pos: idx });
    }
  }
  foundStations.sort((a, b) => a.pos - b.pos);

  if (foundStations.length >= 2) {
    const from = foundStations[0];
    const to = foundStations[1];
    const isTatkal = q.includes('tatkal') || q.includes('tq');
    const cls = q.includes('1a')
      ? '1A'
      : q.includes('2a')
        ? '2A'
        : q.includes('3a')
          ? '3A'
          : q.includes('cc')
            ? 'CC'
            : q.includes('sl')
              ? 'SL'
              : 'ALL';

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + (q.includes('tomorrow') ? 1 : 2));
    const dateStr = tomorrow.toISOString().slice(0, 10);

    return {
      label: `Search ${from.name} (${from.code}) → ${to.name} (${to.code})`,
      subtitle: `${isTatkal ? 'Tatkal Quota' : 'General Quota'} · ${cls === 'ALL' ? 'All Classes' : cls} · ${dateStr}`,
      href: `/search?from=${from.code}&to=${to.code}&date=${dateStr}&class=${cls}&quota=${isTatkal ? 'Tatkal' : 'General'}`,
      badge: isTatkal ? 'Tatkal' : 'Trains',
    };
  }

  return null;
}

export function CommandFinder({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
}) {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  const parsedIntent = useMemo(() => parseNaturalQuery(query), [query]);

  if (!open) return null;

  const navigate = (href: string) => {
    onOpenChange(false);
    setQuery('');
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[14vh] px-4 bg-black/50 backdrop-blur-xs"
      onClick={() => onOpenChange(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command Finder"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-xl rounded-2xl overflow-hidden border shadow-2xl ${
          isDark
            ? 'bg-[#0F172A] border-[#E8C166]/30 text-slate-100'
            : 'bg-white border-slate-200 text-[#0F1E3D]'
        }`}
      >
        <Command label="IRCTC Natural-Language Finder" shouldFilter={!parsedIntent}>
          <div
            className={`flex items-center gap-3 px-4 border-b ${
              isDark ? 'border-[#E8C166]/15' : 'border-slate-100'
            }`}
          >
            <Search size={17} className={isDark ? 'text-[#E8C166]' : 'text-slate-400'} />
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder='Try "Tatkal 3A Delhi to Mumbai tomorrow" or PNR 4829104821…'
              className="w-full py-3.5 text-sm bg-transparent outline-none placeholder:text-[var(--text-muted)]"
            />
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close finder"
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>

          <Command.List className="max-h-[340px] overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-xs text-[var(--text-muted)]">
              Try a route like &ldquo;Delhi to Mumbai 3A&rdquo;, a 10-digit PNR, or a train number.
            </Command.Empty>

            {parsedIntent && (
              <Command.Group heading="Smart Match" className="px-2 py-1 text-[11px] font-semibold text-[var(--text-muted)]">
                <Command.Item
                  value={parsedIntent.label}
                  onSelect={() => navigate(parsedIntent.href)}
                  className={`mt-1 flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer ${
                    isDark
                      ? 'bg-[#E8C166]/15 text-[#F8FAFC] aria-selected:bg-[#E8C166]/25'
                      : 'bg-blue-50 text-[#0F1E3D] aria-selected:bg-blue-100'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Zap size={16} className={isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'} />
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{parsedIntent.label}</div>
                      <div className="text-xs text-[var(--text-secondary)] truncate">{parsedIntent.subtitle}</div>
                    </div>
                  </div>
                  <ArrowRight size={15} className="shrink-0" />
                </Command.Item>
              </Command.Group>
            )}

            <Command.Group heading="Quick Destinations" className="px-2 py-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
              <Command.Item
                value="Search New Delhi to Mumbai Central trains"
                onSelect={() => navigate('/search?from=NDLS&to=MMCT&class=3A&quota=General')}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
              >
                <Train size={15} className="text-[#2563EB] dark:text-[#E8C166]" />
                <span>New Delhi (NDLS) → Mumbai Central (MMCT)</span>
              </Command.Item>
              <Command.Item
                value="1-Click Tatkal Booking Engine"
                onSelect={() => navigate('/booking?train=12952&quota=Tatkal')}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
              >
                <Zap size={15} className="text-[#D97706]" />
                <span>1-Click Tatkal Booking · 12952 Mumbai Rajdhani</span>
              </Command.Item>
              <Command.Item
                value="My Trips Refunds TDR and R-Wallet"
                onSelect={() => navigate('/trips')}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
              >
                <Ticket size={15} className="text-[#D97706] dark:text-[#E8C166]" />
                <span>My Trips, Live Refunds, TDR &amp; R-Wallet</span>
              </Command.Item>
              <Command.Item
                value="Smart PNR Command Center 4829104821"
                onSelect={() => navigate('/pnr-command/4829104821')}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
              >
                <Ticket size={15} className="text-[#10B981]" />
                <span>PNR Command Center · 482-9104821</span>
              </Command.Item>
              <Command.Item
                value="Live Chart Vacancy 72-Berth Coach Explorer"
                onSelect={() => navigate('/vacancy')}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
              >
                <Grid3X3 size={15} className="text-[#2563EB] dark:text-[#E8C166]" />
                <span>Live Chart Vacancy · Coach B4 (72 Berths)</span>
              </Command.Item>
              <Command.Item
                value="Smart 1-Stop Connecting Routes"
                onSelect={() => navigate('/connecting-routes')}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
              >
                <GitBranch size={15} className="text-[#10B981]" />
                <span>1-Stop Connecting Routes · NDLS → AGC → MMCT</span>
              </Command.Item>
              <Command.Item
                value="IRCTC Station Hub Lounges & Retiring Rooms"
                onSelect={() => navigate('/station-hub')}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
              >
                <Building2 size={15} className="text-[#D96B27]" />
                <span>IRCTC Station Hub · Lounges & Cloakrooms</span>
              </Command.Item>
            </Command.Group>
          </Command.List>

          <div
            className={`px-4 py-2 border-t text-[11px] flex items-center justify-between text-[var(--text-muted)] ${
              isDark ? 'border-[#E8C166]/15 bg-[#0B1120]/60' : 'border-slate-100 bg-slate-50/70'
            }`}
          >
            <span>Natural-language train, PNR & coach finder</span>
            <span className="font-mono">ESC to close</span>
          </div>
        </Command>
      </div>
    </div>
  );
}
