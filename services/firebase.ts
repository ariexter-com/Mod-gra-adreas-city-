/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocFromServer,
  onSnapshot,
  query,
  where,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  ChatChannel,
  CreatorSupportConfig,
  GlobalChatMessage,
  GtaGameTitle,
  GtaModItem,
  ModCategory,
  ModCommentItem,
  ModPlatform,
  PlayerPresence,
  UsedModRecord,
} from '../types';

const app = initializeApp(firebaseConfig);
const configuredDatabaseId =
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId ||
  'ai-studio-remixlink2ink-6a623389-7fa1-4c07-8211-6bf545485c6d';
export const db = getFirestore(app, configuredDatabaseId);
export const auth = getAuth(app);

export const SITE_CREATOR_EMAIL = 'ytboxing27@gmail.com';
export const SITE_ADMIN_EMAILS = [
  'ytboxing27@gmail.com',
  'ari905771@gmail.com',
] as const;

export function isSiteAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return SITE_ADMIN_EMAILS.some((admin) => admin.toLowerCase() === normalized);
}

export const DEFAULT_CREATOR_SUPPORT: CreatorSupportConfig = {
  danaNumber: 'Belum diatur (Edit sebagai owner)',
  danaHolder: 'Creator Loss Sentos Andreas',
  giftUrl: '',
  giftLabel: 'Kirim Gift / Donasi',
  thankYouNote:
    'Semua mod, update, dan fitur di Loss Sentos Andreas gratis untuk semua orang. Jika terbantu, kamu bisa dukung creator lewat DANA atau link donasi.',
  updatedAtMs: 0,
};

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/contacts.readonly',
];

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
WORKSPACE_SCOPES.forEach((scope) => googleProvider.addScope(scope));

let isSigningIn = false;
let cachedAccessToken: string | null = null;
const tokenListeners = new Set<(token: string | null) => void>();

function setCachedAccessToken(token: string | null) {
  cachedAccessToken = token;
  tokenListeners.forEach((listener) => listener(token));
}

export function getWorkspaceAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearWorkspaceAccessToken(): void {
  setCachedAccessToken(null);
}

