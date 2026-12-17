/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AvatarFrameKind, GlowIntensity, MovingFrameStyle } from '../types';
import { FRAME_BEAM_GRADIENTS } from './MovingFrameCard';

interface GlowingAvatarProps {
  name: string;
  photoUrl?: string | null;
  glow?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  frameStyle?: MovingFrameStyle;
  frameKind?: AvatarFrameKind;
  glowIntensity?: GlowIntensity;
  showFrameCaption?: boolean;
}

const SIZE_CLASSES: Record<
  'xs' | 'sm' | 'md' | 'lg' | 'xl',
  { box: string; text: string; padHw: string; padHeavy: string; starPx: number; carW: number }
> = {
  xs: { box: 'w-6 h-6', text: 'text-[10px]', padHw: 'p-[1.5px]', padHeavy: 'p-[2px]', starPx: 8, carW: 0 },
  sm: { box: 'w-8 h-8', text: 'text-xs', padHw: 'p-[2px]', padHeavy: 'p-[2.5px]', starPx: 10, carW: 0 },
  md: { box: 'w-11 h-11', text: 'text-sm', padHw: 'p-[2px]', padHeavy: 'p-[3px]', starPx: 11, carW: 16 },
  lg: { box: 'w-16 h-16', text: 'text-xl', padHw: 'p-[2.5px]', padHeavy: 'p-[3.5px]', starPx: 13, carW: 19 },
  xl: { box: 'w-24 h-24', text: 'text-3xl', padHw: 'p-[3px]', padHeavy: 'p-[4.5px]', starPx: 15, carW: 24 },
};

const HELLO_WORLD_BEAM =
  'conic-gradient(from 0deg, transparent 0deg, rgba(226,232,240,0.22) 120deg, rgba(226,232,240,0.75) 235deg, #FACC15 290deg, rgba(255,255,255,0.92) 330deg, transparent 360deg)';

const HELLO_WORLD_SECONDARY_BEAM =
  'conic-gradient(from 180deg, transparent 0deg, transparent 220deg, rgba(250,204,21,0.55) 280deg, rgba(255,255,255,0.65) 325deg, transparent 360deg)';

// Mortaliti: ultra-sharp crimson/rose-violet core beams
const MORTALITI_PRIMARY_BEAM =
  'conic-gradient(from 0deg, #DC2626 0deg, #FFF1F2 12deg, #9333EA 26deg, transparent 78deg, #EF4444 90deg, #FFFFFF 102deg, #7C3AED 118deg, transparent 170deg, #DC2626 180deg, #FFF1F2 192deg, #9333EA 206deg, transparent 258deg, #EF4444 270deg, #FFFFFF 282deg, #7C3AED 298deg, transparent 360deg)';

const MORTALITI_COUNTER_BEAM =
  'conic-gradient(from 45deg, transparent 0deg, #FB7185 18deg, #FFFFFF 24deg, transparent 54deg, #C084FC 135deg, #FFFFFF 142deg, transparent 180deg, #F43F5E 240deg, #FFFFFF 246deg, transparent 360deg)';

// 2Z4U Prime: flagship holographic cyan + gold + crimson prism beams
const PRIME_2Z4U_BEAM =
  'conic-gradient(from 0deg, #22D3EE 0deg, #FACC15 48deg, #F43F5E 96deg, #FFFFFF 120deg, #22D3EE 165deg, #A855F7 215deg, #FACC15 270deg, #22D3EE 320deg, #FFFFFF 345deg, #22D3EE 360deg)';

const PRIME_2Z4U_COUNTER =
  'conic-gradient(from 30deg, transparent 0deg, #FFFFFF 14deg, #22D3EE 42deg, transparent 90deg, #FDE047 160deg, #FFFFFF 175deg, transparent 220deg, #F43F5E 285deg, #67E8F9 325deg, transparent 360deg)';

