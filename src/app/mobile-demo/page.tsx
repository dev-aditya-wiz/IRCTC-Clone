'use client';

import { useState } from 'react';
import { QrCode, Train, Search, ArrowRight, ShieldCheck, MapPin, Calendar, Clock } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function MobileShowcase() {
  const [activeTab, setActiveTab] = useState<'home' | 'pass' | 'checkout'>('home');

  return (
    <div className="min-h-screen bg-slate-100 p-8 flex flex-col items-center justify-center">
      <div className="flex gap-4 mb-6">
        <button onClick={() => setActiveTab('home')} className={`px-4 py-2 rounded-lg font-bold text-sm ${activeTab === 'home' ? 'bg-black text-white' : 'bg-white'}`}>1. Smart Home</button>
        <button onClick={() => setActiveTab('pass')} className={`px-4 py-2 rounded-lg font-bold text-sm ${activeTab === 'pass' ? 'bg-black text-white' : 'bg-white'}`}>2. Boarding Pass</button>
        <button onClick={() => setActiveTab('checkout')} className={`px-4 py-2 rounded-lg font-bold text-sm ${activeTab === 'checkout' ? 'bg-black text-white' : 'bg-white'}`}>3. 1-Tap Checkout</button>
      </div>

      {/* iPhone Mockup Frame */}
      <div className="w-[375px] h-[812px] bg-white rounded-[40px] shadow-2xl border-8 border-slate-800 overflow-hidden flex flex-col relative">
        {/* Notch */}
        <div className="h-6 w-full flex justify-center pt-1"><div className="w-32 h-4 bg-black rounded-full" /></div>

        {/* Content based on tab */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'home' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-bold text-lg">Namaste, Rahul 👋</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500 font-bold mb-1">VOICE AI SEARCH</p>
                <div className="bg-white border rounded-lg p-2 text-xs flex items-center justify-between shadow-sm">
                  <span>&ldquo;Trains to Delhi tomorrow morning&rdquo;</span>
                  <span className="text-emerald-500 font-bold">Search</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-center text-xs font-bold">
                <div className="border p-3 rounded-xl bg-slate-50">Book Tickets</div>
                <div className="border p-3 rounded-xl bg-slate-50">Live Status</div>
                <div className="border p-3 rounded-xl bg-slate-50">PNR Enquiry</div>
                <div className="border p-3 rounded-xl bg-slate-50">Food on Track</div>
              </div>
            </div>
          )}

          {activeTab === 'pass' && (
            <div className="space-y-4 text-center">
              <div className="bg-[#0F1E3D] text-white p-4 rounded-xl">
                <p className="text-xs text-slate-400">PNR 423-8910452</p>
                <p className="font-bold">Mumbai Central → New Delhi</p>
              </div>
              <div className="bg-amber-100 p-2 rounded-lg text-amber-900 font-bold text-xs">
                COACH B4 • SEAT 31 • SL (Confirmed)
              </div>
              <div className="py-4 flex justify-center">
                <QRCodeSVG value="PNR4238910452-B4-31" size={160} />
              </div>
              <p className="font-bold text-sm">Rahul Sharma</p>
              <div className="flex gap-2 justify-center">
                <button className="border px-3 py-1.5 rounded-lg text-xs font-semibold">Track Live</button>
                <button className="border px-3 py-1.5 rounded-lg text-xs font-semibold">Order Food</button>
              </div>
            </div>
          )}

          {activeTab === 'checkout' && (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 p-2 rounded-lg text-xs font-bold text-amber-800 text-center">
                Tatkal Window Open • 08:42 min remaining
              </div>
              <div className="border rounded-xl p-3">
                <p className="font-bold text-sm">12951 Rajdhani Exp (3A)</p>
                <p className="text-xs text-emerald-600 font-bold">42 Seats Available</p>
              </div>
              <div className="border-t pt-2 space-y-1 text-xs">
                <div className="flex justify-between"><span>Total Fare</span><span className="font-bold">₹1,240</span></div>
              </div>
              <div className="pt-8">
                <div className="bg-[#0F1E3D] text-white p-3 rounded-full text-center text-xs font-bold shadow flex items-center justify-center gap-2 cursor-pointer">
                  <span>Swipe to Pay ₹1,240 via UPI</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Nav */}
        <div className="h-14 border-t flex justify-around items-center text-[10px] font-bold text-slate-500 bg-white">
          <span>Home</span>
          <span>My Trips</span>
          <span>Tracking</span>
          <span>Profile</span>
        </div>
      </div>
    </div>
  );
}