'use client';

import React from 'react';
import type { StationHubCategory } from '@/lib/station-hub-data';

interface StationServiceIconProps {
  category: StationHubCategory;
  isDark: boolean;
}

/**
 * Custom editorial line-art SVG illustrations matching the 3 Station Hub service cards:
 * - LOUNGE: Cozy recliner armchair + steaming coffee cup + Wi-Fi arcs
 * - RETIRING_ROOM: Luxury private suite bed + bedside lamp + suite door
 * - CLOAKROOM: Smart RFID digital locker vault + pre-booked E-Wheelchair assist
 */
export function StationServiceIcon({ category, isDark }: StationServiceIconProps) {
  const stroke = isDark ? '#E8C166' : '#334155';
  const fillSoft = isDark ? 'rgba(232, 193, 102, 0.14)' : '#F1E9DF';
  const accent = isDark ? '#F3D58D' : '#D96B27';
  const tealAccent = isDark ? '#34D399' : '#0F766E';

  if (category === 'LOUNGE') {
    return (
      <svg
        viewBox="0 0 92 64"
        width="88"
        height="60"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Wi-Fi arcs */}
        <path
          d="M 48 16 C 53 11, 61 11, 66 16"
          stroke={tealAccent}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M 51.5 20.5 C 54.5 17.5, 59.5 17.5, 62.5 20.5"
          stroke={tealAccent}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="57" cy="24.5" r="1.7" fill={tealAccent} />

        {/* Recliner armchair */}
        <path
          d="M 14 26 C 14 21, 18 18, 23 18 H 39 C 44 18, 48 21, 48 26 V 38 H 14 V 26 Z"
          fill={fillSoft}
          stroke={stroke}
          strokeWidth="1.8"
        />
        <rect
          x="8"
          y="33"
          width="8"
          height="17"
          rx="3"
          fill={fillSoft}
          stroke={stroke}
          strokeWidth="1.8"
        />
        <rect
          x="46"
          y="33"
          width="8"
          height="17"
          rx="3"
          fill={fillSoft}
          stroke={stroke}
          strokeWidth="1.8"
        />
        <rect
          x="16"
          y="39"
          width="30"
          height="11"
          rx="2"
          fill={fillSoft}
          stroke={stroke}
          strokeWidth="1.8"
        />
        <line x1="16" y1="50" x2="14" y2="56" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        <line x1="46" y1="50" x2="48" y2="56" stroke={stroke} strokeWidth="2" strokeLinecap="round" />

        {/* Coffee cup on saucer */}
        <path
          d="M 56 36 H 71 V 44 C 71 48, 68 51, 63.5 51 C 59 51, 56 48, 56 44 V 36 Z"
          fill={isDark ? 'rgba(243, 213, 141, 0.2)' : '#FBE4D2'}
          stroke={stroke}
          strokeWidth="1.7"
        />
        <path
          d="M 71 38 H 74 C 76 38, 77 39.5, 77 41.5 C 77 43.5, 76 45, 74 45 H 71"
          stroke={stroke}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <line x1="53" y1="53" x2="74" y2="53" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        <path d="M 60 32 Q 59 29 61 27" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M 66 32 Q 65 29 67 27" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (category === 'RETIRING_ROOM') {
    return (
      <svg
        viewBox="0 0 112 64"
        width="106"
        height="60"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Suite bed */}
        <rect
          x="10"
          y="24"
          width="48"
          height="24"
          rx="3"
          fill={fillSoft}
          stroke={stroke}
          strokeWidth="1.8"
        />
        {/* Headboard & pillows */}
        <path d="M 10 34 V 22 C 10 19, 12 17, 15 17 H 53 C 56 17, 58 19, 58 22 V 34" stroke={stroke} strokeWidth="1.8" />
        <rect x="15" y="25" width="16" height="8" rx="2.5" fill={isDark ? '#1E293B' : '#FFFFFF'} stroke={stroke} strokeWidth="1.5" />
        <rect x="36" y="25" width="16" height="8" rx="2.5" fill={isDark ? '#1E293B' : '#FFFFFF'} stroke={stroke} strokeWidth="1.5" />
        {/* Mattress blanket */}
        <rect x="10" y="36" width="48" height="12" rx="2" fill={isDark ? 'rgba(232,193,102,0.22)' : '#FBE4D2'} stroke={stroke} strokeWidth="1.8" />
        <line x1="14" y1="48" x2="14" y2="55" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        <line x1="54" y1="48" x2="54" y2="55" stroke={stroke} strokeWidth="2" strokeLinecap="round" />

        {/* Bedside lamp */}
        <path d="M 65 30 L 69 20 H 77 L 81 30 Z" fill={accent} opacity="0.85" stroke={stroke} strokeWidth="1.5" />
        <line x1="73" y1="30" x2="73" y2="39" stroke={stroke} strokeWidth="1.6" />
        <rect x="66" y="39" width="14" height="14" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1.6" />

        {/* Private Suite Door */}
        <rect x="86" y="12" width="20" height="42" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1.8" />
        <rect x="90" y="17" width="12" height="14" rx="1" stroke={stroke} strokeWidth="1.2" opacity="0.7" />
        <circle cx="91" cy="36" r="1.6" fill={accent} />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 112 64"
      width="106"
      height="60"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Smart RFID Digital Locker Vault */}
      <rect
        x="8"
        y="12"
        width="38"
        height="42"
        rx="4"
        fill={fillSoft}
        stroke={stroke}
        strokeWidth="1.8"
      />
      <rect
        x="14"
        y="18"
        width="26"
        height="30"
        rx="2.5"
        fill={isDark ? '#131C31' : '#FFFFFF'}
        stroke={stroke}
        strokeWidth="1.4"
      />
      <circle cx="25" cy="33" r="6" stroke={tealAccent} strokeWidth="1.8" />
      <circle cx="25" cy="33" r="2" fill={tealAccent} />
      <rect x="34" y="23" width="3" height="6" rx="1" fill={accent} />
      <line x1="13" y1="54" x2="13" y2="57" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <line x1="41" y1="54" x2="41" y2="57" stroke={stroke} strokeWidth="2" strokeLinecap="round" />

      {/* E-Wheelchair Assist */}
      <circle cx="71" cy="43" r="12" stroke={stroke} strokeWidth="2" fill={fillSoft} />
      <circle cx="71" cy="43" r="4.5" stroke={tealAccent} strokeWidth="1.6" />
      <circle cx="93" cy="51" r="4.5" stroke={stroke} strokeWidth="1.8" />
      <path
        d="M 65 18 H 72 L 75 35 H 91 L 94 46"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="75" cy="14" r="3" fill={accent} />
      <path d="M 74 26 H 86" stroke={tealAccent} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
