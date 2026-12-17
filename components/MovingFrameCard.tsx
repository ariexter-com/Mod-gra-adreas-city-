/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MovingFrameStyle } from '../types';

interface MovingFrameCardProps {
  children: React.ReactNode;
  frameStyle?: MovingFrameStyle;
  fast?: boolean;
  className?: string;
  innerClassName?: string;
}

export const FRAME_BEAM_GRADIENTS: Record<MovingFrameStyle, string> = {
  'gold-crimson':
    'conic-gradient(from 0deg, transparent 0deg, transparent 210deg, #FACC15 265deg, #F59E0B 300deg, #EF4444 335deg, transparent 360deg)',
  'crimson-nitro':
    'conic-gradient(from 0deg, transparent 0deg, transparent 190deg, #EF4444 250deg, #FB7185 295deg, #FACC15 335deg, transparent 360deg)',
  'amber-street':
    'conic-gradient(from 0deg, transparent 0deg, transparent 200deg, #FDE047 260deg, #FACC15 310deg, #DC2626 340deg, transparent 360deg)',
};

const MovingFrameCard: React.FC<MovingFrameCardProps> = ({
  children,
  frameStyle = 'gold-crimson',
  fast = false,
  className = '',
  innerClassName = '',
}) => {
  return (
    <div
      className={`relative p-[1.5px] rounded-xl overflow-hidden bg-white/10 ${className}`}
    >
      <div
        aria-hidden="true"
        className={`moving-frame-beam ${fast ? 'moving-frame-beam-fast' : ''} pointer-events-none opacity-95`}
        style={{ background: FRAME_BEAM_GRADIENTS[frameStyle] }}
      />
      <div
        className={`relative z-10 w-full h-full rounded-[10.5px] bg-[#12151C] overflow-hidden ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
};

export default MovingFrameCard;
