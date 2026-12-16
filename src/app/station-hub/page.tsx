'use client';

import { useState } from 'react';
import { Search, Shield, Building, Hotel, Clock, User, Coffee } from 'lucide-react';

const SERVICES = [
  {
    id: '1',
    title: 'Executive Lounge Access',
    badge: 'MOST POPULAR • PLATFORM 1 & 16',
    price: '₹299',
    unit: 'for 2 hrs',
    features: ['High-Speed Wi-Fi', 'Hot Buffet & Refreshments', 'Shower & Washroom Access', 'Recliner & AC Seating']
  },
  {
    id: '2',
    title: 'AC Retiring Room Suite',
    badge: 'PREMIUM COMFORT • CONCOURSE 1ST FLOOR',
    price: '₹1,200',
    unit: 'for 12 hrs',
    features: ['Private Bed & Fresh Linens', 'Attached Bath & Toiletries', 'LED TV & Study Desk', 'Room Service & AC']
  },
  {
    id: '3',
    title: 'Digital Cloakroom & Assist',
    badge: 'TRANSIT ASSISTANCE • ALL PLATFORMS',
    price: 'From ₹50',
    unit: 'for 12 hrs',
    features: ['Smart RFID Lockers', 'Verified Luggage Storage', 'Pre-booked E-Wheelchair', 'Dedicated Porter Assist']
  }
];

export default function StationHubPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-4 dark:border-[#E8C166]/20 dark:bg-[#0B1120]/80 sticky top-0 z-30">
        <div className="mx-auto max-w-7xl flex items-center justify-between py-4">
          <h1 className="text-xl font-bold">IRCTC STATION HUB <span className="text-xs font-normal text-slate-500">Indian Railways Hospitality</span></h1>
          <button className="bg-[#D96B27] text-white px-4 py-2 rounded-lg font-bold text-sm">Sign In / Register</button>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-amber-50/50 py-12 border-b border-amber-100 dark:bg-[#131C31]">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-4xl font-serif font-bold mb-2">Rest & Rejuvenate on Your Transit</h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-xl mb-8">Book premium executive lounges, AC retiring suites, and transit assist at major Indian railway stations.</p>

          {/* Search Box */}
          <div className="bg-white p-4 rounded-2xl shadow-lg border border-slate-200 flex flex-wrap gap-4 items-center dark:bg-[#0B1120]">
            <input type="text" defaultValue="New Delhi (NDLS)" className="border p-2 rounded-lg text-sm flex-1 dark:bg-slate-800" />
            <div className="flex gap-2">
              {['3 hrs', '6 hrs', '12 hrs', '24 hrs'].map((h, i) => (
                <button key={h} className={`px-3 py-1.5 text-xs rounded-lg font-bold ${i === 0 ? 'bg-[#0F1E3D] text-white' : 'border'}`}>{h}</button>
              ))}
            </div>
            <button className="bg-[#D96B27] text-white px-6 py-2 rounded-lg font-bold text-sm">Search Lounges & Rooms →</button>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <div className="mx-auto max-w-7xl px-4 py-12">
        <h3 className="text-xl font-bold mb-6">Available Services at New Delhi NDLS</h3>
        <div className="grid md:grid-cols-3 gap-6">
          {SERVICES.map((s) => (
            <div key={s.id} className="bg-white border rounded-2xl p-6 shadow-sm flex flex-col justify-between dark:bg-[#131C31]">
              <div>
                <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-1 rounded">{s.badge}</span>
                <h4 className="text-lg font-bold mt-4 mb-2">{s.title}</h4>
                <p className="text-2xl font-extrabold mb-4">{s.price} <span className="text-xs font-normal text-slate-500">{s.unit}</span></p>
                <ul className="space-[#10B981] text-xs space-y-2 text-slate-600 dark:text-slate-300">
                  {s.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">✓ {f}</li>
                  ))}
                </ul>
              </div>
              <button className="w-full bg-[#0F1E3D] text-white py-3 rounded-xl font-bold mt-6 hover:bg-slate-800 dark:bg-[#E8C166] dark:text-black">Instant Reserve</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}