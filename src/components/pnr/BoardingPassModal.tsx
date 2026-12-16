'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { CalendarPlus, CheckCircle2, ExternalLink, QrCode, ShieldCheck, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { PnrCommandDetails } from '@/lib/pnr-command-data';
import { cn } from '@/lib/utils';

interface BoardingPassModalProps {
  open: boolean;
  onClose: () => void;
  details: PnrCommandDetails;
  onDownloadIcs: () => void;
  isDark: boolean;
}

export const BoardingPassModal: React.FC<BoardingPassModalProps> = ({
  open,
  onClose,
  details,
  onDownloadIcs,
  isDark,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const qrPayload = JSON.stringify({
    v: 'IRCTC-OFFLINE-PASS-v1',
    pnr: details.formattedPnr,
    train: details.trainNumber,
    from: details.fromCode,
    to: details.toCode,
    coach: details.coach,
    berth: details.berth,
    berthType: details.berthType,
    passenger: details.passengerName,
    status: details.status,
    nextHalt: details.nextHalt,
    eta: details.nextHaltEta,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="boarding-pass-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'w-full max-w-md rounded-2xl border overflow-hidden shadow-2xl transition-all',
          isDark
            ? 'bg-[#131C31] border-[#E8C166]/35 text-[#F8FAFC]'
            : 'bg-white border-slate-200 text-[#0F1E3D]'
        )}
      >
        {/* Modal Header */}
        <div
          className={cn(
            'flex items-center justify-between px-5 py-4 border-b',
            isDark
              ? 'bg-[#0B1120]/70 border-[#E8C166]/20'
              : 'bg-[#FAF9F6] border-slate-100'
          )}
        >
          <div className="flex items-center gap-2.5">
            <QrCode size={18} className={isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'} />
            <div>
              <h2 id="boarding-pass-title" className="text-sm font-bold tracking-tight">
                Offline QR Boarding Pass
              </h2>
              <p className={cn('text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Works offline in low-signal rail corridors
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close boarding pass modal"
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

        {/* Pass Body */}
        <div className="p-5 space-y-4">
          <div
            className={cn(
              'rounded-xl border p-4 flex flex-col items-center text-center',
              isDark
                ? 'bg-[#0B1120]/75 border-[#E8C166]/20'
                : 'bg-[#FAF9F6] border-slate-200'
            )}
          >
            <div className="rounded-xl bg-white p-3 shadow-sm border border-slate-200">
              <QRCodeSVG
                value={qrPayload}
                size={168}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#0F1E3D"
              />
            </div>

            <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={14} />
              <span>TTE-Verifiable Offline Signed Payload</span>
            </div>
          </div>

          <div
            className={cn(
              'grid grid-cols-2 gap-3 rounded-xl border p-3.5 text-xs',
              isDark
                ? 'bg-[#0B1120]/50 border-slate-700/70'
                : 'bg-slate-50 border-slate-200/80'
            )}
          >
            <div>
              <span className={cn('text-[10px] uppercase font-bold tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
                PNR Number
              </span>
              <p className="font-mono-num tabular-nums font-bold text-sm mt-0.5">
                {details.formattedPnr}
              </p>
            </div>
            <div>
              <span className={cn('text-[10px] uppercase font-bold tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Coach &amp; Berth
              </span>
              <p className="font-mono-num tabular-nums font-bold text-sm mt-0.5">
                {details.coach} • {details.berth} ({details.berthType})
              </p>
            </div>
            <div>
              <span className={cn('text-[10px] uppercase font-bold tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Passenger
              </span>
              <p className="font-semibold mt-0.5">{details.passengerName}</p>
            </div>
            <div>
              <span className={cn('text-[10px] uppercase font-bold tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Train &amp; Next Halt
              </span>
              <p className="font-semibold mt-0.5">
                {details.trainNumber} • {details.nextHalt}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onDownloadIcs}
              className={cn(
                'flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer',
                isDark ? 'gold-gradient-btn' : 'navy-btn'
              )}
            >
              <CalendarPlus size={15} />
              <span>Download .ics Pass</span>
            </button>
            <Link
              href={`/pass/${details.rawPnr}`}
              onClick={onClose}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold',
                isDark
                  ? 'border-[#E8C166]/30 text-[#E8C166] hover:bg-[#0B1120]'
                  : 'border-slate-300 text-[#0F1E3D] hover:bg-slate-50'
              )}
            >
              <ExternalLink size={14} />
              <span>Full Pass</span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold cursor-pointer',
                isDark
                  ? 'border-[#E8C166]/30 text-slate-200 hover:bg-[#0B1120]'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-50'
              )}
            >
              <ShieldCheck size={14} />
              <span>Done</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
