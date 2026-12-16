'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  Ticket as TicketIcon,
  Barcode,
  MapPin,
  User,
  AlertCircle,
  Utensils,
  ShareIcon,
  LogIn,
  LogOut,
  Train as TrainIcon,
} from 'lucide-react';
import { STATIONS } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

export default function BookingPage() {
  const [step, setStep] = useState<number>(1); // 1-indexed: 1=Train&Class, 2=Quota, 3=PassengerDetails, 4=Review&Pay
  const [showQr, setShowQr] = useState(false);
  const [boarding, setBoarding] = useState<{ name: string; class: string; status: string; number: string } | null>(null);
  const [countdown, setCountdown] = useState('07:42');

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown((c) => {
        const parts = c.split(':').map(Number);
        const m = parts[0] * 60 + parts[1] - 1;
        if (m < 0) return '00:00';
        return `${Math.floor(m / 60).toString().padStart(2, '0')}:${(m % 60).toString().padStart(2, '0')}`;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Saved passengers data
  const passengers = [
    {
      id: 'p1',
      name: 'Rohan Kapoor',
      age: 32,
      gender: 'M',
      relation: 'Self',
      preference: 'Lower Berth (LB)',
      tags: ['Priority Seat'],
      selected: true,
    },
    {
      id: 'p2',
      name: 'Ananya Kapoor',
      age: 29,
      gender: 'F',
      relation: 'Wife',
      preference: 'Side Lower (SL)',
      tags: ['Window Pref'],
      selected: true,
    },
    {
      id: 'p3',
      name: 'Suresh Kapoor',
      age: 61,
      gender: 'M',
      relation: 'Senior',
      preference: 'Lower Berth (LB)',
      selected: false,
    },
    {
      id: 'p4',
      name: 'Meena Kapoor',
      age: 58,
      gender: 'F',
      relation: 'Senior',
      preference: 'Lower Berth (LB)',
      selected: false,
    },
  ];

  const stations = STATIONS.map((s) => s.name);
  const autoComplete = (q: string) =>
    stations.filter((s) => s.toLowerCase().includes(q.toLowerCase())).slice(0, 5);

  const fromOptions = autoComplete('Delhi');
  const toOptions = autoComplete('Mumbai');
  const steps = ['Train & Class', 'Select Quota', 'Passenger Details & Berths', 'Review & Pay'];

  // Step 1: Train & Class
  return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors">
        {/* Top Navbar */}
        <nav className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/80 dark:bg-[#0B1120]/80 dark:border-[#E8C166]/20 backdrop-blur-lg">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-[#E8C166]/15 bg-slate-50 dark:bg-[#0D1426] text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-4 sm:gap-6">
                <span className="flex items-center gap-1">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse-dot dark:bg-emerald-400" />
                  <span className="font-semibold">Tatkal Window Active</span>
                </span>
                <span className="mono font-bold dark:text-[#E8C166]">11:02:14 AM</span>
              </div>
              <div className="hidden sm:flex items-center gap-4">
                <a href="#" className="hover:text-emerald-700 dark:hover:text-emerald-400">
                  Helpdesk <span className="bg-slate-100 px-1.5 py-0 rounded text-slate-500 dark:bg-[#131C31] dark:text-slate-300">139</span>
                </a>
                <span className="text-slate-300">|</span>
                <button onClick={() => setStep(2)} className="hover:text-emerald-700 dark:hover:text-emerald-400">
                  {/* ArrowRightIcon size={14} */}
                  Next
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between py-3">
              {/* Logo */}
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F1E3D] dark:bg-[#E8C166]/20 text-white dark:text-[#0B1120]">
                  <TrainIcon size={18} />
                </div>
                <div className="text-left">
                  <span className="font-bold text-slate-900 dark:text-white tracking-tight">IRCTC NEXTGEN</span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-medium">
                    Indian Railways
                  </span>
                </div>
              </Link>

              {/* Stepper */}
              <div className="hidden sm:flex items-center gap-6 text-sm font-medium">
                <span className="px-3 py-2 rounded-md transition bg-white/50 text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-[#1A253A]">
                  1. Train & Class
                </span>
                <span className="px-3 py-2 rounded-md transition bg-white/50 text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-[#1A253A]">
                  2. Select Quota
                </span>
                <span className="px-3 py-2 rounded-md transition bg-white/50 text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-[#1A253A]">
                  3. Passenger Details & Berths
                </span>
                <span className="px-3 py-2 rounded-md transition bg-white/50 text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-[#1A253A]">
                  4. Review & Pay
                </span>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="mx-auto max-w-6xl px-4 pt-8 pb-4">
          {/* Stepper */}
          <div className="flex flex-wrap items-center justify-center gap-y-2 text-sm">
            {steps.map((label, i) => {
              const stepNo = i + 1;
              const isDone = stepNo < step;
              const isActive = stepNo === step;
              return (
                <span key={label} className="flex items-center gap-1.5">
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold transition ${isDone ? 'bg-emerald-500 text-white' : isActive ? 'bg-[#0F1E3D] text-white dark:bg-[#E8C166] dark:text-[#0B1120]' : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400'}`}>
                    {stepNo}
                  </span>
                  <span className={cn(isActive && 'font-semibold text-[#0F1E3D] dark:text-[#E8C166]', isDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400')}>{label}</span>
                  {i < steps.length - 1 && <span className="text-slate-300 dark:text-slate-700">&#8594;</span>}
                </span>
              );
            })}
          </div>
        </div>

        {/* Step 1: Train & Class Selection */}
        {step === 1 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Quick-Select Saved Passengers (1-Click Tatkal)</h2>
            <div className="flex flex-wrap gap-4">
              {passengers.map((p, i) => (
                <div key={p.id} className="border rounded-xl p-3 cursor-pointer transition hover:border-emerald-500 dark:border-slate-700 dark:hover:border-emerald-400">
                  <div className="flex items-start gap-2">
                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                      <span className="text-sm font-semibold">{p.name[0]}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900 dark:text-white">{p.name}</span>
                        <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
                          ✓ Pre-selected
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span>{p.age} {p.gender === 'M' ? 'M ·' : 'F ·'} {p.relation}</span>
                        <span>{p.preference}</span>
                      </div>
                      {(p.tags ?? []).map((t) => (
                        <span key={t} className="mt-1 inline-flex items-center gap-1 rounded border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-500 dark:border-slate-700 dark:text-slate-400">{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              <button className="border-2 border-dashed border-slate-200 rounded-xl p-3 hover:border-emerald-500 dark:border-slate-700 dark:hover:border-emerald-400 transition">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">+ Add New Passenger</span>
              </button>
            </div>
            <p className="mt-3 flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              ✓ 2 Passengers selected for fast auto-fill booking
            </p>
          </section>
        )}

        {/* Step 2: Select Quota */}
        {step === 2 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Select Quota</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Choose your booking quota type for Tatkal availability
            </p>
            <div className="grid gap-4 lg:grid-cols-2">
              {['General', 'Tatkal', 'Ladies', 'Lower Berth / Sr. Citizen', 'Premium Tatkal'].map((q, i) => (
                <div key={q} className="border rounded-xl p-4 cursor-pointer transition hover:border-emerald-500 dark:border-slate-700 dark:hover:border-emerald-400">
                  <div className="flex items-center gap-3">
                    <div className="flex h-5 w-5 items-center justify-center rounded-lg border border-emerald-500 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400">
                      {i + 1}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">{q}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">Quota selection</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              className="mt-4 w-full rounded-xl bg-[#0F1E3D] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 dark:bg-[#E8C166] dark:text-[#0B1120] dark:hover:bg-[#FDE68A]"
              onClick={() => setStep(3)}
            >
              Continue to Passenger Details
            </button>
          </section>
        )}

        {/* Step 3: Passenger Details & Berths */}
        {step === 3 && (
          <section className="mx-auto max-w-6xl px-4 space-y-10 pt-2">
            {/* Left Main Column */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Card 1: Quick-Select Saved Passengers */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Quick-Select Saved Passengers (1-Click Tatkal)</h2>
                <div className="flex flex-wrap gap-4">
                  {passengers.map((p, i) => (
                    <div key={p.id} className="border rounded-xl p-3 cursor-pointer transition hover:border-emerald-500 dark:border-slate-700 dark:hover:border-emerald-400">
                      <div className="flex items-start gap-2">
                        <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                          <span className="text-sm font-semibold">{p.name[0]}</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-900 dark:text-white">{p.name}</span>
                            <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
                              ✓ Pre-selected
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            <span>{p.age} {p.gender === 'M' ? 'M ·' : 'F ·'} {p.relation}</span>
                            <span>{p.preference}</span>
                          </div>
                          {(p.tags ?? []).map((t) => (
                            <span key={t} className="mt-1 inline-flex items-center gap-1 rounded border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-500 dark:border-slate-700 dark:text-slate-400">{t}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                  <button className="border-2 border-dashed border-slate-200 rounded-xl p-3 hover:border-emerald-500 dark:border-slate-700 dark:hover:border-emerald-400 transition">
                    <span className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">+ Add New Passenger</span>
                  </button>
                </div>
                <p className="mt-3 flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  ✓ 2 Passengers selected for fast auto-fill booking
                </p>
              </div>

              {/* Card 2: Interactive Coach Berth Selector */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Interactive Coach Berth Selector</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">AC 3-Tier (3A) · Coach B4 · Bay 4 (Seats 25–32)</p>
                </div>

                <div className="relative">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-[#0B1120]/40">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">AISLE</span>
                      <div className="flex gap-1">
                        <span className="w-1 h-1.5 bg-slate-400 dark:bg-slate-500" />
                        <span className="w-1 h-1.5 bg-slate-400 dark:bg-slate-500" />
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                      {/* Left side berths */}
                      <div className="flex flex-col gap-2">
                        {[25, 26, 27].map((berth) => (
                          <div key={berth} className="rounded-lg border p-2 text-left text-sm font-medium transition shadow-sm">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900 dark:text-white">{berth} LB</span>
                              <span className="text-[10px] opacity-80">Lower</span>
                            </div>
                            <div className="w-full h-12 rounded bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                              <span className="text-[10px] text-slate-500 dark:text-slate-300">Available</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      {/* Center window/table */}
                      <div className="relative h-24 w-20 bg-slate-200/50 rounded-lg dark:bg-slate-800/30 flex items-center justify-center border border-dashed border-slate-300 dark:border-slate-600">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">SEAT</span>
                      </div>
                      {/* Right side berths */}
                      <div className="flex flex-col gap-2">
                        {[28, 29, 30].map((berth) => (
                          <div key={berth} className="rounded-lg border p-2 text-left text-sm font-medium transition shadow-sm">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900 dark:text-white">{berth} LB</span>
                              <span className="text-[10px] opacity-80">Lower</span>
                            </div>
                            <div className="w-full h-12 rounded bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                              <span className="text-[10px] text-slate-500 dark:text-slate-300">Available</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Side lower berths */}
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-[#0B1120]/40">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">SIDE LOWER BERTHS</span>
                    </div>
                    <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                      <div className="rounded-lg border border-[#0F1E3D] bg-[#0F1E3D] p-2 text-left text-sm font-medium text-white shadow-lg min-w-[120px]">
                        <span className="font-bold text-white">31 SL (Side Lower)</span>
                        <span className="ml-auto text-[10px] opacity-90">Ananya K.</span>
                      </div>
                      <div className="rounded-lg border border-slate-200 p-2 text-left text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 min-w-[120px]">
                        <span className="font-bold text-slate-900 dark:text-white">32 SU (Side Upper)</span>
                        <span className="ml-auto text-[10px] text-slate-500 dark:text-slate-400">Available</span>
                      </div>
                    </div>
                  </div>

                  {/* Berth type filter pills */}
                  <div className="mt-4 flex gap-2">
                    {['All Berths', 'Lower (LB)', 'Middle (MB)', 'Upper (UB)', 'Side Lower (SL)', 'Side Upper (SU)'].map((label, i) => (
                      <button key={label} type="button" className={cn('rounded-full border px-3 py-1 text-[11px] font-bold transition', i === 0 ? 'border-[#0F1E3D] bg-[#0F1E3D] text-white' : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300 dark:bg-[#131C31]/40')}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card 3: Preferences & Contact */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Preferences & contact</h3>
                <div className="grid gap-4 lg:grid-cols-2">
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <input type="checkbox" defaultChecked className="rounded border-slate-300 text-[#0F1E3D] focus:ring-emerald-500 dark:bg-[#0B1120] dark:border-slate-600 dark:text-emerald-400" />
                    <span className="text-sm text-slate-700 dark:text-slate-200">Consider for Auto-Upgradation</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <input type="checkbox" className="rounded border-slate-300 text-[#0F1E3D] focus:ring-emerald-500 dark:bg-[#0B1120] dark:border-slate-600 dark:text-emerald-400" />
                    <span className="text-sm text-slate-700 dark:text-slate-200">Book only if lower berths are allotted</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <input type="checkbox" defaultChecked className="rounded border-slate-300 text-[#0F1E3D] focus:ring-emerald-500 dark:bg-[#0B1120] dark:border-slate-600 dark:text-emerald-400" />
                    <span className="text-sm text-slate-700 dark:text-slate-200">
                      Add Travel Insurance (₹0.35/pax) • Cover up to ₹10 Lakhs
                    </span>
                  </label>
                </div>
                <div className="mt-4 flex items-center gap-4">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Mobile:</span>
                  <span className="text-sm text-slate-500 dark:text-slate-400">+91 98765 43210 · </span>
                  <span className="text-sm text-slate-500 dark:text-slate-400">Email: rohan.k@email.com</span>
                  <button className="ml-auto text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline">Edit</button>
                </div>
              </div>
            </div>

            {/* Right Sidebar - Trip Summary */}
            <aside className="fixed top-24 right-0 w-full max-w-md p-4 z-20">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-[#E8C166]/20 dark:bg-[#131C31]/90 sticky top-24">
                <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-3">Trip Summary</h2>
                <div className="flex items-start gap-3 mb-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700"><TrainIcon size={14} className="text-slate-500 dark:text-slate-400" /></span>
                  <div className="flex flex-col text-sm">
                    <span className="font-bold text-slate-900 dark:text-white">12952 · MUMBAI RAJDHANI</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">Superfast Express · AC 3 Tier (3A) · Tatkal Quota</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-900 dark:text-white font-medium">16:55</span>
                    <span className="text-slate-500">New Delhi (NDLS)</span>
                  </div>
                  <span className="text-slate-400">15h 40m</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-900 dark:text-white font-medium">08:35 (+1 Day)</span>
                    <span className="text-slate-500">Mumbai Central (MMCT)</span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Wed, 10 Dec · Platform 3 · Run Status: <span className="text-emerald-600 dark:text-emerald-400 font-semibold">On Time</span></p>
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 mb-4 dark:border-slate-700 dark:bg-[#0B1120]/40">
                  <img src="/mockups/Train_Info.png" alt="Train view" className="w-full h-full object-cover" />
                </div>
                <div className="space-y-1 text-sm mb-6">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Base Fare (2 Adults)</span>
                    <span className="font-bold text-slate-900 dark:text-white">₹4,080</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Tatkal Charges</span>
                    <span className="font-bold text-slate-900 dark:text-white">₹400</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Catering Charges (Opted)</span>
                    <span className="font-bold text-slate-900 dark:text-white">₹620</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">IRCTC Convenience Fee & GST</span>
                    <span className="font-bold text-slate-900 dark:text-white">₹35</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">Total Amount</span>
                    <span className="font-extrabold text-2xl text-slate-900 dark:text-white">₹5,135</span>
                  </div>
                </div>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mb-4">No hidden charges · Inclusive of GST</p>
                <button className="w-full rounded-xl bg-[#0F1E3D] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 dark:bg-[#E8C166] dark:text-[#0B1120] dark:hover:bg-[#FDE68A]">
                  Pay ₹5,135 via Instant UPI
                </button>
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="bg-slate-100 px-2 py-0.5 rounded dark:bg-[#1A253A]">UPI</span>
                  <span className="text-slate-400">Pay via Net Banking, Debit/Credit Card, or Wallets →</span>
                </div>
                <p className="mt-2 text-[11px] font-medium text-amber-700 dark:text-amber-300">⚡ Tatkal session expires in <span className="font-bold">{countdown}</span></p>
              </div>
            </aside>
          </section>
        )}

        {/* Step 4: Review & Pay */}
        {step === 4 && (
          <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors">
            <div className="mx-auto max-w-6xl px-4 pt-8 pb-4">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Review Your Booking</h2>
              <p className="text-slate-500 dark:text-slate-400 mb-6">Please verify all details before payment.</p>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]/90">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Booking Summary</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Train</p>
                    <p className="font-bold text-slate-900 dark:text-white">12952 · Mumbai Rajdhani Express</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Class</p>
                    <p className="font-bold text-slate-900 dark:text-white">AC 3-Tier (3A)</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Passengers</p>
                    <p className="font-bold text-slate-900 dark:text-white">2 Adults</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Total</p>
                    <p className="font-extrabold text-2xl text-slate-900 dark:text-white">₹5,135</p>
                  </div>
                </div>
                <button className="w-full rounded-xl bg-[#2563EB] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 dark:bg-[#E8C166] dark:text-[#0B1120] dark:hover:bg-[#FDE68A]">
                  Proceed to Payment ₹5,135
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
  );
}