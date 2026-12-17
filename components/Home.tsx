/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  Check,
  MessageSquare,
  GitBranch,
  Heart,
  ShieldCheck,
  Sparkles,
  Globe,
  Sliders,
} from 'lucide-react';
import {
  AdminPublicNotice,
  AppLanguage,
  AvatarFrameKind,
  AvatarFrameRewardState,
  CreatorSupportConfig,
  GlowIntensity,
  GtaModItem,
  MovingFrameStyle,
  UsedModRecord,
  ViewMode,
} from '../types';
import { AppCopy } from '../services/i18n';
import AndreasModLogo from './AndreasModLogo';
import GlowingAvatar from './GlowingAvatar';
import MovingFrameCard from './MovingFrameCard';
import AvatarFrameStudio from './AvatarFrameStudio';
import VerifiedOwnerBadge from './VerifiedOwnerBadge';

interface HomeProps {
  onNavigate: (mode: ViewMode) => void;
  onOpenSettings: () => void;
  mods: GtaModItem[];
  usedMods: Record<string, UsedModRecord>;
  totalChatCount: number;
  user: User | null;
  isOwnerOrAdmin?: boolean;
  adminEmail?: string | null;
  publicNotice?: AdminPublicNotice | null;
  effectivePhotoUrl: string | null;
  customPhotoUrl: string | null;
  onRequireAuth: () => void;
  supportConfig: CreatorSupportConfig;
  frameStyle: MovingFrameStyle;
  glowIntensity: GlowIntensity;
  showFrameCaption: boolean;
  frameReward: AvatarFrameRewardState | null;
  activeFrame: AvatarFrameKind;
  onSelectFrame: (kind: AvatarFrameKind) => void;
  onUploadGalleryPhoto: (dataUrl: string) => void;
  onResetGalleryPhoto: () => void;
  copy: AppCopy;
  language: AppLanguage;
  onToggleLanguage: () => void;
}

