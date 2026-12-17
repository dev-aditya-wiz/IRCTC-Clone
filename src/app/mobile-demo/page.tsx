'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Mic, QrCode, Sparkles, Ticket, Train } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Toaster, toast } from 'sonner';

import { PremiumNavbar } from '@/components/ui/PremiumNavbar';
import { SwipeToPaySlider } from '@/components/mobile/SwipeToPaySlider';
import { useTheme } from '@/context/ThemeContext';
import { useAiAssistant } from '@/context/AiAssistantContext';
import { cn } from '@/lib/utils';

export default function MobileShowcase() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { openAssistant } = useAiAssistant();
  const [activeTab, setActiveTab] = useState<'home' | 'pass' | 'checkout'>('home');
  const [demoPaid, setDemoPaid] = useState(false);

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col transition-colors',
        isDark ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F4F7FC] text-[#0F1E3D]'
      )}
    >
      <Toaster richColors position="top-center" theme={isDark ? 'dark' : 'light'} />
      <PremiumNavbar />

      <div className="flex-1 px-4 py-8 flex flex-col items-center justify-center">
        <div className="text-center mb-6 max-w-xl">
          <p
            className={cn(
              'text-[11px] font-bold uppercase tracking-[0.18em] mb-1.5',
              isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
            )}
          >
            Stage 8 • Mobile PWA Experience
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            IRCTC NextGen Mobile Showcase
          </h1>
          <p className={cn('text-xs sm:text-sm mt-1', isDark ? 'text-slate-400' : 'text-slate-600')}>
            Preview all 3 mobile PWA flows side-by-side or open the full responsive routes below.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5 mb-6">
          {(
            [
              { id: 'home', label: '1. Smart AI Home' },
              { id: 'pass', label: '2. Boarding Pass' },
              { id: 'checkout', label: '3. 1-Tap Checkout' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setDemoPaid(false);
              }}
              className={cn(
                'px-4 py-2 rounded-full font-bold text-xs border transition-colors cursor-pointer',
                activeTab === tab.id
                  ? isDark
                    ? 'gold-gradient-btn border-transparent'
                    : 'navy-btn border-transparent'
                  : isDark
                    ? 'bg-[#131C31] border-[#E8C166]/25 text-slate-300'
                    : 'bg-white border-slate-200 text-[#0F1E3D]'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* iPhone Mockup Frame */}
        <div
          className={cn(
            'w-[365px] h-[740px] rounded-[42px] shadow-2xl border-[8px] overflow-hidden flex flex-col relative transition-colors',
            isDark
              ? 'bg-[#0B1120] border-[#1E293B] text-[#F8FAFC]'
              : 'bg-[#F4F7FC] border-slate-800 text-[#0F1E3D]'
          )}
        >
          {/* Dynamic Island */}
          <div className="h-6 w-full flex justify-center pt-1.5 shrink-0">
            <div className="w-28 h-4 bg-black rounded-full" />
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'home' && (
              <div className="space-y-3.5">
                <div className="flex justify-between items-center">
                  <span className="font-extrabold text-[17px]">Namaste, Rahul 👋</span>
                  <Link
                    href="/"
                    className={cn(
                      'text-[11px] font-bold inline-flex items-center gap-1',
                      isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'
                    )}
                  >
                    Open Live <ArrowRight size={11} />
                  </Link>
                </div>

                <div
                  className={cn(
                    'rounded-2xl border p-3.5 space-y-2',
                    isDark ? 'bg-[#131C31] border-[#E8C166]/25' : 'bg-white border-slate-200'
                  )}
                >
                  <div className="flex justify-between text-xs font-bold">
                    <span>Mumbai CSMT (CSTM)</span>
                    <span>→</span>
                    <span>New Delhi (NDLS)</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                    <span>Tomorrow, 10 Dec</span>
                    <span>3A, 2 Travelers</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openAssistant('Trains to Delhi tomorrow morning')}
                  className={cn(
                    'w-full rounded-2xl p-[1.5px] text-left cursor-pointer',
                    isDark
                      ? 'bg-gradient-to-r from-[#E8C166]/65 to-[#60A5FA]/50'
                      : 'bg-gradient-to-r from-[#F97316]/50 to-[#3B82F6]/50'
                  )}
                >
                  <div
                    className={cn(
                      'rounded-[14px] px-3.5 py-3 flex items-center gap-3',
                      isDark ? 'bg-[#131C31]' : 'bg-white'
                    )}
                  >
                    <Mic size={16} className={isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold text-[var(--text-muted)]">
                        Ask AI Voice Prompt
                      </p>
                      <p className="text-xs font-bold truncate">
                        Trains to Delhi tomorrow morning
                      </p>
                    </div>
                    <Sparkles size={14} className={isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'} />
                  </div>
                </button>

                <div className="grid grid-cols-2 gap-2.5 text-xs font-bold">
                  <Link
                    href="/booking"
                    className={cn(
                      'border p-3.5 rounded-xl flex items-center gap-2',
                      isDark ? 'bg-[#131C31] border-[#E8C166]/20' : 'bg-white border-slate-200'
                    )}
                  >
                    <Ticket size={15} />
                    <span>Book Tickets</span>
                  </Link>
                  <Link
                    href="/pnr-command/4829104821"
                    className={cn(
                      'border p-3.5 rounded-xl flex items-center gap-2',
                      isDark ? 'bg-[#131C31] border-[#E8C166]/20' : 'bg-white border-slate-200'
                    )}
                  >
                    <Train size={15} />
                    <span>Live Status</span>
                  </Link>
                  <Link
                    href="/pass/4238910452"
                    className={cn(
                      'border p-3.5 rounded-xl flex items-center gap-2',
                      isDark ? 'bg-[#131C31] border-[#E8C166]/20' : 'bg-white border-slate-200'
                    )}
                  >
                    <QrCode size={15} />
                    <span>PNR Enquiry</span>
                  </Link>
                  <Link
                    href="/pnr-command/4829104821#ecatering-section"
                    className={cn(
                      'border p-3.5 rounded-xl flex items-center gap-2',
                      isDark ? 'bg-[#131C31] border-[#E8C166]/20' : 'bg-white border-slate-200'
                    )}
                  >
                    <span>Food on Track</span>
                  </Link>
                </div>
              </div>
            )}

            {activeTab === 'pass' && (
              <div className="space-y-3 text-center">
                <div className="rounded-2xl overflow-hidden border border-[#E8C166]/30">
                  <div className="bg-[#0F1E3D] text-white p-4 space-y-2.5">
                    <p className="text-[11px] font-mono-num text-slate-300">PNR 423-8910452</p>
                    <p className="font-bold text-sm">Mumbai Central → New Delhi</p>
                    <div
                      className="rounded-xl p-2.5 text-[#0F1E3D] font-extrabold text-xs"
                      style={{
                        background:
                          'linear-gradient(135deg, #F3D58D 0%, #E8C166 55%, #D4A338 100%)',
                      }}
                    >
                      COACH B4 • SEAT 31 • SL
                      <span className="block text-[10px] font-bold opacity-85">
                        Lower Berth • Confirmed
                      </span>
                    </div>
                  </div>
                  <div className={cn('p-4', isDark ? 'bg-[#131C31]' : 'bg-[#F8F3E6]')}>
                    <div className="inline-flex rounded-xl bg-white p-2.5 border border-slate-200">
                      <QRCodeSVG value="PNR4238910452-B4-31" size={136} fgColor="#0F1E3D" />
                    </div>
                    <p className="font-bold text-sm mt-2">Rahul Sharma</p>
                  </div>
                </div>
                <Link
                  href="/pass/4238910452"
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold',
                    isDark ? 'gold-gradient-btn' : 'navy-btn'
                  )}
                >
                  <span>Open Full Boarding Pass</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            )}

            {activeTab === 'checkout' && (
              <div className="space-y-4">
                <div
                  className={cn(
                    'border p-2.5 rounded-xl text-xs font-bold text-center',
                    isDark
                      ? 'bg-amber-500/15 border-[#E8C166]/35 text-[#F3D58D]'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  )}
                >
                  Tatkal Window Open • 08:42 min remaining
                </div>
                <div
                  className={cn(
                    'border rounded-xl p-3.5',
                    isDark ? 'bg-[#131C31] border-[#E8C166]/20' : 'bg-white border-slate-200'
                  )}
                >
                  <p className="font-bold text-sm">12951 Rajdhani Exp (3A)</p>
                  <p className="text-xs text-emerald-500 font-bold mt-1">42 Seats Available</p>
                </div>
                <div
                  className={cn(
                    'border rounded-xl p-3.5 space-y-1.5 text-xs',
                    isDark ? 'bg-[#131C31] border-[#E8C166]/20' : 'bg-white border-slate-200'
                  )}
                >
                  <div className="flex justify-between">
                    <span>Base Fare</span>
                    <span className="font-mono-num">₹1,120</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tatkal Charge</span>
                    <span className="font-mono-num">₹120</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-sm pt-1.5 border-t border-slate-200 dark:border-slate-700">
                    <span>Total Fare</span>
                    <span className="font-mono-num">₹1,240</span>
                  </div>
                </div>
                <SwipeToPaySlider
                  label="Swipe to Pay ₹1,240 via UPI"
                  isCompleted={demoPaid}
                  completedLabel="PNR Confirmed!"
                  isDark={isDark}
                  onComplete={() => {
                    setDemoPaid(true);
                    toast.success('1-Tap Tatkal Demo Paid via UPI!');
                  }}
                />
                <div className="text-center">
                  <Link
                    href="/booking"
                    className={cn(
                      'text-xs font-bold inline-flex items-center gap-1',
                      isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'
                    )}
                  >
                    <span>Open Live Tatkal Checkout</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Nav */}
          <div
            className={cn(
              'h-14 border-t flex justify-around items-center text-[10px] font-bold shrink-0',
              isDark
                ? 'bg-[#0B1120] border-[#E8C166]/20 text-slate-400'
                : 'bg-white border-slate-200 text-slate-500'
            )}
          >
            <span className={isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'}>Home</span>
            <span>My Trips</span>
            <span>Live Tracking</span>
            <span>Profile</span>
          </div>
        </div>
      </div>
    </div>
  );
}
