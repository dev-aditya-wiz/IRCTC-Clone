'use client';

import React, { Suspense, useMemo } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowRight, ChevronLeft, Navigation, UtensilsCrossed } from 'lucide-react';
import { Toaster, toast } from 'sonner';

import { TactileBoardingPass } from '@/components/pnr/TactileBoardingPass';
import { PremiumNavbar } from '@/components/ui/PremiumNavbar';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { useTheme } from '@/context/ThemeContext';
import { buildBoardingPassIcs, getPnrCommandDetails } from '@/lib/pnr-command-data';
import { cn } from '@/lib/utils';

function DigitalBoardingPassContent() {
  const params = useParams<{ pnr: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const rawPnr = typeof params?.pnr === 'string' ? params.pnr : '4829104821';
  const details = useMemo(() => getPnrCommandDetails(rawPnr), [rawPnr]);

  const handleDownloadIcs = () => {
    const icsBody = buildBoardingPassIcs(details);
    const blob = new Blob([icsBody], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BharatRail-BoardingPass-${details.rawPnr}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Offline .ics Calendar Pass downloaded');
  };

  return (
    <div
      className={cn(
        'min-h-[100dvh] flex flex-col transition-colors',
        isDark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F4F7FC] text-[#0F1E3D]'
      )}
    >
      <Toaster richColors position="top-center" theme={isDark ? 'dark' : 'light'} />

      {/* Desktop Header */}
      <div className="no-print hidden md:block">
        <PremiumNavbar />
      </div>

      {/* Mobile Header */}
      <header className="no-print md:hidden pt-safe px-4 pt-3 pb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer active:scale-95',
            isDark
              ? 'border-[#E8C166]/25 bg-[#131C31] text-[#E8C166]'
              : 'border-slate-200 bg-white text-[#0F1E3D]'
          )}
        >
          <ChevronLeft size={18} />
        </button>

        <div className="text-center min-w-0">
          <h1 className="text-[16px] font-extrabold tracking-tight leading-tight">
            Digital Boarding Pass
          </h1>
          <p className={cn('text-[11px] truncate', isDark ? 'text-slate-400' : 'text-slate-500')}>
            {details.trainNumber} · {details.trainName}
          </p>
        </div>

        <ThemeToggle />
      </header>

      {/* Main Centered Tactile Boarding Pass */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 pb-10 pt-2 md:py-10">
        <div className="w-full max-w-[430px] space-y-4">
          <TactileBoardingPass
            details={details}
            isDark={isDark}
            onDownloadIcs={handleDownloadIcs}
          />

          {/* Quick Journey Links */}
          <div className="no-print grid grid-cols-3 gap-2">
            <Link
              href={`/pnr-command/${details.rawPnr}`}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-3 text-xs font-bold transition-colors',
                isDark
                  ? 'border-[#E8C166]/30 bg-[#131C31] text-[#E8C166] hover:bg-[#131C31]/80'
                  : 'border-slate-200 bg-white text-[#0F1E3D] hover:bg-slate-50'
              )}
            >
              <Navigation size={13} />
              <span>Track Live</span>
            </Link>

            <Link
              href={`/pnr-command/${details.rawPnr}#ecatering-section`}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-3 text-xs font-bold transition-colors',
                isDark
                  ? 'border-[#E8C166]/30 bg-[#131C31] text-slate-200 hover:text-[#E8C166]'
                  : 'border-slate-200 bg-white text-[#0F1E3D] hover:bg-slate-50'
              )}
            >
              <UtensilsCrossed size={13} />
              <span>Order Food</span>
            </Link>

            <Link
              href={`/pnr-command/${details.rawPnr}`}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold whitespace-nowrap',
                isDark ? 'gold-gradient-btn' : 'navy-btn'
              )}
            >
              <span>Command</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DigitalBoardingPassPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm font-medium opacity-75">
          Loading Digital Boarding Pass...
        </div>
      }
    >
      <DigitalBoardingPassContent />
    </Suspense>
  );
}
