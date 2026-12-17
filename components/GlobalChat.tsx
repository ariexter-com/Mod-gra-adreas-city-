/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useRef, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Send,
  Hash,
  Trash2,
  Package,
  X,
  MessageSquare,
  Users,
  RefreshCw,
} from 'lucide-react';
import {
  AvatarFrameKind,
  ChatChannel,
  GlobalChatMessage,
  GlowIntensity,
  GtaModItem,
  ModPlatform,
  MovingFrameStyle,
  PlayerPresence,
} from '../types';
import {
  deleteGlobalChatMessage,
  sendGlobalChatMessage,
  upsertPlayerPresence,
} from '../services/firebase';
import { AppCopy } from '../services/i18n';
import WorkspacePanel from './WorkspacePanel';
import GlowingAvatar from './GlowingAvatar';
import VerifiedOwnerBadge from './VerifiedOwnerBadge';

interface GlobalChatProps {
  messages: GlobalChatMessage[];
  mods: GtaModItem[];
  players: PlayerPresence[];
  activeModCount: number;
  user: User | null;
  isOwnerOrAdmin?: boolean;
  workspaceToken: string | null;
  isConnectingGoogle?: boolean;
  onRequireAuth: () => Promise<void>;
  onSwitchAccount: () => Promise<void>;
  initialAttachedMod?: GtaModItem | null;
  onClearInitialAttachedMod?: () => void;
  onOpenModsView: () => void;
  frameStyle?: MovingFrameStyle;
  glowIntensity?: GlowIntensity;
  userActiveFrame?: AvatarFrameKind;
  userCustomPhotoUrl?: string | null;
  copy: AppCopy;
}

const CHANNELS: { id: ChatChannel; label: string; description: string }[] = [
  {
    id: 'general',
    label: 'General Modding',
    description: 'Diskusi terbuka mod GTA SA, GTA V, GTA IV & Vice City antara sesama pemain.',
  },
  {
    id: 'load-order',
    label: 'Crash & Load Order',
    description: 'Bantu sesama player mengatasi crash opcode, batas memori, dan urutan mod.',
  },
  {
    id: 'showcase',
    label: 'Mod Showcase',
    description: 'Pamerkan pack mobil, settingan ENB/VisualV, atau modpack favorit kamu.',
  },
  {
    id: 'cleo',
    label: 'CLEO & Scripts',
    description: 'Diskusi script CLEO 4.4 / Android .csa/.csi, ScriptHookV, dan ASI plugin.',
  },
];

const PLATFORM_NAMES: Record<ModPlatform, string> = {
  pc: 'PC Desktop',
  android: 'Android Mobile',
  both: 'PC & Mobile',
};

