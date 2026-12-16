'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SwipeToPaySliderProps {
  label: string;
  disabled?: boolean;
  isProcessing?: boolean;
  isCompleted?: boolean;
  completedLabel?: string;
  isDark: boolean;
  onComplete: () => Promise<void> | void;
}

export function SwipeToPaySlider({
  label,
  disabled = false,
  isProcessing = false,
  isCompleted = false,
  completedLabel = 'Payment Confirmed',
  isDark,
  onComplete,
}: SwipeToPaySliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const currentOffsetRef = useRef(0);
  const maxTravelRef = useRef(0);

  const [settled, setSettled] = useState(false);

  const applyOffset = (offset: number, withTransition: boolean) => {
    const thumb = thumbRef.current;
    const fill = fillRef.current;
    const text = labelRef.current;
    const max = maxTravelRef.current || 1;
    const progress = Math.max(0, Math.min(1, offset / max));

    if (thumb) {
      thumb.style.transition = withTransition
        ? 'transform 240ms cubic-bezier(0.23, 1, 0.32, 1)'
        : 'none';
      thumb.style.transform = `translate3d(${offset}px, 0, 0)`;
    }
    if (fill) {
      fill.style.transition = withTransition
        ? 'width 240ms cubic-bezier(0.23, 1, 0.32, 1)'
        : 'none';
      fill.style.width = `${48 + offset}px`;
    }
    if (text) {
      text.style.opacity = `${Math.max(0.18, 1 - progress * 1.15)}`;
    }
  };

  useEffect(() => {
    if (!isProcessing && !isCompleted) {
      setSettled(false);
      currentOffsetRef.current = 0;
      applyOffset(0, true);
    }
  }, [isProcessing, isCompleted]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || isProcessing || isCompleted || settled) return;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return;

    const maxTravel = Math.max(1, track.clientWidth - thumb.clientWidth - 8);
    maxTravelRef.current = maxTravel;
    draggingRef.current = true;
    startXRef.current = e.clientX - currentOffsetRef.current;

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const raw = e.clientX - startXRef.current;
    const clamped = Math.max(0, Math.min(maxTravelRef.current, raw));
    currentOffsetRef.current = clamped;
    applyOffset(clamped, false);
  };

  const finishDrag = async () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    const threshold = maxTravelRef.current * 0.72;
    if (currentOffsetRef.current >= threshold) {
      currentOffsetRef.current = maxTravelRef.current;
      applyOffset(maxTravelRef.current, true);
      setSettled(true);
      await onComplete();
    } else {
      currentOffsetRef.current = 0;
      applyOffset(0, true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || isProcessing || isCompleted || settled) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
      e.preventDefault();
      const track = trackRef.current;
      const thumb = thumbRef.current;
      if (track && thumb) {
        maxTravelRef.current = Math.max(1, track.clientWidth - thumb.clientWidth - 8);
        currentOffsetRef.current = maxTravelRef.current;
        applyOffset(maxTravelRef.current, true);
      }
      setSettled(true);
      void onComplete();
    }
  };

  return (
    <div className="space-y-2.5">
      <div
        ref={trackRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={isCompleted || settled ? 100 : 0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => void finishDrag()}
        onPointerCancel={() => void finishDrag()}
        style={{ touchAction: 'none' }}
        className={cn(
          'relative h-14 w-full rounded-full border p-1 flex items-center overflow-hidden select-none cursor-grab active:cursor-grabbing',
          isCompleted
            ? 'bg-emerald-600 border-emerald-500 text-white'
            : isDark
              ? 'bg-[#131C31] border-[#E8C166]/35 text-[#F8FAFC] shadow-[0_8px_24px_rgba(0,0,0,0.5)]'
              : 'bg-[#F1F5F9] border-slate-200 text-[#0F1E3D] shadow-inner',
          disabled && 'opacity-60 pointer-events-none'
        )}
      >
        {/* Dynamic Swipe Progress Fill */}
        <div
          ref={fillRef}
          aria-hidden="true"
          className={cn(
            'absolute left-1 top-1 bottom-1 rounded-full pointer-events-none',
            isCompleted
              ? 'bg-emerald-500/35 w-full'
              : isDark
                ? 'bg-gradient-to-r from-[#E8C166]/35 to-[#E8C166]/15 w-12'
                : 'bg-[#0F1E3D]/10 w-12'
          )}
        />

        {/* Thumb Handle */}
        <div
          ref={thumbRef}
          className={cn(
            'relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-md',
            isCompleted
              ? 'bg-white text-emerald-600'
              : isDark
                ? 'gold-gradient-btn'
                : 'bg-[#0F1E3D] text-white'
          )}
        >
          {isProcessing ? (
            <Loader2 size={18} className="animate-spin" />
          ) : isCompleted ? (
            <Check size={19} strokeWidth={2.75} />
          ) : (
            <ArrowRight size={18} />
          )}
        </div>

        {/* Centered Label */}
        <span
          ref={labelRef}
          className="relative z-10 flex-1 text-center pr-6 text-[13.5px] font-extrabold tracking-tight pointer-events-none"
        >
          {isCompleted ? completedLabel : isProcessing ? 'Locking & Verifying UPI…' : label}
        </span>
      </div>

      {/* UPI Badges Row matching Mobile.png Screen 03 */}
      <div className="flex items-center justify-center gap-3 pt-0.5" aria-hidden="true">
        <span
          className={cn(
            'rounded px-2 py-0.5 text-[10px] font-extrabold tracking-wider border',
            isDark
              ? 'border-[#E8C166]/25 bg-[#131C31] text-slate-200'
              : 'border-slate-200 bg-white text-[#0F1E3D]'
          )}
        >
          UPI
        </span>
        <span
          className={cn(
            'rounded px-2 py-0.5 text-[10px] font-extrabold border',
            isDark
              ? 'border-[#E8C166]/25 bg-[#131C31] text-blue-300'
              : 'border-slate-200 bg-white text-[#1D4ED8]'
          )}
        >
          GPay
        </span>
        <span
          className={cn(
            'rounded px-2 py-0.5 text-[10px] font-extrabold border',
            isDark
              ? 'border-[#E8C166]/25 bg-[#131C31] text-purple-300'
              : 'border-slate-200 bg-white text-[#6D28D9]'
          )}
        >
          PhonePe
        </span>
      </div>
    </div>
  );
}
