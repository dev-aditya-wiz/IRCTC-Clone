'use client';

import React from 'react';

interface StationConcourseIllustrationProps {
  isDark: boolean;
  stationCode: string;
}

/**
 * Architectural heritage railway concourse & executive lounge SVG illustration
 * positioned on the right side of the hero and smoothly fading into the left copy area.
 */
export function StationConcourseIllustration({
  isDark,
  stationCode,
}: StationConcourseIllustrationProps) {
  const skyStart = isDark ? '#15223B' : '#FFF7E8';
  const skyEnd = isDark ? '#0E172A' : '#F4E4CE';
  const archStroke = isDark ? '#E8C166' : '#8C6239';
  const archFill = isDark ? '#1B2945' : '#EFE2D1';
  const wallFill = isDark ? '#131F36' : '#F6ECDF';
  const floorFill = isDark ? '#0F182B' : '#EADCCF';
  const floorHighlight = isDark ? '#192642' : '#F7EFE5';
  const sofaFill = isDark ? '#9A5B2C' : '#C98A5B';
  const sofaDark = isDark ? '#6D3E1C' : '#A86D42';
  const accentGold = isDark ? '#E8C166' : '#D96B27';
  const navyInk = isDark ? '#F8FAFC' : '#1E293B';
  const plantLeaf = isDark ? '#2F7A5D' : '#6F9A6E';
  const plantPot = isDark ? '#334155' : '#C7B8A5';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none relative h-full w-full overflow-hidden"
    >
      <svg
        viewBox="0 0 860 390"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="concourseSky" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={skyStart} />
            <stop offset="100%" stopColor={skyEnd} />
          </linearGradient>

          <linearGradient id="sunBeam" x1="25%" y1="0%" x2="70%" y2="100%">
            <stop
              offset="0%"
              stopColor={isDark ? '#E8C166' : '#FFFDF5'}
              stopOpacity={isDark ? '0.18' : '0.68'}
            />
            <stop
              offset="100%"
              stopColor={isDark ? '#E8C166' : '#F7DEC0'}
              stopOpacity="0"
            />
          </linearGradient>

          <linearGradient id="floorSheen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={floorFill} />
            <stop offset="48%" stopColor={floorHighlight} />
            <stop offset="100%" stopColor={floorFill} />
          </linearGradient>

          <linearGradient id="leftHeroFade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop
              offset="0%"
              stopColor={isDark ? '#0B1120' : '#F6ECE1'}
              stopOpacity="1"
            />
            <stop
              offset="22%"
              stopColor={isDark ? '#0B1120' : '#F6ECE1'}
              stopOpacity="0.82"
            />
            <stop
              offset="46%"
              stopColor={isDark ? '#0B1120' : '#F6ECE1'}
              stopOpacity="0"
            />
          </linearGradient>
        </defs>

        {/* Backdrop sky/clerestory light */}
        <rect x="0" y="0" width="860" height="390" fill="url(#concourseSky)" />

        {/* Grand sunlit arched concourse back window */}
        <path
          d="M 190 250 V 140 A 140 120 0 0 1 470 140 V 250 Z"
          fill={isDark ? '#1D2D4C' : '#FFFBF2'}
          stroke={archStroke}
          strokeWidth="2.5"
          opacity="0.9"
        />

        {/* Back window radial mullions */}
        <g stroke={archStroke} strokeWidth="1.2" opacity={isDark ? 0.35 : 0.45}>
          <line x1="330" y1="20" x2="330" y2="250" />
          <line x1="250" y1="55" x2="250" y2="250" />
          <line x1="410" y1="55" x2="410" y2="250" />
          <line x1="190" y1="145" x2="470" y2="145" />
          <line x1="190" y1="195" x2="470" y2="195" />
          <path d="M 215 140 A 115 95 0 0 1 445 140" fill="none" />
        </g>

        {/* Diagonal sunlit shafts */}
        <polygon points="220,40 430,40 620,330 280,330" fill="url(#sunBeam)" />
        <polygon points="90,85 200,85 340,330 140,330" fill="url(#sunBeam)" />

        {/* Left Clerestory Arched Windows */}
        <g opacity={isDark ? 0.55 : 0.8}>
          <path
            d="M 45 255 V 130 A 45 55 0 0 1 135 130 V 255 Z"
            fill={isDark ? '#1A2844' : '#FFFDF8'}
            stroke={archStroke}
            strokeWidth="2"
          />
          <line x1="90" y1="75" x2="90" y2="255" stroke={archStroke} strokeWidth="1.2" opacity="0.5" />
          <line x1="45" y1="150" x2="135" y2="150" stroke={archStroke} strokeWidth="1.2" opacity="0.5" />
        </g>

        {/* Vaulted Ribbed Roof Arches (Heritage Steel & Timber) */}
        <g fill="none" stroke={archStroke} opacity={isDark ? 0.65 : 0.78}>
          <path d="M 100 220 Q 350 -65 650 185" strokeWidth="5" />
          <path d="M 160 225 Q 375 -20 625 190" strokeWidth="3.5" />
          <path d="M 225 232 Q 405 22 595 195" strokeWidth="2.5" />
          <path d="M 290 238 Q 430 62 565 200" strokeWidth="2" />
          {/* Cross lattice purlins */}
          <line x1="160" y1="115" x2="565" y2="95" strokeWidth="1.5" opacity="0.55" />
          <line x1="215" y1="68" x2="520" y2="55" strokeWidth="1.5" opacity="0.55" />
          <line x1="280" y1="32" x2="475" y2="28" strokeWidth="1.5" opacity="0.55" />
        </g>

        {/* Right Concourse Architectural Wing (Ticket & Cafe Pavilion) */}
        <rect x="520" y="55" width="340" height="225" fill={wallFill} />
        {/* Upper arcade arches on right wall */}
        <g stroke={archStroke} strokeWidth="2.5" fill={archFill}>
          <path d="M 545 145 V 95 A 38 35 0 0 1 621 95 V 145 Z" />
          <path d="M 642 145 V 95 A 38 35 0 0 1 718 95 V 145 Z" />
          <path d="M 739 145 V 95 A 38 35 0 0 1 815 95 V 145 Z" />
        </g>

        {/* Heritage Station Wall Clock */}
        <g transform="translate(765, 58)">
          <circle cx="0" cy="0" r="24" fill={isDark ? '#1E293B' : '#FFFFFF'} stroke={archStroke} strokeWidth="4" />
          <circle cx="0" cy="0" r="19" fill="none" stroke={archStroke} strokeWidth="0.9" opacity="0.5" />
          <line x1="0" y1="0" x2="0" y2="-11" stroke={navyInk} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="0" y1="0" x2="9" y2="5" stroke={accentGold} strokeWidth="2" strokeLinecap="round" />
          <circle cx="0" cy="0" r="2.2" fill={accentGold} />
        </g>

        {/* Digital Departure & Lounge Board */}
        <g transform="translate(650, 122)">
          <rect x="0" y="0" width="160" height="44" rx="4" fill={isDark ? '#0B1120' : '#1E293B'} stroke={archStroke} strokeWidth="1.5" />
          <text x="12" y="17" fill="#E8C166" fontSize="9" fontWeight="700" fontFamily="monospace">
            {stationCode} • CONCOURSE 1
          </text>
          <rect x="12" y="24" width="76" height="4" rx="2" fill="#34D399" opacity="0.85" />
          <rect x="96" y="24" width="50" height="4" rx="2" fill="#94A3B8" opacity="0.7" />
          <rect x="12" y="33" width="110" height="3.5" rx="1.7" fill="#CBD5E1" opacity="0.55" />
        </g>

        {/* Cafe / Concierge Hospitality Counter on right */}
        <g transform="translate(665, 198)">
          <rect x="0" y="22" width="175" height="62" rx="4" fill={isDark ? '#1D2944' : '#DFCBB6'} stroke={archStroke} strokeWidth="1.5" />
          <rect x="-4" y="18" width="183" height="8" rx="3" fill={isDark ? '#2B3B5E' : '#C9AF95'} />
          {/* Espresso & hospitality machine */}
          <rect x="28" y="0" width="32" height="18" rx="3" fill={isDark ? '#475569' : '#64748B'} />
          <rect x="82" y="6" width="22" height="12" rx="2" fill={accentGold} opacity="0.85" />
          {/* Pendant warm lamps */}
          <line x1="45" y1="-40" x2="45" y2="-16" stroke={archStroke} strokeWidth="1.2" />
          <path d="M 35 -16 H 55 L 51 -8 H 39 Z" fill={accentGold} opacity="0.9" />
          <line x1="125" y1="-40" x2="125" y2="-16" stroke={archStroke} strokeWidth="1.2" />
          <path d="M 115 -16 H 135 L 131 -8 H 119 Z" fill={accentGold} opacity="0.9" />
        </g>

        {/* Concourse Floor */}
        <polygon points="0,255 860,255 860,390 0,390" fill="url(#floorSheen)" />
        {/* Floor perspective tile lines */}
        <g stroke={archStroke} strokeWidth="0.9" opacity={isDark ? 0.16 : 0.22}>
          <line x1="0" y1="285" x2="860" y2="285" />
          <line x1="0" y1="322" x2="860" y2="322" />
          <line x1="0" y1="365" x2="860" y2="365" />
          <line x1="340" y1="255" x2="140" y2="390" />
          <line x1="430" y1="255" x2="430" y2="390" />
          <line x1="520" y1="255" x2="740" y2="390" />
        </g>

        {/* Automated RFID Lounge Entry Turnstiles */}
        <g transform="translate(532, 232)">
          {[0, 34, 68].map((x) => (
            <g key={x} transform={`translate(${x}, 0)`}>
              <rect x="0" y="0" width="14" height="32" rx="3" fill={isDark ? '#334155' : '#94A3B8'} />
              <rect x="3" y="4" width="8" height="4" rx="1" fill="#10B981" />
            </g>
          ))}
        </g>

        {/* Potted Indoor Lounge Palms */}
        <g transform="translate(155, 195)">
          <rect x="10" y="54" width="24" height="22" rx="3" fill={plantPot} />
          <path d="M22 54 Q8 30 2 18 Q16 26 22 54 Z" fill={plantLeaf} />
          <path d="M22 54 Q22 22 24 8 Q28 24 22 54 Z" fill={plantLeaf} />
          <path d="M22 54 Q38 30 44 20 Q30 28 22 54 Z" fill={plantLeaf} />
        </g>
        <g transform="translate(610, 200)">
          <rect x="8" y="48" width="20" height="18" rx="3" fill={plantPot} />
          <path d="M18 48 Q6 28 3 16 Q14 24 18 48 Z" fill={plantLeaf} />
          <path d="M18 48 Q20 20 20 10 Q24 22 18 48 Z" fill={plantLeaf} />
          <path d="M18 48 Q32 28 36 18 Q26 26 18 48 Z" fill={plantLeaf} />
        </g>

        {/* Executive Lounge Seating Nook (Left-Center) */}
        <g transform="translate(215, 245)">
          {/* Back lounge sofa */}
          <rect x="52" y="18" width="98" height="34" rx="8" fill={sofaFill} />
          <rect x="48" y="34" width="106" height="22" rx="6" fill={sofaDark} />
          {/* Seated passenger reading tablet */}
          <circle cx="116" cy="14" r="7.5" fill={isDark ? '#E2E8F0' : '#334155'} />
          <path d="M 103 24 Q 116 20 129 24 L 132 46 H 100 Z" fill={isDark ? '#38BDF8' : '#1E3A8A'} />
          <rect x="102" y="34" width="16" height="10" rx="2" fill="#F8FAFC" opacity="0.9" />

          {/* Foreground tan leather armchair */}
          <rect x="0" y="30" width="46" height="38" rx="8" fill={sofaFill} />
          <rect x="-4" y="44" width="12" height="26" rx="4" fill={sofaDark} />
          <rect x="38" y="44" width="12" height="26" rx="4" fill={sofaDark} />

          {/* Round lounge coffee table */}
          <ellipse cx="76" cy="64" rx="22" ry="6" fill={isDark ? '#475569' : '#B99878'} />
          <rect x="74" y="68" width="4" height="14" fill={isDark ? '#334155' : '#8C6D4F'} />
          <ellipse cx="76" cy="82" rx="12" ry="3" fill={isDark ? '#334155' : '#8C6D4F'} />
          {/* Coffee cup on table */}
          <rect x="72" y="57" width="8" height="6" rx="1.5" fill="#FFFFFF" />
        </g>

        {/* Strolling Travelers with Rolling Luggage */}
        <g transform="translate(465, 224)">
          {/* Traveler 1 (Navy blazer + terracotta trolley) */}
          <circle cx="22" cy="12" r="7" fill={isDark ? '#F1F5F9' : '#1E293B'} />
          <path d="M 11 22 Q 22 18 33 22 L 36 52 H 8 Z" fill={isDark ? '#3B82F6' : '#1E3A5F'} />
          <rect x="13" y="52" width="7" height="28" rx="2" fill={isDark ? '#94A3B8' : '#0F172A'} />
          <rect x="24" y="52" width="7" height="28" rx="2" fill={isDark ? '#94A3B8' : '#0F172A'} />
          {/* Rolling suitcase */}
          <rect x="-10" y="48" width="19" height="28" rx="3" fill={accentGold} />
          <line x1="-1" y1="36" x2="-1" y2="48" stroke={navyInk} strokeWidth="2" />
          <circle cx="-6" cy="78" r="2.5" fill={navyInk} />
          <circle cx="5" cy="78" r="2.5" fill={navyInk} />
        </g>

        <g transform="translate(715, 232)">
          {/* Traveler 2 at cafe counter */}
          <circle cx="14" cy="11" r="6.5" fill={isDark ? '#F1F5F9' : '#334155'} />
          <path d="M 4 20 Q 14 17 24 20 L 26 48 H 2 Z" fill={isDark ? '#D97706' : '#8B6F4E'} />
          <rect x="6" y="48" width="6" height="26" rx="2" fill={isDark ? '#64748B' : '#1E293B'} />
          <rect x="16" y="48" width="6" height="26" rx="2" fill={isDark ? '#64748B' : '#1E293B'} />
          <rect x="26" y="47" width="16" height="24" rx="3" fill="#D96B27" />
        </g>

        {/* Smooth horizontal fade into the left hero text region */}
        <rect x="0" y="0" width="860" height="390" fill="url(#leftHeroFade)" />
      </svg>
    </div>
  );
}