const GlobalChat: React.FC<GlobalChatProps> = ({
  messages,
  mods,
  players,
  activeModCount,
  user,
  isOwnerOrAdmin = false,
  workspaceToken,
  isConnectingGoogle,
  onRequireAuth,
  onSwitchAccount,
  initialAttachedMod,
  onClearInitialAttachedMod,
  onOpenModsView,
  frameStyle = 'gold-crimson',
  glowIntensity = 'soft',
  userActiveFrame = 'gta-7d',
  userCustomPhotoUrl = null,
  copy,
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'workspace'>('chat');
  const [activeChannel, setActiveChannel] = useState<ChatChannel>('general');
  const [draft, setDraft] = useState('');
  const [attachedModId, setAttachedModId] = useState<string>('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [myPlatform, setMyPlatform] = useState<ModPlatform>('pc');
  const [myStatusNote, setMyStatusNote] = useState('');
  const [savingPresence, setSavingPresence] = useState(false);
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialAttachedMod) {
      setAttachedModId(initialAttachedMod.id);
      if (onClearInitialAttachedMod) onClearInitialAttachedMod();
    }
  }, [initialAttachedMod, onClearInitialAttachedMod]);

  const channelMessages = useMemo(
    () => messages.filter((m) => m.channel === activeChannel),
    [messages, activeChannel]
  );

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMessages.length, activeChannel]);

  const attachedMod = useMemo(
    () => mods.find((m) => m.id === attachedModId) || null,
    [mods, attachedModId]
  );

  const playerLookup = useMemo(() => {
    const map: Record<string, PlayerPresence> = {};
    players.forEach((p) => {
      map[p.uid] = p;
    });
    return map;
  }, [players]);

  const currentChannelMeta = CHANNELS.find((c) => c.id === activeChannel) || CHANNELS[0];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await onRequireAuth();
      return;
    }
    if (!draft.trim()) return;
    setSending(true);
    setErrorMsg(null);
    try {
      await sendGlobalChatMessage({
        channel: activeChannel,
        text: draft,
        attachedModId: attachedMod?.id,
        attachedModTitle: attachedMod?.title,
        user,
      });
      setDraft('');
      setAttachedModId('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleUpdatePresence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingPresence(true);
    try {
      await upsertPlayerPresence({
        user,
        platform: myPlatform,
        activeModCount,
        statusNote: myStatusNote,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to update player status.');
    } finally {
      setSavingPresence(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-red-400">{copy.chat.kicker}</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-yellow-400">
            {copy.chat.title}
          </h2>
          <p className="text-sm text-slate-300">
            {copy.chat.desc}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onSwitchAccount}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#12151C] hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 text-yellow-400" />
              {copy.chat.switchAccount}
            </button>
          ) : (
            <button
              type="button"
              onClick={onRequireAuth}
              className="px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              {copy.nav.signInGoogle}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-4">
        <button
          type="button"
          onClick={() => setActiveTab('chat')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'chat'
              ? 'bg-yellow-400/15 text-yellow-300 border border-yellow-400/40'
              : 'bg-[#12151C] text-slate-400 border border-white/10 hover:text-slate-200'
          }`}
        >
          {copy.chat.tabLive} ({players.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('workspace')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'workspace'
              ? 'bg-red-500/15 text-red-300 border border-red-500/40'
              : 'bg-[#12151C] text-slate-400 border border-white/10 hover:text-slate-200'
          }`}
        >
          {copy.chat.tabWorkspace}
        </button>
      </div>

      {activeTab === 'workspace' ? (
        <WorkspacePanel
          user={user}
          accessToken={workspaceToken}
          onConnectGoogle={onRequireAuth}
          isConnecting={Boolean(isConnectingGoogle)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Channel & Modders Sidebar */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="bg-[#12151C] border border-white/10 rounded-xl p-3 flex flex-col gap-1.5">
              <div className="px-3 py-1.5 text-xs font-semibold text-slate-400">{copy.chat.channelsTitle}</div>
              {CHANNELS.map((ch) => {
                const count = messages.filter((m) => m.channel === ch.id).length;
                const active = activeChannel === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActiveChannel(ch.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? 'bg-yellow-400/15 text-yellow-300 border border-yellow-400/40'
                        : 'text-slate-300 hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Hash className="w-4 h-4 shrink-0 opacity-75" />
                      <span className="truncate font-medium">{ch.label}</span>
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Signed-in Google Players Directory with Permanent Glowing Avatars */}
            <div className="bg-[#12151C] border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <Users className="w-4 h-4 text-yellow-400" />
                  <span>{copy.chat.moddersTitle}</span>
                </div>
                <span className="text-xs font-mono tabular-nums text-red-400">
                  {players.length}
                </span>
              </div>

              {user && (
                <form onSubmit={handleUpdatePresence} className="space-y-2 pb-3 border-b border-white/10">
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={myPlatform}
                      onChange={(e) => setMyPlatform(e.target.value as ModPlatform)}
                      className="bg-[#090A0F] border border-white/10 rounded-md px-2 py-1.5 text-xs text-slate-200"
                    >
                      <option value="pc">PC Desktop</option>
                      <option value="android">Android Mobile</option>
                      <option value="both">PC & Mobile</option>
                    </select>
                    <button
                      type="submit"
                      disabled={savingPresence}
                      className="px-2 py-1.5 rounded-md bg-white/10 hover:bg-white/15 text-xs font-medium text-slate-200 transition-colors"
                    >
                      {savingPresence ? 'Saving...' : 'Update Info'}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={myStatusNote}
                    onChange={(e) => setMyStatusNote(e.target.value)}
                    maxLength={120}
                    placeholder="Status (misal: Main GTA V / SA)"
                    className="w-full bg-[#090A0F] border border-white/10 rounded-md px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500"
                  />
                </form>
              )}

              {players.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Belum ada pemain yang masuk lewat Google. Login untuk mengaktifkan avatar menyala permanen.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {players.map((p) => {
                    const isSelf = Boolean(user && p.uid === user.uid);
                    return (
                    <div
                      key={p.uid}
                      className="p-2.5 rounded-lg bg-[#101520] border border-white/10 flex items-center gap-2.5"
                    >
                      <GlowingAvatar
                        name={p.displayName}
                        photoUrl={isSelf && userCustomPhotoUrl ? userCustomPhotoUrl : p.photoUrl}
                        glow={Boolean(p.avatarGlow ?? true)}
                        size="sm"
                        frameStyle={frameStyle}
                        glowIntensity={glowIntensity}
                        frameKind={isSelf ? userActiveFrame : 'hello-world'}
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-100 inline-flex items-center gap-1 min-w-0">
                            <span className="truncate">
                              {p.displayName}
                              {user && p.uid === user.uid ? ' (Kamu)' : ''}
                            </span>
                            {isSelf && isOwnerOrAdmin && <VerifiedOwnerBadge size="xs" />}
                          </span>
                          <span className="text-[10px] font-mono text-yellow-400 shrink-0">
                            {PLATFORM_NAMES[p.platform]}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono tabular-nums truncate">
                          {p.activeModCount} mod · {p.statusNote || 'Avatar Glow Aktif'}
                        </div>
                      </div>
                    </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>

          {/* Main Chat Pane */}
          <section className="lg:col-span-9 bg-[#12151C] border border-white/10 rounded-xl flex flex-col h-[580px]">
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                  <Hash className="w-4 h-4 text-yellow-400 shrink-0" />
                  <span>{currentChannelMeta.label}</span>
                </h3>
                <p className="text-xs text-slate-400 truncate">{currentChannelMeta.description}</p>
              </div>
              <span className="text-xs font-mono tabular-nums text-red-400 shrink-0">
                {channelMessages.length} msgs
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {channelMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <MessageSquare className="w-8 h-8 text-slate-600" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-200">
                      Belum ada pesan di #{currentChannelMeta.label}
                    </p>
                    <p className="text-xs text-slate-400 max-w-sm">
                      Mulai obrolan dengan membagikan mod GTA favorit kamu atau menyapa pemain lain.
                    </p>
                  </div>
                </div>
              ) : (
                channelMessages.map((msg) => {
                  const isMine = Boolean(user && msg.authorUid === user.uid);
                  const authorProfile = playerLookup[msg.authorUid];
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${isMine ? 'flex-row-reverse' : 'flex-row'} items-end`}
                    >
                      <GlowingAvatar
                        name={msg.authorName}
                        photoUrl={isMine && userCustomPhotoUrl ? userCustomPhotoUrl : authorProfile?.photoUrl}
                        glow={Boolean(authorProfile?.avatarGlow ?? true)}
                        size="xs"
                        frameStyle={frameStyle}
                        glowIntensity={glowIntensity}
                        frameKind={isMine ? userActiveFrame : 'hello-world'}
                      />
                      <div className={`flex flex-col gap-1 max-w-[82%] ${isMine ? 'items-end' : 'items-start'}`}>
                        <div className="flex items-center gap-2 text-xs text-slate-400 px-1">
                          <span className="font-medium text-slate-200 inline-flex items-center gap-1">
                            {msg.authorName}
                            {isMine && isOwnerOrAdmin && (
                              <VerifiedOwnerBadge showLabel={true} label="Owner" size="xs" />
                            )}
                          </span>
                          <span>·</span>
                          <span className="font-mono tabular-nums">
                            {new Date(msg.createdAtMs).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <div
                          className={`rounded-xl px-4 py-2.5 text-sm leading-relaxed border ${
                            isMine
                              ? 'bg-yellow-400/12 border-yellow-400/35 text-slate-100'
                              : 'bg-[#090A0F] border-white/10 text-slate-200'
                          }`}
                        >
                          {msg.attachedModTitle && (
                            <button
                              type="button"
                              onClick={onOpenModsView}
                              className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-mono text-red-400 hover:text-red-300 underline underline-offset-2"
                            >
                              <Package className="w-3.5 h-3.5" />
                              {msg.attachedModTitle}
                            </button>
                          )}
                          <div className="flex items-start justify-between gap-3">
                            <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                            {(isMine || (user && isOwnerOrAdmin)) && (
                              <button
                                type="button"
                                onClick={() => deleteGlobalChatMessage(msg.id)}
                                className="p-1 text-slate-400 hover:text-red-300 shrink-0"
                                title="Delete message"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={listEndRef} />
            </div>

            {errorMsg && (
              <div className="px-5 py-2 bg-red-950/40 border-t border-red-500/30 text-xs text-red-200 flex items-center justify-between">
                <span>{errorMsg}</span>
                <button type="button" onClick={() => setErrorMsg(null)}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <form
              onSubmit={handleSend}
              className="p-3.5 border-t border-white/10 bg-[#0E1117] rounded-b-xl space-y-2.5 shrink-0"
            >
              <div className="flex items-center gap-2">
                <select
                  value={attachedModId}
                  onChange={(e) => setAttachedModId(e.target.value)}
                  className="bg-[#181C26] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-yellow-400/70 max-w-[260px] truncate"
                  aria-label="Reference a mod"
                >
                  <option value="">Tag mod dari katalog (opsional)</option>
                  {mods.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
                {attachedMod && (
                  <button
                    type="button"
                    onClick={() => setAttachedModId('')}
                    className="text-xs text-slate-400 hover:text-slate-200 inline-flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={600}
                  placeholder={
                    user
                      ? `${copy.chat.sendPlaceholderSignedIn} #${currentChannelMeta.label}...`
                      : copy.chat.sendPlaceholderGuest
                  }
                  className="flex-1 bg-[#090A0F] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-yellow-400/70"
                />
                <button
                  type="submit"
                  disabled={sending || (Boolean(user) && !draft.trim())}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-yellow-400 text-slate-950 font-bold text-sm hover:bg-yellow-300 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span>{user ? copy.chat.sendBtn : copy.chat.signInBtn}</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};

export default GlobalChat;
