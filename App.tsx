/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { ChevronDown, LogOut, RefreshCw, Settings } from 'lucide-react';
import Home from './components/Home';
import ModCatalog from './components/ModCatalog';
import LoadOrderBlueprint from './components/LoadOrderBlueprint';
import GlobalChat from './components/GlobalChat';
import RulesView from './components/RulesView';
import DonateView from './components/DonateView';
import AndreasModLogo from './components/AndreasModLogo';
import GlowingAvatar from './components/GlowingAvatar';
import SettingsDrawer from './components/SettingsDrawer';
import AuthModal from './components/AuthModal';
import VerifiedOwnerBadge from './components/VerifiedOwnerBadge';
import { CURATED_GTA_SA_MODS } from './data/gtaSaMods';
import { COPY_BY_LANG } from './services/i18n';
import {
  AdminProfile,
  AdminPublicNotice,
  AdminStatusInfo,
  AppSettings,
  AvatarFrameKind,
  AvatarFrameRewardState,
  CreatorSupportConfig,
  GlobalChatMessage,
  GtaModItem,
  ModCategory,
  ModCommentItem,
  PlayerPresence,
  UsedModRecord,
  ViewMode,
} from './types';
import {
  DEFAULT_CREATOR_SUPPORT,
  isSiteAdminEmail,
  setUserUsedMod,
  signInWithGoogle,
  signOutUser,
  subscribeAuth,
  subscribeCommunityMods,
  subscribeCreatorSupport,
  subscribeGlobalChat,
  subscribeModComments,
  subscribeModLikes,
  subscribePlayersDirectory,
  subscribeUserUsedMods,
  subscribeWorkspaceToken,
  upsertPlayerPresence,
} from './services/firebase';

const GUEST_USED_KEY = 'loss_sentos_andreas_used_mods_v2';
const SETTINGS_KEY = 'lsa_app_settings_v1';
const REWARD_DOC_ID = 'avatar-frame-reward-v1';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const DEFAULT_SETTINGS: AppSettings = {
  language: 'id',
  frameStyle: 'gold-crimson',
  glowIntensity: 'soft',
  reduceMotion: false,
  showBackdropLogo: true,
  showFrameCaption: true,
  autoPresenceSync: true,
  defaultPlatform: 'all',
  defaultGame: 'all',
};

function loadInitialSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      language: parsed.language === 'en' ? 'en' : 'id',
      frameStyle:
        parsed.frameStyle === 'crimson-nitro' || parsed.frameStyle === 'amber-street'
          ? parsed.frameStyle
          : 'gold-crimson',
      glowIntensity: parsed.glowIntensity === 'crisp' ? 'crisp' : 'soft',
      reduceMotion: Boolean(parsed.reduceMotion),
      showBackdropLogo: parsed.showBackdropLogo !== false,
      showFrameCaption: parsed.showFrameCaption !== false,
      autoPresenceSync: parsed.autoPresenceSync !== false,
      defaultPlatform:
        parsed.defaultPlatform === 'pc' || parsed.defaultPlatform === 'android' || parsed.defaultPlatform === 'both'
          ? parsed.defaultPlatform
          : 'all',
      defaultGame:
        parsed.defaultGame === 'gtasa' ||
        parsed.defaultGame === 'gtav' ||
        parsed.defaultGame === 'gtaiv' ||
        parsed.defaultGame === 'gtavc'
          ? parsed.defaultGame
          : 'all',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function getRewardStorageKey(uid: string): string {
  return `lsa_frame_reward_v1_${uid}`;
}

function getGalleryPhotoStorageKey(uid: string): string {
  return `lsa_custom_avatar_v1_${uid}`;
}

function encodeRewardNote(state: AvatarFrameRewardState): string {
  return `${state.firstLoginAtMs}|${state.gtaFrameExpiresAtMs}|${state.activeFrame}`;
}

