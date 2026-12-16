'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export function GoldenHourWindowBanner({ isDark = false }: { isDark?: boolean }) {
  return (
    <div className="mb-4">
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl border shadow-sm',
          isDark ? 'border-[#E8C166]/30 bg-[#0B1120]' : 'border-amber-200/70 bg-amber-50'
        )}
      >
        <svg
          viewBox="0 0 420 190"
          className="block w-full h-[148px] sm:h-[164px]"
          role="img"
          aria-label="Warm golden-hour Indian Railways train window overlooking sunlit fields with a cup of chai"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDark ? '#3B2645' : '#F59E0B'} stopOpacity="0.95" />
              <stop offset="45%" stopColor="#FBBF24" />
              <stop offset="82%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
            <radialGradient id="sunGlow" cx="50%" cy="62%" r="42%">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
              <stop offset="40%" stopColor="#FCD34D" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cabinWall" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={isDark ? '#1A1320' : '#4A2C22'} />
              <stop offset="50%" stopColor={isDark ? '#23192B' : '#5C382B'} />
              <stop offset="100%" stopColor={isDark ? '#16101C' : '#3E241C'} />
            </linearGradient>
            <linearGradient id="fieldGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D99B26" />
              <stop offset="45%" stopColor="#84A93C" />
              <stop offset="100%" stopColor="#4D7C2B" />
            </linearGradient>
            <linearGradient id="tableGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E6C29F" />
              <stop offset="100%" stopColor="#B88356" />
            </linearGradient>
            <clipPath id="windowClip">
              <rect x="44" y="14" width="332" height="128" rx="18" />
            </clipPath>
          </defs>

          {/* Cabin Interior Backdrop */}
          <rect width="420" height="190" fill="url(#cabinWall)" />

          {/* Side Seat Silhouettes (Left & Right) */}
          <path d="M0 95 Q28 92 34 115 L34 190 L0 190 Z" fill={isDark ? '#7C4D34' : '#A66341'} />
          <path d="M420 95 Q392 92 386 115 L386 190 L420 190 Z" fill={isDark ? '#7C4D34' : '#A66341'} />
          <rect x="0" y="96" width="16" height="94" fill={isDark ? '#5C3724' : '#854D32'} opacity="0.7" />
          <rect x="404" y="96" width="16" height="94" fill={isDark ? '#5C3724' : '#854D32'} opacity="0.7" />

          {/* Window Exterior Landscape */}
          <g clipPath="url(#windowClip)">
            <rect x="44" y="14" width="332" height="128" fill="url(#skyGrad)" />
            <circle cx="210" cy="88" r="78" fill="url(#sunGlow)" />
            <circle cx="210" cy="88" r="22" fill="#FFFBEB" opacity="0.95" />

            {/* Distant Hills */}
            <path
              d="M44 106 Q115 86 185 100 T376 96 L376 142 L44 142 Z"
              fill="#C77D32"
              opacity="0.48"
            />

            {/* Golden Sunlit Fields */}
            <path d="M44 108 L376 108 L376 142 L44 142 Z" fill="url(#fieldGrad)" />
            <path d="M44 126 Q150 116 250 124 T376 118 L376 142 L44 142 Z" fill="#658E30" opacity="0.65" />
            <path d="M120 142 L195 108 L215 108 L175 142 Z" fill="#FDE68A" opacity="0.35" />

            {/* Palm Trees & Rural Power Lines */}
            <g opacity="0.68" stroke="#5B371C" strokeLinecap="round" fill="none">
              <path d="M90 112 Q88 85 95 62" strokeWidth="2.4" />
              <path d="M95 62 Q80 56 72 64 M95 62 Q86 48 94 42 M95 62 Q108 52 114 60 M95 62 Q106 66 108 75" strokeWidth="1.6" />
              <path d="M118 112 Q117 92 121 76" strokeWidth="1.8" />
              <path d="M121 76 Q110 72 105 78 M121 76 Q126 67 134 72 M121 76 Q131 78 134 84" strokeWidth="1.3" />
              <path d="M312 112 Q314 90 309 70" strokeWidth="2" />
              <path d="M309 70 Q296 66 290 73 M309 70 Q314 60 322 65 M309 70 Q320 74 323 81" strokeWidth="1.4" />
            </g>

            {/* Telegraph Poles & Wires */}
            <g stroke="#6B4423" strokeWidth="1.2" opacity="0.45">
              <line x1="158" y1="88" x2="158" y2="112" />
              <line x1="152" y1="92" x2="164" y2="92" />
              <line x1="274" y1="84" x2="274" y2="112" />
              <line x1="268" y1="88" x2="280" y2="88" />
              <path d="M44 96 Q100 100 158 92 Q216 96 274 88 Q325 92 376 90" fill="none" strokeWidth="0.7" />
            </g>

            {/* Birds in flight */}
            <path d="M248 44 Q252 40 256 44 Q260 40 264 44" stroke="#78350F" strokeWidth="1.2" fill="none" opacity="0.6" />
            <path d="M270 54 Q273 51 276 54 Q279 51 282 54" stroke="#78350F" strokeWidth="1.1" fill="none" opacity="0.5" />

            {/* Soft Curtains */}
            <path d="M44 14 L74 14 Q64 78 58 142 L44 142 Z" fill="#92400E" opacity="0.72" />
            <path d="M376 14 L346 14 Q356 78 362 142 L376 142 Z" fill="#92400E" opacity="0.72" />
          </g>

          {/* Rounded Window Bezel */}
          <rect
            x="44"
            y="14"
            width="332"
            height="128"
            rx="18"
            fill="none"
            stroke={isDark ? '#E8C166' : '#E7D8C5'}
            strokeOpacity={isDark ? 0.55 : 0.85}
            strokeWidth="4"
          />

          {/* Wooden Window Sill & Fold-Out Table */}
          <rect x="42" y="142" width="336" height="8" rx="3" fill="#8C5A3C" />
          <path d="M126 146 L294 146 L312 186 L108 186 Z" fill="url(#tableGrad)" />
          <rect x="108" y="182" width="204" height="8" rx="2" fill="#8C5A3C" />

          {/* Steaming Masala Chai Glass on Coaster */}
          <ellipse cx="210" cy="166" rx="16" ry="4.5" fill="#78350F" opacity="0.35" />
          <path d="M198 134 L222 134 L219 164 Q210 167 201 164 Z" fill="#D97706" />
          <path d="M198 134 L222 134 L221 140 Q210 142 199 140 Z" fill="#FDE68A" opacity="0.9" />
          <ellipse cx="210" cy="134" rx="12" ry="3" fill="#92400E" />
          <ellipse cx="210" cy="134" rx="10" ry="2.2" fill="#D97706" />
          {/* Steam wisps */}
          <path
            d="M205 129 Q202 121 206 115 M211 128 Q215 120 211 112 M216 129 Q219 123 215 117"
            stroke="#FFFBEB"
            strokeWidth="1.3"
            strokeLinecap="round"
            fill="none"
            opacity="0.75"
          />
        </svg>
      </div>
      <p
        className={cn(
          'mt-2 text-center text-[11px] italic tracking-wide',
          isDark ? 'text-slate-400' : 'text-slate-500'
        )}
      >
        Indian Railways · Golden Hour Journey
      </p>
    </div>
  );
}