const BRUTAL_7D_BEAMS: Record<MovingFrameStyle, { primary: string; counter: string; aura: string; ring: string }> = {
  'gold-crimson': {
    primary:
      'conic-gradient(from 0deg, #FACC15 0deg, #EF4444 55deg, transparent 90deg, #FDE047 135deg, #DC2626 195deg, transparent 225deg, #F59E0B 275deg, #EF4444 330deg, #FACC15 360deg)',
    counter:
      'conic-gradient(from 45deg, transparent 0deg, #FFFBEB 38deg, #FACC15 80deg, transparent 130deg, #FB7185 215deg, #FDE047 265deg, transparent 320deg)',
    aura: 'radial-gradient(circle, rgba(250,204,21,0.72) 34%, rgba(239,68,68,0.54) 68%, rgba(220,38,38,0.18) 88%, transparent 100%)',
    ring: 'rgba(250, 204, 21, 0.72)',
  },
  'crimson-nitro': {
    primary:
      'conic-gradient(from 0deg, #EF4444 0deg, #FB7185 55deg, transparent 90deg, #FACC15 140deg, #DC2626 195deg, transparent 225deg, #F43F5E 280deg, #FDE047 330deg, #EF4444 360deg)',
    counter:
      'conic-gradient(from 45deg, transparent 0deg, #FFE4E6 42deg, #EF4444 85deg, transparent 135deg, #FACC15 220deg, #FB7185 270deg, transparent 325deg)',
    aura: 'radial-gradient(circle, rgba(239,68,68,0.75) 34%, rgba(250,204,21,0.48) 68%, rgba(244,63,94,0.2) 88%, transparent 100%)',
    ring: 'rgba(244, 63, 94, 0.75)',
  },
  'amber-street': {
    primary:
      'conic-gradient(from 0deg, #FDE047 0deg, #F59E0B 55deg, transparent 90deg, #EF4444 140deg, #FACC15 195deg, transparent 225deg, #F97316 280deg, #FEF08A 330deg, #FDE047 360deg)',
    counter:
      'conic-gradient(from 45deg, transparent 0deg, #FEF9C3 42deg, #F59E0B 85deg, transparent 135deg, #EF4444 220deg, #FACC15 270deg, transparent 325deg)',
    aura: 'radial-gradient(circle, rgba(253,224,71,0.72) 34%, rgba(249,115,22,0.5) 68%, rgba(220,38,38,0.18) 88%, transparent 100%)',
    ring: 'rgba(245, 158, 11, 0.75)',
  },
};

const MiniGtaStarSvg: React.FC<{
  size: number;
  variant: 'gold' | 'silver-gold' | 'brutal' | 'mortaliti' | '2z4u';
}> = ({ size, variant }) => {
  const fill =
    variant === 'mortaliti'
      ? '#FB7185'
      : variant === '2z4u'
        ? '#22D3EE'
        : variant === 'silver-gold'
          ? '#FDE68A'
          : '#FACC15';
  const stroke =
    variant === 'brutal'
      ? '#EF4444'
      : variant === 'mortaliti'
        ? '#9333EA'
        : variant === '2z4u'
          ? '#FACC15'
          : '#111622';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={
        variant === '2z4u'
          ? 'drop-shadow-[0_0_7px_rgba(34,211,238,0.9)]'
          : variant === 'mortaliti'
            ? 'drop-shadow-[0_0_6px_rgba(244,63,94,0.85)]'
            : variant === 'brutal'
              ? 'drop-shadow-[0_0_6px_rgba(239,68,68,0.85)]'
              : 'drop-shadow-[0_0_4px_rgba(250,204,21,0.6)]'
      }
    >
      <path
        d="M12 2.2L14.85 8.2L21.4 9.1L16.65 13.7L17.8 20.2L12 17.1L6.2 20.2L7.35 13.7L2.6 9.1L9.15 8.2L12 2.2Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={variant === 'brutal' || variant === '2z4u' ? '1.6' : '1.4'}
        strokeLinejoin="round"
      />
    </svg>
  );
};

