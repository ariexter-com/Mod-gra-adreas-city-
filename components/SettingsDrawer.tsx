/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ChevronRight,
  Globe,
  Sliders,
  Sparkles,
  Monitor,
  Smartphone,
  RotateCcw,
  X,
  Check,
  ImagePlus,
  Users,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  AdminProfile,
  AdminPublicNotice,
  AdminStatusInfo,
  AppLanguage,
  AppSettings,
  AvatarFrameKind,
  AvatarFrameRewardState,
  GlowIntensity,
  GtaGameTitle,
  ModPlatform,
  MovingFrameStyle,
} from '../types';
import { AppCopy } from '../services/i18n';
import { isSiteAdminEmail } from '../services/firebase';
import GlowingAvatar from './GlowingAvatar';
import VerifiedOwnerBadge from './VerifiedOwnerBadge';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetSettings: () => void;
  copy: AppCopy;
  user: User | null;
  isOwnerOrAdmin?: boolean;
  adminToken: string | null;
  adminProfile: AdminProfile | null;
  adminStatus: AdminStatusInfo;
  onAdminAuthenticated: (token: string, profile: AdminProfile) => void;
  onAdminLogout: () => Promise<void>;
  publicNotice: AdminPublicNotice | null;
  onNoticeUpdated: (notice: AdminPublicNotice | null) => void;
  effectivePhotoUrl: string | null;
  customPhotoUrl: string | null;
  frameReward: AvatarFrameRewardState | null;
  activeFrame: AvatarFrameKind;
  onSelectFrame: (kind: AvatarFrameKind) => void;
  onUploadGalleryPhoto: (dataUrl: string) => void;
  onResetGalleryPhoto: () => void;
  onRequireAuth: () => void;
}

type SectionKey = 'language' | 'appearance' | 'avatar' | 'platform' | 'community' | 'admin';

function resizeQuickPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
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

const FRAME_ACCENT_OPTIONS: { id: MovingFrameStyle; label: string; swatch: string }[] = [
  { id: 'gold-crimson', label: 'Gold · Crimson', swatch: 'from-yellow-400 to-red-500' },
  { id: 'crimson-nitro', label: 'Crimson Nitro', swatch: 'from-red-500 to-yellow-400' },
  { id: 'amber-street', label: 'Amber Street', swatch: 'from-yellow-300 to-amber-600' },
];

const GAME_OPTIONS: { id: 'all' | GtaGameTitle; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'gtasa', label: 'SA' },
  { id: 'gtav', label: 'GTA V' },
  { id: 'gtaiv', label: 'GTA IV' },
  { id: 'gtavc', label: 'Vice City' },
];

