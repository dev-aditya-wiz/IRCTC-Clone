'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Printer,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';

import { BharatRailLogo } from '@/components/BharatRailLogo';
import type { PnrCommandDetails } from '@/lib/pnr-command-data';
import { cn } from '@/lib/utils';

export function PerforatedTearLine({
  isDark,
  surfaceClass,
}: {
  isDark: boolean;
  surfaceClass?: string;
}) {
  return (
    <div
      className={cn(
        'relative flex items-center justify-between',
        surfaceClass ?? (isDark ? 'bg-[#131C31]' : 'bg-white')
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          '-ml-3.5 h-7 w-7 rounded-full border shrink-0',
          isDark
            ? 'bg-[#0B1120] border-[#E8C166]/30'
            : 'bg-[#F4F7FC] border-slate-200'
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          'flex-1 border-t-2 border-dashed mx-2',
          isDark ? 'border-[#E8C166]/30' : 'border-slate-300'
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          '-mr-3.5 h-7 w-7 rounded-full border shrink-0',
          isDark
            ? 'bg-[#0B1120] border-[#E8C166]/30'
            : 'bg-[#F4F7FC] border-slate-200'
        )}
      />
    </div>
  );
}

export interface PassActionStripProps {
  isDark: boolean;
  copyLabel: string;
  copyValue: string;
  copyToastMessage: string;
  whatsappText: string;
  onDownloadIcs: () => void;
  icsLabel?: string;
}

