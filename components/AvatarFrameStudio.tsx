/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { ImagePlus, RotateCcw, Sparkles, Check, Shield, Clock, Flame, Crown } from 'lucide-react';
import { AvatarFrameKind, AvatarFrameRewardState, GlowIntensity, MovingFrameStyle } from '../types';
import { AppCopy } from '../services/i18n';
import GlowingAvatar from './GlowingAvatar';
import VerifiedOwnerBadge from './VerifiedOwnerBadge';

interface AvatarFrameStudioProps {
  user: User | null;
  isOwnerOrAdmin?: boolean;
  adminEmail?: string | null;
  frameReward: AvatarFrameRewardState | null;
  activeFrame: AvatarFrameKind;
  onSelectFrame: (kind: AvatarFrameKind) => void;
  frameStyle: MovingFrameStyle;
  glowIntensity: GlowIntensity;
  showFrameCaption?: boolean;
  customPhotoUrl: string | null;
  onUploadGalleryPhoto: (dataUrl: string) => void;
  onResetGalleryPhoto: () => void;
  onRequireAuth: () => void;
  copy: AppCopy;
}

function formatRemainingCountdown(expiresAtMs: number, nowMs: number): string {
  const diff = Math.max(0, expiresAtMs - nowMs);
  if (diff <= 0) return '0d 00h 00m 00s';
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const mins = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
  const secs = Math.floor((diff % (60 * 1000)) / 1000);
  return `${days}d ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

function resizeImageToSquareDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

const AvatarFrameStudio: React.FC<AvatarFrameStudioProps> = ({
  user,
  isOwnerOrAdmin = false,
  adminEmail = null,
  frameReward,
  activeFrame,
  onSelectFrame,
  frameStyle,
  glowIntensity,
  showFrameCaption = true,
  customPhotoUrl,
  onUploadGalleryPhoto,
  onResetGalleryPhoto,
  onRequireAuth,
  copy,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [guestPreviewFrame, setGuestPreviewFrame] = useState<AvatarFrameKind>('gta-7d');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const isSignedAccount = Boolean(user || isOwnerOrAdmin);
  const is7dActive = Boolean(
    isOwnerOrAdmin || (frameReward && frameReward.gtaFrameExpiresAtMs > nowMs)
  );

  useEffect(() => {
    if (!frameReward || !is7dActive || isOwnerOrAdmin) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [frameReward?.gtaFrameExpiresAtMs, is7dActive, isOwnerOrAdmin]);

  const displayedFrame = isSignedAccount ? activeFrame : guestPreviewFrame;
  const displayedPhoto = customPhotoUrl || user?.photoURL || null;
  const displayedName =
    user?.displayName || (adminEmail ? adminEmail.split('@')[0] : 'Player GTA');

  const activeFrameLabel =
    displayedFrame === 'gta-7d'
      ? copy.frameStudio.frame7dLabel
      : displayedFrame === 'mortaliti'
        ? copy.frameStudio.mortalitiLabel
        : displayedFrame === '2z4u-prime'
          ? copy.frameStudio.z2z4uLabel
          : copy.frameStudio.helloWorldLabel;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please pick a JPG, PNG, or WebP image.');
      return;
    }
    setUploadError(null);
    setUploading(true);
    try {
      const dataUrl = await resizeImageToSquareDataUrl(file);
      onUploadGalleryPhoto(dataUrl);
    } catch (err: any) {
      setUploadError(err?.message || 'Could not process gallery photo.');
    } finally {
      setUploading(false);
    }
  };

  const permanentFrames: {
    id: AvatarFrameKind;
    badge: string;
    title: string;
    desc: string;
    previewNote: string;
    accentColor: string;
    borderHighlight: string;
    icon: 'flame' | 'crown' | 'shield';
  }[] = [
    {
      id: 'mortaliti',
      badge: copy.frameStudio.cardMortalitiBadge,
      title: copy.frameStudio.cardMortalitiTitle,
      desc: copy.frameStudio.cardMortalitiDesc,
      previewNote: copy.frameStudio.previewMortaliti,
      accentColor: 'text-rose-400',
      borderHighlight: 'border-rose-400/60',
      icon: 'flame',
    },
    {
      id: '2z4u-prime',
      badge: copy.frameStudio.card2z4uBadge,
      title: copy.frameStudio.card2z4uTitle,
      desc: copy.frameStudio.card2z4uDesc,
      previewNote: copy.frameStudio.preview2z4u,
      accentColor: 'text-cyan-300',
      borderHighlight: 'border-cyan-400/70',
      icon: 'crown',
    },
    {
      id: 'hello-world',
      badge: copy.frameStudio.cardHwBadge,
      title: copy.frameStudio.cardHwTitle,
      desc: copy.frameStudio.cardHwDesc,
      previewNote: copy.frameStudio.previewHw,
      accentColor: 'text-yellow-400',
      borderHighlight: 'border-yellow-400/60',
      icon: 'shield',
    },
  ];

  return (
    <section className="bg-[#151B29] border border-white/10 rounded-xl p-6 sm:p-7 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-mono text-red-400">
            {copy.frameStudio.kicker}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-100">
            {copy.frameStudio.title}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            {copy.frameStudio.descPrefix}{' '}
            <span className="text-yellow-300 font-semibold">{copy.frameStudio.frame7dHighlight}</span>{' '}
            {copy.frameStudio.descMiddle}{' '}
            <span className="text-slate-100 font-semibold">{copy.frameStudio.helloWorldHighlight}</span>
            {copy.frameStudio.descSuffix}
          </p>
        </div>

        {!isSignedAccount && (
          <button
            type="button"
            onClick={onRequireAuth}
            className="px-4 py-2.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-xs whitespace-nowrap shrink-0 transition-colors self-start md:self-auto"
          >
            {copy.frameStudio.claimCta}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Glowing Avatar Preview + Gallery Photo Picker */}
        <div className="lg:col-span-4 bg-[#101520] border border-white/10 rounded-xl p-5 flex flex-col items-center text-center gap-4">
          <div className="py-3 px-2 shrink-0">
            <GlowingAvatar
              name={displayedName}
              photoUrl={displayedPhoto}
              glow={displayedFrame !== 'none'}
              size="xl"
              frameStyle={frameStyle}
              frameKind={displayedFrame}
              glowIntensity={glowIntensity}
              showFrameCaption={showFrameCaption}
            />
          </div>

          <div className="space-y-1 w-full">
            <div className="text-sm font-bold text-slate-100 inline-flex items-center justify-center gap-1.5 max-w-full">
              <span className="truncate">{displayedName}</span>
              {isOwnerOrAdmin && <VerifiedOwnerBadge showLabel={true} label="Owner" size="xs" />}
            </div>
            <p className="text-xs font-mono text-yellow-400 truncate">{activeFrameLabel}</p>
            {isSignedAccount && frameReward && (
              <p className="text-[11px] font-mono tabular-nums text-slate-400">
                {isOwnerOrAdmin
                  ? 'Owner Access · Semua Bingkai Terbuka'
                  : is7dActive
                    ? `${copy.frameStudio.remainingPrefix} ${formatRemainingCountdown(frameReward.gtaFrameExpiresAtMs, nowMs)}`
                    : copy.frameStudio.expiredText}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => {
                if (!isSignedAccount) {
                  onRequireAuth();
                  return;
                }
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <ImagePlus className="w-3.5 h-3.5 text-yellow-400" />
              {uploading
                ? copy.frameStudio.processing
                : isSignedAccount
                  ? copy.frameStudio.changeGallery
                  : copy.frameStudio.loginToChangeGallery}
            </button>

            {isSignedAccount && customPhotoUrl && (
              <button
                type="button"
                onClick={onResetGalleryPhoto}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-transparent hover:bg-white/10 border border-white/10 text-xs text-slate-300 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {copy.frameStudio.resetGooglePhoto}
              </button>
            )}
          </div>

          {uploadError && <p className="text-[11px] text-red-400">{uploadError}</p>}
        </div>

        {/* Right: 4 Avatar Frames (Row 1: 7-Day Brutal + Mortaliti right next to it; Row 2: 2Z4U Flagship + Hello World) */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* 1. Bingkai GTA Brutal (7 Hari) */}
          {(() => {
            const canEquip7d = !isSignedAccount || is7dActive;
            const selected = displayedFrame === 'gta-7d';
            return (
              <button
                type="button"
                disabled={!canEquip7d}
                onClick={() => {
                  if (isSignedAccount) {
                    onSelectFrame('gta-7d');
                  } else {
                    setGuestPreviewFrame('gta-7d');
                  }
                }}
                className={`text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                  selected
                    ? 'bg-[#192030] border-yellow-400/60'
                    : 'bg-[#101520] border-white/10 hover:border-white/25'
                } ${!canEquip7d ? 'opacity-55 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <GlowingAvatar
                    name={displayedName}
                    photoUrl={displayedPhoto}
                    glow={true}
                    size="md"
                    frameStyle={frameStyle}
                    frameKind="gta-7d"
                    glowIntensity={glowIntensity}
                  />
                  <span className="text-[11px] font-mono tabular-nums text-red-400 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {copy.frameStudio.card7dBadge}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-yellow-400">
                      {copy.frameStudio.card7dTitle}
                    </h3>
                    {selected && <Check className="w-4 h-4 text-yellow-400 shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {copy.frameStudio.card7dDesc}
                  </p>
                </div>

                <div className="text-[11px] font-mono text-slate-400 pt-2 border-t border-white/10">
                  {isSignedAccount
                    ? is7dActive
                      ? selected
                        ? copy.frameStudio.equipped
                        : copy.frameStudio.clickToEquip
                      : copy.frameStudio.expiredShort
                    : copy.frameStudio.preview7d}
                </div>
              </button>
            );
          })()}

          {/* 2 (Next to 7-Day): Bingkai Mortaliti · Core & Tajam, 3: 2Z4U Prime, 4: Hello World */}
          {permanentFrames.map((pf) => {
            const selected = displayedFrame === pf.id;
            return (
              <button
                key={pf.id}
                type="button"
                onClick={() => {
                  if (isSignedAccount) {
                    onSelectFrame(pf.id);
                  } else {
                    setGuestPreviewFrame(pf.id);
                  }
                }}
                className={`text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                  selected
                    ? `bg-[#192030] ${pf.borderHighlight}`
                    : 'bg-[#101520] border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <GlowingAvatar
                    name={displayedName}
                    photoUrl={displayedPhoto}
                    glow={true}
                    size="md"
                    frameStyle={frameStyle}
                    frameKind={pf.id}
                    glowIntensity={glowIntensity}
                    showFrameCaption={showFrameCaption}
                  />
                  <span className={`text-[11px] font-mono inline-flex items-center gap-1 ${pf.accentColor}`}>
                    {pf.icon === 'flame' && <Flame className="w-3 h-3" />}
                    {pf.icon === 'crown' && <Crown className="w-3 h-3" />}
                    {pf.icon === 'shield' && <Shield className="w-3 h-3" />}
                    {pf.badge}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`text-sm font-bold ${pf.id === '2z4u-prime' ? 'text-cyan-200' : 'text-slate-100'}`}>
                      {pf.title}
                    </h3>
                    {selected && <Check className={`w-4 h-4 shrink-0 ${pf.accentColor}`} />}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{pf.desc}</p>
                </div>

                <div className="text-[11px] font-mono text-slate-400 pt-2 border-t border-white/10 flex items-center gap-1.5">
                  <Sparkles className={`w-3 h-3 ${pf.accentColor}`} />
                  <span>
                    {isSignedAccount
                      ? selected
                        ? copy.frameStudio.equippedPermanent
                        : copy.frameStudio.clickToEquipPermanent
                      : pf.previewNote}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AvatarFrameStudio;