const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetSettings,
  copy,
  user,
  isOwnerOrAdmin = false,
  adminToken,
  adminProfile,
  adminStatus,
  onAdminAuthenticated,
  onAdminLogout,
  publicNotice,
  onNoticeUpdated,
  effectivePhotoUrl,
  customPhotoUrl,
  frameReward,
  activeFrame,
  onSelectFrame,
  onUploadGalleryPhoto,
  onResetGalleryPhoto,
  onRequireAuth,
}) => {
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    language: true,
    appearance: true,
    avatar: false,
    platform: false,
    community: false,
    admin: false,
  });
  const [resetMessage, setResetMessage] = useState(false);
  const [adminEmailInput, setAdminEmailInput] = useState(
    () => (user?.email && isSiteAdminEmail(user.email) ? user.email : '')
  );
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [showAdminPw, setShowAdminPw] = useState(false);
  const [adminSubmitting, setAdminSubmitting] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [noticeDraft, setNoticeDraft] = useState(publicNotice?.message || '');
  const [noticeSaved, setNoticeSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNoticeDraft(publicNotice?.message || '');
  }, [publicNotice?.message]);

  useEffect(() => {
    if (user?.email && isSiteAdminEmail(user.email)) {
      setAdminEmailInput(user.email);
    }
  }, [user?.email]);

  if (!isOpen) return null;

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isFirstRunAdminUnclaimed = !adminStatus.envConfigured && !adminStatus.claimed;

  const handleAdminFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    const cleanEmail = adminEmailInput.trim().toLowerCase();
    if (!cleanEmail || !adminPasswordInput) {
      setAdminError(copy.auth.missingFields);
      return;
    }
    setAdminSubmitting(true);
    try {
      const endpoint = isFirstRunAdminUnclaimed ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: adminPasswordInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAdminError(data?.error || copy.auth.invalidCreds);
        return;
      }
      if (data?.token && data?.admin) {
        onAdminAuthenticated(data.token, data.admin as AdminProfile);
        setAdminPasswordInput('');
      }
    } catch {
      setAdminError(copy.auth.invalidCreds);
    } finally {
      setAdminSubmitting(false);
    }
  };

  const handleSaveNotice = async (nextMessage: string) => {
    if (!adminToken) return;
    setAdminError(null);
    setAdminSubmitting(true);
    try {
      const res = await fetch('/api/admin/notice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ message: nextMessage }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAdminError(data?.error || 'Failed to update notice.');
        return;
      }
      onNoticeUpdated(data?.notice || null);
      if (!nextMessage) setNoticeDraft('');
      setNoticeSaved(true);
      window.setTimeout(() => setNoticeSaved(false), 2000);
    } finally {
      setAdminSubmitting(false);
    }
  };

  const is7dValid = Boolean(
    isOwnerOrAdmin || (frameReward && frameReward.gtaFrameExpiresAtMs > Date.now())
  );
  const isSignedAccount = Boolean(user || isOwnerOrAdmin);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const dataUrl = await resizeQuickPhoto(file);
      onUploadGalleryPhoto(dataUrl);
    } catch {
      // ignore invalid file
    }
  };

  const frameOptions: { id: AvatarFrameKind; label: string; disabled?: boolean }[] = [
    { id: 'gta-7d', label: copy.frameStudio.card7dTitle, disabled: !is7dValid },
    { id: 'mortaliti', label: copy.frameStudio.cardMortalitiTitle },
    { id: '2z4u-prime', label: copy.frameStudio.card2z4uTitle },
    { id: 'hello-world', label: copy.frameStudio.cardHwTitle },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={copy.settings.title}
    >
      <aside
        className="w-full max-w-md h-full bg-[#121724] border-l border-white/10 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4 shrink-0 bg-[#151B29]">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-yellow-400 truncate">{copy.settings.title}</h2>
            <p className="text-xs text-slate-400 truncate">{copy.settings.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101520] hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>{copy.settings.close}</span>
          </button>
        </div>

        {/* Scrollable Arrow-Expandable Sections */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* 01. Language Accordion */}
          <section className="rounded-xl bg-[#161D2C] border border-white/10 overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('language')}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors"
              aria-expanded={openSections.language}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-[#101520] border border-white/10 text-yellow-400 shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-100 truncate">
                    {copy.settings.secLanguage}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {copy.settings.secLanguageSub} · {settings.language === 'id' ? 'Indonesia' : 'English'}
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-yellow-400 shrink-0 transition-transform duration-150 ${
                  openSections.language ? 'rotate-90' : ''
                }`}
              />
            </button>

            {openSections.language && (
              <div className="px-4 pb-4 pt-2 border-t border-white/10 grid grid-cols-2 gap-2.5">
                {(
                  [
                    { id: 'id', label: 'Bahasa Indonesia', code: 'ID' },
                    { id: 'en', label: 'English', code: 'EN' },
                  ] as { id: AppLanguage; label: string; code: string }[]
                ).map((lang) => {
                  const active = settings.language === lang.id;
                  return (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => onUpdateSettings({ language: lang.id })}
                      className={`px-3 py-2.5 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-yellow-400/15 border-yellow-400/55 text-yellow-300'
                          : 'bg-[#101520] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <span className="text-xs font-semibold truncate">{lang.label}</span>
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">
                        {lang.code}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 02. Appearance, Glow & Motion Accordion */}
          <section className="rounded-xl bg-[#161D2C] border border-white/10 overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('appearance')}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors"
              aria-expanded={openSections.appearance}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-[#101520] border border-white/10 text-red-400 shrink-0">
                  <Sliders className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-100 truncate">
                    {copy.settings.secAppearance}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {copy.settings.secAppearanceSub}
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-yellow-400 shrink-0 transition-transform duration-150 ${
                  openSections.appearance ? 'rotate-90' : ''
                }`}
              />
            </button>

            {openSections.appearance && (
              <div className="px-4 pb-4 pt-3 border-t border-white/10 space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-slate-300">
                    {copy.settings.frameColorLabel}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {FRAME_ACCENT_OPTIONS.map((opt) => {
                      const active = settings.frameStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onUpdateSettings({ frameStyle: opt.id })}
                          className={`p-2 rounded-lg border text-left transition-colors space-y-1.5 ${
                            active
                              ? 'bg-[#1C2436] border-yellow-400/60 text-yellow-300'
                              : 'bg-[#101520] border-white/10 text-slate-300 hover:border-white/25'
                          }`}
                        >
                          <div className={`h-1.5 w-full rounded bg-gradient-to-r ${opt.swatch}`} />
                          <div className="text-[11px] font-medium truncate">{opt.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-slate-300">
                    {copy.settings.glowLabel}
                  </span>
                  <div className="inline-flex p-0.5 rounded-lg bg-[#101520] border border-white/10 shrink-0">
                    {(['soft', 'crisp'] as GlowIntensity[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onUpdateSettings({ glowIntensity: lvl })}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                          settings.glowIntensity === lvl
                            ? 'bg-yellow-400/15 text-yellow-300'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {lvl === 'soft' ? copy.settings.glowSoft : copy.settings.glowCrisp}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-slate-300">
                    {copy.settings.motionLabel}
                  </span>
                  <div className="inline-flex p-0.5 rounded-lg bg-[#101520] border border-white/10 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ reduceMotion: false })}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        !settings.reduceMotion
                          ? 'bg-yellow-400/15 text-yellow-300'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {copy.settings.motionNormal}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ reduceMotion: true })}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        settings.reduceMotion
                          ? 'bg-red-500/20 text-red-300'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {copy.settings.motionReduced}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-slate-300">
                    {copy.settings.backdropLabel}
                  </span>
                  <div className="inline-flex p-0.5 rounded-lg bg-[#101520] border border-white/10 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ showBackdropLogo: true })}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        settings.showBackdropLogo
                          ? 'bg-yellow-400/15 text-yellow-300'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {copy.settings.backdropOn}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ showBackdropLogo: false })}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        !settings.showBackdropLogo
                          ? 'bg-white/10 text-slate-200'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {copy.settings.backdropOff}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-slate-300">
                    {copy.settings.frameCaptionLabel}
                  </span>
                  <div className="inline-flex p-0.5 rounded-lg bg-[#101520] border border-white/10 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ showFrameCaption: true })}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        settings.showFrameCaption
                          ? 'bg-yellow-400/15 text-yellow-300'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {copy.settings.backdropOn}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ showFrameCaption: false })}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        !settings.showFrameCaption
                          ? 'bg-white/10 text-slate-200'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {copy.settings.backdropOff}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 03. 4 Avatar Frames & Gallery Photo Accordion */}
          <section className="rounded-xl bg-[#161D2C] border border-white/10 overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('avatar')}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors"
              aria-expanded={openSections.avatar}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-[#101520] border border-white/10 text-yellow-400 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-100 truncate">
                    {copy.settings.secAvatar}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {copy.settings.secAvatarSub}
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-yellow-400 shrink-0 transition-transform duration-150 ${
                  openSections.avatar ? 'rotate-90' : ''
                }`}
              />
            </button>

            {openSections.avatar && (
              <div className="px-4 pb-4 pt-3 border-t border-white/10 space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-[#101520] border border-white/10">
                  <GlowingAvatar
                    name={user?.displayName || 'Player'}
                    photoUrl={effectivePhotoUrl}
                    glow={true}
                    size="md"
                    frameStyle={settings.frameStyle}
                    frameKind={user ? activeFrame : 'gta-7d'}
                    glowIntensity={settings.glowIntensity}
                    showFrameCaption={settings.showFrameCaption}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-xs font-semibold text-slate-100 flex items-center gap-1.5 min-w-0">
                      <span className="truncate">
                        {user?.displayName ||
                          (adminProfile ? adminProfile.email.split('@')[0] : copy.nav.signInGoogle)}
                      </span>
                      {isOwnerOrAdmin && <VerifiedOwnerBadge size="xs" />}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFilePick}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!isSignedAccount) {
                            onRequireAuth();
                            return;
                          }
                          fileInputRef.current?.click();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-[11px] font-medium text-slate-100"
                      >
                        <ImagePlus className="w-3 h-3 text-yellow-400" />
                        {isSignedAccount
                          ? copy.frameStudio.changeGallery
                          : copy.frameStudio.loginToChangeGallery}
                      </button>
                      {isSignedAccount && customPhotoUrl && (
                        <button
                          type="button"
                          onClick={onResetGalleryPhoto}
                          className="px-2.5 py-1 rounded bg-transparent border border-white/10 hover:bg-white/10 text-[11px] text-slate-300"
                        >
                          {copy.frameStudio.resetGooglePhoto}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {isSignedAccount && (
                  <div className="grid grid-cols-2 gap-2">
                    {frameOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={opt.disabled}
                        onClick={() => onSelectFrame(opt.id)}
                        className={`px-3 py-2 rounded-lg border text-xs font-medium text-left flex items-center justify-between gap-1.5 ${
                          activeFrame === opt.id
                            ? 'bg-yellow-400/15 border-yellow-400/50 text-yellow-300'
                            : 'bg-[#101520] border-white/10 text-slate-300 hover:border-white/25'
                        } ${opt.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {activeFrame === opt.id && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 04. Default Platform, GTA Game & Cache Reset Accordion */}
          <section className="rounded-xl bg-[#161D2C] border border-white/10 overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('platform')}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors"
              aria-expanded={openSections.platform}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-[#101520] border border-white/10 text-slate-300 shrink-0">
                  <Monitor className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-100 truncate">
                    {copy.settings.secPlatform}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {copy.settings.secPlatformSub}
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-yellow-400 shrink-0 transition-transform duration-150 ${
                  openSections.platform ? 'rotate-90' : ''
                }`}
              />
            </button>

            {openSections.platform && (
              <div className="px-4 pb-4 pt-3 border-t border-white/10 space-y-3.5">
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-slate-300">
                    {copy.settings.defaultPlatformLabel}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'pc', label: 'PC' },
                        { id: 'android', label: 'Android' },
                      ] as { id: 'all' | ModPlatform; label: string }[]
                    ).map((plat) => (
                      <button
                        key={plat.id}
                        type="button"
                        onClick={() => onUpdateSettings({ defaultPlatform: plat.id })}
                        className={`px-2.5 py-2 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                          settings.defaultPlatform === plat.id
                            ? 'bg-yellow-400/15 border-yellow-400/50 text-yellow-300'
                            : 'bg-[#101520] border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        {plat.id === 'pc' && <Monitor className="w-3.5 h-3.5" />}
                        {plat.id === 'android' && <Smartphone className="w-3.5 h-3.5" />}
                        <span>{plat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-slate-300">
                    {copy.settings.defaultGameLabel}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {GAME_OPTIONS.map((gm) => (
                      <button
                        key={gm.id}
                        type="button"
                        onClick={() => onUpdateSettings({ defaultGame: gm.id })}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors truncate ${
                          settings.defaultGame === gm.id
                            ? 'bg-red-500/20 border-red-400/50 text-red-200'
                            : 'bg-[#101520] border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        {gm.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetSettings();
                      setResetMessage(true);
                      window.setTimeout(() => setResetMessage(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#101520] hover:bg-white/10 border border-white/10 text-xs text-slate-300 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-red-400" />
                    <span>{copy.settings.resetBtn}</span>
                  </button>
                  {resetMessage && (
                    <span className="text-[11px] text-yellow-400 font-medium">
                      {copy.settings.resetDone}
                    </span>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* 05. Community & Presence Sync Accordion */}
          <section className="rounded-xl bg-[#161D2C] border border-white/10 overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('community')}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors"
              aria-expanded={openSections.community}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-[#101520] border border-white/10 text-emerald-400 shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-100 truncate">
                    {copy.settings.secCommunity}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {copy.settings.secCommunitySub}
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-yellow-400 shrink-0 transition-transform duration-150 ${
                  openSections.community ? 'rotate-90' : ''
                }`}
              />
            </button>

            {openSections.community && (
              <div className="px-4 pb-4 pt-3 border-t border-white/10">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-slate-300">
                    {copy.settings.presenceSyncLabel}
                  </span>
                  <div className="inline-flex p-0.5 rounded-lg bg-[#101520] border border-white/10 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ autoPresenceSync: true })}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        settings.autoPresenceSync
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {copy.settings.presenceSyncOn}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ autoPresenceSync: false })}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        !settings.autoPresenceSync
                          ? 'bg-white/10 text-slate-200'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {copy.settings.presenceSyncOff}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 06. Owner / Web Admin Access Accordion */}
          <section className="rounded-xl bg-[#161D2C] border border-emerald-500/25 overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('admin')}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors"
              aria-expanded={openSections.admin}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-[#101520] border border-emerald-500/30 text-emerald-400 shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-100 flex items-center gap-1.5 truncate">
                    <span className="truncate">{copy.settings.secAdmin}</span>
                    {isOwnerOrAdmin && <VerifiedOwnerBadge size="xs" />}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {copy.settings.secAdminSub}
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-emerald-400 shrink-0 transition-transform duration-150 ${
                  openSections.admin ? 'rotate-90' : ''
                }`}
              />
            </button>

            {openSections.admin && (
              <div className="px-4 pb-4 pt-3 border-t border-white/10 space-y-3.5">
                {isOwnerOrAdmin && (
                  <div className="p-2.5 rounded-lg bg-emerald-950/35 border border-emerald-500/35 flex items-center justify-between gap-2">
                    <VerifiedOwnerBadge
                      showLabel={true}
                      label={copy.settings.adminActiveBadge}
                      size="sm"
                    />
                    <span className="text-[11px] font-mono text-emerald-200 truncate">
                      {adminProfile?.email || user?.email}
                    </span>
                  </div>
                )}

                {!adminToken ? (
                  <form onSubmit={handleAdminFormSubmit} className="space-y-3">
                    {isFirstRunAdminUnclaimed && (
                      <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-[11px] text-emerald-200 leading-relaxed">
                        {copy.settings.adminClaimNote}
                      </div>
                    )}
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-300">
                        {copy.settings.adminEmailLabel}
                      </label>
                      <input
                        type="email"
                        required
                        value={adminEmailInput}
                        onChange={(e) => setAdminEmailInput(e.target.value)}
                        placeholder="admin@gmail.com"
                        className="w-full bg-[#101520] border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-300">
                        {copy.settings.adminPasswordLabel}
                      </label>
                      <div className="relative">
                        <input
                          type={showAdminPw ? 'text' : 'password'}
                          required
                          minLength={8}
                          maxLength={128}
                          value={adminPasswordInput}
                          onChange={(e) => setAdminPasswordInput(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-[#101520] border border-white/10 rounded-lg pl-3 pr-9 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAdminPw((p) => !p)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                        >
                          {showAdminPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                    {adminError && (
                      <p className="text-[11px] text-red-300">{adminError}</p>
                    )}
                    <button
                      type="submit"
                      disabled={adminSubmitting}
                      className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors disabled:opacity-50"
                    >
                      {adminSubmitting
                        ? copy.frameStudio.processing
                        : isFirstRunAdminUnclaimed
                          ? copy.settings.adminClaimBtn
                          : copy.settings.adminLoginBtn}
                    </button>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      {copy.settings.adminSecretHint}
                    </p>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-medium text-slate-300">
                        {copy.settings.adminNoticeLabel}
                      </label>
                      <textarea
                        rows={2}
                        maxLength={240}
                        value={noticeDraft}
                        onChange={(e) => setNoticeDraft(e.target.value)}
                        placeholder={copy.settings.adminNoticePlaceholder}
                        className="w-full bg-[#101520] border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={adminSubmitting}
                          onClick={() => handleSaveNotice(noticeDraft)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors"
                        >
                          {copy.settings.adminNoticeSave}
                        </button>
                        {publicNotice && (
                          <button
                            type="button"
                            disabled={adminSubmitting}
                            onClick={() => handleSaveNotice('')}
                            className="px-3 py-1.5 rounded-lg bg-[#101520] hover:bg-white/10 border border-white/10 text-xs text-slate-300"
                          >
                            {copy.settings.adminNoticeClear}
                          </button>
                        )}
                        {noticeSaved && (
                          <span className="text-[11px] text-emerald-300">
                            {copy.settings.adminNoticeSaved}
                          </span>
                        )}
                      </div>
                    </div>

                    {adminError && <p className="text-[11px] text-red-300">{adminError}</p>}

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-400 leading-relaxed">
                        {copy.settings.adminSecretHint}
                      </span>
                      <button
                        type="button"
                        onClick={onAdminLogout}
                        className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-xs font-medium text-red-200 shrink-0"
                      >
                        {copy.settings.adminLogoutBtn}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
};

export default SettingsDrawer;
