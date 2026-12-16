'use client';

import React, { Suspense, useMemo } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowRight,
  CalendarPlus,
  ChevronLeft,
  Navigation,
  Share2,
  UtensilsCrossed,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Toaster, toast } from 'sonner';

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

  const rawPnr = typeof params?.pnr === 'string' ? params.pnr : '4238910452';
  const details = useMemo(() => getPnrCommandDetails(rawPnr), [rawPnr]);

  const qrPayload = useMemo(
    () =>
      JSON.stringify({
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
      }),
    [details]
  );

  const handleSharePass = async () => {
    const shareData = {
      title: `IRCTC Boarding Pass • PNR ${details.formattedPnr}`,
      text: `${details.trainNumber} ${details.trainName} (${details.fromCode} → ${details.toCode}) • Coach ${details.coach} Seat ${details.berth} (${details.berthType})`,
      url: typeof window !== 'undefined' ? window.location.href : '',
    };

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share(shareData);
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
        toast.success('Boarding pass link copied to clipboard!');
        return;
      }
    } catch {
      // User dismissed share sheet or clipboard blocked
    }
    toast.info(`PNR ${details.formattedPnr} ready for offline TTE scan.`);
  };

  const handleDownloadIcs = () => {
    const icsBody = buildBoardingPassIcs(details);
    const blob = new Blob([icsBody], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IRCTC-BoardingPass-${details.rawPnr}.ics`;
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
        isDark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#FAF9F6] text-[#0F1E3D]'
      )}
    >
      <Toaster richColors position="top-center" theme={isDark ? 'dark' : 'light'} />

      {/* Desktop Header */}
      <div className="hidden md:block">
        <PremiumNavbar />
      </div>

      {/* Mobile Header matching Mobile.png Screen 02 */}
      <header className="md:hidden pt-safe px-4 pt-3 pb-3 flex items-center justify-between gap-2">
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
            {details.trainNumber} • {details.trainName}
          </p>
        </div>

        <ThemeToggle />
      </header>

      {/* Main Centered Boarding Pass Ticket */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 pb-8 pt-2 md:py-10">
        <div className="w-full max-w-[400px]">
          {/* Boarding Pass Card */}
          <article
            aria-label={`Digital Boarding Pass for PNR ${details.formattedPnr}`}
            className={cn(
              'rounded-[22px] overflow-hidden border shadow-2xl',
              isDark
                ? 'border-[#E8C166]/35 shadow-[0_18px_50px_rgba(0,0,0,0.65)]'
                : 'border-[#E5E7EB] shadow-[0_18px_45px_rgba(15,30,61,0.14)]'
            )}
          >
            {/* Top Navy / Obsidian Card Header */}
            <div
              className={cn(
                'px-5 pt-5 pb-6 text-white',
                isDark
                  ? 'bg-gradient-to-b from-[#131C31] to-[#0F172A]'
                  : 'bg-[#0F1E3D]'
              )}
            >
              {/* PNR Pill */}
              <p className="text-center font-mono-num tabular-nums text-[12.5px] font-semibold tracking-[0.08em] text-slate-300">
                PNR {details.formattedPnr}
              </p>

              {/* Origin -> Destination */}
              <div className="mt-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[15px] font-bold leading-tight truncate text-white">
                    {details.fromName.replace(/\s+[A-Z]{2,4}$/, '')}
                  </p>
                  <p className="font-mono-num text-[11px] text-slate-300 mt-0.5">
                    ({details.fromCode})
                  </p>
                </div>

                <ArrowRight size={18} className="shrink-0 text-[#E8C166]" />

                <div className="min-w-0 text-right">
                  <p className="text-[15px] font-bold leading-tight truncate text-white">
                    {details.toName.replace(/\s+[A-Z]{2,4}$/, '')}
                  </p>
                  <p className="font-mono-num text-[11px] text-slate-300 mt-0.5">
                    ({details.toCode})
                  </p>
                </div>
              </div>

              {/* Brushed Gold Coach / Berth Banner */}
              <div
                className="mt-4 rounded-xl px-4 py-3 text-center text-[#0F1E3D] shadow-inner"
                style={{
                  background:
                    'linear-gradient(135deg, #F3D58D 0%, #E8C166 55%, #D4A338 100%)',
                }}
              >
                <p className="text-[13.5px] font-extrabold tracking-wide uppercase font-mono-num tabular-nums">
                  COACH {details.coach} • SEAT {details.berth} •{' '}
                  {details.tierLabel === 'SL' ? 'SL' : '3A'}
                </p>
                <p className="text-[11.5px] font-bold opacity-85 mt-0.5">
                  {details.berthType} • Confirmed
                </p>
              </div>

              {/* Live Platform & Departure Strip */}
              <div className="mt-4 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 flex items-center justify-between gap-2 text-[11.5px]">
                <span className="font-semibold text-slate-100 truncate">
                  {details.platform} • {details.departsInNote}
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-300 shrink-0">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-dot" />
                  {details.runningStatus}
                </span>
              </div>

              {/* Times & Distance Row */}
              <div className="mt-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[17px] font-extrabold font-mono-num tabular-nums text-white leading-none">
                    {details.departureTime}
                  </p>
                  <p className="text-[10.5px] text-slate-300 mt-1 font-mono-num">
                    ({details.fromCode})
                  </p>
                </div>

                <div className="flex-1 px-2 text-center">
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E8C166]" />
                    <span className="h-[1.5px] flex-1 bg-[#E8C166]/65" />
                    <span className="h-1.5 w-1.5 rounded-full border border-[#E8C166]" />
                  </div>
                  <p className="text-[10.5px] text-slate-300 font-mono-num tabular-nums">
                    {details.durationLabel} • {details.distanceLabel}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[17px] font-extrabold font-mono-num tabular-nums text-white leading-none">
                    {details.arrivalTime}
                  </p>
                  <p className="text-[10.5px] text-slate-300 mt-1 font-mono-num">
                    ({details.toCode})
                  </p>
                </div>
              </div>
            </div>

            {/* Perforated Tear Divider */}
            <div
              className={cn(
                'relative flex items-center justify-between px-4',
                isDark ? 'bg-[#131C31]' : 'bg-[#F8F3E6]'
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  '-ml-7 h-6 w-6 rounded-full border',
                  isDark ? 'bg-[#0B1120] border-[#E8C166]/30' : 'bg-[#FAF9F6] border-[#E5E7EB]'
                )}
              />
              <div
                aria-hidden="true"
                className={cn(
                  'flex-1 border-t-2 border-dashed mx-2',
                  isDark ? 'border-[#E8C166]/30' : 'border-[#D4C7AE]'
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  '-mr-7 h-6 w-6 rounded-full border',
                  isDark ? 'bg-[#0B1120] border-[#E8C166]/30' : 'bg-[#FAF9F6] border-[#E5E7EB]'
                )}
              />
            </div>

            {/* Scannable Offline QR Body + Bottom Action Bar */}
            <div
              className={cn(
                'px-5 pt-5 pb-4 text-center',
                isDark ? 'bg-[#131C31]' : 'bg-[#F8F3E6]'
              )}
            >
              <div className="inline-flex rounded-2xl bg-white p-3.5 shadow-sm border border-slate-200">
                <QRCodeSVG
                  value={qrPayload}
                  size={164}
                  level="M"
                  bgColor="#FFFFFF"
                  fgColor="#0F1E3D"
                />
              </div>

              <p
                className={cn(
                  'mt-3 text-[15px] font-extrabold tracking-tight',
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                )}
              >
                {details.passengerName}
              </p>
              <p className={cn('text-[11px] mt-0.5', isDark ? 'text-slate-400' : 'text-slate-600')}>
                Offline TTE-Verifiable Pass
              </p>

              {/* Bottom 3-Button Action Bar matching Mobile.png */}
              <div
                className={cn(
                  'mt-5 pt-3.5 border-t grid grid-cols-3 gap-2',
                  isDark ? 'border-[#E8C166]/20' : 'border-[#E4DAC4]'
                )}
              >
                <Link
                  href={`/pnr-command/${details.rawPnr}`}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold transition-transform active:scale-95',
                    isDark
                      ? 'text-[#F8FAFC] hover:bg-white/5'
                      : 'text-[#0F1E3D] hover:bg-white/60'
                  )}
                >
                  <Navigation size={16} className={isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'} />
                  <span>Track Live</span>
                </Link>

                <button
                  type="button"
                  onClick={() => void handleSharePass()}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold transition-transform active:scale-95 cursor-pointer',
                    isDark
                      ? 'text-[#F8FAFC] hover:bg-white/5'
                      : 'text-[#0F1E3D] hover:bg-white/60'
                  )}
                >
                  <Share2 size={16} className={isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'} />
                  <span>Share Pass</span>
                </button>

                <Link
                  href={`/pnr-command/${details.rawPnr}#ecatering-section`}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold transition-transform active:scale-95',
                    isDark
                      ? 'text-[#F8FAFC] hover:bg-white/5'
                      : 'text-[#0F1E3D] hover:bg-white/60'
                  )}
                >
                  <UtensilsCrossed
                    size={16}
                    className={isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'}
                  />
                  <span>Order Food</span>
                </Link>
              </div>
            </div>
          </article>

          {/* Optional Offline .ics Shortcut below card */}
          <div className="mt-4 flex items-center justify-between gap-3 px-1">
            <button
              type="button"
              onClick={handleDownloadIcs}
              className={cn(
                'flex-1 inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold cursor-pointer whitespace-nowrap',
                isDark
                  ? 'border-[#E8C166]/30 bg-[#131C31] text-[#E8C166] hover:bg-[#131C31]/80'
                  : 'border-slate-200 bg-white text-[#0F1E3D] hover:bg-slate-50'
              )}
            >
              <CalendarPlus size={14} />
              <span>Save .ics Calendar Pass</span>
            </button>
            <Link
              href={`/pnr-command/${details.rawPnr}`}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold whitespace-nowrap shrink-0',
                isDark ? 'gold-gradient-btn' : 'navy-btn'
              )}
            >
              <span>Command Center</span>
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
