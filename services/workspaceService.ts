/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GmailMessageDetail, GmailMessageSummary, GoogleContactItem } from '../types';

export class WorkspaceAuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'WorkspaceAuthError';
    this.status = status;
  }
}

function decodeBase64Url(input: string): string {
  try {
    const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + '='.repeat(padLength);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
}

function extractPlainTextFromPayload(payload: any): string {
  if (!payload) return '';
  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }
  if (Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      const found = extractPlainTextFromPayload(part);
      if (found) return found;
    }
  }
  if (payload.body?.data && payload.mimeType === 'text/html') {
    const html = decodeBase64Url(payload.body.data);
    return html
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  return '';
}

function getHeader(headers: Array<{ name?: string; value?: string }> | undefined, key: string): string {
  if (!headers) return '';
  const match = headers.find((h) => (h.name || '').toLowerCase() === key.toLowerCase());
  return match?.value || '';
}

async function workspaceFetch(url: string, accessToken: string): Promise<any> {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (res.status === 401 || res.status === 403) {
    const detail = await res.text().catch(() => '');
    throw new WorkspaceAuthError(
      res.status === 401
        ? 'Your Google session expired. Please reconnect your Google account.'
        : `Google Workspace permission required (${res.status}). ${detail ? 'Please grant Gmail and Contacts access.' : ''}`,
      res.status
    );
  }

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Google API error (${res.status}): ${text || res.statusText}`);
  }

  return res.json();
}

export async function fetchRecentGmailMessages(
  accessToken: string,
  searchQuery?: string
): Promise<GmailMessageSummary[]> {
  const params = new URLSearchParams({ maxResults: '15' });
  if (searchQuery && searchQuery.trim()) {
    params.set('q', searchQuery.trim());
  }

  const listData = await workspaceFetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?${params.toString()}`,
    accessToken
  );

  const ids: string[] = Array.isArray(listData.messages)
    ? listData.messages.map((m: any) => String(m.id)).slice(0, 15)
    : [];

  if (ids.length === 0) return [];

  const details = await Promise.all(
    ids.map((id) =>
      workspaceFetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(
          id
        )}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
        accessToken
      )
    )
  );

  return details.map((msg) => {
    const headers = msg.payload?.headers;
    const labelIds: string[] = Array.isArray(msg.labelIds) ? msg.labelIds : [];
    return {
      id: String(msg.id),
      threadId: String(msg.threadId || msg.id),
      subject: getHeader(headers, 'Subject') || '(No subject)',
      from: getHeader(headers, 'From') || 'Unknown sender',
      date: getHeader(headers, 'Date') || '',
      snippet: String(msg.snippet || ''),
      isUnread: labelIds.includes('UNREAD'),
    };
  });
}

export async function fetchGmailMessageDetail(
  accessToken: string,
  messageId: string
): Promise<GmailMessageDetail> {
  const msg = await workspaceFetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(
      messageId
    )}?format=full`,
    accessToken
  );
  const headers = msg.payload?.headers;
  const labelIds: string[] = Array.isArray(msg.labelIds) ? msg.labelIds : [];
  const extractedBody = extractPlainTextFromPayload(msg.payload);

  return {
    id: String(msg.id),
    threadId: String(msg.threadId || msg.id),
    subject: getHeader(headers, 'Subject') || '(No subject)',
    from: getHeader(headers, 'From') || 'Unknown sender',
    date: getHeader(headers, 'Date') || '',
    snippet: String(msg.snippet || ''),
    isUnread: labelIds.includes('UNREAD'),
    bodyText: extractedBody || String(msg.snippet || 'No readable text content.'),
  };
}

export async function fetchGoogleContacts(
  accessToken: string
): Promise<GoogleContactItem[]> {
  const data = await workspaceFetch(
    'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,photos,phoneNumbers&pageSize=100&sortOrder=FIRST_NAME_ASCENDING',
    accessToken
  );

  const connections: any[] = Array.isArray(data.connections) ? data.connections : [];
  return connections
    .map((person): GoogleContactItem | null => {
      const name = person.names?.[0]?.displayName || '';
      const email = person.emailAddresses?.[0]?.value || '';
      const phone = person.phoneNumbers?.[0]?.value || undefined;
      const photoUrl = person.photos?.[0]?.url || undefined;
      if (!name && !email) return null;
      return {
        resourceName: String(person.resourceName || email || name),
        name: name || email,
        email,
        phone,
        photoUrl,
      };
    })
    .filter((item): item is GoogleContactItem => item !== null);
}