const MiniSparkSvg: React.FC<{ size: number; color?: string }> = ({ size, color = '#FEF08A' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    className="drop-shadow-[0_0_5px_rgba(255,255,255,0.85)]"
  >
    <path
      d="M10 0.5L12.1 7.9L19.5 10L12.1 12.1L10 19.5L7.9 12.1L0.5 10L7.9 7.9L10 0.5Z"
      fill={color}
    />
  </svg>
);

const MiniGtaCoupeBrutalSvg: React.FC<{ width: number }> = ({ width }) => (
  <div className="relative inline-flex items-center">
    <span
      aria-hidden="true"
      className="avatar-nitro-flicker -mr-1 inline-block rounded-l-full"
      style={{
        width: Math.max(6, Math.round(width * 0.42)),
        height: Math.max(4, Math.round(width * 0.22)),
        background: 'linear-gradient(90deg, transparent 0%, #EF4444 45%, #FACC15 85%, #FFFFFF 100%)',
        filter: 'drop-shadow(0 0 4px rgba(239,68,68,0.95))',
      }}
    />
    <svg
      width={width}
      height={Math.round(width * 0.56)}
      viewBox="0 0 36 20"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_0_7px_rgba(250,204,21,0.85)]"
    >
      <path
        d="M3 13.5H33C34.1 13.5 34.8 12.6 34.5 11.5L33.3 8.8C32.9 7.9 32 7.3 31 7.2L26 6.7L21.5 3.1C20.8 2.5 19.9 2.2 19 2.2H11.5C10.2 2.2 9 2.8 8.2 3.8L5.2 7.5L2.4 8.2C1.5 8.5 1 9.3 1 10.2V11.8C1 12.7 1.9 13.5 3 13.5Z"
        fill="#FACC15"
        stroke="#111622"
        strokeWidth="1.5"
      />
      <path d="M11 4.2H18.4L22.5 7.2H9.2L11 4.2Z" fill="#182032" />
      <circle cx="33.2" cy="10.2" r="1.4" fill="#FEF08A" />
      <circle cx="9.2" cy="14" r="3" fill="#0F141F" stroke="#EF4444" strokeWidth="1.5" />
      <circle cx="26.5" cy="14" r="3" fill="#0F141F" stroke="#EF4444" strokeWidth="1.5" />
    </svg>
  </div>
);

