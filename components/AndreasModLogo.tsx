/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface AndreasModLogoProps {
  size?: 'sm' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP: Record<'sm' | 'lg' | 'xl', string> = {
  sm: 'w-9 h-9',
  lg: 'w-14 h-14',
  xl: 'w-24 h-24 sm:w-28 sm:h-28',
};

const AndreasModLogo: React.FC<AndreasModLogoProps> = ({ size = 'sm', className = '' }) => {
  const dim = SIZE_MAP[size];
  return (
    <svg
      viewBox="0 0 140 140"
      fill="none"
      className={`${dim} shrink-0 drop-shadow-[0_0_12px_rgba(250,204,21,0.28)] ${className}`}
      aria-label="Logo CJ Kartun Loss Sentos Andreas"
      role="img"
    >
      <defs>
        <radialGradient id="cjBgGrad" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#263147" />
          <stop offset="100%" stopColor="#111622" />
        </radialGradient>
        <linearGradient id="cjGoldBeam" x1="0" y1="0" x2="140" y2="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FACC15" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EF4444" />
        </linearGradient>
      </defs>

      {/* Outer Shield Base */}
      <path
        d="M70 6L124 26V68C124 99 101.5 121.5 70 130C38.5 121.5 16 99 16 68V26L70 6Z"
        fill="url(#cjBgGrad)"
        stroke="url(#cjGoldBeam)"
        strokeWidth="4"
      />
      <path
        d="M70 14L116 32V67C116 93.5 96.5 113.5 70 121.5C43.5 113.5 24 93.5 24 67V32L70 14Z"
        stroke="#EF4444"
        strokeWidth="2"
      />

      {/* Ears */}
      <circle cx="43" cy="59" r="5" fill="#945836" />
      <circle cx="97" cy="59" r="5" fill="#945836" />

      {/* CJ Cartoon Head & Jawline */}
      <circle cx="70" cy="58" r="25" fill="#A86A45" />
      <path d="M45 58 C45 78 95 78 95 58 Z" fill="#A86A45" />

      {/* Green Grove Street Bandana */}
      <path d="M44 48 C44 31 96 31 96 48 L92 55 L48 55 Z" fill="#16A34A" />
      <path d="M49 47 Q70 42 91 47" stroke="#22C55E" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
      <path d="M92 49 L109 57 L95 62 Z" fill="#15803D" />

      {/* Cartoon Dark Sunglasses with Gold Rim */}
      <rect x="49" y="51" width="18" height="12" rx="3" fill="#0E121B" stroke="#FACC15" strokeWidth="1.6" />
      <rect x="73" y="51" width="18" height="12" rx="3" fill="#0E121B" stroke="#FACC15" strokeWidth="1.6" />
      <line x1="67" y1="56" x2="73" y2="56" stroke="#FACC15" strokeWidth="2" />
      {/* Glare line on sunglasses */}
      <line x1="53" y1="54" x2="57" y2="59" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="77" y1="54" x2="81" y2="59" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />

      {/* Expression & Goatee */}
      <path d="M62 69 Q70 75 78 69" stroke="#111622" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="70" cy="74" rx="4.5" ry="2.5" fill="#2A180B" />

      {/* Neck & Gold Chain */}
      <rect x="62" y="75" width="16" height="11" rx="3" fill="#945836" />
      <path d="M54 83 Q70 97 86 83" stroke="#FACC15" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="70" cy="92" r="4.5" fill="#FACC15" />

      {/* Classic White Tank Top Shoulders */}
      <path d="M46 98 L56 89 L64 98 L70 105 L76 98 L84 89 L94 98 L70 116 Z" fill="#F8FAFC" />
    </svg>
  );
};

export default AndreasModLogo;
