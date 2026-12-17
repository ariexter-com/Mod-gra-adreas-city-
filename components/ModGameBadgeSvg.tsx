/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GtaGameTitle, ModCategory, ModPlatform } from '../types';

interface ModGameBadgeSvgProps {
  gameTitle: GtaGameTitle;
  category: ModCategory;
  platform: ModPlatform;
  version: string;
  installPath: string;
}

const GAME_BADGE_META: Record<
  GtaGameTitle,
  { code: string; name: string; primary: string; secondary: string }
> = {
  gtasa: {
    code: 'SA',
    name: 'GTA San Andreas',
    primary: '#FACC15',
    secondary: '#EF4444',
  },
  gtav: {
    code: 'V',
    name: 'GTA V',
    primary: '#EF4444',
    secondary: '#FACC15',
  },
  gtaiv: {
    code: 'IV',
    name: 'GTA IV',
    primary: '#FACC15',
    secondary: '#DC2626',
  },
  gtavc: {
    code: 'VC',
    name: 'GTA Vice City',
    primary: '#EF4444',
    secondary: '#FDE047',
  },
};

const PLATFORM_TEXT: Record<ModPlatform, string> = {
  pc: 'PC DESKTOP',
  android: 'ANDROID MOBILE',
  both: 'PC & ANDROID',
};

const CATEGORY_TEXT: Record<ModCategory, string> = {
  core: 'CORE ENGINE',
  graphics: 'GRAPHICS',
  vehicles: 'VEHICLES',
  maps: 'MAPS & TEXTURES',
  scripts: 'SCRIPTS',
};

const ModGameBadgeSvg: React.FC<ModGameBadgeSvgProps> = ({
  gameTitle,
  category,
  platform,
  version,
  installPath,
}) => {
  const meta = GAME_BADGE_META[gameTitle] || GAME_BADGE_META.gtasa;

  return (
    <div className="w-full h-full relative bg-[#0E1117] flex flex-col justify-between p-5 overflow-hidden select-none">
      {/* Subtle geometric vector emblem backdrop */}
      <svg
        viewBox="0 0 320 180"
        fill="none"
        className="w-full h-full absolute inset-0 pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`grid-${gameTitle}-${category}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="320" height="180" fill={`url(#grid-${gameTitle}-${category})`} />
        <path
          d="M235 16L298 40V84C298 122 272 150 235 160C198 150 172 122 172 84V40L235 16Z"
          fill="rgba(255,255,255,0.02)"
          stroke={meta.primary}
          strokeOpacity="0.22"
          strokeWidth="2"
        />
        <path
          d="M235 28L286 48V83C286 114 265 137 235 146C205 137 184 114 184 83V48L235 28Z"
          stroke={meta.secondary}
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
        <text
          x="235"
          y="102"
          textAnchor="middle"
          fill={meta.primary}
          fillOpacity="0.25"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="800"
          fontSize="44"
        >
          {meta.code}
        </text>
      </svg>

      {/* Clean SVG Emblem Header & Metadata */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-xs font-mono">
        <span className="text-yellow-400 font-semibold">{meta.name}</span>
        <span className="text-slate-400 tabular-nums">{version}</span>
      </div>

      <div className="relative z-10 flex items-center gap-3.5 my-auto">
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="60" height="60" rx="12" fill="#141820" stroke={meta.primary} strokeWidth="2.5" />
          <rect x="7" y="7" width="50" height="50" rx="8" stroke={meta.secondary} strokeOpacity="0.65" strokeWidth="1.5" />
          <text
            x="32"
            y="40"
            textAnchor="middle"
            fill="#FACC15"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="22"
          >
            {meta.code}
          </text>
        </svg>
        <div className="min-w-0 space-y-0.5">
          <div className="text-xs font-mono text-red-400 font-semibold tracking-wide">
            {CATEGORY_TEXT[category]}
          </div>
          <div className="text-[11px] font-mono text-slate-300">
            {PLATFORM_TEXT[platform]}
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <p className="text-[11px] font-mono text-slate-400 truncate border-t border-white/10 pt-2">
          {installPath}
        </p>
      </div>
    </div>
  );
};

export default ModGameBadgeSvg;
