'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, Clock, Star, Zap } from 'lucide-react';
import { toast } from 'sonner';
import {
  SURAT_ECATERING_MEALS,
  type CateringMealOption,
  type PnrCommandDetails,
} from '@/lib/pnr-command-data';
import { FoodIllustration } from '@/components/pnr/FoodIllustrations';
import { cn } from '@/lib/utils';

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

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 60 ? prev - 1 : 16 * 60));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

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
      className={cn(
        'premium-card overflow-hidden transition-all',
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
              'text-[12px] font-extrabold tracking-wider uppercase',
              isDark ? 'text-[#E8C166]' : 'text-[#0F1E3D]'
            )}
          >
            FOOD ON TRACK • E-CATERING
          </p>
          <h2
            className={cn(
              'text-[15px] font-bold tracking-tight mt-0.5',
              isDark ? 'text-[#F8FAFC]' : 'text-[#0F1E3D]'
            )}
          >
            E-Catering Food on Track • Surat Station Delivery
          </h2>
          <p className={cn('text-xs mt-0.5', isDark ? 'text-slate-300' : 'text-slate-600')}>
            Fresh meals delivered directly to Coach {details.coach}, Berth {details.berth} • ETA {details.nextHaltEta} (5 min halt)
          </p>
        </div>

        {/* Countdown Badge */}
        <div
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium shrink-0 self-start',
            isDark
              ? 'bg-[#0B1120]/70 border-[#E8C166]/30 text-slate-200'
              : 'bg-[#FAF9F6] border-slate-200 text-slate-700'
          )}
        >
          <Clock size={13} className={isDark ? 'text-[#E8C166]' : 'text-slate-600'} />
          <span>
            Order within <strong className="font-mono-num tabular-nums">{minsRemaining} mins</strong> • Delivery guaranteed at Surat
          </span>
        </div>
      </div>

      {/* 3-Column Meal Cards Grid */}
      <div className="px-5 pb-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {SURAT_ECATERING_MEALS.map((meal) => {
          const isSelected = (quantities[meal.id] ?? 0) > 0;
          return (
            <article
              key={meal.id}
              className={cn(
                'rounded-xl border overflow-hidden flex flex-col transition-all',
                isSelected
                  ? isDark
                    ? 'bg-[#0B1120]/75 border-[#E8C166] shadow-[0_0_0_1px_rgba(232,193,102,0.35)]'
                    : 'bg-white border-[#4F46E5] shadow-[0_0_0_1px_rgba(79,70,229,0.22)]'
                  : isDark
                    ? 'bg-[#0B1120]/50 border-slate-700/70 hover:border-[#E8C166]/45'
                    : 'bg-white border-slate-200 hover:border-slate-300'
              )}
            >
              {/* Illustrated Food Visual */}
              <div className="relative h-32 w-full overflow-hidden border-b border-inherit">
                <FoodIllustration mealId={meal.id} isDark={isDark} />
                {/* Veg Marker */}
                <span
                  title="Pure Veg"
                  className="absolute top-2 left-2 inline-flex h-4 w-4 items-center justify-center rounded-xs border border-emerald-600 bg-white/95"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                </span>
                {isSelected && (
                  <span
                    className={cn(
                      'absolute top-2 right-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-xs',
                      isDark
                        ? 'bg-[#E8C166] text-[#0B1120]'
                        : 'bg-[#4F46E5] text-white'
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
                    <span className={isDark ? 'text-slate-400' : 'text-slate-400'}>•</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold font-mono-num tabular-nums">
                      {meal.rating}
                      <Star
                        size={10}
                        className={cn('fill-current', isDark ? 'text-[#E8C166]' : 'text-amber-500')}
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
                        : 'bg-[#4F46E5] text-white'
                      : isDark
                        ? 'bg-[#1E293B] border border-[#E8C166]/35 text-[#E8C166] hover:bg-[#E8C166]/15'
                        : 'bg-[#4F46E5] text-white hover:bg-[#4338CA]'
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
            : 'bg-[#F8FAFC]/95 border-slate-200/80'
        )}
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <Zap size={14} className={isDark ? 'text-[#E8C166]' : 'text-amber-500'} />
            <span className={isDark ? 'text-slate-200' : 'text-[#0F1E3D]'}>
              1-Tap Delivery to Coach {details.coach}, Seat {details.berth} ({details.berthType})
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirmAndPay}
            disabled={isPlacing || totalAmount <= 0}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer active:scale-[0.98] disabled:opacity-60',
              isDark
                ? 'gold-gradient-btn'
                : 'bg-[#4F46E5] hover:bg-[#4338CA] text-white shadow-sm'
            )}
          >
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
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-medium">
          <CheckCircle2
            size={13}
            className={isDark ? 'text-emerald-400' : 'text-emerald-600'}
          />
          <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
            Refund guaranteed if train delayed/missed
          </span>
        </div>
      </div>
    </section>
  );
};
