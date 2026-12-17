/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Search,
  Plus,
  Check,
  Heart,
  MessageSquare,
  FolderOpen,
  X,
  ExternalLink,
  Copy,
  Trash2,
  Layers,
  Download,
  Monitor,
  Smartphone,
} from 'lucide-react';
import {
  GtaGameTitle,
  GtaModItem,
  ModCategory,
  ModCommentItem,
  ModPlatform,
  UsedModRecord,
} from '../types';
import {
  addModComment,
  createCommunityMod,
  deleteCommunityMod,
  deleteModComment,
  setUserUsedMod,
  toggleModLike,
} from '../services/firebase';
import ModGameBadgeSvg from './ModGameBadgeSvg';
import { AppCopy } from '../services/i18n';
import VerifiedOwnerBadge from './VerifiedOwnerBadge';

interface ModCatalogProps {
  mods: GtaModItem[];
  usedMods: Record<string, UsedModRecord>;
  onToggleGuestUsed: (modId: string, nextEnabled: boolean) => void;
  likesByMod: Record<string, string[]>;
  comments: ModCommentItem[];
  user: User | null;
  isOwnerOrAdmin?: boolean;
  onRequireAuth: () => void;
  onDiscussModInChat: (mod: GtaModItem) => void;
  initialFocusModId?: string | null;
  onClearFocusModId?: () => void;
  initialCategoryFilter?: 'all' | 'used' | ModCategory | null;
  onClearInitialCategoryFilter?: () => void;
  defaultPlatform?: 'all' | ModPlatform;
  defaultGame?: 'all' | GtaGameTitle;
  copy: AppCopy;
}

const GAME_FILTERS: { id: 'all' | GtaGameTitle; label: string }[] = [
  { id: 'all', label: 'All GTA' },
  { id: 'gtasa', label: 'GTA San Andreas' },
  { id: 'gtav', label: 'GTA V' },
  { id: 'gtaiv', label: 'GTA IV' },
  { id: 'gtavc', label: 'GTA Vice City' },
];

const GAME_LABELS: Record<GtaGameTitle, string> = {
  gtasa: 'GTA San Andreas',
  gtav: 'GTA V',
  gtaiv: 'GTA IV',
  gtavc: 'GTA Vice City',
};

const CATEGORY_TABS: { id: 'all' | 'used' | ModCategory; label: string }[] = [
  { id: 'all', label: 'All Mods' },
  { id: 'used', label: 'My Used Mods' },
  { id: 'core', label: 'Core & ASI/AML' },
  { id: 'graphics', label: 'Graphics & Weather' },
  { id: 'vehicles', label: 'Vehicles' },
  { id: 'maps', label: 'Maps & Textures' },
  { id: 'scripts', label: 'Scripts & CLEO' },
];

const PLATFORM_FILTERS: { id: 'all' | ModPlatform; label: string }[] = [
  { id: 'all', label: 'All Platforms' },
  { id: 'pc', label: 'PC Desktop' },
  { id: 'android', label: 'Android Mobile' },
];

const CATEGORY_LABELS: Record<ModCategory, string> = {
  core: 'Core & ASI/AML',
  graphics: 'Graphics & Weather',
  vehicles: 'Vehicles',
  maps: 'Maps & Textures',
  scripts: 'Scripts & CLEO',
};

const PLATFORM_LABELS: Record<ModPlatform, string> = {
  pc: 'PC Desktop',
  android: 'Android Mobile',
  both: 'PC & Android',
};

