'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, Clock, Star, TrainFront, Zap } from 'lucide-react';
import { toast } from 'sonner';
import {
  SURAT_ECATERING_MEALS,
  type CateringMealOption,
  type PnrCommandDetails,
} from '@/lib/pnr-command-data';
import { FoodIllustration } from '@/components/pnr/FoodIllustrations';
import { cn } from '@/lib/utils';

const UNSPLASH_FOOD_PHOTOS: string[] = [
  'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
];

function getMealPhotoUrl(meal: CateringMealOption, index: number): string {
  const name = meal.name.toLowerCase();
  if (name.includes('thali')) return UNSPLASH_FOOD_PHOTOS[0];
  if (name.includes('biryani') || name.includes('pulao') || name.includes('rice')) {
    return UNSPLASH_FOOD_PHOTOS[1];
  }
  if (name.includes('chai') || name.includes('samosa') || name.includes('snack') || name.includes('combo')) {
    return UNSPLASH_FOOD_PHOTOS[2];
  }
  return UNSPLASH_FOOD_PHOTOS[index % UNSPLASH_FOOD_PHOTOS.length];
}

interface ECateringSectionProps {
  details: PnrCommandDetails;
  isDark: boolean;
}

export const ECateringSection: React.FC<ECateringSectionProps> = ({
  details,
  isDark,
}) => {
  // Default selected item matches Food_Service.png (Surati Special Thali ₹195)
  const [quantities, setQuantities] = useState<Record<string, number>>({
    food_1: 1,
  });
  const [secondsLeft, setSecondsLeft] = useState<number>(16 * 60);
  const [isPlacing, setIsPlacing] = useState<boolean>(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [payWhooshKey, setPayWhooshKey] = useState<number>(0);
  const whooshTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 60 ? prev - 1 : 16 * 60));
    }, 1000);
    return () => {
      window.clearInterval(timer);
      if (whooshTimerRef.current !== null) {
        window.clearTimeout(whooshTimerRef.current);
      }
    };
  }, []);

  const triggerTrainPass = () => {
    const nextKey = Date.now();
    setPayWhooshKey(nextKey);
    if (whooshTimerRef.current !== null) {
      window.clearTimeout(whooshTimerRef.current);
    }
    whooshTimerRef.current = window.setTimeout(() => {
      setPayWhooshKey(0);
    }, 560);
  };

  const minsRemaining = Math.ceil(secondsLeft / 60);

  const selectedMeals = useMemo(
    () =>
      SURAT_ECATERING_MEALS.filter((m) => (quantities[m.id] ?? 0) > 0).map((m) => ({
        ...m,
        qty: quantities[m.id] ?? 0,
      })),
    [quantities]
  );

  const totalAmount = useMemo(
    () => selectedMeals.reduce((sum, item) => sum + item.price * item.qty, 0),
    [selectedMeals]
  );

  const handleOneTapSelect = (meal: CateringMealOption) => {
    setConfirmedOrderId(null);
    setQuantities((prev) => {
      const current = prev[meal.id] ?? 0;
      if (current === 0) {
        toast.info(`Added ${meal.name} (₹${meal.price}) for Coach ${details.coach}, Seat ${details.berth}`);
        return { ...prev, [meal.id]: 1 };
      }
      // If user already has multiple items, toggling off is smooth; keep at least 1 selected or toggle
      const next = { ...prev };
      delete next[meal.id];
      return Object.keys(next).length === 0 ? { [meal.id]: 1 } : next;
    });
  };

  const handleConfirmAndPay = () => {
    if (totalAmount <= 0 || isPlacing) return;
    triggerTrainPass();
    setIsPlacing(true);

    window.setTimeout(() => {
      const orderRef = `EC-ST-${Math.floor(100000 + Math.random() * 899999)}`;
      setConfirmedOrderId(orderRef);
      setIsPlacing(false);
      const summaryNames = selectedMeals.map((m) => m.name).join(', ');
      toast.success(`E-Catering Order Confirmed (${orderRef})`, {
        description: `${summaryNames} • ₹${totalAmount} paid. Delivery to Coach ${details.coach}, Berth ${details.berth} at ${details.nextHalt} (${details.nextHaltEta}).`,
      });
    }, 320);
  };

  return (
    <section
      id="ecatering-section"
      aria-label="Food on Track E-Catering"
      style={{ animationDelay: '240ms' }}
      className={cn(
        'premium-card animate-fade-up overflow-hidden transition-all',
        isDark
          ? 'bg-[#131C31]/85 border-[#E8C166]/20'
          : 'bg-white border-[#E5E7EB]'
      )}
    >
      {/* Card Header */}
      <div className="p-5 pb-4 flex flex-col md:flex-row md:items-start justify-between gap-3">
        <div>
          <p
            className={cn(
              'eyebrow',
              isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
            )}
          >
            FOOD ON TRACK • E-CATERING
          </p>
          <h2
            className={cn(
              'font-display text-lg font-bold tracking-tight mt-0.5',
              isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
            )}
          >
            E-Catering Food on Track • Surat Station Delivery
          </h2>
          <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-300' : 'text-slate-600')}>
            Fresh meals delivered directly to Coach <span className="tabular-nums font-semibold">{details.coach}</span>, Berth <span className="tabular-nums font-semibold">{details.berth}</span> • ETA <span className="tabular-nums">{details.nextHaltEta}</span> (5 min halt)
          </p>
        </div>

        {/* Countdown Badge */}
        <div
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium shrink-0 self-start',
            isDark
              ? 'bg-[#0B1120]/70 border-[#E8C166]/30 text-slate-200'
              : 'bg-[#F4F7FC] border-slate-200 text-[#0F1E3D]'
          )}
        >
          <Clock size={13} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
          <span>
            Order within <strong className="font-mono-num tabular-nums">{minsRemaining} mins</strong> • Delivery guaranteed at Surat
          </span>
        </div>
      </div>

      {/* 3-Column Meal Cards Grid */}
      <div className="px-5 pb-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {SURAT_ECATERING_MEALS.map((meal, index) => {
          const isSelected = (quantities[meal.id] ?? 0) > 0;
          const imgFailed = Boolean(failedImages[meal.id]);
          const photoUrl = getMealPhotoUrl(meal, index);

          return (
            <article
              key={meal.id}
              className={cn(
                'premium-card group rounded-xl border overflow-hidden flex flex-col transition-all',
                isSelected
                  ? isDark
                    ? 'bg-[#0B1120]/75 border-[#E8C166] shadow-[0_0_0_1px_rgba(232,193,102,0.35)]'
                    : 'bg-white border-[#D97706] shadow-[0_0_0_1px_rgba(217,119,6,0.28)]'
                  : isDark
                    ? 'bg-[#0B1120]/50 border-slate-700/70 hover:border-[#E8C166]/45'
                    : 'bg-white border-[#E5E7EB] hover:border-[#D97706]/45'
              )}
            >
              {/* Appetizing Food Photography with FoodIllustration Fallback */}
              <div className="relative h-32 w-full overflow-hidden border-b border-inherit">
                {!imgFailed ? (
                  <>
                    <img
                      src={photoUrl}
                      alt={meal.name}
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [meal.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className={cn(
                        'pointer-events-none absolute inset-0',
                        isDark
                          ? 'bg-gradient-to-t from-[#0B1120]/55 via-transparent to-[#0B1120]/20'
                          : 'bg-gradient-to-t from-[#0F1E3D]/35 via-transparent to-[#0F1E3D]/10'
                      )}
                    />
                  </>
                ) : (
                  <FoodIllustration mealId={meal.id} isDark={isDark} />
                )}

                {/* Veg Marker */}
                <span
                  title="Pure Veg"
                  className="absolute top-2 left-2 inline-flex h-4 w-4 items-center justify-center rounded-xs border border-emerald-600 bg-white/95 shadow-xs"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                </span>

                {isSelected && (
                  <span
                    className={cn(
                      'absolute top-2 right-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-xs',
                      isDark
                        ? 'bg-[#E8C166] text-[#0B1120]'
                        : 'bg-[#0F1E3D] text-white'
                    )}
                  >
                    <Check size={10} />
                    Selected
                  </span>
                )}
              </div>

              {/* Card Body */}
              <div className="p-3 flex items-end justify-between gap-2 flex-1">
                <div className="min-w-0">
                  <h3
                    className={cn(
                      'text-[13px] font-bold leading-snug truncate',
                      isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
                    )}
                    title={meal.name}
                  >
                    {meal.name}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px]">
                    <span
                      className={cn(
                        'font-bold font-mono-num tabular-nums',
                        isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
                      )}
                    >
                      ₹{meal.price}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold font-mono-num tabular-nums">
                      {meal.rating}
                      <Star
                        size={10}
                        className={cn('fill-current', isDark ? 'text-[#E8C166]' : 'text-[#D97706]')}
                      />
                    </span>
                    <span className={cn('truncate', isDark ? 'text-slate-400' : 'text-slate-500')}>
                      ({meal.vendor})
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOneTapSelect(meal)}
                  className={cn(
                    'shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-all cursor-pointer active:scale-[0.97]',
                    isSelected
                      ? isDark
                        ? 'bg-[#E8C166] text-[#0B1120]'
                        : 'bg-[#0F1E3D] text-white ring-1 ring-[#D97706]/50'
                      : isDark
                        ? 'bg-[#1E293B] border border-[#E8C166]/35 text-[#E8C166] hover:bg-[#E8C166]/15'
                        : 'bg-[#F4F7FC] border border-[#0F1E3D]/20 text-[#0F1E3D] hover:bg-[#0F1E3D] hover:text-white'
                  )}
                >
                  {isSelected ? '✓ Added' : '1-Tap Order'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Sticky Bottom Checkout Bar */}
      <div
        className={cn(
          'sticky bottom-0 z-10 px-5 py-3 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3 backdrop-blur-md',
          isDark
            ? 'bg-[#0B1120]/90 border-[#E8C166]/20'
            : 'bg-[#F4F7FC]/95 border-slate-200/80'
        )}
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <Zap size={14} className={isDark ? 'text-[#E8C166]' : 'text-[#D97706]'} />
            <span className={isDark ? 'text-slate-200' : 'text-[#0F1E3D]'}>
              1-Tap Delivery to Coach <span className="tabular-nums">{details.coach}</span>, Seat <span className="tabular-nums">{details.berth}</span> ({details.berthType})
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirmAndPay}
            disabled={isPlacing || totalAmount <= 0}
            className={cn(
              'rail-track-btn inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold cursor-pointer disabled:opacity-60',
              isDark ? 'gold-gradient-btn' : 'navy-btn shadow-sm'
            )}
          >
            {payWhooshKey > 0 && (
              <span key={payWhooshKey} className="rail-train-runner" aria-hidden="true">
                <TrainFront size={13} className={isDark ? 'text-[#0B1120]' : 'text-[#F3D58D]'} />
              </span>
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {isPlacing ? (
                <span>Processing...</span>
              ) : confirmedOrderId ? (
                <>
                  <CheckCircle2 size={14} />
                  <span>Ordered ({confirmedOrderId})</span>
                </>
              ) : (
                <span className="font-mono-num tabular-nums">
                  Confirm &amp; Pay ₹{totalAmount.toLocaleString('en-IN')}
                </span>
              )}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-medium">
          <CheckCircle2
            size={13}
            className={isDark ? 'text-emerald-400' : 'text-[#10B981]'}
          />
          <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
            Refund guaranteed if train delayed/missed
          </span>
        </div>
      </div>
    </section>
  );
};