export function subscribeWorkspaceToken(callback: (token: string | null) => void) {
  tokenListeners.add(callback);
  callback(cachedAccessToken);
  return () => {
    tokenListeners.delete(callback);
  };
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

function makeReverseChronoId(prefixUid?: string): string {
  const rev = String(9999999999999 - Date.now()).padStart(13, '0');
  const suffix = (prefixUid || Math.random().toString(36).slice(2, 10))
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 12);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${rev}_${suffix || 'u'}_${rand}`;
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as any).toMillis === 'function') {
    return (ts as any).toMillis();
  }
  return Date.now();
}

export function subscribeAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, (user) => {
    if (!user && !isSigningIn) {
      setCachedAccessToken(null);
    }
    callback(user);
  });
}

export async function signInWithGoogle(): Promise<{ user: User; accessToken: string | null }> {
  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const accessToken = credential?.accessToken || null;
    setCachedAccessToken(accessToken);
    return { user: result.user, accessToken };
  } finally {
    isSigningIn = false;
  }
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName?: string
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = (displayName || '').trim().slice(0, 60);
  if (cleanName) {
    await updateProfile(result.user, { displayName: cleanName });
  }
  return result.user;
}

export async function signOutUser(): Promise<void> {
  setCachedAccessToken(null);
  await signOut(auth);
}

export async function upsertPlayerPresence(params: {
  user: User;
  platform: ModPlatform;
  activeModCount: number;
  statusNote?: string;
}): Promise<void> {
  const uid = params.user.uid;
  const path = `players/${uid}`;
  const displayName =
    (params.user.displayName || 'GTA Modder').trim().slice(0, 80) || 'GTA Modder';
  const payload: Record<string, unknown> = {
    uid,
    displayName,
    platform: params.platform,
    activeModCount: Math.max(0, Math.min(500, Math.floor(params.activeModCount))),
    visibility: 'public',
    updatedAt: serverTimestamp(),
  };
  if (typeof params.statusNote === 'string' && params.statusNote.trim()) {
    payload.statusNote = params.statusNote.trim().slice(0, 120);
  }
  try {
    await setDoc(doc(db, 'players', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribePlayersDirectory(
  onPlayers: (players: PlayerPresence[]) => void,
  onError: (err: Error) => void
) {
  const path = 'players';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(60)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: PlayerPresence[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid || d.id),
          displayName: String(data.displayName || 'Modder'),
          platform: (data.platform || 'pc') as ModPlatform,
          activeModCount: Number(data.activeModCount || 0),
          statusNote: data.statusNote ? String(data.statusNote) : undefined,
          avatarGlow: Boolean(data.avatarGlow ?? true),
          photoUrl: data.photoUrl ? String(data.photoUrl) : undefined,
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onPlayers(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeCreatorSupport(
  onConfig: (config: CreatorSupportConfig) => void,
  onError?: (err: Error) => void
) {
  const path = 'creator_support/main';
  return onSnapshot(
    doc(db, 'creator_support', 'main'),
    (snapshot) => {
      if (!snapshot.exists()) {
        onConfig(DEFAULT_CREATOR_SUPPORT);
        return;
      }
      const data = snapshot.data();
      onConfig({
        danaNumber: String(data.danaNumber || ''),
        danaHolder: String(data.danaHolder || DEFAULT_CREATOR_SUPPORT.danaHolder),
        giftUrl: String(data.giftUrl || ''),
        giftLabel: String(data.giftLabel || DEFAULT_CREATOR_SUPPORT.giftLabel),
        thankYouNote: String(data.thankYouNote || DEFAULT_CREATOR_SUPPORT.thankYouNote),
        updatedAtMs: toMillis(data.updatedAt),
      });
    },
    (error) => {
      onConfig(DEFAULT_CREATOR_SUPPORT);
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.GET, path);
        } catch (wrapped) {
          onError(wrapped as Error);
        }
      }
    }
  );
}

export async function saveCreatorSupport(input: {
  danaNumber: string;
  danaHolder: string;
  giftUrl: string;
  giftLabel: string;
  thankYouNote: string;
}): Promise<void> {
  const path = 'creator_support/main';
  const cleanUrl = input.giftUrl.trim().slice(0, 300);
  const payload: Record<string, unknown> = {
    danaNumber: input.danaNumber.trim().slice(0, 40),
    danaHolder: input.danaHolder.trim().slice(0, 80) || 'Creator Loss Sentos Andreas',
    giftUrl: cleanUrl && /^https:\/\//i.test(cleanUrl) ? cleanUrl : '',
    giftLabel: input.giftLabel.trim().slice(0, 60) || 'Kirim Gift / Donasi',
    thankYouNote: input.thankYouNote.trim().slice(0, 400),
    visibility: 'public',
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'creator_support', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeGlobalChat(
  onMessages: (messages: GlobalChatMessage[]) => void,
  onError: (err: Error) => void
) {
  const path = 'chat_messages';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(80)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: GlobalChatMessage[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          channel: (data.channel || 'general') as ChatChannel,
          authorUid: String(data.authorUid || ''),
          authorName: String(data.authorName || 'Player'),
          text: String(data.text || ''),
          attachedModId: data.attachedModId ? String(data.attachedModId) : undefined,
          attachedModTitle: data.attachedModTitle ? String(data.attachedModTitle) : undefined,
          createdAtMs: toMillis(data.createdAt),
        };
      });
      items.sort((a, b) => a.createdAtMs - b.createdAtMs);
      onMessages(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export async function sendGlobalChatMessage(params: {
  channel: ChatChannel;
  text: string;
  attachedModId?: string;
  attachedModTitle?: string;
  user: User;
}): Promise<void> {
  const cleanText = params.text.trim().slice(0, 600);
  if (!cleanText) return;
  const docId = makeReverseChronoId(params.user.uid);
  const path = `chat_messages/${docId}`;
  const authorName = (params.user.displayName || 'GTA Modder').trim().slice(0, 80);

  const payload: Record<string, unknown> = {
    channel: params.channel,
    authorUid: params.user.uid,
    authorName,
    text: cleanText,
    visibility: 'public',
    createdAt: serverTimestamp(),
  };
  if (params.attachedModId && params.attachedModTitle) {
    payload.attachedModId = params.attachedModId.slice(0, 128);
    payload.attachedModTitle = params.attachedModTitle.slice(0, 100);
  }

  try {
    await setDoc(doc(db, 'chat_messages', docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteGlobalChatMessage(messageId: string): Promise<void> {
  const path = `chat_messages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'chat_messages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeCommunityMods(
  onMods: (mods: GtaModItem[]) => void,
  onError: (err: Error) => void
) {
  const path = 'mods';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: GtaModItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        const plat = (data.platform || 'pc') as ModPlatform;
        const rawSummary = String(data.summary || '');
        const inferredGame: GtaGameTitle = data.gameTitle
          ? (data.gameTitle as GtaGameTitle)
          : rawSummary.startsWith('[GTA V]')
            ? 'gtav'
            : rawSummary.startsWith('[GTA IV]')
              ? 'gtaiv'
              : rawSummary.startsWith('[Vice City]')
                ? 'gtavc'
                : 'gtasa';
        const game = inferredGame;
        return {
          id: d.id,
          title: String(data.title || 'Untitled Mod'),
          gameTitle: game,
          category: (data.category || 'scripts') as ModCategory,
          platform: plat,
          version: String(data.version || 'v1.0'),
          authorName: String(data.authorName || 'Community'),
          authorUid: String(data.authorUid || ''),
          sizeLabel: String(data.sizeLabel || '1.0 MB'),
          installPath: String(data.installPath || 'modloader/'),
          dependencies: Array.isArray(data.dependencies)
            ? data.dependencies.map((x: unknown) => String(x)).slice(0, 8)
            : [],
          summary: String(data.summary || ''),
          configSnippet: data.configSnippet ? String(data.configSnippet) : undefined,
          downloadUrl: data.downloadUrl ? String(data.downloadUrl) : undefined,
          compatibleBuild:
            plat === 'android'
              ? 'Android Mobile'
              : plat === 'both'
                ? 'PC & Android'
                : 'PC Desktop',
          isCommunity: true,
          createdAtMs: toMillis(data.createdAt),
        };
      });
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onMods(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export async function createCommunityMod(
  input: {
    title: string;
    gameTitle: GtaGameTitle;
    category: ModCategory;
    platform: ModPlatform;
    version: string;
    sizeLabel: string;
    installPath: string;
    dependencies: string[];
    summary: string;
    configSnippet?: string;
    downloadUrl?: string;
  },
  user: User
): Promise<string> {
  const docId = makeReverseChronoId(user.uid);
  const path = `mods/${docId}`;
  const cleanDeps = input.dependencies
    .map((d) => d.trim().slice(0, 64))
    .filter(Boolean)
    .slice(0, 8);

  const gameTagPrefix =
    input.gameTitle === 'gtav'
      ? '[GTA V] '
      : input.gameTitle === 'gtaiv'
        ? '[GTA IV] '
        : input.gameTitle === 'gtavc'
          ? '[Vice City] '
          : '';
  const summaryWithGame = `${gameTagPrefix}${input.summary.trim()}`.slice(0, 1200);

  const payload: Record<string, unknown> = {
    title: input.title.trim().slice(0, 100),
    category: input.category,
    platform: input.platform,
    version: input.version.trim().slice(0, 32) || 'v1.0',
    authorName: (user.displayName || 'Community Modder').trim().slice(0, 80),
    authorUid: user.uid,
    sizeLabel: input.sizeLabel.trim().slice(0, 24) || '2.5 MB',
    installPath: input.installPath.trim().slice(0, 160) || 'modloader/CustomMod/',
    dependencies: cleanDeps,
    summary: summaryWithGame,
    visibility: 'public',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.configSnippet && input.configSnippet.trim()) {
    payload.configSnippet = input.configSnippet.trim().slice(0, 1200);
  }
  if (input.downloadUrl && /^https?:\/\//i.test(input.downloadUrl.trim())) {
    payload.downloadUrl = input.downloadUrl.trim().slice(0, 300);
  }

  try {
    await setDoc(doc(db, 'mods', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCommunityMod(modId: string): Promise<void> {
  const path = `mods/${modId}`;
  try {
    await deleteDoc(doc(db, 'mods', modId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeModComments(
  onComments: (comments: ModCommentItem[]) => void,
  onError: (err: Error) => void
) {
  const path = 'mod_comments';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(120)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ModCommentItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          modId: String(data.modId || ''),
          authorUid: String(data.authorUid || ''),
          authorName: String(data.authorName || 'Modder'),
          text: String(data.text || ''),
          createdAtMs: toMillis(data.createdAt),
        };
      });
      items.sort((a, b) => a.createdAtMs - b.createdAtMs);
      onComments(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export async function addModComment(modId: string, text: string, user: User): Promise<void> {
  const cleanText = text.trim().slice(0, 500);
  if (!cleanText) return;
  const docId = makeReverseChronoId(user.uid);
  const path = `mod_comments/${docId}`;
  try {
    await setDoc(doc(db, 'mod_comments', docId), {
      modId: modId.slice(0, 128),
      authorUid: user.uid,
      authorName: (user.displayName || 'Modder').trim().slice(0, 80),
      text: cleanText,
      visibility: 'public',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteModComment(commentId: string): Promise<void> {
  const path = `mod_comments/${commentId}`;
  try {
    await deleteDoc(doc(db, 'mod_comments', commentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeModLikes(
  onLikes: (likesByMod: Record<string, string[]>) => void,
  onError: (err: Error) => void
) {
  const path = 'mod_likes';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(200)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const grouped: Record<string, string[]> = {};
      snapshot.docs.forEach((d) => {
        const data = d.data();
        const modId = String(data.modId || '');
        const userUid = String(data.userUid || '');
        if (!modId || !userUid) return;
        if (!grouped[modId]) grouped[modId] = [];
        grouped[modId].push(userUid);
      });
      onLikes(grouped);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export async function toggleModLike(
  modId: string,
  currentlyLiked: boolean,
  user: User
): Promise<void> {
  const cleanModId = modId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 90);
  const likeId = `${cleanModId}_${user.uid}`;
  const path = `mod_likes/${likeId}`;
  try {
    if (currentlyLiked) {
      await deleteDoc(doc(db, 'mod_likes', likeId));
    } else {
      await setDoc(doc(db, 'mod_likes', likeId), {
        modId: cleanModId,
        userUid: user.uid,
        visibility: 'public',
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, currentlyLiked ? OperationType.DELETE : OperationType.CREATE, path);
  }
}

export function subscribeUserUsedMods(
  uid: string,
  onUsedMods: (records: Record<string, UsedModRecord>) => void,
  onError: (err: Error) => void
) {
  const path = `users/${uid}/used_mods`;
  const q = query(collection(db, 'users', uid, 'used_mods'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const map: Record<string, UsedModRecord> = {};
      snapshot.docs.forEach((d) => {
        const data = d.data();
        map[d.id] = {
          modId: d.id,
          enabled: Boolean(data.enabled),
          notes: data.notes ? String(data.notes) : undefined,
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      onUsedMods(map);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export async function setUserUsedMod(
  uid: string,
  modId: string,
  enabled: boolean,
  notes?: string
): Promise<void> {
  const cleanModId = modId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `users/${uid}/used_mods/${cleanModId}`;
  const payload: Record<string, unknown> = {
    modId: cleanModId,
    ownerUid: uid,
    enabled,
    updatedAt: serverTimestamp(),
  };
  if (typeof notes === 'string') {
    payload.notes = notes.trim().slice(0, 300);
  }
  try {
    await setDoc(doc(db, 'users', uid, 'used_mods', cleanModId), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
