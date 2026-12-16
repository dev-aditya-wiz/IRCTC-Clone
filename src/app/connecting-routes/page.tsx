'use client';

import { useState } from 'react';
import { Clock, Ticket as TicketIcon, MapPin, User, ArrowLeftRight, Search, Barcode, TrendingUp, Download, Bell, AlertCircle, Train } from 'lucide-react';
import { STATIONS, MOCK_TRAINS } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';

// Mock Data for the Route Planner
const LEG_1 = {
  trainNumber: '22436',
  trainName: 'Vande Bharat Exp',
  fromStation: 'NDLS',
  fromStationName: 'New Delhi',
  toStation: 'AGC',
  toStationName: 'Agra Cantt',
  departureTime: '06:00 AM',
  arrivalTime: '07:45 AM',
  duration: '1h 45m',
  class: 'AC Chair Car (CC)',
  status: 'Confirmed'
};

const LEG_2 = {
  trainNumber: '12952',
  trainName: 'Mumbai Rajdhani',
  fromStation: 'AGC',
  fromStationName: 'Agra Cantt',
  toStation: 'MMCT',
  toStationName: 'Mumbai Central',
  departureTime: '09:00 AM',
  arrivalTime: '22:15 PM',
  duration: '13h 15m',
  class: 'AC 3 Tier (3A)',
  status: 'Confirmed'
};

export default function ConnectingRoutesPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-4 dark:border-[#E8C166]/20 dark:bg-[#0B1120]/80 sticky top-0 z-30">
        <div className="mx-auto max-w-7xl py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">IRCTC Smart Route Planner <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded">BETA</span></h1>
            <div className="flex gap-4 text-sm font-medium text-slate-600 dark:text-slate-300">
              <button className="border-b-2 border-emerald-500 pb-1">Direct Trains</button>
              <button className="pb-1 hover:text-emerald-600">Smart 1-Stop Connections</button>
              <button className="pb-1 hover:text-emerald-600">Nearby Stations</button>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Alert Banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between mb-8">
          <div className="flex items-center gap-3 text-amber-800">
            <AlertCircle size={24} />
            <div>
              <p className="font-bold">Direct Trains Sold Out for NDLS → MMCT (Dec 15, 2026)</p>
              <p className="text-sm">No direct berths available. Showing alternate routes via connecting hubs.</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white border border-amber-200 p-2 rounded-xl">
             <span className="text-sm font-semibold text-slate-700">Show 1-Stop Rail Connections</span>
             <div className="w-10 h-6 bg-emerald-500 rounded-full relative">
               <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow" />
             </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Map Placeholder */}
            <div className="rounded-2xl border border-slate-200 bg-slate-100 p-8 text-center h-64 flex items-center justify-center dark:bg-[#131C31] dark:border-slate-700">
              <p className="text-slate-500">[Interactive Visual Route Map: NDLS → AGC → MMCT]</p>
            </div>

            {/* Recommended Journey */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]">
              <h2 className="text-lg font-bold mb-4">Recommended 1-Stop Journey</h2>

              <div className="space-y-4">
                {/* Leg 1 */}
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl dark:bg-[#0B1120]/40">
                  <div className="flex items-center gap-4">
                    <Train size={24} className="text-slate-500"/>
                    <div>
                      <p className="font-bold">Leg 1: {LEG_1.trainName} ({LEG_1.trainNumber})</p>
                      <p className="text-sm text-slate-500">{LEG_1.fromStation} → {LEG_1.toStation} | {LEG_1.departureTime} → {LEG_1.arrivalTime}</p>
                    </div>
                  </div>
                  <span className="text-emerald-600 font-bold text-sm">● {LEG_1.status}</span>
                </div>

                {/* Transfer */}
                <div className="bg-emerald-50 text-emerald-800 p-3 rounded-xl text-sm font-medium border border-emerald-100 text-center">
                  1h 15m Safe Transfer Buffer at Agra Cantt (AGC) • Same Platform Transfer (PF 2 to PF 3)
                </div>

                {/* Leg 2 */}
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl dark:bg-[#0B1120]/40">
                  <div className="flex items-center gap-4">
                    <Train size={24} className="text-slate-500"/>
                    <div>
                      <p className="font-bold">Leg 2: {LEG_2.trainName} ({LEG_2.trainNumber})</p>
                      <p className="text-sm text-slate-500">{LEG_2.fromStation} → {LEG_2.toStation} | {LEG_2.departureTime} → {LEG_2.arrivalTime}</p>
                    </div>
                  </div>
                  <span className="text-emerald-600 font-bold text-sm">● {LEG_2.status}</span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t pt-4">
                <p className="text-lg font-bold">Total Combined Fare: ₹2,890</p>
                <button className="bg-[#0F1E3D] text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 dark:bg-[#E8C166] dark:text-black">
                  Book Combined Ticket
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#E8C166]/20 dark:bg-[#131C31]">
              <h3 className="font-bold mb-4">Smart Connection Analytics</h3>
              <div className="h-32 bg-slate-100 rounded-full flex items-center justify-center dark:bg-slate-800">
                <span className="text-4xl font-bold">96%</span>
              </div>
              <p className="text-sm text-center mt-2 text-slate-500">Buffer Reliability</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}