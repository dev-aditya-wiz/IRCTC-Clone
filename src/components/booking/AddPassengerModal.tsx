'use client';

import React, { useState } from 'react';
import { UserPlus, X } from 'lucide-react';
import type { Passenger } from '@/lib/types';
import { cn } from '@/lib/utils';

const BERTH_PREF_OPTIONS = [
  'Lower Berth (LB)',
  'Side Lower (SL)',
  'Middle Berth (MB)',
  'Upper Berth (UB)',
  'Side Upper (SU)',
  'No Preference',
];

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (passenger: Passenger) => void;
  isDark: boolean;
}

export function AddPassengerModal({ open, onClose, onAdd, isDark }: Props) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('30');
  const [gender, setGender] = useState<'M' | 'F' | 'O'>('M');
  const [relation, setRelation] = useState('Family');
  const [berthPreference, setBerthPreference] = useState('Lower Berth (LB)');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const parsedAge = Number.parseInt(age, 10);
    if (cleanName.length < 2) {
      setError('Enter passenger full name (as on Govt ID).');
      return;
    }
    if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setError('Age must be between 1 and 120.');
      return;
    }

    onAdd({
      id: `pax_${Date.now()}`,
      name: cleanName,
      age: parsedAge,
      gender,
      relation: parsedAge >= 58 ? 'Senior' : relation.trim() || 'Co-Traveler',
      berthPreference,
      tags: parsedAge >= 58 ? ['Senior Priority'] : ['1-Click Saved'],
      selected: true,
    });

    setName('');
    setAge('30');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-pax-title"
    >
      <div
        className={cn(
          'w-full max-w-md rounded-2xl border p-6 shadow-2xl',
          isDark
            ? 'bg-[#131C31] border-[#E8C166]/30 text-[#F8FAFC]'
            : 'bg-white border-slate-200 text-[#0F1E3D]'
        )}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-xl',
                isDark ? 'bg-[#E8C166]/15 text-[#E8C166]' : 'bg-[#0F1E3D]/10 text-[#0F1E3D]'
              )}
            >
              <UserPlus size={18} />
            </span>
            <div>
              <h3 id="add-pax-title" className="text-base font-bold">
                Add Passenger to Master List
              </h3>
              <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Saved for instant 1-Click Tatkal auto-fill
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={cn(
              'rounded-lg p-1.5 cursor-pointer',
              isDark ? 'text-slate-400 hover:bg-white/5' : 'text-slate-500 hover:bg-slate-100'
            )}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name (as per Aadhaar / ID)</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Vikramaditya Rao"
              autoFocus
              className={cn(
                'w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none',
                isDark
                  ? 'bg-[#0B1120] border-[#E8C166]/25 text-white focus:border-[#E8C166]'
                  : 'bg-white border-slate-200 text-[#0F1E3D] focus:border-[#2563EB]'
              )}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Age</label>
              <input
                type="number"
                min={1}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className={cn(
                  'w-full rounded-xl border px-3 py-2 text-sm tabular-nums outline-none',
                  isDark
                    ? 'bg-[#0B1120] border-[#E8C166]/25 text-white'
                    : 'bg-white border-slate-200 text-[#0F1E3D]'
                )}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'M' | 'F' | 'O')}
                className={cn(
                  'w-full rounded-xl border px-3 py-2 text-sm outline-none',
                  isDark
                    ? 'bg-[#0B1120] border-[#E8C166]/25 text-white'
                    : 'bg-white border-slate-200 text-[#0F1E3D]'
                )}
              >
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="O">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Relation</label>
              <input
                type="text"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder="Friend"
                className={cn(
                  'w-full rounded-xl border px-3 py-2 text-sm outline-none',
                  isDark
                    ? 'bg-[#0B1120] border-[#E8C166]/25 text-white'
                    : 'bg-white border-slate-200 text-[#0F1E3D]'
                )}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Berth Preference</label>
            <select
              value={berthPreference}
              onChange={(e) => setBerthPreference(e.target.value)}
              className={cn(
                'w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none',
                isDark
                  ? 'bg-[#0B1120] border-[#E8C166]/25 text-white'
                  : 'bg-white border-slate-200 text-[#0F1E3D]'
              )}
            >
              {BERTH_PREF_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {error ? <p className="text-xs font-medium text-rose-500">{error}</p> : null}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={cn(
                'rounded-xl border px-4 py-2 text-xs font-semibold cursor-pointer',
                isDark ? 'border-slate-700 text-slate-300' : 'border-slate-200 text-slate-600'
              )}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={cn(
                'rounded-xl px-5 py-2 text-xs font-bold cursor-pointer',
                isDark ? 'gold-gradient-btn' : 'navy-btn'
              )}
            >
              Save &amp; Select
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