const ModCatalog: React.FC<ModCatalogProps> = ({
  mods,
  usedMods,
  onToggleGuestUsed,
  likesByMod,
  comments,
  user,
  isOwnerOrAdmin = false,
  onRequireAuth,
  onDiscussModInChat,
  initialFocusModId,
  onClearFocusModId,
  initialCategoryFilter,
  onClearInitialCategoryFilter,
  defaultPlatform = 'all',
  defaultGame = 'all',
  copy,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [gameFilter, setGameFilter] = useState<'all' | GtaGameTitle>(defaultGame);
  const [activeTab, setActiveTab] = useState<'all' | 'used' | ModCategory>('all');
  const [platformFilter, setPlatformFilter] = useState<'all' | ModPlatform>(
    defaultPlatform === 'both' ? 'all' : defaultPlatform
  );
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'name'>('popular');
  const [selectedMod, setSelectedMod] = useState<GtaModItem | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newGame, setNewGame] = useState<GtaGameTitle>('gtasa');
  const [newCategory, setNewCategory] = useState<ModCategory>('scripts');
  const [newPlatform, setNewPlatform] = useState<ModPlatform>('pc');
  const [newVersion, setNewVersion] = useState('v1.0');
  const [newSize, setNewSize] = useState('4.2 MB');
  const [newInstallPath, setNewInstallPath] = useState('modloader/MyMod/');
  const [newDeps, setNewDeps] = useState('ASI Loader, ModLoader 0.3.7');
  const [newSummary, setNewSummary] = useState('');
  const [newConfig, setNewConfig] = useState('');
  const [newDownloadUrl, setNewDownloadUrl] = useState('');
  const [submittingMod, setSubmittingMod] = useState(false);

  React.useEffect(() => {
    if (!initialFocusModId) return;
    const match = mods.find((m) => m.id === initialFocusModId);
    if (match) {
      setSelectedMod(match);
    }
    if (onClearFocusModId) onClearFocusModId();
  }, [initialFocusModId, mods, onClearFocusModId]);

  React.useEffect(() => {
    if (!initialCategoryFilter) return;
    setActiveTab(initialCategoryFilter);
    if (onClearInitialCategoryFilter) onClearInitialCategoryFilter();
  }, [initialCategoryFilter, onClearInitialCategoryFilter]);

  React.useEffect(() => {
    setPlatformFilter(defaultPlatform === 'both' ? 'all' : defaultPlatform);
  }, [defaultPlatform]);

  React.useEffect(() => {
    setGameFilter(defaultGame);
  }, [defaultGame]);

  const isModUsed = (mod: GtaModItem): boolean => {
    if (mod.id in usedMods) {
      return usedMods[mod.id].enabled;
    }
    return Boolean(mod.defaultUsed);
  };

  const getLikeCount = (modId: string): number => (likesByMod[modId] || []).length;
  const isModLikedByUser = (modId: string): boolean =>
    Boolean(user && (likesByMod[modId] || []).includes(user.uid));

  const filteredMods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = mods.filter((mod) => {
      if (gameFilter !== 'all' && mod.gameTitle !== gameFilter) return false;
      if (activeTab === 'used' && !isModUsed(mod)) return false;
      if (activeTab !== 'all' && activeTab !== 'used' && mod.category !== activeTab) return false;
      if (platformFilter === 'pc' && mod.platform === 'android') return false;
      if (platformFilter === 'android' && mod.platform === 'pc') return false;
      if (!q) return true;
      return (
        mod.title.toLowerCase().includes(q) ||
        GAME_LABELS[mod.gameTitle].toLowerCase().includes(q) ||
        mod.authorName.toLowerCase().includes(q) ||
        mod.summary.toLowerCase().includes(q) ||
        mod.installPath.toLowerCase().includes(q) ||
        mod.dependencies.some((d) => d.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.title.localeCompare(b.title);
      if (sortBy === 'newest') return b.createdAtMs - a.createdAtMs;
      const diff = getLikeCount(b.id) - getLikeCount(a.id);
      return diff !== 0 ? diff : b.createdAtMs - a.createdAtMs;
    });
  }, [mods, searchQuery, gameFilter, activeTab, platformFilter, sortBy, usedMods, likesByMod]);

  const handleToggleUsed = async (mod: GtaModItem) => {
    const nextEnabled = !isModUsed(mod);
    if (!user) {
      onToggleGuestUsed(mod.id, nextEnabled);
      return;
    }
    try {
      await setUserUsedMod(user.uid, mod.id, nextEnabled);
    } catch (err: any) {
      setActionError(err?.message || 'Unable to update your modpack status.');
    }
  };

  const handleToggleLike = async (mod: GtaModItem) => {
    if (!user) {
      onRequireAuth();
      return;
    }
    try {
      await toggleModLike(mod.id, isModLikedByUser(mod.id), user);
    } catch (err: any) {
      setActionError(err?.message || 'Unable to update upvote.');
    }
  };

  const handleCopySnippet = (id: string, snippet: string) => {
    navigator.clipboard.writeText(snippet);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleExportUsedList = () => {
    const activeList = mods.filter((m) => isModUsed(m));
    const lines = [
      '=== Loss Sentos Andreas — Active Multi-GTA Modpack ===',
      `Exported: ${new Date().toLocaleString()}`,
      `Total Active Mods: ${activeList.length}`,
      '',
      ...activeList.map(
        (m, idx) =>
          `${idx + 1}. [${GAME_LABELS[m.gameTitle]}] ${m.title} (${m.version}) [${PLATFORM_LABELS[m.platform]}]\n   Path: ${m.installPath}`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'loss-sentos-andreas-pack.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMod) return;
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      await addModComment(selectedMod.id, commentText, user);
      setCommentText('');
    } catch (err: any) {
      setActionError(err?.message || 'Could not post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleCreateMod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireAuth();
      return;
    }
    if (newTitle.trim().length < 2 || newSummary.trim().length < 10) {
      setActionError('Please provide a mod title (min 2 chars) and summary (min 10 chars).');
      return;
    }
    setSubmittingMod(true);
    setActionError(null);
    try {
      const deps = newDeps
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await createCommunityMod(
        {
          title: newTitle,
          gameTitle: newGame,
          category: newCategory,
          platform: newPlatform,
          version: newVersion,
          sizeLabel: newSize,
          installPath: newInstallPath,
          dependencies: deps,
          summary: newSummary,
          configSnippet: newConfig,
          downloadUrl: newDownloadUrl,
        },
        user
      );
      setShowSubmitModal(false);
      setNewTitle('');
      setNewSummary('');
      setNewConfig('');
      setNewDownloadUrl('');
    } catch (err: any) {
      setActionError(err?.message || 'Could not publish mod.');
    } finally {
      setSubmittingMod(false);
    }
  };

  const selectedModComments = useMemo(() => {
    if (!selectedMod) return [];
    return comments.filter((c) => c.modId === selectedMod.id);
  }, [comments, selectedMod]);

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono text-red-400">{copy.mods.kicker}</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-yellow-400">
            {copy.mods.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-300">
            {copy.mods.desc}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportUsedList}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#12151C] hover:bg-white/10 border border-white/10 text-slate-200 font-medium text-sm transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 text-yellow-400" />
            {copy.mods.exportPack}
          </button>
          <button
            type="button"
            onClick={() => (user ? setShowSubmitModal(true) : onRequireAuth())}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-yellow-400 text-slate-950 font-semibold text-sm hover:bg-yellow-300 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            {copy.mods.submitMod}
          </button>
        </div>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-lg bg-red-950/40 border border-red-500/30 text-sm text-red-200 flex items-center justify-between gap-4">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-red-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Multi-GTA Game Selector + Search + Platform + Category */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {GAME_FILTERS.map((gf) => {
            const active = gameFilter === gf.id;
            return (
              <button
                key={gf.id}
                type="button"
                onClick={() => setGameFilter(gf.id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-red-600 text-white border border-red-500'
                    : 'bg-[#12151C] text-slate-300 border border-white/10 hover:text-yellow-300 hover:border-yellow-400/30'
                }`}
              >
                {gf.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.mods.searchPlaceholder}
              className="w-full bg-[#12151C] border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-yellow-400/70"
            />
          </div>

          <div className="inline-flex items-center p-1 rounded-lg bg-[#12151C] border border-white/10 shrink-0">
            {PLATFORM_FILTERS.map((pf) => (
              <button
                key={pf.id}
                type="button"
                onClick={() => setPlatformFilter(pf.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                  platformFilter === pf.id
                    ? 'bg-yellow-400/15 text-yellow-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {pf.id === 'pc' && <Monitor className="w-3.5 h-3.5" />}
                {pf.id === 'android' && <Smartphone className="w-3.5 h-3.5" />}
                <span>{pf.label}</span>
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'popular' | 'newest' | 'name')}
            className="bg-[#12151C] border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-yellow-400/70 cursor-pointer shrink-0"
          >
            <option value="popular">{copy.mods.sortPopular}</option>
            <option value="newest">{copy.mods.sortNewest}</option>
            <option value="name">{copy.mods.sortName}</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORY_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-yellow-400/15 text-yellow-300 border border-yellow-400/40'
                    : 'bg-[#12151C] text-slate-400 border border-white/10 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mod Grid */}
      {filteredMods.length === 0 ? (
        <div className="bg-[#12151C] border border-white/10 rounded-xl p-12 text-center space-y-3">
          <Layers className="w-8 h-8 text-slate-500 mx-auto" />
          <h3 className="text-base font-semibold text-slate-200">{copy.mods.emptyTitle}</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            {copy.mods.emptyDesc}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setGameFilter('all');
              setActiveTab('all');
              setPlatformFilter('all');
            }}
            className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-sm text-slate-200 transition-colors"
          >
            {copy.mods.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMods.map((mod) => {
            const used = isModUsed(mod);
            const liked = isModLikedByUser(mod.id);
            const likesCount = getLikeCount(mod.id);
            const commentCount = comments.filter((c) => c.modId === mod.id).length;

            const cardBody = (
              <>
                {/* Clean Custom SVG Game & Category Emblem Header (Zero AI Photos) */}
                <button
                  type="button"
                  onClick={() => setSelectedMod(mod)}
                  className="text-left block w-full relative aspect-[16/9] border-b border-white/10 overflow-hidden"
                >
                  <ModGameBadgeSvg
                    gameTitle={mod.gameTitle}
                    category={mod.category}
                    platform={mod.platform}
                    version={mod.version}
                    installPath={mod.installPath}
                  />
                  {used && (
                    <span className="absolute top-3 right-3 text-[11px] font-medium text-yellow-300 bg-[#090A0F]/90 px-2.5 py-1 rounded-md border border-yellow-400/35 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      In My Pack
                    </span>
                  )}
                </button>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-mono truncate">
                      <span className="text-red-400 font-semibold">{GAME_LABELS[mod.gameTitle]}</span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="text-yellow-400">{PLATFORM_LABELS[mod.platform]}</span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="text-slate-400 tabular-nums">{mod.sizeLabel}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedMod(mod)}
                      className="text-left block w-full"
                    >
                      <h3 className="text-lg font-bold text-slate-100 hover:text-yellow-300 transition-colors leading-snug">
                        {mod.title}
                      </h3>
                    </button>

                    <p className="text-xs text-slate-400 flex items-center gap-1.5 flex-wrap">
                      <span>{CATEGORY_LABELS[mod.category]} · by</span>
                      <span className="text-slate-200 inline-flex items-center gap-1">
                        {mod.authorName}
                        {user && mod.authorUid === user.uid && isOwnerOrAdmin && (
                          <VerifiedOwnerBadge size="xs" />
                        )}
                      </span>
                    </p>

                    <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed pt-1">
                      {mod.summary}
                    </p>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleLike(mod)}
                        className={`inline-flex items-center gap-1.5 text-xs font-mono tabular-nums transition-colors ${
                          liked ? 'text-red-400' : 'text-slate-400 hover:text-slate-200'
                        }`}
                        title="Upvote mod"
                      >
                        <Heart className={`w-4 h-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
                        <span>{likesCount}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedMod(mod)}
                        className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-400 hover:text-slate-200 transition-colors"
                        title="View comments"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>{commentCount}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleUsed(mod)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          used
                            ? 'bg-yellow-400/15 text-yellow-300 border border-yellow-400/35 hover:bg-yellow-400/25'
                            : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {used ? copy.mods.usedInPack : copy.mods.markAsUsed}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedMod(mod)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors whitespace-nowrap shrink-0"
                      >
                        {copy.mods.details}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            );

            return (
              <article
                key={mod.id}
                className="bg-[#151B29] border border-white/10 hover:border-yellow-400/35 rounded-xl overflow-hidden flex flex-col transition-colors"
              >
                {cardBody}
              </article>
            );
          })}
        </div>
      )}

      {/* Mod Detail Modal */}
      {selectedMod && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedMod(null)}
        >
          <div
            className="bg-[#12151C] border border-white/15 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 sticky top-0 bg-[#12151C] z-10">
              <div className="min-w-0 pr-4">
                <div className="text-xs font-mono flex items-center gap-2 flex-wrap">
                  <span className="text-red-400 font-semibold">{GAME_LABELS[selectedMod.gameTitle]}</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-yellow-400">{PLATFORM_LABELS[selectedMod.platform]}</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-slate-400 tabular-nums">{selectedMod.version}</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-slate-400 tabular-nums">{selectedMod.sizeLabel}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-100 truncate">{selectedMod.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMod(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="rounded-lg overflow-hidden border border-white/10 aspect-[16/7]">
                <ModGameBadgeSvg
                  gameTitle={selectedMod.gameTitle}
                  category={selectedMod.category}
                  platform={selectedMod.platform}
                  version={selectedMod.version}
                  installPath={selectedMod.installPath}
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm text-slate-300 leading-relaxed">{selectedMod.summary}</p>
                <p className="text-xs text-slate-400">
                  Author: <span className="text-slate-200">{selectedMod.authorName}</span> · Target Build:{' '}
                  <span className="font-mono text-slate-200">{selectedMod.compatibleBuild}</span>
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div className="space-y-1">
                  <div className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                    <FolderOpen className="w-3.5 h-3.5 text-yellow-400" />
                    Install Directory
                  </div>
                  <p className="text-xs font-mono text-slate-200 bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 break-all">
                    {selectedMod.installPath}
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-medium text-slate-400">Required Dependencies</div>
                  <p className="text-xs font-mono text-slate-200 bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2">
                    {selectedMod.dependencies.length > 0
                      ? selectedMod.dependencies.join(' · ')
                      : 'None (Standalone)'}
                  </p>
                </div>
              </div>

              {selectedMod.configSnippet && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">Recommended Config</span>
                    <button
                      type="button"
                      onClick={() => handleCopySnippet(selectedMod.id, selectedMod.configSnippet!)}
                      className="inline-flex items-center gap-1.5 text-xs text-yellow-300 hover:text-yellow-200 font-mono"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedId === selectedMod.id ? 'Copied' : 'Copy INI'}
                    </button>
                  </div>
                  <pre className="bg-[#090A0F] border border-white/10 rounded-lg p-3.5 text-xs font-mono text-slate-300 overflow-x-auto">
                    {selectedMod.configSnippet}
                  </pre>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => handleToggleUsed(selectedMod)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-2 ${
                    isModUsed(selectedMod)
                      ? 'bg-yellow-400/15 text-yellow-300 border border-yellow-400/35'
                      : 'bg-yellow-400 text-slate-950 hover:bg-yellow-300 font-semibold'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  {isModUsed(selectedMod) ? 'Active in My Pack' : 'Add to My Used Mods'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const m = selectedMod;
                    setSelectedMod(null);
                    onDiscussModInChat(m);
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors inline-flex items-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-red-400" />
                  Discuss in Global Chat
                </button>

                {selectedMod.downloadUrl && /^https?:\/\//i.test(selectedMod.downloadUrl) && (
                  <a
                    href={selectedMod.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors inline-flex items-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Source Link
                  </a>
                )}

                {selectedMod.isCommunity &&
                  user &&
                  (selectedMod.authorUid === user.uid || isOwnerOrAdmin) && (
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteCommunityMod(selectedMod.id);
                      setSelectedMod(null);
                    }}
                    className="ml-auto px-3 py-2 rounded-lg text-xs font-medium text-red-300 hover:bg-red-500/15 border border-red-500/20 transition-colors inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
              </div>

              {/* Comments Section */}
              <div className="pt-4 border-t border-white/10 space-y-4">
                <h4 className="text-sm font-semibold text-slate-200">
                  Community Notes ({selectedModComments.length})
                </h4>

                <form onSubmit={handlePostComment} className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    maxLength={500}
                    placeholder={
                      user
                        ? 'Bagikan tips atau laporan kompatibilitas...'
                        : 'Sign in with Google untuk menulis komentar...'
                    }
                    className="flex-1 bg-[#090A0F] border border-white/10 rounded-lg px-3.5 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-yellow-400/70"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment || (Boolean(user) && !commentText.trim())}
                    className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-sm font-medium text-slate-100 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
                  >
                    {user ? 'Post' : 'Sign In'}
                  </button>
                </form>

                {selectedModComments.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada catatan. Jadilah yang pertama memberi ulasan mod ini.
                  </p>
                ) : (
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                    {selectedModComments.map((c) => (
                      <div
                        key={c.id}
                        className="p-3 rounded-lg bg-[#090A0F] border border-white/5 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <span className="font-medium text-slate-200 inline-flex items-center gap-1">
                              {c.authorName}
                              {user && c.authorUid === user.uid && isOwnerOrAdmin && (
                                <VerifiedOwnerBadge size="xs" />
                              )}
                            </span>
                            <span>·</span>
                            <span className="font-mono tabular-nums">
                              {new Date(c.createdAtMs).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-slate-300 break-words">{c.text}</p>
                        </div>
                        {user && (c.authorUid === user.uid || isOwnerOrAdmin) && (
                          <button
                            type="button"
                            onClick={() => deleteModComment(c.id)}
                            className="p-1 text-slate-500 hover:text-red-300 shrink-0"
                            title="Delete comment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Submit Mod Modal */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowSubmitModal(false)}
        >
          <div
            className="bg-[#12151C] border border-white/15 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h3 className="text-lg font-bold text-yellow-400">Publish GTA Mod</h3>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMod} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">GTA Game</label>
                  <select
                    value={newGame}
                    onChange={(e) => setNewGame(e.target.value as GtaGameTitle)}
                    className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-yellow-400/70"
                  >
                    <option value="gtasa">GTA San Andreas</option>
                    <option value="gtav">GTA V</option>
                    <option value="gtaiv">GTA IV</option>
                    <option value="gtavc">GTA Vice City</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Mod Name</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. VehFuncs v2.3.5"
                    className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-yellow-400/70"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Platform</label>
                  <select
                    value={newPlatform}
                    onChange={(e) => setNewPlatform(e.target.value as ModPlatform)}
                    className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-yellow-400/70"
                  >
                    <option value="pc">PC Desktop</option>
                    <option value="android">Android Mobile</option>
                    <option value="both">PC & Android</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ModCategory)}
                    className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-yellow-400/70"
                  >
                    <option value="core">Core & ASI/AML</option>
                    <option value="graphics">Graphics & Weather</option>
                    <option value="vehicles">Vehicles</option>
                    <option value="maps">Maps & Textures</option>
                    <option value="scripts">Scripts & CLEO</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Version</label>
                  <input
                    type="text"
                    required
                    maxLength={32}
                    value={newVersion}
                    onChange={(e) => setNewVersion(e.target.value)}
                    className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-slate-200 focus:outline-none focus:border-yellow-400/70"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">File Size</label>
                  <input
                    type="text"
                    required
                    maxLength={24}
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                    className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-slate-200 focus:outline-none focus:border-yellow-400/70"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Install Folder</label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={newInstallPath}
                    onChange={(e) => setNewInstallPath(e.target.value)}
                    className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-slate-200 focus:outline-none focus:border-yellow-400/70"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">
                  Dependencies (comma-separated)
                </label>
                <input
                  type="text"
                  value={newDeps}
                  onChange={(e) => setNewDeps(e.target.value)}
                  placeholder="ASI Loader, ModLoader 0.3.7"
                  className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-yellow-400/70"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Description</label>
                <textarea
                  required
                  rows={3}
                  maxLength={1200}
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Jelaskan fitur mod, versi GTA yang didukung, dan cara install..."
                  className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-yellow-400/70"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">
                  INI / Config Example (optional)
                </label>
                <textarea
                  rows={2}
                  maxLength={1200}
                  value={newConfig}
                  onChange={(e) => setNewConfig(e.target.value)}
                  placeholder="[Settings]&#10;Enabled=1"
                  className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-yellow-400/70"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">
                  Release URL (optional, https://)
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={newDownloadUrl}
                  onChange={(e) => setNewDownloadUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-slate-200 focus:outline-none focus:border-yellow-400/70"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-300 hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingMod}
                  className="px-5 py-2 rounded-lg text-sm font-semibold bg-yellow-400 text-slate-950 hover:bg-yellow-300 disabled:opacity-50 transition-colors"
                >
                  {submittingMod ? 'Publishing...' : 'Publish Mod'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModCatalog;