export function PassActionStrip({
  isDark,
  copyLabel,
  copyValue,
  copyToastMessage,
  whatsappText,
  onDownloadIcs,
  icsLabel = 'Download .ics',
}: PassActionStripProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(copyValue);
      }
      setCopied(true);
      toast.success(copyToastMessage);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.info(copyValue);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  const actionBtnClass = cn(
    'flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[10.5px] font-bold transition-colors cursor-pointer text-center',
    isDark
      ? 'border-[#E8C166]/20 bg-[#0B1120]/70 text-slate-200 hover:border-[#E8C166]/50 hover:text-[#E8C166]'
      : 'border-slate-200 bg-[#F4F7FC] text-[#0F1E3D] hover:bg-slate-100/80 hover:border-slate-300'
  );

  return (
    <div
      className={cn(
        'no-print grid grid-cols-4 gap-1.5 pt-3.5 border-t',
        isDark ? 'border-[#E8C166]/20' : 'border-slate-200/80'
      )}
    >
      <button type="button" onClick={handlePrint} className={actionBtnClass}>
        <Printer size={14} className={isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'} />
        <span className="leading-tight">Print / PDF</span>
      </button>

      <button type="button" onClick={() => void handleCopy()} className={actionBtnClass}>
        {copied ? (
          <Check size={14} className="text-emerald-500" />
        ) : (
          <Copy size={14} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
        )}
        <span className="leading-tight">{copied ? 'Copied' : copyLabel}</span>
      </button>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className={actionBtnClass}
      >
        <MessageCircle size={14} className="text-emerald-500" />
        <span className="leading-tight">WhatsApp</span>
      </a>

      <button type="button" onClick={onDownloadIcs} className={actionBtnClass}>
        <CalendarPlus size={14} className={isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'} />
        <span className="leading-tight">{icsLabel}</span>
      </button>
    </div>
  );
}

export function TactileBoardingPass({
  details,
  isDark,
  onDownloadIcs,
  compact = false,
}: {
  details: PnrCommandDetails;
  isDark: boolean;
  onDownloadIcs: () => void;
  compact?: boolean;
}) {
  const qrPayload = JSON.stringify({
    v: 'IRCTC-OFFLINE-PASS-v1',
    pnr: details.formattedPnr,
    train: details.trainNumber,
    from: details.fromCode,
    to: details.toCode,
    coach: details.coach,
    berth: details.berth,
    berthType: details.berthType,
    platform: details.platform,
    passenger: details.passengerName,
    status: details.status,
    nextHalt: details.nextHalt,
    eta: details.nextHaltEta,
  });

  const whatsappSummary = [
    `*Bharat Rail Digital Boarding Pass*`,
    `Train: ${details.trainNumber} ${details.trainName}`,
    `Route: ${details.fromCode} → ${details.toCode} (${details.departureTime} – ${details.arrivalTime})`,
    `PNR: ${details.formattedPnr} · ${details.status}`,
    `Seat: Coach ${details.coach} · Berth ${details.berth} (${details.berthType})`,
    `Platform: ${details.platform} · Next Halt: ${details.nextHalt} (${details.nextHaltEta})`,
    `Passenger: ${details.passengerName}`,
  ].join('\n');

  return (
    <article
      aria-label={`Digital Boarding Pass for PNR ${details.formattedPnr}`}
      className={cn(
        'print-pass-target rounded-[22px] overflow-hidden border shadow-xl transition-colors',
        isDark
          ? 'bg-[#131C31] border-[#E8C166]/35 text-[#F8FAFC] shadow-[0_18px_48px_rgba(0,0,0,0.65)]'
          : 'bg-white border-slate-200 text-[#0F1E3D] shadow-[0_16px_42px_rgba(15,30,61,0.12)]'
      )}
    >
      {/* Top Header Band: Bharat Rail Emblem + Route + Confirmed Emerald Pill */}
      <div
        className={cn(
          'px-5 py-4 border-b',
          isDark
            ? 'bg-[#0B1120]/90 border-[#E8C166]/20'
            : 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={cn(
                'rounded-lg p-1 shrink-0 border',
                isDark
                  ? 'bg-[#131C31] border-[#E8C166]/35'
                  : 'bg-white/95 border-white/20'
              )}
            >
              <BharatRailLogo variant="icon" height={24} />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8C166]">
                BHARAT RAIL · PASS
              </p>
              <p className="text-xs font-bold text-white truncate tabular-nums">
                {details.trainNumber} {details.trainName}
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
            {details.status}
          </span>
        </div>

        {/* Route Header (NDLS → MMCT) */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-extrabold tracking-tight text-white tabular-nums">
                {details.fromCode}
              </span>
              <span className="font-mono text-xs font-semibold text-[#E8C166] tabular-nums">
                {details.departureTime}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 truncate">
              {details.fromName.replace(/\s+[A-Z]{2,4}$/, '')}
            </p>
          </div>

          <div className="flex flex-col items-center shrink-0 px-1">
            <div className="flex items-center gap-1 text-[#E8C166]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8C166]" />
              <span className="w-6 h-px bg-[#E8C166]/60" />
              <ArrowRight size={14} />
            </div>
            <span className="font-mono text-[9.5px] text-slate-300 mt-1 tabular-nums">
              {details.durationLabel}
            </span>
          </div>

          <div className="min-w-0 text-right">
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-xs font-semibold text-[#E8C166] tabular-nums">
                {details.arrivalTime}
              </span>
              <span className="font-mono text-2xl font-extrabold tracking-tight text-white tabular-nums">
                {details.toCode}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 truncate">
              {details.toName.replace(/\s+[A-Z]{2,4}$/, '')}
            </p>
          </div>
        </div>
      </div>

      {/* Monospace Seat-Assignment Grid */}
      <div className={cn('px-5', compact ? 'py-3.5' : 'py-4')}>
        <div
          className={cn(
            'grid grid-cols-3 gap-px rounded-xl overflow-hidden border',
            isDark
              ? 'bg-[#E8C166]/15 border-[#E8C166]/20'
              : 'bg-slate-200 border-slate-200'
          )}
        >
          {[
            { label: 'PNR', value: details.formattedPnr, highlight: true },
            { label: 'COACH', value: `COACH ${details.coach}`, highlight: true },
            { label: 'BERTH', value: `BERTH ${details.berth}`, highlight: true },
            { label: 'BERTH TYPE', value: details.berthType.toUpperCase(), highlight: false },
            { label: 'PLATFORM', value: details.platform.toUpperCase(), highlight: false },
            { label: 'PASSENGER', value: details.passengerName.toUpperCase(), highlight: false },
          ].map((cell) => (
            <div
              key={cell.label}
              className={cn(
                'px-2.5 py-2',
                isDark ? 'bg-[#0B1120]/85' : 'bg-[#F4F7FC]'
              )}
            >
              <span
                className={cn(
                  'block font-mono text-[9px] font-bold uppercase tracking-[0.14em]',
                  isDark ? 'text-slate-400' : 'text-slate-500'
                )}
              >
                {cell.label}
              </span>
              <span
                className={cn(
                  'mt-0.5 block font-mono text-[11.5px] font-extrabold tracking-tight truncate tabular-nums',
                  cell.highlight
                    ? isDark
                      ? 'text-[#E8C166]'
                      : 'text-[#0F1E3D]'
                    : isDark
                      ? 'text-slate-200'
                      : 'text-slate-700'
                )}
              >
                {cell.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Authentic Semicircular Ticket Notches + Horizontal Dashed Tear-Line */}
      <PerforatedTearLine
        isDark={isDark}
        surfaceClass={isDark ? 'bg-[#131C31]' : 'bg-white'}
      />

      {/* Scannable QR Code + Bottom Action Strip */}
      <div className={cn('px-5 pb-4', compact ? 'pt-3 space-y-3' : 'pt-4 space-y-4')}>
        <div className="flex flex-col items-center text-center">
          <div className="rounded-xl bg-white p-3 border border-slate-200 shadow-xs">
            <QRCodeSVG
              value={qrPayload}
              size={compact ? 148 : 164}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#0F1E3D"
            />
          </div>
          <p className="mt-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            TTE-Verifiable Offline Rail QR · {details.nextHalt} ({details.nextHaltEta})
          </p>
        </div>

        <PassActionStrip
          isDark={isDark}
          copyLabel="Copy PNR"
          copyValue={details.rawPnr}
          copyToastMessage={`PNR ${details.formattedPnr} copied to clipboard`}
          whatsappText={whatsappSummary}
          onDownloadIcs={onDownloadIcs}
        />
      </div>
    </article>
  );
}
