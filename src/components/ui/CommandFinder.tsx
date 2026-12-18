'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Command } from 'cmdk';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  GitBranch,
  Globe,
  Grid3X3,
  LifeBuoy,
  Moon,
  QrCode,
  Search,
  Sun,
  Ticket,
  Train,
  X,
  Zap,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage, type LanguageCode } from '@/context/LanguageContext';

const COMMAND_TOASTER_ID = 'command-finder-toaster';

type ParsedIntent =
  | {
      kind: 'navigate';
      label: string;
      subtitle: string;
      href: string;
      badge: string;
    }
  | {
      kind: 'theme';
      label: string;
      subtitle: string;
      target: 'toggle' | 'dark' | 'light';
      badge: string;
    }
  | {
      kind: 'language';
      label: string;
      subtitle: string;
      lang: LanguageCode;
      langLabel: string;
      badge: string;
    };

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

function parseNaturalQuery(raw: string, currentTheme: 'light' | 'dark'): ParsedIntent | null {
  const q = raw.trim().toLowerCase();
  if (!q) return null;

  // 1. Detect 10-digit PNR (e.g., "4829104821", "482-9104821", or "PNR 4829104821")
  const pnrMatch = q.replace(/[-\s]/g, '').match(/(\d{10})/);
  if (pnrMatch) {
    return {
      kind: 'navigate',
      label: `Open PNR Command Center for ${pnrMatch[1]}`,
      subtitle: 'Live coach position, GPS telemetry, boarding pass & e-catering',
      href: `/pnr-command/${pnrMatch[1]}`,
      badge: 'PNR',
    };
  }

  // Detect "PNR ..." keyword without full 10 digits yet
  if (q === 'pnr' || q.startsWith('pnr ')) {
    const partialDigits = q.replace(/\D/g, '');
    const targetPnr = partialDigits.length === 10 ? partialDigits : '4829104821';
    return {
      kind: 'navigate',
      label: `Open PNR Command Center for ${targetPnr}`,
      subtitle:
        partialDigits && partialDigits.length < 10
          ? 'Keep typing 10 digits or open your active PNR 4829104821'
          : 'Live coach position, GPS telemetry & e-catering',
      href: `/pnr-command/${targetPnr}`,
      badge: 'PNR',
    };
  }

  // 2. Theme commands ("Switch theme", "Dark mode", "Light mode")
  if (q.includes('dark mode') || q === 'dark') {
    return {
      kind: 'theme',
      label: 'Switch to Dark Mode',
      subtitle: 'National Luxury Transit (#0B1120 obsidian & #E8C166 brushed gold)',
      target: 'dark',
      badge: 'Theme',
    };
  }
  if (q.includes('light mode') || q === 'light') {
    return {
      kind: 'theme',
      label: 'Switch to Light Mode',
      subtitle: 'Bharat Rail Clean (#F4F7FC warm canvas & #0F1E3D railway navy)',
      target: 'light',
      badge: 'Theme',
    };
  }
  if (q.includes('switch theme') || q.includes('toggle theme') || q === 'theme') {
    const nextLabel = currentTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
    return {
      kind: 'theme',
      label: `Switch Theme → ${nextLabel}`,
      subtitle: 'Instant Light / Dark parity toggle',
      target: 'toggle',
      badge: 'Theme',
    };
  }

  // 3. Language commands ("Hindi", "Gujarati", "English")
  if (q.includes('hindi') || q.includes('हिन्दी')) {
    return {
      kind: 'language',
      label: 'Switch Language to हिन्दी (Hindi)',
      subtitle: 'Update navigation, hero & quick services to Hindi',
      lang: 'hi',
      langLabel: 'हिन्दी (Hindi)',
      badge: 'Language',
    };
  }
  if (q.includes('gujarati') || q.includes('ગુજરાતી')) {
    return {
      kind: 'language',
      label: 'Switch Language to ગુજરાતી (Gujarati)',
      subtitle: 'Update navigation, hero & quick services to Gujarati',
      lang: 'gu',
      langLabel: 'ગુજરાતી (Gujarati)',
      badge: 'Language',
    };
  }
  if (q.includes('english')) {
    return {
      kind: 'language',
      label: 'Switch Language to English',
      subtitle: 'Update navigation, hero & quick services to English',
      lang: 'en',
      langLabel: 'English',
      badge: 'Language',
    };
  }

  // 4. Platform ticket / UTS
  if (q.includes('platform ticket') || q.includes('uts') || q === 'platform') {
    return {
      kind: 'navigate',
      label: 'Open UTS Paperless & Platform Ticket Pass',
      subtitle: 'Instant ₹10 platform pass or unreserved QR at Station Hub',
      href: '/station-hub?uts=1',
      badge: 'UTS',
    };
  }

  // 5. My Trips / Refunds / TDR / R-Wallet
  if (
    q.includes('my trips') ||
    q === 'trips' ||
    q.includes('refund') ||
    q.includes('tdr') ||
    q.includes('r-wallet') ||
    q.includes('rwallet') ||
    q.includes('wallet')
  ) {
    return {
      kind: 'navigate',
      label: 'Open My Trips, Refunds, TDR & R-Wallet',
      subtitle: 'Track upcoming journeys, live refunds, TDR claims & UPI top-up',
      href: '/trips',
      badge: 'Trips',
    };
  }

  // 6. RailMadad / Emergency / 139
  if (q.includes('railmadad') || q.includes('rail madad') || q.includes('emergency') || q.includes('139')) {
    return {
      kind: 'navigate',
      label: 'Open RailMadad 139 Emergency & Support Drawer',
      subtitle: '1-tap medical, security, cleanliness & coach assistance for PNR 4829104821',
      href: '/pnr-command/4829104821?madad=1',
      badge: '139 SOS',
    };
  }

  // 7. Detect 5-digit train number for vacancy
  const trainMatch = q.match(/\b(\d{5})\b/);
  if (trainMatch && (q.includes('vacan') || q.includes('berth') || q.includes('coach') || /\bb[1-8]\b/.test(q))) {
    const coachMatch = q.match(/\b(b[1-8])\b/i);
    const coach = coachMatch ? coachMatch[1].toUpperCase() : 'B4';
    return {
      kind: 'navigate',
      label: `Live 72-Berth Vacancy · Train ${trainMatch[1]} (${coach})`,
      subtitle: 'Interactive coach SVG map & segment booking',
      href: `/vacancy?train=${trainMatch[1]}&coach=${coach}`,
      badge: 'Vacancy',
    };
  }

  // 8. Detect station pair ("delhi to mumbai")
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
      kind: 'navigate',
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
  const { theme, toggleTheme, setTheme } = useTheme();
  const { setLanguage } = useLanguage();
  const isDark = theme === 'dark';
  const [query, setQuery] = useState('');
  const [selectedValue, setSelectedValue] = useState('');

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

  const parsedIntent = useMemo(() => parseNaturalQuery(query, theme), [query, theme]);

  useEffect(() => {
    if (parsedIntent) {
      setSelectedValue(`__smart__${parsedIntent.label}`);
    }
  }, [parsedIntent]);

  const closeAndReset = () => {
    onOpenChange(false);
    setQuery('');
    setSelectedValue('');
  };

  const navigate = (href: string) => {
    closeAndReset();
    router.push(href);
  };

  const handleThemeAction = (target: 'toggle' | 'dark' | 'light') => {
    const nextTheme = target === 'toggle' ? (theme === 'dark' ? 'light' : 'dark') : target;
    if (target === 'toggle') {
      toggleTheme();
    } else {
      setTheme(target);
    }
    closeAndReset();
    toast.success(`Switched to ${nextTheme === 'dark' ? 'Dark Mode' : 'Light Mode'}`, {
      toasterId: COMMAND_TOASTER_ID,
    });
  };

  const handleLanguageAction = (lang: LanguageCode, langLabel: string) => {
    setLanguage(lang);
    closeAndReset();
    toast.success(`Language switched to ${langLabel}`, {
      toasterId: COMMAND_TOASTER_ID,
    });
  };

  const executeIntent = (intent: ParsedIntent) => {
    if (intent.kind === 'navigate') {
      navigate(intent.href);
    } else if (intent.kind === 'theme') {
      handleThemeAction(intent.target);
    } else {
      handleLanguageAction(intent.lang, intent.langLabel);
    }
  };

  return (
    <>
      <Toaster
        id={COMMAND_TOASTER_ID}
        richColors
        position="top-right"
        theme={isDark ? 'dark' : 'light'}
      />

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[14vh] px-4 bg-black/50 backdrop-blur-xs"
          onClick={() => onOpenChange(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Travel Command Bar"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-xl rounded-2xl overflow-hidden border shadow-2xl ${
              isDark
                ? 'bg-[#0F172A] border-[#E8C166]/30 text-slate-100'
                : 'bg-white border-slate-200 text-[#0F1E3D]'
            }`}
          >
            <Command
              label="Bharat Rail Travel Command Bar"
              value={selectedValue}
              onValueChange={setSelectedValue}
              loop
            >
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
                  placeholder='Search PNR, "UTS", "RailMadad", "Dark mode", "Hindi"…'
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

              <Command.List className="max-h-[360px] overflow-y-auto p-2">
                <Command.Empty className="py-8 text-center text-xs text-[var(--text-muted)]">
                  Try a 10-digit PNR, &ldquo;Platform ticket&rdquo;, &ldquo;My trips&rdquo;, &ldquo;RailMadad&rdquo;, &ldquo;Dark mode&rdquo;, or &ldquo;Hindi&rdquo;.
                </Command.Empty>

                {parsedIntent && (
                  <Command.Group
                    forceMount
                    heading="Instant Command"
                    className="px-2 py-1 text-[11px] font-semibold text-[var(--text-muted)]"
                  >
                    <Command.Item
                      forceMount
                      value={`__smart__${parsedIntent.label}`}
                      onSelect={() => executeIntent(parsedIntent)}
                      className={`mt-1 flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer ${
                        isDark
                          ? 'bg-[#E8C166]/15 text-[#F8FAFC] aria-selected:bg-[#E8C166]/25'
                          : 'bg-[#F4F7FC] text-[#0F1E3D] border border-[#D97706]/30 aria-selected:bg-amber-50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Zap size={16} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
                        <div className="min-w-0">
                          <div className="font-semibold truncate">{parsedIntent.label}</div>
                          <div className="text-xs text-[var(--text-secondary)] truncate">
                            {parsedIntent.subtitle}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                          isDark
                            ? 'bg-[#E8C166]/20 text-[#E8C166]'
                            : 'bg-[#0F1E3D] text-white'
                        }`}
                      >
                        {parsedIntent.badge}
                        <ArrowRight size={11} />
                      </span>
                    </Command.Item>
                  </Command.Group>
                )}

                <Command.Group
                  heading="Quick Destinations"
                  className="px-2 py-1.5 text-[11px] font-semibold text-[var(--text-muted)]"
                >
                  <Command.Item
                    value="Smart PNR Command Center 4829104821"
                    onSelect={() => navigate('/pnr-command/4829104821')}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
                  >
                    <Ticket size={15} className="text-[#10B981]" />
                    <span>PNR Command Center · 482-9104821</span>
                  </Command.Item>
                  <Command.Item
                    value="Platform ticket UTS pass Station Hub"
                    onSelect={() => navigate('/station-hub?uts=1')}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
                  >
                    <QrCode size={15} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
                    <span>UTS Platform &amp; Unreserved QR Pass</span>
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
                    value="RailMadad Emergency 139 Support"
                    onSelect={() => navigate('/pnr-command/4829104821?madad=1')}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
                  >
                    <LifeBuoy size={15} className="text-rose-500" />
                    <span>RailMadad Emergency Assistance (139)</span>
                  </Command.Item>
                  <Command.Item
                    value="Search New Delhi to Mumbai Central trains"
                    onSelect={() => navigate('/search?from=NDLS&to=MMCT&class=3A&quota=General')}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
                  >
                    <Train size={15} className="text-[#2563EB] dark:text-[#E8C166]" />
                    <span>New Delhi (NDLS) → Mumbai Central (MMCT)</span>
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
                    value="Bharat Rail Station Hub Lounges & Retiring Rooms"
                    onSelect={() => navigate('/station-hub')}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
                  >
                    <Building2 size={15} className="text-[#D96B27]" />
                    <span>Bharat Rail Station Hub · Lounges &amp; Cloakrooms</span>
                  </Command.Item>
                </Command.Group>

                <Command.Group
                  heading="Preferences & Instant Actions"
                  className="px-2 py-1.5 text-[11px] font-semibold text-[var(--text-muted)]"
                >
                  <Command.Item
                    value="Switch theme Dark mode Light mode"
                    onSelect={() => handleThemeAction('toggle')}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
                  >
                    <span className="flex items-center gap-3">
                      {isDark ? (
                        <Sun size={15} className="text-[#E8C166]" />
                      ) : (
                        <Moon size={15} className="text-[#0F1E3D]" />
                      )}
                      <span>Switch Theme ({isDark ? 'Dark → Light' : 'Light → Dark'})</span>
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">Toggle</span>
                  </Command.Item>
                  <Command.Item
                    value="Switch language to Hindi हिन्दी"
                    onSelect={() => handleLanguageAction('hi', 'हिन्दी (Hindi)')}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
                  >
                    <span className="flex items-center gap-3">
                      <Globe size={15} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
                      <span>Switch Language · हिन्दी (Hindi)</span>
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">HI</span>
                  </Command.Item>
                  <Command.Item
                    value="Switch language to Gujarati ગુજરાતી"
                    onSelect={() => handleLanguageAction('gu', 'ગુજરાતી (Gujarati)')}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
                  >
                    <span className="flex items-center gap-3">
                      <Globe size={15} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
                      <span>Switch Language · ગુજરાતી (Gujarati)</span>
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">GU</span>
                  </Command.Item>
                  <Command.Item
                    value="Switch language to English"
                    onSelect={() => handleLanguageAction('en', 'English')}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm cursor-pointer aria-selected:bg-slate-100 dark:aria-selected:bg-white/10"
                  >
                    <span className="flex items-center gap-3">
                      <Globe size={15} className={isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'} />
                      <span>Switch Language · English</span>
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">EN</span>
                  </Command.Item>
                </Command.Group>
              </Command.List>

              <div
                className={`px-4 py-2.5 border-t text-[11px] flex flex-wrap items-center justify-between gap-2 text-[var(--text-muted)] ${
                  isDark ? 'border-[#E8C166]/15 bg-[#0B1120]/70' : 'border-slate-100 bg-[#F4F7FC]'
                }`}
              >
                <span>Bharat Rail Travel Command Bar</span>
                <span className="font-mono text-[10.5px] tracking-tight tabular-nums">
                  ↑↓ Navigate · ↵ Open · Esc Close
                </span>
              </div>
            </Command>
          </div>
        </div>
      )}
    </>
  );
}
