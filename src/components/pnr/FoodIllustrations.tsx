'use client';

import React from 'react';

interface FoodIllustrationProps {
  mealId: string;
  isDark: boolean;
}

export const FoodIllustration: React.FC<FoodIllustrationProps> = ({ mealId, isDark }) => {
  const backdrop = isDark ? '#141E34' : '#F8F4EA';
  const rimStroke = isDark ? 'rgba(232, 193, 102, 0.35)' : '#D6CCB4';

  if (mealId === 'food_1') {
    // Surati Special Thali
    return (
      <svg
        viewBox="0 0 280 138"
        className="w-full h-full block"
        role="img"
        aria-label="Surati Special Thali illustration"
      >
        <rect width="280" height="138" fill={backdrop} />
        <ellipse cx="140" cy="76" rx="108" ry="52" fill={isDark ? '#25324D' : '#D5D8DC'} />
        <ellipse
          cx="140"
          cy="72"
          rx="104"
          ry="49"
          fill={isDark ? '#334155' : '#E5E7EB'}
          stroke={rimStroke}
          strokeWidth="2"
        />
        <ellipse cx="140" cy="72" rx="96" ry="43" fill={isDark ? '#1E293B' : '#F3F4F6'} />

        {/* Dal Fry Bowl */}
        <circle cx="96" cy="48" r="17" fill="#D1D5DB" stroke="#9CA3AF" strokeWidth="1.2" />
        <circle cx="96" cy="48" r="14" fill="#F59E0B" />
        <circle cx="93" cy="45" r="2.2" fill="#DC2626" />
        <circle cx="101" cy="50" r="1.8" fill="#16A34A" />

        {/* Paneer Sabzi Bowl */}
        <circle cx="136" cy="42" r="16" fill="#D1D5DB" stroke="#9CA3AF" strokeWidth="1.2" />
        <circle cx="136" cy="42" r="13" fill="#EA580C" />
        <rect x="130" y="38" width="5" height="5" rx="1" fill="#FEF3C7" />
        <rect x="138" y="42" width="5" height="4.5" rx="1" fill="#FEF3C7" />

        {/* Khaman Dhokla Pieces */}
        <rect x="165" y="40" width="16" height="14" rx="2" fill="#FACC15" stroke="#CA8A04" strokeWidth="0.9" />
        <rect x="184" y="44" width="16" height="14" rx="2" fill="#FDE047" stroke="#CA8A04" strokeWidth="0.9" />
        <circle cx="172" cy="45" r="1" fill="#15803D" />
        <circle cx="192" cy="49" r="1" fill="#15803D" />

        {/* Jeera Rice */}
        <ellipse cx="142" cy="76" rx="23" ry="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
        <line x1="136" y1="71" x2="139" y2="73" stroke="#78350F" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="146" y1="77" x2="149" y2="75" stroke="#78350F" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="139" y1="81" x2="142" y2="80" stroke="#78350F" strokeWidth="1.2" strokeLinecap="round" />

        {/* Fresh Rotli / Chapati Stack */}
        <circle cx="92" cy="86" r="24" fill="#E8C68A" stroke="#C59B57" strokeWidth="1.3" />
        <circle cx="96" cy="89" r="22" fill="#F2D49B" stroke="#C59B57" strokeWidth="1.2" />
        <circle cx="88" cy="83" r="3" fill="#B47B38" opacity="0.45" />
        <circle cx="101" cy="91" r="2.5" fill="#B47B38" opacity="0.45" />

        {/* Gulab Jamun Bowl */}
        <circle cx="188" cy="78" r="17" fill="#D1D5DB" stroke="#9CA3AF" strokeWidth="1.2" />
        <circle cx="188" cy="78" r="14" fill="#92400E" />
        <circle cx="183" cy="76" r="5.5" fill="#B45309" />
        <circle cx="193" cy="80" r="5.5" fill="#B45309" />

        {/* Raita Cup */}
        <circle cx="148" cy="102" r="11" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
        <circle cx="148" cy="102" r="8.5" fill="#FFFBEB" />
        <circle cx="147" cy="101" r="1.3" fill="#16A34A" />
      </svg>
    );
  }

  if (mealId === 'food_2') {
    // Premium Paneer Biryani Combo
    return (
      <svg
        viewBox="0 0 280 138"
        className="w-full h-full block"
        role="img"
        aria-label="Premium Paneer Biryani Combo illustration"
      >
        <rect width="280" height="138" fill={backdrop} />
        {/* Wooden / Slate Table Mat */}
        <ellipse cx="122" cy="82" rx="68" ry="38" fill={isDark ? '#1E293B' : '#E7DEC8'} />

        {/* Copper Handi */}
        <ellipse cx="122" cy="86" rx="46" ry="26" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
        <ellipse cx="122" cy="64" rx="44" ry="21" fill="#D97706" stroke="#92400E" strokeWidth="1.5" />
        <ellipse cx="122" cy="62" rx="38" ry="17" fill="#FEF3C7" />

        {/* Saffron Biryani Rice Mound */}
        <path
          d="M 86 64 Q 122 36 158 64 Q 122 76 86 64 Z"
          fill="#FDE68A"
          stroke="#F59E0B"
          strokeWidth="1"
        />
        <rect x="108" y="54" width="8" height="7" rx="1.5" fill="#D97706" />
        <rect x="126" y="51" width="9" height="7" rx="1.5" fill="#EA580C" />
        <rect x="116" y="61" width="8" height="6" rx="1.5" fill="#D97706" />
        <circle cx="102" cy="60" r="2.2" fill="#16A34A" />
        <circle cx="139" cy="59" r="2.2" fill="#16A34A" />
        <circle cx="123" cy="48" r="2" fill="#DC2626" />

        {/* Boondi Raita Bowl */}
        <circle cx="204" cy="48" r="21" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" />
        <circle cx="204" cy="48" r="17.5" fill="#FFFBEB" />
        <circle cx="199" cy="45" r="2.1" fill="#F59E0B" />
        <circle cx="208" cy="47" r="2" fill="#F59E0B" />
        <circle cx="203" cy="53" r="1.9" fill="#F59E0B" />
        <circle cx="205" cy="42" r="1.4" fill="#16A34A" />

        {/* Fresh Salad Plate */}
        <circle cx="206" cy="96" r="24" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.3" />
        <circle cx="198" cy="92" r="7" fill="#86EFAC" stroke="#16A34A" strokeWidth="1" />
        <circle cx="212" cy="91" r="7" fill="#FCA5A5" stroke="#DC2626" strokeWidth="1" />
        <circle cx="206" cy="103" r="6.5" fill="#E9D5FF" stroke="#9333EA" strokeWidth="1" />
      </svg>
    );
  }

  // Traditional Surat Locho & Chai
  return (
    <svg
      viewBox="0 0 280 138"
      className="w-full h-full block"
      role="img"
      aria-label="Traditional Surat Locho and Masala Chai illustration"
    >
      <rect width="280" height="138" fill={backdrop} />
      {/* Ceramic Plate */}
      <ellipse cx="114" cy="82" rx="68" ry="38" fill={isDark ? '#25324D' : '#E2E8F0'} />
      <ellipse
        cx="114"
        cy="78"
        rx="64"
        ry="35"
        fill={isDark ? '#1E293B' : '#FFFFFF'}
        stroke={rimStroke}
        strokeWidth="1.6"
      />

      {/* Steaming Golden Surat Locho */}
      <ellipse cx="98" cy="70" rx="25" ry="17" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.3" />
      <ellipse cx="122" cy="86" rx="24" ry="16" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.3" />
      {/* Sev & Coriander Garnish */}
      <path d="M 86 68 L 106 66 M 92 73 L 108 71 M 112 84 L 132 82 M 118 89 L 134 88" stroke="#EA580C" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="96" cy="64" r="2" fill="#16A34A" />
      <circle cx="124" cy="82" r="2" fill="#16A34A" />

      {/* Green Chutney Katori */}
      <circle cx="148" cy="62" r="13" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
      <circle cx="148" cy="62" r="10" fill="#22C55E" />

      {/* Two Kulhad Masala Chai Cups */}
      <g transform="translate(184, 34)">
        <path d="M 4 12 L 28 12 L 24 44 L 8 44 Z" fill="#C27849" stroke="#7C2D12" strokeWidth="1.2" />
        <ellipse cx="16" cy="12" rx="12" ry="4" fill="#9A3412" />
        <ellipse cx="16" cy="12" rx="9.5" ry="2.8" fill="#D97706" />
        <path d="M 12 4 Q 10 0 13 -3 M 20 5 Q 18 1 21 -2" fill="none" stroke={isDark ? '#94A3B8' : '#CBD5E1'} strokeWidth="1.2" strokeLinecap="round" />
      </g>
      <g transform="translate(216, 52)">
        <path d="M 4 12 L 28 12 L 24 44 L 8 44 Z" fill="#B4693E" stroke="#7C2D12" strokeWidth="1.2" />
        <ellipse cx="16" cy="12" rx="12" ry="4" fill="#9A3412" />
        <ellipse cx="16" cy="12" rx="9.5" ry="2.8" fill="#D97706" />
      </g>
    </svg>
  );
};
