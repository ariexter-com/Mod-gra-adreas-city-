/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SimulationNodeDatum, SimulationLinkDatum } from 'd3';

export enum ViewMode {
  HOME = 'HOME',
  MODS = 'MODS',
  LOAD_ORDER = 'LOAD_ORDER',
  GLOBAL_CHAT = 'GLOBAL_CHAT',
  RULES = 'RULES',
  DONATE = 'DONATE',
}

export type GtaGameTitle = 'gtasa' | 'gtav' | 'gtaiv' | 'gtavc';

export type ModCategory = 'core' | 'graphics' | 'vehicles' | 'maps' | 'scripts';

export type ModPlatform = 'pc' | 'android' | 'both';

export type ChatChannel = 'general' | 'load-order' | 'showcase' | 'cleo';

export interface GtaModItem {
  id: string;
  title: string;
  gameTitle: GtaGameTitle;
  category: ModCategory;
  platform: ModPlatform;
  version: string;
  authorName: string;
  authorUid?: string;
  sizeLabel: string;
  installPath: string;
  dependencies: string[];
  summary: string;
  configSnippet?: string;
  downloadUrl?: string;
  compatibleBuild: string;
  defaultUsed?: boolean;
  isCommunity?: boolean;
  createdAtMs: number;
}

export interface ModCommentItem {
  id: string;
  modId: string;
  authorUid: string;
  authorName: string;
  text: string;
  createdAtMs: number;
}

export interface GlobalChatMessage {
  id: string;
  channel: ChatChannel;
  authorUid: string;
  authorName: string;
  text: string;
  attachedModId?: string;
  attachedModTitle?: string;
  createdAtMs: number;
}

export interface PlayerPresence {
  uid: string;
  displayName: string;
  platform: ModPlatform;
  activeModCount: number;
  statusNote?: string;
  avatarGlow?: boolean;
  photoUrl?: string;
  updatedAtMs: number;
}

export interface CreatorSupportConfig {
  danaNumber: string;
  danaHolder: string;
  giftUrl: string;
  giftLabel: string;
  thankYouNote: string;
  updatedAtMs: number;
}

export interface UsedModRecord {
  modId: string;
  enabled: boolean;
  notes?: string;
  updatedAtMs: number;
}

export type MovingFrameStyle = 'gold-crimson' | 'crimson-nitro' | 'amber-street';

export type AvatarFrameKind =
  | 'none'
  | 'gta-7d'
  | 'mortaliti'
  | '2z4u-prime'
  | 'hello-world';

export interface AvatarFrameRewardState {
  firstLoginAtMs: number;
  gtaFrameExpiresAtMs: number;
  activeFrame: AvatarFrameKind;
}

export type AppLanguage = 'id' | 'en';

export type GlowIntensity = 'soft' | 'crisp';

export interface AppSettings {
  language: AppLanguage;
  frameStyle: MovingFrameStyle;
  glowIntensity: GlowIntensity;
  reduceMotion: boolean;
  showBackdropLogo: boolean;
  showFrameCaption: boolean;
  autoPresenceSync: boolean;
  defaultPlatform: 'all' | ModPlatform;
  defaultGame: 'all' | GtaGameTitle;
}

export interface AdminProfile {
  email: string;
  role: 'owner';
  verifiedGreenCheck: boolean;
}

export interface AdminStatusInfo {
  envConfigured: boolean;
  claimed: boolean;
  authenticated: boolean;
  admin: AdminProfile | null;
}

export interface AdminPublicNotice {
  message: string;
  updatedBy: string;
  updatedAtMs: number;
}

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
  isUnread: boolean;
}

export interface GmailMessageDetail extends GmailMessageSummary {
  bodyText: string;
}

export interface GoogleContactItem {
  resourceName: string;
  name: string;
  email: string;
  phone?: string;
  photoUrl?: string;
}

export interface D3Node extends SimulationNodeDatum {
  id: string;
  group: number;
  label: string;
  layer?: string;
  installPath?: string;
  description?: string;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface D3Link extends SimulationLinkDatum<D3Node> {
  source: string | D3Node;
  target: string | D3Node;
  value: number;
}

export interface DataFlowGraph {
  nodes: D3Node[];
  links: D3Link[];
}

export interface RepoFileTree {
  path: string;
  type: string;
}

export interface DevStudioState {
  repoName: string;
  fileTree: RepoFileTree[];
  graphData: DataFlowGraph;
}

export interface Citation {
  uri: string;
  title: string;
}

export interface RepoHistoryItem {
  id: string;
  repoName: string;
  imageData: string;
  is3D: boolean;
  style: string;
  date: Date;
}

export interface ArticleHistoryItem {
  id: string;
  title: string;
  url: string;
  imageData: string;
  citations: Citation[];
  date: Date;
}

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}
