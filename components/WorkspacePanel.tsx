/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Mail,
  Users,
  Search,
  RefreshCw,
  Copy,
  Check,
  AlertTriangle,
  Inbox,
  X,
} from 'lucide-react';
import { GmailMessageDetail, GmailMessageSummary, GoogleContactItem } from '../types';
import {
  fetchGmailMessageDetail,
  fetchGoogleContacts,
  fetchRecentGmailMessages,
  WorkspaceAuthError,
} from '../services/workspaceService';
import { clearWorkspaceAccessToken } from '../services/firebase';

interface WorkspacePanelProps {
  user: User | null;
  accessToken: string | null;
  onConnectGoogle: () => Promise<void>;
  isConnecting: boolean;
}

const WorkspacePanel: React.FC<WorkspacePanelProps> = ({
  user,
  accessToken,
  onConnectGoogle,
  isConnecting,
}) => {
  const [contacts, setContacts] = useState<GoogleContactItem[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [contactsError, setContactsError] = useState<string | null>(null);
  const [contactSearch, setContactSearch] = useState('');
  const [copiedContactId, setCopiedContactId] = useState<string | null>(null);

  const [messages, setMessages] = useState<GmailMessageSummary[]>([]);
  const [mailLoading, setMailLoading] = useState(false);
  const [mailError, setMailError] = useState<string | null>(null);
  const [mailSearch, setMailSearch] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<GmailMessageDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadContacts = useCallback(async (token: string) => {
    setContactsLoading(true);
    setContactsError(null);
    try {
      const items = await fetchGoogleContacts(token);
      setContacts(items);
    } catch (err: any) {
      if (err instanceof WorkspaceAuthError) {
        clearWorkspaceAccessToken();
      }
      setContactsError(err?.message || 'Could not load Google Contacts.');
    } finally {
      setContactsLoading(false);
    }
  }, []);

  const loadEmails = useCallback(async (token: string, queryText?: string) => {
    setMailLoading(true);
    setMailError(null);
    try {
      const items = await fetchRecentGmailMessages(token, queryText);
      setMessages(items);
    } catch (err: any) {
      if (err instanceof WorkspaceAuthError) {
        clearWorkspaceAccessToken();
      }
      setMailError(err?.message || 'Could not load Gmail messages.');
    } finally {
      setMailLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user || !accessToken) {
      setContacts([]);
      setMessages([]);
      setSelectedEmail(null);
      return;
    }
    loadContacts(accessToken);
    loadEmails(accessToken);
  }, [user?.uid, accessToken, loadContacts, loadEmails]);

  const filteredContacts = useMemo(() => {
    const q = contactSearch.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q))
    );
  }, [contacts, contactSearch]);

  const handleOpenMessage = async (msgId: string) => {
    if (!accessToken) return;
    setDetailLoading(true);
    setMailError(null);
    try {
      const detail = await fetchGmailMessageDetail(accessToken, msgId);
      setSelectedEmail(detail);
    } catch (err: any) {
      if (err instanceof WorkspaceAuthError) {
        clearWorkspaceAccessToken();
      }
      setMailError(err?.message || 'Failed to load email message.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCopyInvite = async (contact: GoogleContactItem) => {
    const shareUrl = window.location.origin;
    const text = contact.email
      ? `${contact.email} — Join me on Loss Sentos Andreas: ${shareUrl}`
      : `Join me on Loss Sentos Andreas: ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedContactId(contact.resourceName);
      setTimeout(() => setCopiedContactId(null), 1800);
    } catch {
      // ignore clipboard denial
    }
  };

  if (!user || !accessToken) {
    return (
      <div className="bg-[#141820] border border-white/10 rounded-xl p-6 sm:p-10">
        <div className="max-w-xl mx-auto text-center space-y-6">
          <div className="flex items-center justify-center gap-3">
            <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/10 text-amber-400">
              <Users className="w-5 h-5" />
            </div>
            <div className="p-3 rounded-xl bg-[#0B0D10] border border-white/10 text-emerald-400">
              <Mail className="w-5 h-5" />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-100">
              {user
                ? 'Authorize Gmail & Google Contacts'
                : 'Connect Google Gmail & Contacts'}
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              {user
                ? 'Sign in again to grant a fresh read-only Google session token so Loss Sentos Andreas can load your real Contacts to invite friends and read recent Gmail notifications.'
                : 'Sign in with Google to find friends in your Google Contacts and check recent Gmail mod or release alerts right alongside Global Chat—with your permission.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
            <div className="p-4 rounded-lg bg-[#0B0D10] border border-white/10 space-y-1">
              <div className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-400" />
                Google Contacts (Read-Only)
              </div>
              <p className="text-xs text-slate-400">
                Search your contacts and copy a Loss Sentos Andreas invite link so friends can join you online.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#0B0D10] border border-white/10 space-y-1">
              <div className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-emerald-400" />
                Gmail Inbox (Read-Only)
              </div>
              <p className="text-xs text-slate-400">
                Browse or search recent emails (GitHub releases, modpack links, or friend replies) in-app.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={onConnectGoogle}
              disabled={isConnecting}
              className="inline-flex items-center gap-3 px-5 py-2.5 rounded-lg bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm border border-slate-300 shadow-sm transition-colors disabled:opacity-60"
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
              <span>
                {isConnecting ? 'Connecting Google...' : 'Sign in with Google'}
              </span>
            </button>
            <p className="text-[11px] text-slate-500">
              Access tokens stay in memory only and clear automatically when you sign out.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Google Contacts Panel */}
      <section className="lg:col-span-5 bg-[#141820] border border-white/10 rounded-xl flex flex-col h-[580px]">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-slate-100">Google Contacts</h3>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              ({contacts.length})
            </span>
          </div>
          <button
            type="button"
            onClick={() => loadContacts(accessToken)}
            disabled={contactsLoading}
            className="p-1.5 rounded-lg bg-[#0B0D10] hover:bg-white/10 border border-white/10 text-slate-300 transition-colors"
            title="Refresh contacts"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${contactsLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="p-3 border-b border-white/10">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={contactSearch}
              onChange={(e) => setContactSearch(e.target.value)}
              placeholder="Search contacts by name or email..."
              className="w-full bg-[#0B0D10] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {contactsError && (
            <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-xs text-red-200 space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-300 mt-0.5" />
                <span>{contactsError}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => loadContacts(accessToken)}
                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-xs font-medium"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={onConnectGoogle}
                  className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-semibold text-xs"
                >
                  Reconnect Google
                </button>
              </div>
            </div>
          )}

          {contactsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="h-14 rounded-lg bg-[#0B0D10] border border-white/5 animate-pulse"
                />
              ))}
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
              <Users className="w-7 h-7 text-slate-600" />
              <p className="text-sm font-medium text-slate-300">No matching contacts</p>
              <p className="text-xs text-slate-500 max-w-xs">
                {contacts.length === 0
                  ? 'Your Google account has no saved contacts yet.'
                  : 'Try a different name or email filter.'}
              </p>
            </div>
          ) : (
            filteredContacts.map((c) => {
              const copied = copiedContactId === c.resourceName;
              return (
                <div
                  key={c.resourceName}
                  className="p-3 rounded-lg bg-[#0B0D10] border border-white/10 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {c.photoUrl ? (
                      <img
                        src={c.photoUrl}
                        alt={c.name}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/10"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-[#1B2029] border border-white/10 flex items-center justify-center text-xs font-bold text-amber-300 shrink-0">
                        {c.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-100 truncate">
                        {c.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 truncate">
                        {c.email || c.phone || 'No email'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyInvite(c)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium text-slate-200 shrink-0"
                    title="Copy invite link & email"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-slate-400" />
                        Invite
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Gmail Read-Only Inbox Panel */}
      <section className="lg:col-span-7 bg-[#141820] border border-white/10 rounded-xl flex flex-col h-[580px]">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-100">Gmail Inbox</h3>
            <span className="text-xs text-slate-400 font-mono">Read-only</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMailSearch('GTA OR mod OR GitHub');
                loadEmails(accessToken, 'GTA OR mod OR GitHub');
              }}
              className="px-2.5 py-1 rounded-md bg-[#0B0D10] hover:bg-white/10 border border-white/10 text-[11px] font-medium text-amber-300"
            >
              Filter Mod/GitHub
            </button>
            <button
              type="button"
              onClick={() => loadEmails(accessToken, mailSearch)}
              disabled={mailLoading}
              className="p-1.5 rounded-lg bg-[#0B0D10] hover:bg-white/10 border border-white/10 text-slate-300 transition-colors"
              title="Refresh emails"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${mailLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadEmails(accessToken, mailSearch);
          }}
          className="p-3 border-b border-white/10 flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={mailSearch}
              onChange={(e) => setMailSearch(e.target.value)}
              placeholder="Search Gmail (e.g. GTA, ModLoader, GitHub)..."
              className="w-full bg-[#0B0D10] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
            />
          </div>
          {mailSearch && (
            <button
              type="button"
              onClick={() => {
                setMailSearch('');
                loadEmails(accessToken, '');
              }}
              className="p-2 rounded-lg bg-[#0B0D10] border border-white/10 text-slate-400 hover:text-slate-200"
              title="Clear filter"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="submit"
            disabled={mailLoading}
            className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {mailError && (
            <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-xs text-red-200 space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-300 mt-0.5" />
                <span>{mailError}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => loadEmails(accessToken, mailSearch)}
                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-xs font-medium"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={onConnectGoogle}
                  className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-semibold text-xs"
                >
                  Reconnect Google
                </button>
              </div>
            </div>
          )}

          {selectedEmail ? (
            <div className="p-4 rounded-xl bg-[#0B0D10] border border-white/10 space-y-3">
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                <div className="min-w-0 space-y-1">
                  <h4 className="text-sm font-bold text-slate-100 break-words">
                    {selectedEmail.subject}
                  </h4>
                  <p className="text-xs text-slate-400 break-words">{selectedEmail.from}</p>
                  {selectedEmail.date && (
                    <p className="text-[11px] font-mono text-slate-500">{selectedEmail.date}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEmail(null)}
                  className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 shrink-0"
                >
                  Back to list
                </button>
              </div>
              <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap break-words max-h-[340px] overflow-y-auto">
                {selectedEmail.bodyText}
              </div>
            </div>
          ) : mailLoading || detailLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="h-16 rounded-lg bg-[#0B0D10] border border-white/5 animate-pulse"
                />
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
              <Inbox className="w-7 h-7 text-slate-600" />
              <p className="text-sm font-medium text-slate-300">No messages found</p>
              <p className="text-xs text-slate-500 max-w-xs">
                {mailSearch
                  ? 'No Gmail messages match that search query.'
                  : 'Your Gmail inbox appears empty.'}
              </p>
            </div>
          ) : (
            messages.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleOpenMessage(m.id)}
                className="w-full text-left p-3.5 rounded-lg bg-[#0B0D10] hover:bg-[#10151D] border border-white/10 transition-colors space-y-1"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`text-xs truncate ${
                      m.isUnread ? 'font-bold text-amber-300' : 'font-semibold text-slate-100'
                    }`}
                  >
                    {m.subject}
                  </span>
                  {m.isUnread && (
                    <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                      UNREAD
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 truncate">{m.from}</div>
                <p className="text-xs text-slate-500 line-clamp-1">{m.snippet}</p>
              </button>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default WorkspacePanel;
