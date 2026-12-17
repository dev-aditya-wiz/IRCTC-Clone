'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { ExternalLink, QrCode, X } from 'lucide-react';
import type { PnrCommandDetails } from '@/lib/pnr-command-data';
import { TactileBoardingPass } from '@/components/pnr/TactileBoardingPass';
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="boarding-pass-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'w-full max-w-md rounded-[26px] border p-3 sm:p-4 shadow-2xl transition-all my-auto',
          isDark
            ? 'bg-[#0B1120] border-[#E8C166]/35 text-[#F8FAFC]'
            : 'bg-[#F4F7FC] border-slate-200 text-[#0F1E3D]'
        )}
      >
        {/* Modal Header */}
        <div className="no-print flex items-center justify-between px-1.5 pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <QrCode size={16} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
            <div className="min-w-0">
              <h2 id="boarding-pass-title" className="text-sm font-extrabold tracking-tight truncate">
                Digital Railway Boarding Pass
              </h2>
              <p className={cn('text-[11px] truncate', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Offline TTE-verifiable · Apple Wallet &amp; SBB grade
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href={`/pass/${details.rawPnr}`}
              onClick={onClose}
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors',
                isDark
                  ? 'border-[#E8C166]/30 text-[#E8C166] hover:bg-[#131C31]'
                  : 'border-slate-200 bg-white text-[#0F1E3D] hover:bg-slate-50'
              )}
            >
              <ExternalLink size={12} />
              <span>Full Pass</span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close boarding pass modal"
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer',
                isDark
                  ? 'border-[#E8C166]/25 text-slate-300 hover:text-[#E8C166] hover:bg-[#131C31]'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-100'
              )}
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <TactileBoardingPass
          details={details}
          isDark={isDark}
          onDownloadIcs={onDownloadIcs}
          compact
        />
      </div>
    </div>
  );
};