const Home: React.FC<HomeProps> = ({
  onNavigate,
  onOpenSettings,
  mods,
  usedMods,
  totalChatCount,
  user,
  isOwnerOrAdmin = false,
  adminEmail = null,
  publicNotice = null,
  effectivePhotoUrl,
  customPhotoUrl,
  onRequireAuth,
  supportConfig,
  frameStyle,
  glowIntensity,
  showFrameCaption,
  frameReward,
  activeFrame,
  onSelectFrame,
  onUploadGalleryPhoto,
  onResetGalleryPhoto,
  copy,
  language,
  onToggleLanguage,
}) => {
  const activeUsedCount = mods.filter((m) =>
    m.id in usedMods ? usedMods[m.id].enabled : Boolean(m.defaultUsed)
  ).length;

  const featuredUsedMods = mods
    .filter((m) => (m.id in usedMods ? usedMods[m.id].enabled : Boolean(m.defaultUsed)))
    .slice(0, 4);

  const isSignedAccountActive = Boolean(user || isOwnerOrAdmin);
  const displayAccountName =
    user?.displayName || (adminEmail ? adminEmail.split('@')[0] : 'Modder');

  return (
    <div className="space-y-9 pb-10">
      {publicNotice && publicNotice.message && (
        <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-500/35 flex items-center justify-between gap-3 text-xs sm:text-sm text-emerald-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <VerifiedOwnerBadge showLabel={true} label="Owner" size="sm" />
            <span className="truncate">{publicNotice.message}</span>
          </div>
          <span className="text-[11px] font-mono text-emerald-300/80 shrink-0 hidden sm:inline">
            {publicNotice.updatedBy}
          </span>
        </div>
      )}
      {/* 1. Hero Split (Important Entry & Core CTAs) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between gap-5 py-1">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <AndreasModLogo size="lg" />
                <div className="min-w-0">
                  <p className="text-xs font-mono text-red-400 font-semibold tracking-wide truncate">
                    {copy.home.kicker}
                  </p>
                  <p className="text-xs text-slate-300 truncate">
                    GTA San Andreas · GTA V · GTA IV · Vice City
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleLanguage}
                title="Switch Language (ID / EN)"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#161D2C] hover:bg-white/10 border border-white/15 text-xs font-mono text-slate-200 transition-colors shrink-0"
              >
                <Globe className="w-3.5 h-3.5 text-yellow-400" />
                <span>{language.toUpperCase()}</span>
              </button>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] [text-wrap:balance]">
              <span className="text-yellow-400">{copy.home.heroLead}</span>{' '}
              <span className="text-slate-100">{copy.home.heroMiddle}</span>{' '}
              <span className="text-red-500">{copy.home.heroTail}</span>
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-xl">
              {copy.home.heroDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate(ViewMode.MODS)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-yellow-400 text-slate-950 font-bold text-sm hover:bg-yellow-300 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.home.ctaMods}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate(ViewMode.GLOBAL_CHAT)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#161D2C] hover:bg-white/10 text-slate-200 border border-white/15 font-medium text-sm transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-4 h-4 text-red-400" />
              {copy.home.ctaChat}
            </button>
            <button
              type="button"
              onClick={() => onNavigate(ViewMode.DONATE)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#161D2C] hover:bg-white/10 text-red-300 border border-red-500/25 font-medium text-sm transition-colors whitespace-nowrap shrink-0"
            >
              <Heart className="w-4 h-4 text-red-400" />
              {copy.home.ctaDonate}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#161D2C] hover:bg-white/10 text-yellow-300 border border-yellow-400/25 font-medium text-sm transition-colors whitespace-nowrap shrink-0"
            >
              <Sliders className="w-4 h-4" />
              {copy.nav.settings}
            </button>
          </div>
        </div>

        {/* Front Screen Showcase with Non-Black Twilight Backdrop & CJ Cartoon Emblem */}
        <div className="lg:col-span-6">
          <MovingFrameCard frameStyle={frameStyle} className="h-full" innerClassName="bg-[#151C2B]">
            <div className="relative w-full h-full min-h-[290px] p-6 flex flex-col justify-between overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 82% 24%, rgba(250,204,21,0.16), transparent 52%), radial-gradient(circle at 18% 82%, rgba(239,68,68,0.12), transparent 55%), linear-gradient(160deg, #1A2236 0%, #141A28 55%, #111622 100%)',
                }}
              />
              <svg
                viewBox="0 0 600 260"
                fill="none"
                className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
                preserveAspectRatio="xMidYMax slice"
                aria-hidden="true"
              >
                <path
                  d="M0 240H600M20 240V165H60V240M70 240V130H115V240M128 240V180H164V240M176 240V95H232V240M246 240V145H292V240M306 240V75H368V240M380 240V120H430V240M444 240V155H495V240M508 240V110H560V240"
                  stroke="#FACC15"
                  strokeOpacity="0.28"
                  strokeWidth="1.5"
                />
                <line x1="0" y1="245" x2="600" y2="245" stroke="#EF4444" strokeOpacity="0.55" strokeWidth="2" />
              </svg>

              <div className="relative z-10 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-mono text-yellow-400 font-semibold block">
                    {copy.home.showcaseAccess}
                  </span>
                  <span className="text-xs text-slate-300 block">
                    {copy.home.showcasePlatforms}
                  </span>
                </div>
                <AndreasModLogo size="xl" className="-my-2" />
              </div>

              <div className="relative z-10 my-auto py-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { code: 'SA', name: 'San Andreas' },
                  { code: 'V', name: 'GTA V' },
                  { code: 'IV', name: 'GTA IV' },
                  { code: 'VC', name: 'Vice City' },
                ].map((g) => (
                  <button
                    key={g.code}
                    type="button"
                    onClick={() => onNavigate(ViewMode.MODS)}
                    className="p-3.5 rounded-lg bg-[#101521]/90 border border-white/15 hover:border-yellow-400/60 text-left transition-colors"
                  >
                    <div className="text-2xl font-extrabold font-display text-yellow-400">{g.code}</div>
                    <div className="text-xs text-slate-200 mt-0.5 truncate">{g.name}</div>
                  </button>
                ))}
              </div>

              <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <GlowingAvatar
                    name={displayAccountName}
                    photoUrl={effectivePhotoUrl}
                    glow={true}
                    size="sm"
                    frameStyle={frameStyle}
                    frameKind={isSignedAccountActive ? activeFrame : 'gta-7d'}
                    glowIntensity={glowIntensity}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
                      {isOwnerOrAdmin ? (
                        <VerifiedOwnerBadge showLabel={true} label="Owner" size="xs" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                      )}
                      <span className="truncate">
                        {isOwnerOrAdmin ? displayAccountName : copy.home.loginBonusTitle}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 truncate">
                      {isSignedAccountActive ? copy.home.loginBonusSignedIn : copy.home.loginBonusGuest}
                    </p>
                  </div>
                </div>
                {!isSignedAccountActive && (
                  <button
                    type="button"
                    onClick={onRequireAuth}
                    className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                  >
                    {copy.home.activateBtn}
                  </button>
                )}
              </div>
            </div>
          </MovingFrameCard>
        </div>
      </section>

      {/* 2. Important Feature Up Top: First-Login Glowing Avatar Frames + Gallery Photo Customizer */}
      <AvatarFrameStudio
        user={user}
        isOwnerOrAdmin={isOwnerOrAdmin}
        adminEmail={adminEmail}
        frameReward={frameReward}
        activeFrame={activeFrame}
        onSelectFrame={onSelectFrame}
        frameStyle={frameStyle}
        glowIntensity={glowIntensity}
        showFrameCaption={showFrameCaption}
        customPhotoUrl={customPhotoUrl}
        onUploadGalleryPhoto={onUploadGalleryPhoto}
        onResetGalleryPhoto={onResetGalleryPhoto}
        onRequireAuth={onRequireAuth}
        copy={copy}
      />

      {/* 3. Important Feature Up Top: Active Pack Snapshot & Quick Tools (Blueprint, Donate, Rules) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-100">{copy.home.packHeading}</h2>
            <button
              type="button"
              onClick={() => onNavigate(ViewMode.MODS)}
              className="text-xs font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
            >
              {copy.home.managePack}
            </button>
          </div>
          <div className="divide-y divide-white/10 border border-white/10 rounded-xl bg-[#151B29]">
            {featuredUsedMods.map((mod) => (
              <div
                key={mod.id}
                className="px-4 py-3.5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-yellow-400 shrink-0" />
                    <span className="text-sm font-medium text-slate-100 truncate">
                      {mod.title}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-slate-400 truncate pl-6">
                    {mod.installPath}
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-red-400 shrink-0">
                  {mod.version}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-xl font-bold text-slate-100">{copy.home.toolsHeading}</h2>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onNavigate(ViewMode.LOAD_ORDER)}
              className="w-full text-left p-5 rounded-xl bg-[#151B29] border border-white/10 hover:border-yellow-400/40 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-yellow-400 flex items-center gap-2">
                  <GitBranch className="w-4 h-4" />
                  {copy.home.blueprintTitle}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {copy.home.blueprintDesc}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(ViewMode.DONATE)}
              className="w-full text-left p-5 rounded-xl bg-[#151B29] border border-white/10 hover:border-red-500/40 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-red-400 flex items-center gap-2">
                  <Heart className="w-4 h-4" />
                  {copy.home.donateTitle}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {supportConfig.danaHolder} · {copy.home.donateDescSuffix}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(ViewMode.RULES)}
              className="w-full text-left p-4 rounded-xl bg-[#151B29] border border-white/10 hover:border-white/25 transition-colors flex items-center justify-between"
            >
              <span className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-yellow-400" />
                {copy.home.rulesTitle}
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Secondary Info Below: Summary Strip & Public Updates */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-white/10 py-6">
        <div className="space-y-1">
          <div className="text-xs text-slate-400">{copy.home.kpiTotalMods}</div>
          <div className="text-2xl font-bold text-yellow-400 font-mono tabular-nums">
            {mods.length}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-slate-400">{copy.home.kpiActivePack}</div>
          <div className="text-2xl font-bold text-slate-100 font-mono tabular-nums">
            {activeUsedCount}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-slate-400">{copy.home.kpiChatCount}</div>
          <div className="text-2xl font-bold text-red-400 font-mono tabular-nums">
            {totalChatCount}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-slate-400">{copy.home.kpiFirstLogin}</div>
          <div className="text-xl sm:text-2xl font-bold text-yellow-400 font-mono tabular-nums">
            {copy.home.kpiFirstLoginVal}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-100">
            {copy.home.updatesTitlePrefix} <span className="text-yellow-400">Loss Sentos Andreas</span>
          </h2>
          <span className="text-xs font-mono text-red-400">{copy.home.updatesBadge}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {copy.home.publicUpdates.map((item) => (
            <div
              key={item.title}
              className="p-5 rounded-xl bg-[#151B29] border border-white/10 space-y-2"
            >
              <div className="text-xs font-mono text-red-400 font-semibold">{item.tag}</div>
              <h3 className="text-base font-bold text-yellow-400 leading-snug">{item.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;