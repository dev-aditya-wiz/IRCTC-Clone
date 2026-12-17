'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  DoorOpen,
  Eye,
  Grid3X3,
  List,
  Map as MapIcon,
  Plug,
  VolumeX,
} from 'lucide-react';
import type { BerthSeat } from '@/lib/types';
import type { CoachVacancySnapshot } from '@/lib/vacancy-data';
import { getBerthIntelligence } from '@/lib/berth-intelligence';
import { BerthPopover } from './BerthPopover';
import { cn } from '@/lib/utils';

export type VacancyViewMode = 'vector' | 'list' | 'bay';

interface CoachBerthMapProps {
  snapshot: CoachVacancySnapshot;
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  boardingTime: string;
  selectedBerthNumber: number | null;
  onSelectBerth: (berthNumber: number | null) => void;
  isDark: boolean;
}

const VIEW_TABS: Array<{ id: VacancyViewMode; label: string; icon: typeof MapIcon }> = [
  { id: 'vector', label: 'Vector Map', icon: MapIcon },
  { id: 'list', label: 'List View', icon: List },
  { id: 'bay', label: 'Bay View', icon: Grid3X3 },
];

export function CoachBerthMap({
  snapshot,
  fromCode,
  fromName,
  toCode,
  toName,
  boardingTime,
  selectedBerthNumber,
  onSelectBerth,
  isDark,
}: CoachBerthMapProps) {
  const [viewMode, setViewMode] = useState<VacancyViewMode>('vector');
  const [listFilter, setListFilter] = useState<'all' | 'vacant' | 'partial'>('all');

  const selectedBerth = useMemo(
    () =>
      selectedBerthNumber !== null
        ? snapshot.berths.find((b) => b.berthNumber === selectedBerthNumber) ?? null
        : null,
    [snapshot.berths, selectedBerthNumber]
  );

  // Compute anchored horizontal percentage for floating popover over the selected berth's bay
  const popoverLeftPercent = useMemo(() => {
    if (!selectedBerth) return 50;
    const berthsPerBay = snapshot.classCode === '3A' ? 8 : snapshot.classCode === '2A' ? 6 : 4;
    const bayIndex = Math.floor((selectedBerth.berthNumber - 1) / berthsPerBay);
    const totalBays = snapshot.bays.length;
    const rawPercent = ((bayIndex + 0.5) / totalBays) * 100;
    // Account for left/right vestibule ends (~9% each)
    const adjusted = 9 + rawPercent * 0.82;
    return Math.min(80, Math.max(20, adjusted));
  }, [selectedBerth, snapshot.bays.length, snapshot.classCode]);

  const listBerths = useMemo(() => {
    const actionable = snapshot.berths.filter((b) => b.status !== 'occupied');
    if (listFilter === 'vacant') return actionable.filter((b) => b.status === 'vacant');
    if (listFilter === 'partial') return actionable.filter((b) => b.status === 'partial');
    return actionable;
  }, [snapshot.berths, listFilter]);

  const berthsPerBay = snapshot.classCode === '3A' ? 8 : snapshot.classCode === '2A' ? 6 : 4;

  const renderBerthTile = (berth: BerthSeat, compact = false) => {
    const isSelected = selectedBerthNumber === berth.berthNumber;
    const isOccupied = berth.status === 'occupied';
    const isVacant = berth.status === 'vacant';
    const isPartial = berth.status === 'partial';
    const intel = getBerthIntelligence(
      berth.berthNumber,
      berth.type,
      snapshot.bays.length,
      berthsPerBay
    );

    const tooltipAlignClass =
      intel.bayNumber === 1
        ? 'left-0'
        : intel.bayNumber >= snapshot.bays.length
          ? 'right-0'
          : 'left-1/2 -translate-x-1/2';

    return (
      <div key={berth.berthNumber} className="group relative">
        <button
          type="button"
          disabled={isOccupied}
          onClick={() => onSelectBerth(isSelected ? null : berth.berthNumber)}
          aria-pressed={isSelected}
          aria-label={`Berth ${berth.berthNumber}, ${berth.typeFull}, ${
            isOccupied
              ? 'Occupied'
              : isVacant
                ? `Vacant ${fromCode} to ${toCode}, ₹${berth.price ?? snapshot.segmentFare}`
                : `Partial route ${berth.vacantRoute ?? ''}, ₹${berth.price ?? snapshot.segmentFare}`
          }. ${intel.tags.map((t) => t.label).join(', ')}`}
          className={cn(
            'relative flex flex-col items-center justify-center rounded-[5px] border font-mono-num tabular-nums transition-all duration-150 select-none',
            compact ? 'h-[36px] w-full px-0.5 pt-1' : 'h-[44px] w-full px-1.5',
            isSelected
              ? isDark
                ? 'bg-[#E8C166] border-[#F3D58D] text-[#0B1120] ring-2 ring-[#F3D58D]/70 shadow-[0_0_16px_rgba(232,193,102,0.45)] scale-[1.06] z-10 cursor-pointer'
                : 'bg-[#14B8A6] border-[#2563EB] text-white ring-2 ring-[#2563EB] ring-offset-1 shadow-md scale-[1.06] z-10 cursor-pointer'
              : isVacant
                ? isDark
                  ? 'bg-emerald-500/25 border-emerald-400/75 text-emerald-200 hover:bg-emerald-500/40 hover:scale-[1.04] cursor-pointer active:scale-[0.97]'
                  : 'bg-[#34D399] border-[#10B981] text-[#064E3B] hover:bg-[#10B981] hover:text-white hover:scale-[1.04] cursor-pointer active:scale-[0.97]'
                : isPartial
                  ? isDark
                    ? 'bg-amber-500/25 border-amber-400/70 text-amber-200 hover:bg-amber-500/40 hover:scale-[1.04] cursor-pointer active:scale-[0.97]'
                    : 'bg-[#FCD34D] border-[#F59E0B] text-[#78350F] hover:bg-[#FBBF24] hover:scale-[1.04] cursor-pointer active:scale-[0.97]'
                  : isDark
                    ? 'bg-slate-800/65 border-slate-700/70 text-slate-500 cursor-not-allowed'
                    : 'bg-[#E2E8F0] border-[#CBD5E1] text-[#64748B] cursor-not-allowed'
          )}
        >
          {/* Subtle Corner Micro-Icons in Compact Vector Map */}
          {compact ? (
            <>
              {intel.hasWindowView && (
                <Eye
                  size={7.5}
                  aria-hidden="true"
                  className="absolute top-0.5 left-0.5 opacity-75"
                />
              )}
              {intel.hasChargingSocket && (
                <Plug
                  size={7.5}
                  aria-hidden="true"
                  className="absolute top-0.5 right-0.5 opacity-65"
                />
              )}
            </>
          ) : null}

          <span className="text-[10.5px] font-bold leading-none">{berth.berthNumber}</span>
          <div className="mt-0.5 flex items-center gap-1 leading-none">
            <span
              className={cn(
                'text-[7.5px] font-bold uppercase tracking-tight',
                isSelected
                  ? isDark
                    ? 'text-[#0B1120]/80'
                    : 'text-white/95'
                  : 'opacity-80'
              )}
            >
              {berth.type}
            </span>
            {!compact && (
              <span className="inline-flex items-center gap-0.5 opacity-80">
                {intel.hasWindowView && <Eye size={8.5} aria-hidden="true" />}
                {intel.hasChargingSocket && <Plug size={8.5} aria-hidden="true" />}
                {intel.isQuietMidCoach && <VolumeX size={8.5} aria-hidden="true" />}
                {intel.isNearDoor && <DoorOpen size={8.5} aria-hidden="true" />}
              </span>
            )}
          </div>
        </button>

        {/* Rich Hover / Focus Tooltip */}
        <div
          role="tooltip"
          className={cn(
            'pointer-events-none absolute bottom-full mb-2 z-40 w-52 rounded-xl border p-2.5 text-[10.5px] shadow-xl',
            'opacity-0 translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0',
            tooltipAlignClass,
            isDark
              ? 'bg-[#0F172A]/95 border-[#E8C166]/35 text-[#F8FAFC]'
              : 'bg-[#0F1E3D] border-[#0F1E3D] text-white'
          )}
        >
          <div className="flex items-center justify-between gap-2 font-bold">
            <span>
              Berth {berth.berthNumber} · {berth.type}
            </span>
            <span className={isDark ? 'text-[#E8C166]' : 'text-amber-300'}>
              Bay {intel.bayNumber}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {intel.tags.map((tag) => (
              <span
                key={tag.id}
                className={cn(
                  'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9.5px] font-semibold',
                  tag.id === 'door'
                    ? 'bg-amber-500/20 text-amber-200'
                    : tag.id === 'quiet'
                      ? 'bg-emerald-500/20 text-emerald-200'
                      : 'bg-white/10 text-slate-100'
                )}
              >
                {tag.id === 'window' && <Eye size={9} aria-hidden="true" />}
                {tag.id === 'charging' && <Plug size={9} aria-hidden="true" />}
                {tag.id === 'quiet' && <VolumeX size={9} aria-hidden="true" />}
                {tag.id === 'door' && <DoorOpen size={9} aria-hidden="true" />}
                {tag.label}
              </span>
            ))}
          </div>
          <p className="mt-1.5 text-[10px] text-slate-300 tabular-nums">
            {isOccupied
              ? 'Occupied on this segment'
              : isPartial
                ? `Partial (${berth.vacantRoute ?? ''}) · ₹${(berth.price ?? snapshot.segmentFare).toLocaleString('en-IN')}`
                : `Vacant (${fromCode} → ${toCode}) · ₹${(berth.price ?? snapshot.segmentFare).toLocaleString('en-IN')}`}
          </p>
        </div>
      </div>
    );
  };

  const buildBookingHref = (berth: BerthSeat) => {
    const params = new URLSearchParams({
      train: '12952',
      class: snapshot.classCode,
      date: '2026-12-16',
      from: fromCode,
      to: toCode,
      quota: 'General',
      coach: snapshot.coachId,
      berth: String(berth.berthNumber),
      berthType: berth.type,
      fare: String(berth.price ?? snapshot.segmentFare),
    });
    return `/booking?${params.toString()}`;
  };

  return (
    <section
      aria-labelledby="coach-map-heading"
      className={cn(
        'rounded-2xl border p-5 sm:p-6 transition-colors',
        isDark
          ? 'bg-[#131C31]/85 backdrop-blur-xl border-[#E8C166]/20 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
          : 'bg-white border-[#E5E7EB] shadow-[0_4px_20px_rgba(15,30,61,0.04)]'
      )}
    >
      {/* Top Canvas Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2
            id="coach-map-heading"
            className={cn(
              'text-[16px] sm:text-[17px] font-bold tracking-tight',
              isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
            )}
          >
            Coach {snapshot.coachId} • Top-Down Interactive Berth Map ({snapshot.totalBerths} Berths)
          </h2>
          <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Click any emerald or amber berth to inspect segment vacancy and book instantly
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Coach layout view mode"
          className={cn(
            'inline-flex items-center rounded-xl border p-1 self-start sm:self-auto',
            isDark
              ? 'bg-[#0B1120]/80 border-[#E8C166]/20'
              : 'bg-[#F8FAFC] border-slate-200'
          )}
        >
          {VIEW_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setViewMode(tab.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                  active
                    ? isDark
                      ? 'bg-[#E8C166] text-[#0B1120] border-transparent shadow-xs'
                      : 'bg-white text-[#0F1E3D] shadow-xs border-slate-200/80'
                    : isDark
                      ? 'border-transparent text-slate-400 hover:text-slate-200'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                )}
              >
                <Icon size={13} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================================================================
          VIEW 1: HORIZONTAL TOP-DOWN VECTOR MAP (9 BAYS / 72 BERTHS)
         =================================================================== */}
      {viewMode === 'vector' && (
        <div className="relative">
          {/* Anchored Floating Popover Space + Desktop Overlay */}
          <div className="relative overflow-x-auto no-scrollbar pb-2">
            <div className="min-w-[820px] relative pt-56 pb-3 px-2">
              {/* Floating Anchored Popover */}
              {selectedBerth && selectedBerth.status !== 'occupied' && (
                <div
                  className="hidden md:block absolute top-1 z-30 -translate-x-1/2 transition-all duration-200"
                  style={{ left: `${popoverLeftPercent}%` }}
                >
                  <BerthPopover
                    berth={selectedBerth}
                    coachId={snapshot.coachId}
                    classCode={snapshot.classCode}
                    fromCode={fromCode}
                    fromName={fromName}
                    toCode={toCode}
                    toName={toName}
                    boardingTime={boardingTime}
                    isDark={isDark}
                    onClose={() => onSelectBerth(null)}
                  />
                </div>
              )}

              {/* Sleek Coach-Zone Indicator Strip */}
              <div className="mb-2 flex items-center px-2">
                <div className="w-[76px] shrink-0 text-center">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9.5px] font-bold',
                      isDark
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    )}
                  >
                    <DoorOpen size={10} aria-hidden="true" />
                    Door
                  </span>
                </div>

                <div className="flex-1 grid grid-flow-col auto-cols-fr items-center px-1">
                  {snapshot.bays.map((bay) => {
                    const isQuiet = bay.bayNumber >= 4 && bay.bayNumber <= 6;
                    const isMidCenter = bay.bayNumber === 5;
                    const isDoorBay = bay.bayNumber === 1 || bay.bayNumber === snapshot.bays.length;

                    return (
                      <div key={bay.bayNumber} className="flex items-center justify-center relative">
                        <div
                          className={cn(
                            'h-1.5 w-full',
                            bay.bayNumber === 1 && 'rounded-l-full',
                            bay.bayNumber === snapshot.bays.length && 'rounded-r-full',
                            isQuiet
                              ? isDark
                                ? 'bg-emerald-400/50'
                                : 'bg-emerald-500/65'
                              : isDoorBay
                                ? isDark
                                  ? 'bg-amber-500/40'
                                  : 'bg-amber-400/65'
                                : isDark
                                  ? 'bg-slate-700/70'
                                  : 'bg-slate-200'
                          )}
                        />
                        {isMidCenter && (
                          <span
                            className={cn(
                              'absolute -top-4 whitespace-nowrap inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9.5px] font-bold shadow-xs',
                              isDark
                                ? 'border-emerald-400/40 bg-[#0B1120] text-emerald-300'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            )}
                          >
                            <VolumeX size={10} aria-hidden="true" />
                            Quiet Mid-Coach (Bays 4–6)
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="w-[76px] shrink-0 text-center">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9.5px] font-bold',
                      isDark
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    )}
                  >
                    Door
                    <DoorOpen size={10} aria-hidden="true" />
                  </span>
                </div>
              </div>

              {/* Train Coach Shell */}
              <div className="relative flex items-center">
                {/* Left Coupler Connector */}
                <div
                  aria-hidden="true"
                  className={cn(
                    'h-12 w-2 rounded-l-md shrink-0',
                    isDark ? 'bg-[#E8C166]/45' : 'bg-[#475569]'
                  )}
                />

                {/* Main Coach Hull */}
                <div
                  className={cn(
                    'flex-1 flex items-stretch rounded-2xl border-[3px] transition-colors',
                    isDark
                      ? 'border-[#E8C166]/40 bg-[#0B1120]/90 shadow-[inset_0_0_24px_rgba(0,0,0,0.6)]'
                      : 'border-[#475569] bg-[#F8FAFC] shadow-sm'
                  )}
                >
                  {/* Left End: Toilets / Vestibule */}
                  <div
                    className={cn(
                      'w-[76px] shrink-0 flex flex-col justify-between p-2 border-r-2 relative rounded-l-[13px]',
                      isDark
                        ? 'border-slate-700/80 bg-[#11192E]'
                        : 'border-slate-300 bg-[#F1F5F9]'
                    )}
                  >
                    <div
                      className={cn(
                        'h-7 rounded border border-dashed',
                        isDark ? 'border-slate-600/60 bg-slate-800/40' : 'border-slate-300 bg-white/70'
                      )}
                    />
                    <div className="my-2 text-center">
                      <span
                        className={cn(
                          'block text-[9.5px] font-bold leading-tight',
                          isDark ? 'text-slate-300' : 'text-slate-600'
                        )}
                      >
                        Toilets /
                      </span>
                      <span
                        className={cn(
                          'block text-[9.5px] font-bold leading-tight',
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        )}
                      >
                        Vestibule
                      </span>
                    </div>
                    <div
                      className={cn(
                        'h-7 rounded border border-dashed',
                        isDark ? 'border-slate-600/60 bg-slate-800/40' : 'border-slate-300 bg-white/70'
                      )}
                    />
                  </div>

                  {/* Center: Bays Loop (9 Bays × 8 Berths = 72 Berths for 3A) */}
                  <div className="flex-1 grid grid-flow-col auto-cols-fr divide-x divide-slate-200/80 dark:divide-slate-700/70">
                    {snapshot.bays.map((bay) => (
                      <div
                        key={bay.bayNumber}
                        className="flex flex-col justify-between px-1.5 py-2.5 min-w-[74px]"
                      >
                        {/* Top Main Compartment (LB / MB / UB × 2 columns) */}
                        <div className="grid grid-cols-2 gap-1">
                          <div className="flex flex-col gap-1">
                            {bay.mainLeft.map((b) => renderBerthTile(b, true))}
                          </div>
                          <div className="flex flex-col gap-1">
                            {bay.mainRight.map((b) => renderBerthTile(b, true))}
                          </div>
                        </div>

                        {/* Horizontal Central Aisle Corridor */}
                        <div
                          aria-hidden="true"
                          className={cn(
                            'my-2 h-3.5 rounded-sm flex items-center justify-center',
                            isDark ? 'bg-slate-800/50' : 'bg-slate-200/65'
                          )}
                        >
                          <div
                            className={cn(
                              'w-full border-t border-dashed mx-1',
                              isDark ? 'border-slate-600/50' : 'border-slate-300'
                            )}
                          />
                        </div>

                        {/* Bottom Side Berths (SL & SU) */}
                        {bay.sideBerths.length > 0 ? (
                          <div className="grid grid-cols-2 gap-1">
                            {bay.sideBerths.map((b) => renderBerthTile(b, true))}
                          </div>
                        ) : (
                          <div
                            className={cn(
                              'h-[34px] rounded border border-dashed flex items-center justify-center text-[8px] font-semibold uppercase tracking-wider',
                              isDark
                                ? 'border-slate-700/60 text-slate-500'
                                : 'border-slate-200 text-slate-400'
                            )}
                          >
                            Cabin {bay.bayNumber}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Right End: Toilets / Vestibule */}
                  <div
                    className={cn(
                      'w-[76px] shrink-0 flex flex-col justify-between p-2 border-l-2 relative rounded-r-[13px]',
                      isDark
                        ? 'border-slate-700/80 bg-[#11192E]'
                        : 'border-slate-300 bg-[#F1F5F9]'
                    )}
                  >
                    <div
                      className={cn(
                        'h-7 rounded border border-dashed',
                        isDark ? 'border-slate-600/60 bg-slate-800/40' : 'border-slate-300 bg-white/70'
                      )}
                    />
                    <div className="my-2 text-center">
                      <span
                        className={cn(
                          'block text-[9.5px] font-bold leading-tight',
                          isDark ? 'text-slate-300' : 'text-slate-600'
                        )}
                      >
                        Toilets /
                      </span>
                      <span
                        className={cn(
                          'block text-[9.5px] font-bold leading-tight',
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        )}
                      >
                        Vestibule
                      </span>
                    </div>
                    <div
                      className={cn(
                        'h-7 rounded border border-dashed',
                        isDark ? 'border-slate-600/60 bg-slate-800/40' : 'border-slate-300 bg-white/70'
                      )}
                    />
                  </div>
                </div>

                {/* Right Coupler Connector */}
                <div
                  aria-hidden="true"
                  className={cn(
                    'h-12 w-2 rounded-r-md shrink-0',
                    isDark ? 'bg-[#E8C166]/45' : 'bg-[#475569]'
                  )}
                />
              </div>

              {/* Subtle Bay Numbers Indicator Strip */}
              <div className="mt-2 flex px-[84px]">
                <div className="flex-1 grid grid-flow-col auto-cols-fr text-center">
                  {snapshot.bays.map((bay) => (
                    <span
                      key={bay.bayNumber}
                      className={cn(
                        'text-[10px] font-semibold tracking-wider uppercase',
                        isDark ? 'text-slate-500' : 'text-slate-400'
                      )}
                    >
                      Bay {bay.bayNumber}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Popover Fallback (shown below map on < md screens) */}
          {selectedBerth && selectedBerth.status !== 'occupied' && (
            <div className="mt-4 flex justify-center md:hidden">
              <BerthPopover
                berth={selectedBerth}
                coachId={snapshot.coachId}
                classCode={snapshot.classCode}
                fromCode={fromCode}
                fromName={fromName}
                toCode={toCode}
                toName={toName}
                boardingTime={boardingTime}
                isDark={isDark}
                onClose={() => onSelectBerth(null)}
                className="w-full max-w-sm"
              />
            </div>
          )}
        </div>
      )}

      {/* ===================================================================
          VIEW 2: LIST VIEW
         =================================================================== */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All Available (${snapshot.vacantCount + snapshot.partialCount})` },
                  { id: 'vacant', label: `Full Segment (${snapshot.vacantCount})` },
                  { id: 'partial', label: `Partial Route (${snapshot.partialCount})` },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setListFilter(pill.id)}
                  className={cn(
                    'rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer',
                    listFilter === pill.id
                      ? isDark
                        ? 'bg-[#E8C166] border-[#E8C166] text-[#0B1120]'
                        : 'bg-[#0F1E3D] border-[#0F1E3D] text-white'
                      : isDark
                        ? 'border-slate-700 text-slate-300 hover:border-[#E8C166]/40'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  )}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {listBerths.length === 0 ? (
            <div
              className={cn(
                'rounded-xl border border-dashed p-8 text-center text-sm',
                isDark ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'
              )}
            >
              No vacant or partial berths match this filter in Coach {snapshot.coachId}.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {listBerths.map((berth) => {
                const isSelected = selectedBerthNumber === berth.berthNumber;
                const isPartial = berth.status === 'partial';
                return (
                  <div
                    key={berth.berthNumber}
                    onClick={() => onSelectBerth(berth.berthNumber)}
                    className={cn(
                      'rounded-xl border p-3.5 transition-all cursor-pointer',
                      isSelected
                        ? isDark
                          ? 'border-[#E8C166] bg-[#E8C166]/10'
                          : 'border-[#2563EB] bg-blue-50/50 ring-1 ring-[#2563EB]'
                        : isDark
                          ? 'border-slate-700/80 bg-[#0B1120]/60 hover:border-[#E8C166]/40'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm">
                        Berth {berth.berthNumber} • {berth.type}
                      </span>
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
                          isPartial
                            ? isDark
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-amber-100 text-amber-800'
                            : isDark
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-emerald-100 text-emerald-700'
                        )}
                      >
                        {isPartial ? 'Partial' : 'Vacant'}
                      </span>
                    </div>
                    <p className={cn('text-xs mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
                      {berth.typeFull} • {berth.vacantRoute}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {getBerthIntelligence(
                        berth.berthNumber,
                        berth.type,
                        snapshot.bays.length,
                        berthsPerBay
                      ).tags.map((tag) => (
                        <span
                          key={tag.id}
                          className={cn(
                            'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold',
                            tag.id === 'door'
                              ? isDark
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-amber-50 text-amber-700'
                              : tag.id === 'quiet'
                                ? isDark
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : 'bg-emerald-50 text-emerald-700'
                                : isDark
                                  ? 'bg-white/5 text-slate-300'
                                  : 'bg-slate-100 text-slate-600'
                          )}
                        >
                          {tag.id === 'window' && <Eye size={9.5} aria-hidden="true" />}
                          {tag.id === 'charging' && <Plug size={9.5} aria-hidden="true" />}
                          {tag.id === 'quiet' && <VolumeX size={9.5} aria-hidden="true" />}
                          {tag.id === 'door' && <DoorOpen size={9.5} aria-hidden="true" />}
                          {tag.label}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-mono-num tabular-nums font-extrabold text-sm">
                        ₹{(berth.price ?? snapshot.segmentFare).toLocaleString('en-IN')}
                      </span>
                      <Link
                        href={buildBookingHref(berth)}
                        onClick={(e) => e.stopPropagation()}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors',
                          isDark
                            ? 'gold-gradient-btn'
                            : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                        )}
                      >
                        Book <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================
          VIEW 3: BAY VIEW
         =================================================================== */}
      {viewMode === 'bay' && (
        <div className="space-y-4">
          {/* Sleek Coach-Zone Indicator Strip */}
          <div
            className={cn(
              'rounded-xl border px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] font-semibold',
              isDark
                ? 'border-slate-700/80 bg-[#0B1120]/70 text-slate-400'
                : 'border-slate-200 bg-[#F8FAFC] text-slate-600'
            )}
          >
            <span className="inline-flex items-center gap-1 shrink-0">
              <DoorOpen size={12} className="text-amber-500" aria-hidden="true" />
              <span>Door · Bay 1</span>
            </span>
            <span className={cn('h-px flex-1 border-t border-dashed', isDark ? 'border-slate-700' : 'border-slate-300')} />
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-bold shrink-0',
                isDark
                  ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              )}
            >
              <VolumeX size={11} aria-hidden="true" />
              <span>Quiet Mid-Coach · Bays 4–6</span>
            </span>
            <span className={cn('h-px flex-1 border-t border-dashed', isDark ? 'border-slate-700' : 'border-slate-300')} />
            <span className="inline-flex items-center gap-1 shrink-0">
              <span>Bay {snapshot.bays.length} · Door</span>
              <DoorOpen size={12} className="text-amber-500" aria-hidden="true" />
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {snapshot.bays.map((bay) => {
              const isQuietBay = bay.bayNumber >= 4 && bay.bayNumber <= 6;
              const isDoorBay = bay.bayNumber === 1 || bay.bayNumber === snapshot.bays.length;
              const hasSocket = bay.bayNumber >= 2 && bay.bayNumber <= 8;
              return (
              <div
                key={bay.bayNumber}
                className={cn(
                  'rounded-xl border p-3.5 transition-colors',
                  isDark
                    ? 'border-slate-700/80 bg-[#0B1120]/60'
                    : 'border-slate-200 bg-[#F8FAFC]'
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Bay {bay.bayNumber}
                    </span>
                    {isQuietBay ? (
                      <span
                        className={cn(
                          'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-bold',
                          isDark ? 'bg-emerald-500/15 text-emerald-300' : 'bg-emerald-100 text-emerald-800'
                        )}
                      >
                        <VolumeX size={9} aria-hidden="true" />
                        Quiet
                      </span>
                    ) : isDoorBay ? (
                      <span
                        className={cn(
                          'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-bold',
                          isDark ? 'bg-amber-500/15 text-amber-300' : 'bg-amber-100 text-amber-800'
                        )}
                      >
                        <DoorOpen size={9} aria-hidden="true" />
                        Near Door
                      </span>
                    ) : null}
                    {hasSocket && (
                      <span
                        title="Charging Socket Available"
                        className={cn(
                          'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold',
                          isDark ? 'bg-white/5 text-slate-300' : 'bg-slate-200/70 text-slate-600'
                        )}
                      >
                        <Plug size={9} aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <span className={cn('text-[11px] font-medium shrink-0', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    Berths {bay.mainLeft[0]?.berthNumber}–
                    {(bay.sideBerths[bay.sideBerths.length - 1] ?? bay.mainRight[bay.mainRight.length - 1])?.berthNumber}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="space-y-1.5">
                    {bay.mainLeft.map((b) => renderBerthTile(b))}
                  </div>
                  <div className="space-y-1.5">
                    {bay.mainRight.map((b) => renderBerthTile(b))}
                  </div>
                </div>

                {bay.sideBerths.length > 0 && (
                  <div
                    className={cn(
                      'mt-2 pt-2 border-t grid grid-cols-2 gap-1.5',
                      isDark ? 'border-slate-700/70' : 'border-slate-200'
                    )}
                  >
                    {bay.sideBerths.map((b) => renderBerthTile(b))}
                  </div>
                )}
              </div>
              );
            })}
          </div>

          {selectedBerth && selectedBerth.status !== 'occupied' && (
            <div className="flex justify-end pt-2">
              <BerthPopover
                berth={selectedBerth}
                coachId={snapshot.coachId}
                classCode={snapshot.classCode}
                fromCode={fromCode}
                fromName={fromName}
                toCode={toCode}
                toName={toName}
                boardingTime={boardingTime}
                isDark={isDark}
                onClose={() => onSelectBerth(null)}
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