const GlowingAvatar: React.FC<GlowingAvatarProps> = ({
  name,
  photoUrl,
  glow = false,
  size = 'sm',
  frameStyle = 'gold-crimson',
  frameKind = 'gta-7d',
  glowIntensity = 'soft',
  showFrameCaption = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [photoUrl]);

  const dims = SIZE_CLASSES[size];
  const initial = (name || 'M').trim().slice(0, 1).toUpperCase();
  const isFramed = glow && frameKind !== 'none';
  const isGta7d = isFramed && frameKind === 'gta-7d';
  const isMortaliti = isFramed && frameKind === 'mortaliti';
  const is2z4u = isFramed && frameKind === '2z4u-prime';
  const isHelloWorld = isFramed && frameKind === 'hello-world';
  const showLargeOrbits = size === 'md' || size === 'lg' || size === 'xl';
  const isCrisp = glowIntensity === 'crisp';
  const brutalPalette = BRUTAL_7D_BEAMS[frameStyle];

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${dims.box}`}>
      {/* === 1. 7-DAY FRAME: FULL BRUTAL KINETIC EFFECT === */}
      {isGta7d && (
        <>
          <span
            aria-hidden="true"
            className="avatar-brutal-shockwave absolute -inset-[5px] rounded-full pointer-events-none border-2"
            style={{
              borderColor: brutalPalette.ring,
              boxShadow: `0 0 14px ${brutalPalette.ring}`,
            }}
          />
          <span
            aria-hidden="true"
            className={`avatar-brutal-halo absolute rounded-full pointer-events-none ${
              showLargeOrbits ? '-inset-[7px]' : '-inset-[4px]'
            }`}
            style={{
              background: brutalPalette.aura,
              filter: isCrisp ? 'blur(7px)' : 'blur(6px)',
            }}
          />
          {showLargeOrbits && (
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="avatar-brutal-outer-spin absolute -inset-[6px] w-[calc(100%+12px)] h-[calc(100%+12px)] pointer-events-none z-10"
            >
              <circle
                cx="50"
                cy="50"
                r="48"
                fill="none"
                stroke="#FACC15"
                strokeWidth="1.8"
                strokeDasharray="18 10 6 12"
                strokeLinecap="round"
                opacity="0.9"
              />
              <circle
                cx="50"
                cy="50"
                r="45.5"
                fill="none"
                stroke="#EF4444"
                strokeWidth="1.4"
                strokeDasharray="12 22"
                strokeLinecap="round"
                opacity="0.85"
              />
            </svg>
          )}
        </>
      )}

      {/* === 2. MORTALITI: RAZOR CORE & SHARP BLADE RING === */}
      {isMortaliti && (
        <>
          <span
            aria-hidden="true"
            className={`avatar-core-pulse absolute rounded-full pointer-events-none ${
              showLargeOrbits ? '-inset-[6px]' : '-inset-[3.5px]'
            }`}
            style={{
              background: isCrisp
                ? 'radial-gradient(circle, rgba(244,63,94,0.75) 36%, rgba(147,51,234,0.52) 70%, transparent 100%)'
                : 'radial-gradient(circle, rgba(244,63,94,0.55) 36%, rgba(147,51,234,0.38) 70%, transparent 100%)',
              filter: 'blur(5px)',
            }}
          />
          {showLargeOrbits && (
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="avatar-razor-spin absolute -inset-[8px] w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none z-10"
            >
              {/* 8 Sharp Metallic-Crimson Blades */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <polygon
                  key={deg}
                  points="50,1 52.2,8.5 50,6.5 47.8,8.5"
                  fill={deg % 90 === 0 ? '#FFF1F2' : '#F43F5E'}
                  transform={`rotate(${deg} 50 50)`}
                />
              ))}
              <circle
                cx="50"
                cy="50"
                r="45.5"
                fill="none"
                stroke="#A855F7"
                strokeWidth="1"
                strokeDasharray="10 6"
                opacity="0.85"
              />
            </svg>
          )}
        </>
      )}

      {/* === 3. 2Z4U PRIME: FLAGSHIP HOLOGRAPHIC PRISM UNLOCK === */}
      {is2z4u && (
        <>
          <span
            aria-hidden="true"
            className="avatar-brutal-shockwave absolute -inset-[5px] rounded-full pointer-events-none border"
            style={{
              borderColor: 'rgba(34,211,238,0.75)',
              boxShadow: '0 0 16px rgba(34,211,238,0.55)',
            }}
          />
          <span
            aria-hidden="true"
            className={`avatar-core-pulse absolute rounded-full pointer-events-none ${
              showLargeOrbits ? '-inset-[7px]' : '-inset-[4px]'
            }`}
            style={{
              background: isCrisp
                ? 'radial-gradient(circle, rgba(34,211,238,0.72) 34%, rgba(250,204,21,0.52) 64%, rgba(244,63,94,0.34) 86%, transparent 100%)'
                : 'radial-gradient(circle, rgba(34,211,238,0.56) 34%, rgba(250,204,21,0.38) 64%, rgba(244,63,94,0.24) 86%, transparent 100%)',
              filter: 'blur(6px)',
            }}
          />
          {showLargeOrbits && (
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="avatar-brutal-outer-spin absolute -inset-[7px] w-[calc(100%+14px)] h-[calc(100%+14px)] pointer-events-none z-10"
            >
              {/* Diamond Precision Holographic Arcs */}
              <circle
                cx="50"
                cy="50"
                r="47.5"
                fill="none"
                stroke="#22D3EE"
                strokeWidth="1.6"
                strokeDasharray="20 8 4 8"
                strokeLinecap="round"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#FACC15"
                strokeWidth="1.2"
                strokeDasharray="10 14"
              />
              {[0, 90, 180, 270].map((deg) => (
                <polygon
                  key={deg}
                  points="50,0.5 52.5,5.5 50,8 47.5,5.5"
                  fill="#67E8F9"
                  transform={`rotate(${deg} 50 50)`}
                />
              ))}
            </svg>
          )}
        </>
      )}

      {/* === 4. PERMANENT HELLO WORLD HALO === */}
      {isHelloWorld && (
        <span
          aria-hidden="true"
          className={`avatar-glow-halo absolute rounded-full pointer-events-none ${
            isCrisp ? '-inset-[5px]' : '-inset-[3.5px]'
          }`}
          style={{
            background: isCrisp
              ? 'radial-gradient(circle, rgba(250,204,21,0.48) 42%, rgba(226,232,240,0.38) 74%, transparent 100%)'
              : 'radial-gradient(circle, rgba(250,204,21,0.3) 42%, rgba(226,232,240,0.25) 74%, transparent 100%)',
            filter: isCrisp ? 'blur(5px)' : 'blur(4px)',
          }}
        />
      )}

      {/* Main Circular Ring & Photo */}
      <div
        className={`relative w-full h-full rounded-full overflow-hidden flex items-center justify-center font-bold select-none ${
          isGta7d
            ? `${dims.padHeavy} bg-yellow-400/20 shadow-[0_0_16px_rgba(239,68,68,0.45)]`
            : isMortaliti
              ? `${dims.padHeavy} bg-rose-500/20 shadow-[0_0_14px_rgba(244,63,94,0.45)] ring-1 ring-rose-300/40`
              : is2z4u
                ? `${dims.padHeavy} bg-cyan-400/20 shadow-[0_0_18px_rgba(34,211,238,0.5)] ring-1 ring-cyan-300/50`
                : isHelloWorld
                  ? `${dims.padHw} bg-white/15 ring-1 ring-yellow-300/30`
                  : 'border border-white/15 bg-[#181C24]'
        }`}
      >
        {isGta7d && (
          <>
            <span
              aria-hidden="true"
              className="moving-frame-beam-brutal pointer-events-none"
              style={{ background: brutalPalette.primary }}
            />
            <span
              aria-hidden="true"
              className="moving-frame-beam-brutal-reverse pointer-events-none opacity-85 mix-blend-screen"
              style={{ background: brutalPalette.counter }}
            />
          </>
        )}

        {isMortaliti && (
          <>
            <span
              aria-hidden="true"
              className="moving-frame-beam-brutal pointer-events-none"
              style={{ background: MORTALITI_PRIMARY_BEAM }}
            />
            <span
              aria-hidden="true"
              className="moving-frame-beam-brutal-reverse pointer-events-none opacity-90 mix-blend-screen"
              style={{ background: MORTALITI_COUNTER_BEAM }}
            />
          </>
        )}

        {is2z4u && (
          <>
            <span
              aria-hidden="true"
              className="moving-frame-beam-brutal pointer-events-none"
              style={{ background: PRIME_2Z4U_BEAM }}
            />
            <span
              aria-hidden="true"
              className="moving-frame-beam-brutal-reverse pointer-events-none opacity-90 mix-blend-screen"
              style={{ background: PRIME_2Z4U_COUNTER }}
            />
          </>
        )}

        {isHelloWorld && (
          <>
            <span
              aria-hidden="true"
              className="moving-frame-beam pointer-events-none"
              style={{ background: HELLO_WORLD_BEAM || FRAME_BEAM_GRADIENTS[frameStyle] }}
            />
            <span
              aria-hidden="true"
              className="moving-frame-beam moving-frame-beam-fast pointer-events-none opacity-65"
              style={{ background: HELLO_WORLD_SECONDARY_BEAM }}
            />
          </>
        )}

        <div className="relative z-10 w-full h-full rounded-full overflow-hidden bg-[#141A26] flex items-center justify-center ring-1 ring-black/50">
          {photoUrl && !imgFailed ? (
            <img
              src={photoUrl}
              alt={name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className={`${dims.text} font-display text-yellow-400`}>{initial}</span>
          )}
        </div>
      </div>

      {/* 7-Day Orbital GTA Coupe & Sparks */}
      {isGta7d && showLargeOrbits && dims.carW > 0 && (
        <div
          aria-hidden="true"
          className="avatar-mini-orbit-fast absolute -inset-1.5 rounded-full pointer-events-none z-20"
        >
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 avatar-mini-counter-spin-fast">
            <MiniGtaCoupeBrutalSvg width={dims.carW} />
          </div>
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2">
            <MiniGtaStarSvg size={dims.starPx} variant="brutal" />
          </div>
          <div className="absolute top-1/2 -left-1.5 -translate-y-1/2 avatar-mini-twinkle">
            <MiniSparkSvg size={Math.max(8, dims.starPx - 3)} color="#EF4444" />
          </div>
          <div className="absolute top-1/2 -right-1.5 -translate-y-1/2 avatar-mini-twinkle">
            <MiniSparkSvg size={Math.max(8, dims.starPx - 2)} color="#FACC15" />
          </div>
        </div>
      )}

      {/* Mortaliti Orbital Core Sparks */}
      {isMortaliti && showLargeOrbits && dims.carW > 0 && (
        <div
          aria-hidden="true"
          className="avatar-mini-orbit-fast absolute -inset-1.5 rounded-full pointer-events-none z-20"
        >
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 avatar-mini-counter-spin-fast">
            <MiniGtaStarSvg size={dims.starPx} variant="mortaliti" />
          </div>
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 avatar-mini-twinkle">
            <MiniSparkSvg size={Math.max(8, dims.starPx - 2)} color="#FFF1F2" />
          </div>
        </div>
      )}

      {/* 2Z4U Prime Orbital Crest Sparks */}
      {is2z4u && showLargeOrbits && dims.carW > 0 && (
        <div
          aria-hidden="true"
          className="avatar-mini-orbit-fast absolute -inset-1.5 rounded-full pointer-events-none z-20"
        >
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 avatar-mini-counter-spin-fast">
            <MiniGtaStarSvg size={dims.starPx + 1} variant="2z4u" />
          </div>
          <div className="absolute top-1/2 -left-1.5 -translate-y-1/2 avatar-mini-twinkle">
            <MiniSparkSvg size={Math.max(8, dims.starPx - 2)} color="#22D3EE" />
          </div>
          <div className="absolute top-1/2 -right-1.5 -translate-y-1/2 avatar-mini-twinkle">
            <MiniSparkSvg size={Math.max(8, dims.starPx - 2)} color="#FACC15" />
          </div>
        </div>
      )}

      {/* Hello World Orbital Star */}
      {isHelloWorld && showLargeOrbits && dims.carW > 0 && (
        <div
          aria-hidden="true"
          className="avatar-mini-orbit absolute -inset-1 rounded-full pointer-events-none z-20"
        >
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 avatar-mini-counter-spin">
            <MiniGtaStarSvg size={dims.starPx} variant="silver-gold" />
          </div>
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 avatar-mini-twinkle">
            <MiniSparkSvg size={Math.max(7, dims.starPx - 4)} color="#FEF9C3" />
          </div>
        </div>
      )}

      {/* Compact corner motif */}
      {isFramed && !showLargeOrbits && (
        <span
          aria-hidden="true"
          className="avatar-mini-bob absolute -bottom-0.5 -right-0.5 z-20 pointer-events-none"
        >
          <MiniGtaStarSvg
            size={isGta7d || is2z4u ? dims.starPx + 1 : dims.starPx}
            variant={
              isGta7d
                ? 'brutal'
                : isMortaliti
                  ? 'mortaliti'
                  : is2z4u
                    ? '2z4u'
                    : 'silver-gold'
            }
          />
        </span>
      )}

      {/* Frame Plates on Large Previews */}
      {isHelloWorld && showFrameCaption && (
        <span
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-30 px-2.5 py-0.5 rounded bg-[#111622] border border-yellow-400/55 text-[9px] font-mono font-semibold tracking-wider text-yellow-200 whitespace-nowrap shadow-[0_0_10px_rgba(250,204,21,0.25)] pointer-events-none inline-flex items-center gap-1"
        >
          <span className="text-yellow-400">✦</span>
          <span>Hello World</span>
        </span>
      )}

      {is2z4u && showFrameCaption && (
        <span
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-30 px-2.5 py-0.5 rounded bg-[#0D1524] border border-cyan-400/75 text-[9px] font-mono font-bold tracking-widest text-cyan-200 whitespace-nowrap shadow-[0_0_12px_rgba(34,211,238,0.45)] pointer-events-none inline-flex items-center gap-1"
        >
          <span className="text-yellow-300">✦</span>
          <span>2Z4U</span>
        </span>
      )}

      {isMortaliti && showFrameCaption && (
        <span
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-30 px-2 py-0.5 rounded bg-[#180E1A] border border-rose-500/70 text-[8.5px] font-mono font-bold tracking-widest text-rose-200 whitespace-nowrap shadow-[0_0_10px_rgba(244,63,94,0.4)] pointer-events-none"
        >
          MORTALITI
        </span>
      )}
    </div>
  );
};

export default GlowingAvatar;