function parseRewardNote(note?: string): AvatarFrameRewardState | null {
  if (!note) return null;
  const parts = note.split('|');
  if (parts.length < 3) return null;
  const firstLoginAtMs = Number(parts[0]);
  const gtaFrameExpiresAtMs = Number(parts[1]);
  const rawFrame = parts[2];
  if (!Number.isFinite(firstLoginAtMs) || !Number.isFinite(gtaFrameExpiresAtMs)) {
    return null;
  }
  const activeFrame: AvatarFrameKind =
    rawFrame === 'gta-7d' ||
    rawFrame === 'mortaliti' ||
    rawFrame === '2z4u-prime' ||
    rawFrame === 'hello-world'
      ? rawFrame
      : 'hello-world';
  return {
    firstLoginAtMs,
    gtaFrameExpiresAtMs,
    activeFrame,
  };
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewMode>(ViewMode.HOME);
  const [settings, setSettings] = useState<AppSettings>(() => loadInitialSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [workspaceToken, setWorkspaceToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // In-memory only Web Admin Bearer session & status (never stored in localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminStatusInfo>({
    envConfigured: false,
    claimed: false,
    authenticated: false,
    admin: null,
  });
  const [publicNotice, setPublicNotice] = useState<AdminPublicNotice | null>(null);

  // Live Firestore Data
  const [communityMods, setCommunityMods] = useState<GtaModItem[]>([]);
  const [chatMessages, setChatMessages] = useState<GlobalChatMessage[]>([]);
  const [modComments, setModComments] = useState<ModCommentItem[]>([]);
  const [likesByMod, setLikesByMod] = useState<Record<string, string[]>>({});
  const [players, setPlayers] = useState<PlayerPresence[]>([]);
  const [supportConfig, setSupportConfig] = useState<CreatorSupportConfig>(DEFAULT_CREATOR_SUPPORT);
  const [userUsedMods, setUserUsedMods] = useState<Record<string, UsedModRecord>>({});
  const [syncedUid, setSyncedUid] = useState<string | null>(null);
  const [guestUsedMods, setGuestUsedMods] = useState<Record<string, UsedModRecord>>(() => {
    try {
      const raw = localStorage.getItem(GUEST_USED_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // First-Login Avatar Frame Reward + Gallery Photo Replacement
  const [frameReward, setFrameReward] = useState<AvatarFrameRewardState | null>(null);
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const awardedFirstLoginUidsRef = useRef<Set<string>>(new Set());

  // Handoffs
  const [chatAttachedMod, setChatAttachedMod] = useState<GtaModItem | null>(null);
  const [focusModId, setFocusModId] = useState<string | null>(null);
  const [initialModCategory, setInitialModCategory] = useState<'all' | 'used' | ModCategory | null>(null);

  const copy = COPY_BY_LANG[settings.language];

  const isOwnerOrAdmin = Boolean(
    (user && user.emailVerified && isSiteAdminEmail(user.email)) || adminProfile
  );
  const activeIdentityKey = user?.uid || (adminProfile ? `admin_${adminProfile.email}` : null);

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const handleResetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setAdminStatus(data);
      })
      .catch(() => {});

    fetch('/api/public-notice')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && 'notice' in data) setPublicNotice(data.notice || null);
      })
      .catch(() => {});

    const unsub = subscribeAuth((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    const unsubToken = subscribeWorkspaceToken((token) => {
      setWorkspaceToken(token);
    });
    return () => {
      unsub();
      unsubToken();
    };
  }, []);

  // Load saved custom gallery photo & cached frame reward when user or web admin changes
  useEffect(() => {
    if (!activeIdentityKey) {
      setCustomPhotoUrl(null);
      setFrameReward(null);
      setSyncedUid(null);
      return;
    }
    try {
      const savedPhoto = localStorage.getItem(getGalleryPhotoStorageKey(activeIdentityKey));
      setCustomPhotoUrl(savedPhoto || null);
    } catch {
      setCustomPhotoUrl(null);
    }
    try {
      const rawReward = localStorage.getItem(getRewardStorageKey(activeIdentityKey));
      if (rawReward) {
        const parsed = JSON.parse(rawReward) as AvatarFrameRewardState;
        if (parsed && Number.isFinite(parsed.firstLoginAtMs)) {
          setFrameReward(parsed);
          return;
        }
      }
      if (!user && adminProfile) {
        const now = Date.now();
        setFrameReward({
          firstLoginAtMs: now,
          gtaFrameExpiresAtMs: now + SEVEN_DAYS_MS,
          activeFrame: '2z4u-prime',
        });
      }
    } catch {
      // ignore local cache read errors
    }
  }, [activeIdentityKey, user, adminProfile]);

  useEffect(() => {
    const unsubMods = subscribeCommunityMods(setCommunityMods, (err) => {
      console.error('Community mods listener error:', err);
    });
    const unsubChat = subscribeGlobalChat(setChatMessages, (err) => {
      console.error('Global chat listener error:', err);
    });
    const unsubComments = subscribeModComments(setModComments, (err) => {
      console.error('Mod comments listener error:', err);
    });
    const unsubLikes = subscribeModLikes(setLikesByMod, (err) => {
      console.error('Mod likes listener error:', err);
    });
    const unsubPlayers = subscribePlayersDirectory(setPlayers, (err) => {
      console.error('Players directory listener error:', err);
    });
    const unsubSupport = subscribeCreatorSupport(setSupportConfig);
    return () => {
      unsubMods();
      unsubChat();
      unsubComments();
      unsubLikes();
      unsubPlayers();
      unsubSupport();
    };
  }, []);

  // Sync user mods + First-Login-Only Avatar Frame Grant
  useEffect(() => {
    if (!authReady || !user) {
      setUserUsedMods({});
      setSyncedUid(null);
      return;
    }
    const uid = user.uid;
    const unsub = subscribeUserUsedMods(
      uid,
      (records) => {
        setUserUsedMods(records);
        setSyncedUid(uid);

        const cloudState = parseRewardNote(records[REWARD_DOC_ID]?.notes);
        if (cloudState) {
          setFrameReward(cloudState);
          try {
            localStorage.setItem(getRewardStorageKey(uid), JSON.stringify(cloudState));
          } catch {
            // ignore
          }
          return;
        }

        let cachedState: AvatarFrameRewardState | null = null;
        try {
          const raw = localStorage.getItem(getRewardStorageKey(uid));
          if (raw) {
            const parsed = JSON.parse(raw) as AvatarFrameRewardState;
            if (parsed && Number.isFinite(parsed.firstLoginAtMs)) {
              cachedState = parsed;
            }
          }
        } catch {
          // ignore
        }

        if (cachedState) {
          setFrameReward(cachedState);
          if (user.emailVerified) {
            setUserUsedMod(uid, REWARD_DOC_ID, true, encodeRewardNote(cachedState)).catch(() => {});
          }
          return;
        }

        if (!awardedFirstLoginUidsRef.current.has(uid)) {
          awardedFirstLoginUidsRef.current.add(uid);
          const now = Date.now();
          const initialReward: AvatarFrameRewardState = {
            firstLoginAtMs: now,
            gtaFrameExpiresAtMs: now + SEVEN_DAYS_MS,
            activeFrame: 'gta-7d',
          };
          setFrameReward(initialReward);
          try {
            localStorage.setItem(getRewardStorageKey(uid), JSON.stringify(initialReward));
          } catch {
            // ignore
          }
          if (user.emailVerified) {
            setUserUsedMod(uid, REWARD_DOC_ID, true, encodeRewardNote(initialReward)).catch(
              (err) => {
                console.error('First-login frame save skipped:', err);
              }
            );
          }
        }
      },
      (err) => {
        console.error('User used mods listener error:', err);
      }
    );
    return unsub;
  }, [authReady, user?.uid, user?.emailVerified]);

  const effectiveActiveFrame: AvatarFrameKind = useMemo(() => {
    if (!activeIdentityKey) return 'none';
    if (!frameReward) return syncedUid === activeIdentityKey ? 'hello-world' : 'gta-7d';
    const is7dStillValid =
      isOwnerOrAdmin || frameReward.gtaFrameExpiresAtMs > Date.now();
    if (frameReward.activeFrame === 'gta-7d') {
      return is7dStillValid ? 'gta-7d' : 'hello-world';
    }
    if (
      frameReward.activeFrame === 'mortaliti' ||
      frameReward.activeFrame === '2z4u-prime' ||
      frameReward.activeFrame === 'hello-world'
    ) {
      return frameReward.activeFrame;
    }
    return 'hello-world';
  }, [activeIdentityKey, frameReward, syncedUid, isOwnerOrAdmin]);

  const effectiveUserPhoto = useMemo(
    () => customPhotoUrl || user?.photoURL || null,
    [customPhotoUrl, user?.photoURL]
  );

  const allMods = useMemo(
    () => [...communityMods, ...CURATED_GTA_SA_MODS],
    [communityMods]
  );

  const activeUsedMap = user ? userUsedMods : guestUsedMods;

  const activeUsedCount = useMemo(
    () =>
      allMods.filter((m) =>
        m.id in activeUsedMap ? activeUsedMap[m.id].enabled : Boolean(m.defaultUsed)
      ).length,
    [allMods, activeUsedMap]
  );

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || !settings.autoPresenceSync) return;
    upsertPlayerPresence({
      user,
      platform: settings.defaultPlatform === 'all' ? 'both' : settings.defaultPlatform,
      activeModCount: activeUsedCount,
    }).catch((err) => {
      console.error('Presence sync skipped:', err);
    });
  }, [authReady, user?.uid, activeUsedCount, settings.defaultPlatform, settings.autoPresenceSync]);

  const handleToggleGuestUsed = (modId: string, nextEnabled: boolean) => {
    setGuestUsedMods((prev) => {
      const next = {
        ...prev,
        [modId]: { modId, enabled: nextEnabled, updatedAtMs: Date.now() },
      };
      try {
        localStorage.setItem(GUEST_USED_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const handleSelectAvatarFrame = (kind: AvatarFrameKind) => {
    if (!activeIdentityKey) return;
    const baseReward: AvatarFrameRewardState = frameReward || {
      firstLoginAtMs: Date.now(),
      gtaFrameExpiresAtMs: Date.now() + SEVEN_DAYS_MS,
      activeFrame: 'gta-7d',
    };
    if (kind === 'gta-7d' && !isOwnerOrAdmin && baseReward.gtaFrameExpiresAtMs <= Date.now()) {
      return;
    }
    const nextState: AvatarFrameRewardState = {
      ...baseReward,
      activeFrame: kind === 'none' ? 'hello-world' : kind,
    };
    setFrameReward(nextState);
    try {
      localStorage.setItem(getRewardStorageKey(activeIdentityKey), JSON.stringify(nextState));
    } catch {
      // ignore
    }
    if (user && user.emailVerified) {
      setUserUsedMod(user.uid, REWARD_DOC_ID, true, encodeRewardNote(nextState)).catch((err) => {
        console.error('Frame preference save skipped:', err);
      });
    }
  };

  const handleUploadGalleryPhoto = (dataUrl: string) => {
    if (!activeIdentityKey) return;
    setCustomPhotoUrl(dataUrl);
    try {
      localStorage.setItem(getGalleryPhotoStorageKey(activeIdentityKey), dataUrl);
    } catch {
      // ignore quota error
    }
  };

  const handleResetGalleryPhoto = () => {
    if (!activeIdentityKey) return;
    setCustomPhotoUrl(null);
    try {
      localStorage.removeItem(getGalleryPhotoStorageKey(activeIdentityKey));
    } catch {
      // ignore
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthNotice(null);
    setIsLoggingIn(true);
    try {
      const { accessToken } = await signInWithGoogle();
      setWorkspaceToken(accessToken);
    } catch (err: any) {
      setAuthNotice(err?.message || 'Sign-in was cancelled or blocked.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleOpenAuthModal = async () => {
    setAuthNotice(null);
    setAuthModalOpen(true);
  };

  const handleAdminAuthenticated = (token: string, profile: AdminProfile) => {
    setAdminToken(token);
    setAdminProfile(profile);
    setAdminStatus({
      envConfigured: adminStatus.envConfigured,
      claimed: true,
      authenticated: true,
      admin: profile,
    });
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken(null);
    setAdminProfile(null);
    setAdminStatus((prev) => ({
      ...prev,
      authenticated: false,
      admin: null,
    }));
  };

  const handleSwitchGoogleAccount = async () => {
    setAuthNotice(null);
    setIsLoggingIn(true);
    try {
      await signOutUser();
      const { accessToken } = await signInWithGoogle();
      setWorkspaceToken(accessToken);
    } catch (err: any) {
      setAuthNotice(err?.message || 'Could not switch Google account.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    if (user) {
      await signOutUser();
    }
    setWorkspaceToken(null);
    await handleAdminLogout();
  };

  return (
    <div
      className={`relative min-h-screen flex flex-col bg-city-grid text-slate-200 overflow-x-hidden ${
        settings.reduceMotion ? 'reduce-motion-manual' : ''
      }`}
    >
      {/* Subtle Non-Black Backdrop Layer with Skyline & CJ Emblem */}
      {settings.showBackdropLogo && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-20 -right-12 opacity-[0.06] scale-[2.6] sm:scale-[3.2] rotate-6">
            <AndreasModLogo size="xl" />
          </div>
          <svg
            viewBox="0 0 1440 240"
            fill="none"
            className="absolute bottom-0 left-0 w-full h-44 opacity-[0.22]"
            preserveAspectRatio="xMidYMax slice"
          >
            <path
              d="M0 240V165H48V125H96V240M115 240V95H180V240M200 240V140H265V240M290 240V70H370V240M395 240V130H455V240M480 240V105H560V240M590 240V55H675V240M705 240V125H785V240M815 240V85H905V240M935 240V145H1015V240M1045 240V90H1135V240M1165 240V120H1245V240M1275 240V75H1360V240M1380 240V135H1440V240"
              fill="#0D121D"
              stroke="#FACC15"
              strokeOpacity="0.16"
              strokeWidth="1.2"
            />
          </svg>
        </div>
      )}

      {/* Strict 3-Zone Top Bar (GTA-Only Navigation) */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#111622]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark + Custom CJ Cartoon Emblem */}
          <button
            type="button"
            onClick={() => setCurrentView(ViewMode.HOME)}
            className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 font-display"
          >
            <AndreasModLogo size="sm" />
            <span>
              <span className="text-yellow-400">Loss Sentos</span>{' '}
              <span className="text-red-500">Andreas</span>
            </span>
          </button>

          {/* Zone 2: 5 Concise Single-line GTA-Only Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setCurrentView(ViewMode.MODS)}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                currentView === ViewMode.MODS
                  ? 'text-yellow-400 border-yellow-400'
                  : 'text-slate-300 border-transparent hover:text-slate-100'
              }`}
            >
              {copy.nav.mods}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView(ViewMode.LOAD_ORDER)}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                currentView === ViewMode.LOAD_ORDER
                  ? 'text-yellow-400 border-yellow-400'
                  : 'text-slate-300 border-transparent hover:text-slate-100'
              }`}
            >
              {copy.nav.loadOrder}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView(ViewMode.GLOBAL_CHAT)}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                currentView === ViewMode.GLOBAL_CHAT
                  ? 'text-yellow-400 border-yellow-400'
                  : 'text-slate-300 border-transparent hover:text-slate-100'
              }`}
            >
              {copy.nav.globalChat}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView(ViewMode.RULES)}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                currentView === ViewMode.RULES
                  ? 'text-yellow-400 border-yellow-400'
                  : 'text-slate-300 border-transparent hover:text-slate-100'
              }`}
            >
              {copy.nav.rules}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView(ViewMode.DONATE)}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                currentView === ViewMode.DONATE
                  ? 'text-red-400 border-red-500'
                  : 'text-slate-300 border-transparent hover:text-red-300'
              }`}
            >
              {copy.nav.donate}
            </button>
          </nav>

          {/* Zone 3: Arrow-Expandable Settings Trigger + Google Account */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-expanded={settingsOpen}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                settingsOpen
                  ? 'bg-yellow-400/15 border-yellow-400/50 text-yellow-300'
                  : 'bg-[#161D2C] hover:bg-white/10 border-white/10 text-slate-200'
              }`}
            >
              <Settings className="w-3.5 h-3.5 text-yellow-400" />
              <span className="hidden sm:inline">{copy.nav.settings}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                  settingsOpen ? 'rotate-180 text-yellow-400' : ''
                }`}
              />
            </button>

            {user || adminProfile ? (
              <div className="flex items-center gap-1.5">
                {user && (
                  <button
                    type="button"
                    onClick={handleSwitchGoogleAccount}
                    title={copy.nav.switchAccount}
                    className="p-2 rounded-lg bg-[#161D2C] hover:bg-white/10 border border-white/10 text-slate-300 hover:text-yellow-300 transition-colors"
                    aria-label={copy.nav.switchAccount}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  title="Sign out"
                  className={`inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg bg-[#161D2C] hover:bg-white/10 border text-xs font-medium text-slate-100 transition-colors whitespace-nowrap shrink-0 ${
                    isOwnerOrAdmin ? 'border-emerald-400/50' : 'border-yellow-400/30'
                  }`}
                >
                  <GlowingAvatar
                    name={
                      user?.displayName ||
                      (adminProfile ? adminProfile.email.split('@')[0] : 'Modder')
                    }
                    photoUrl={effectiveUserPhoto}
                    glow={true}
                    size="xs"
                    frameStyle={settings.frameStyle}
                    frameKind={effectiveActiveFrame}
                    glowIntensity={settings.glowIntensity}
                  />
                  <span className="max-w-[90px] truncate hidden sm:inline">
                    {user?.displayName ||
                      (adminProfile ? adminProfile.email.split('@')[0] : 'Modder')}
                  </span>
                  {isOwnerOrAdmin && <VerifiedOwnerBadge size="xs" />}
                  <LogOut className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleOpenAuthModal}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white text-slate-950 hover:bg-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span className="hidden sm:inline">{copy.nav.signInGoogle}</span>
                <span className="sm:hidden">Login</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Bar */}
      <div className="relative z-20 md:hidden border-b border-white/10 bg-[#151B29] px-4 py-2 flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setCurrentView(ViewMode.HOME)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
            currentView === ViewMode.HOME ? 'bg-yellow-400/15 text-yellow-300' : 'text-slate-300'
          }`}
        >
          {copy.nav.overview}
        </button>
        <button
          type="button"
          onClick={() => setCurrentView(ViewMode.MODS)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
            currentView === ViewMode.MODS ? 'bg-yellow-400/15 text-yellow-300' : 'text-slate-300'
          }`}
        >
          {copy.nav.mods}
        </button>
        <button
          type="button"
          onClick={() => setCurrentView(ViewMode.LOAD_ORDER)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
            currentView === ViewMode.LOAD_ORDER ? 'bg-yellow-400/15 text-yellow-300' : 'text-slate-300'
          }`}
        >
          {copy.nav.loadOrder}
        </button>
        <button
          type="button"
          onClick={() => setCurrentView(ViewMode.GLOBAL_CHAT)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
            currentView === ViewMode.GLOBAL_CHAT ? 'bg-yellow-400/15 text-yellow-300' : 'text-slate-300'
          }`}
        >
          {copy.nav.globalChat}
        </button>
        <button
          type="button"
          onClick={() => setCurrentView(ViewMode.RULES)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
            currentView === ViewMode.RULES ? 'bg-yellow-400/15 text-yellow-300' : 'text-slate-300'
          }`}
        >
          {copy.nav.rules}
        </button>
        <button
          type="button"
          onClick={() => setCurrentView(ViewMode.DONATE)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
            currentView === ViewMode.DONATE ? 'bg-red-500/20 text-red-300' : 'text-slate-300'
          }`}
        >
          {copy.nav.donate}
        </button>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 text-yellow-300 bg-yellow-400/10"
        >
          <span>{copy.nav.settings}</span>
          <ChevronDown className="w-3 h-3" />
        </button>
      </div>

      {authNotice && (
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-4">
          <div className="p-3 rounded-lg bg-red-950/50 border border-red-500/30 text-xs text-red-200 flex items-center justify-between">
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              className="text-red-300 hover:text-white font-medium ml-4"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {currentView === ViewMode.HOME && (
          <Home
            onNavigate={setCurrentView}
            onOpenSettings={() => setSettingsOpen(true)}
            mods={allMods}
            usedMods={activeUsedMap}
            totalChatCount={chatMessages.length}
            user={user}
            isOwnerOrAdmin={isOwnerOrAdmin}
            adminEmail={adminProfile?.email || user?.email || null}
            publicNotice={publicNotice}
            effectivePhotoUrl={effectiveUserPhoto}
            customPhotoUrl={customPhotoUrl}
            onRequireAuth={handleOpenAuthModal}
            supportConfig={supportConfig}
            frameStyle={settings.frameStyle}
            glowIntensity={settings.glowIntensity}
            showFrameCaption={settings.showFrameCaption}
            frameReward={frameReward}
            activeFrame={effectiveActiveFrame}
            onSelectFrame={handleSelectAvatarFrame}
            onUploadGalleryPhoto={handleUploadGalleryPhoto}
            onResetGalleryPhoto={handleResetGalleryPhoto}
            copy={copy}
            language={settings.language}
            onToggleLanguage={() =>
              handleUpdateSettings({ language: settings.language === 'id' ? 'en' : 'id' })
            }
          />
        )}

        {currentView === ViewMode.MODS && (
          <ModCatalog
            mods={allMods}
            usedMods={activeUsedMap}
            onToggleGuestUsed={handleToggleGuestUsed}
            likesByMod={likesByMod}
            comments={modComments}
            user={user}
            isOwnerOrAdmin={isOwnerOrAdmin}
            onRequireAuth={handleOpenAuthModal}
            onDiscussModInChat={(mod) => {
              setChatAttachedMod(mod);
              setCurrentView(ViewMode.GLOBAL_CHAT);
            }}
            initialFocusModId={focusModId}
            onClearFocusModId={() => setFocusModId(null)}
            initialCategoryFilter={initialModCategory}
            onClearInitialCategoryFilter={() => setInitialModCategory(null)}
            defaultPlatform={settings.defaultPlatform}
            defaultGame={settings.defaultGame}
            copy={copy}
          />
        )}

        {currentView === ViewMode.LOAD_ORDER && (
          <LoadOrderBlueprint onNavigate={setCurrentView} copy={copy} />
        )}

        {currentView === ViewMode.GLOBAL_CHAT && (
          <GlobalChat
            messages={chatMessages}
            mods={allMods}
            players={players}
            activeModCount={activeUsedCount}
            user={user}
            isOwnerOrAdmin={isOwnerOrAdmin}
            workspaceToken={workspaceToken}
            isConnectingGoogle={isLoggingIn}
            onRequireAuth={handleOpenAuthModal}
            onSwitchAccount={handleSwitchGoogleAccount}
            initialAttachedMod={chatAttachedMod}
            onClearInitialAttachedMod={() => setChatAttachedMod(null)}
            onOpenModsView={() => setCurrentView(ViewMode.MODS)}
            frameStyle={settings.frameStyle}
            glowIntensity={settings.glowIntensity}
            userActiveFrame={effectiveActiveFrame}
            userCustomPhotoUrl={customPhotoUrl}
            copy={copy}
          />
        )}

        {currentView === ViewMode.RULES && (
          <RulesView onNavigate={setCurrentView} copy={copy} />
        )}

        {currentView === ViewMode.DONATE && (
          <DonateView
            supportConfig={supportConfig}
            user={user}
            isOwnerOrAdmin={isOwnerOrAdmin}
            onConnectGoogle={handleGoogleSignIn}
            copy={copy}
          />
        )}
      </main>

      <footer className="relative z-10 border-t border-white/10 py-6 mt-auto bg-[#111622]/75">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <span>
            <span className="text-yellow-400 font-semibold">Loss Sentos Andreas</span> · {copy.footerSuffix}
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setCurrentView(ViewMode.MODS)}
              className="hover:text-yellow-300 transition-colors"
            >
              {copy.nav.mods}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView(ViewMode.LOAD_ORDER)}
              className="hover:text-yellow-300 transition-colors"
            >
              {copy.nav.loadOrder}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView(ViewMode.GLOBAL_CHAT)}
              className="hover:text-yellow-300 transition-colors"
            >
              {copy.nav.globalChat}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView(ViewMode.RULES)}
              className="hover:text-yellow-300 transition-colors"
            >
              {copy.nav.rules}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView(ViewMode.DONATE)}
              className="hover:text-red-400 transition-colors"
            >
              {copy.nav.donate}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="hover:text-yellow-300 transition-colors inline-flex items-center gap-1"
            >
              <span>{copy.nav.settings}</span>
              <ChevronDown className="w-3 h-3" />
            </button>
          </div>
        </div>
      </footer>

      <SettingsDrawer
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onResetSettings={handleResetSettings}
        copy={copy}
        user={user}
        isOwnerOrAdmin={isOwnerOrAdmin}
        adminToken={adminToken}
        adminProfile={adminProfile}
        adminStatus={adminStatus}
        onAdminAuthenticated={handleAdminAuthenticated}
        onAdminLogout={handleAdminLogout}
        publicNotice={publicNotice}
        onNoticeUpdated={setPublicNotice}
        effectivePhotoUrl={effectiveUserPhoto}
        customPhotoUrl={customPhotoUrl}
        frameReward={frameReward}
        activeFrame={effectiveActiveFrame}
        onSelectFrame={handleSelectAvatarFrame}
        onUploadGalleryPhoto={handleUploadGalleryPhoto}
        onResetGalleryPhoto={handleResetGalleryPhoto}
        onRequireAuth={handleOpenAuthModal}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onGoogleSignIn={handleGoogleSignIn}
        isConnectingGoogle={isLoggingIn}
        adminStatus={adminStatus}
        onAdminAuthenticated={handleAdminAuthenticated}
        copy={copy}
      />
    </div>
  );
};

export default App;
