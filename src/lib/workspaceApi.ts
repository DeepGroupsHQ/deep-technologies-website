export class WorkspaceApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'WorkspaceApiError';
    this.status = status;
  }
}

export interface GmailHeader {
  name: string;
  value: string;
}

export interface GmailMessagePart {
  mimeType?: string;
  filename?: string;
  body?: { data?: string; size?: number };
  parts?: GmailMessagePart[];
}

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  snippet: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  labelIds: string[];
  isUnread: boolean;
}

export interface GmailMessageDetail extends GmailMessageSummary {
  bodyText: string;
}

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
  iconLink?: string;
  parents?: string[];
  trashed?: boolean;
}

const GMAIL_API_BASE = 'https://gmail.googleapis.com/gmail/v1/users/me';
const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_BASE = 'https://www.googleapis.com/upload/drive/v3';

function stripCrlf(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function getHeader(headers: GmailHeader[] | undefined, name: string): string {
  if (!headers) return '';
  const target = name.toLowerCase();
  return headers.find((h) => h.name.toLowerCase() === target)?.value || '';
}

function decodeBase64UrlUtf8(data?: string): string {
  if (!data) return '';
  try {
    const normalized = data.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  } catch {
    return '';
  }
}

function encodeBase64UrlUtf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function htmlToPlainText(html: string): string {
  // Parse safely via DOMParser without executing scripts or injecting raw HTML into the DOM.
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return (doc.body?.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
  } catch {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
}

function extractPlainTextFromPayload(payload?: GmailMessagePart): string {
  if (!payload) return '';
  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64UrlUtf8(payload.body.data).trim();
  }
  if (payload.parts && payload.parts.length > 0) {
    // Prefer text/plain recursively before falling back to text/html converted to plain text.
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return decodeBase64UrlUtf8(part.body.data).trim();
      }
      if (part.parts) {
        const nested = extractPlainTextFromPayload(part);
        if (nested) return nested;
      }
    }
    for (const part of payload.parts) {
      if (part.mimeType === 'text/html' && part.body?.data) {
        return htmlToPlainText(decodeBase64UrlUtf8(part.body.data));
      }
    }
  }
  if (payload.mimeType === 'text/html' && payload.body?.data) {
    return htmlToPlainText(decodeBase64UrlUtf8(payload.body.data));
  }
  if (payload.body?.data) {
    return decodeBase64UrlUtf8(payload.body.data).trim();
  }
  return '';
}

async function parseError(res: Response): Promise<WorkspaceApiError> {
  let message = `Request failed (${res.status}).`;
  try {
    const body = (await res.json()) as { error?: { message?: string } };
    if (body?.error?.message) {
      message = body.error.message;
    }
  } catch {
    // Keep default message
  }
  return new WorkspaceApiError(res.status, message);
}

async function googleFetch(url: string, token: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(url, { ...init, headers });
  if (!res.ok) {
    throw await parseError(res);
  }
  return res;
}

export function isFolderMime(mimeType: string): boolean {
  return mimeType === 'application/vnd.google-apps.folder';
}

export function formatDriveFileSize(raw?: string): string {
  if (!raw) return '—';
  const bytes = Number(raw);
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function getMimeFriendlyLabel(mimeType: string): string {
  if (mimeType === 'application/vnd.google-apps.folder') return 'Folder';
  if (mimeType === 'application/vnd.google-apps.document') return 'Google Doc';
  if (mimeType === 'application/vnd.google-apps.spreadsheet') return 'Google Sheet';
  if (mimeType === 'application/vnd.google-apps.presentation') return 'Google Slides';
  if (mimeType === 'application/vnd.google-apps.form') return 'Google Form';
  if (mimeType === 'application/pdf') return 'PDF';
  if (mimeType.startsWith('image/')) return 'Image';
  if (mimeType.startsWith('video/')) return 'Video';
  if (mimeType.startsWith('audio/')) return 'Audio';
  if (mimeType.startsWith('text/')) return 'Text';
  return 'File';
}

/* ==================== GMAIL API ==================== */

export async function listGmailMessages(params: {
  token: string;
  labelId?: string;
  query?: string;
  maxResults?: number;
}): Promise<GmailMessageSummary[]> {
  const url = new URL(`${GMAIL_API_BASE}/messages`);
  url.searchParams.set('maxResults', String(params.maxResults ?? 20));
  if (params.labelId && params.labelId !== 'ALL') {
    url.searchParams.set('labelIds', params.labelId);
  }
  if (params.query?.trim()) {
    url.searchParams.set('q', params.query.trim());
  }

  const listRes = await googleFetch(url.toString(), params.token);
  const listData = (await listRes.json()) as {
    messages?: { id: string; threadId: string }[];
  };
  const ids = listData.messages ?? [];
  if (ids.length === 0) return [];

  const details = await Promise.all(
    ids.map(async (item) => {
      const detailUrl = new URL(`${GMAIL_API_BASE}/messages/${encodeURIComponent(item.id)}`);
      detailUrl.searchParams.set('format', 'metadata');
      detailUrl.searchParams.append('metadataHeaders', 'From');
      detailUrl.searchParams.append('metadataHeaders', 'To');
      detailUrl.searchParams.append('metadataHeaders', 'Subject');
      detailUrl.searchParams.append('metadataHeaders', 'Date');
      const res = await googleFetch(detailUrl.toString(), params.token);
      const data = (await res.json()) as {
        id: string;
        threadId: string;
        snippet?: string;
        labelIds?: string[];
        payload?: { headers?: GmailHeader[] };
      };
      const labels = data.labelIds ?? [];
      return {
        id: data.id,
        threadId: data.threadId,
        snippet: data.snippet || '',
        subject: getHeader(data.payload?.headers, 'Subject') || '(No subject)',
        from: getHeader(data.payload?.headers, 'From') || 'Unknown sender',
        to: getHeader(data.payload?.headers, 'To') || '',
        date: getHeader(data.payload?.headers, 'Date') || '',
        labelIds: labels,
        isUnread: labels.includes('UNREAD'),
      } satisfies GmailMessageSummary;
    })
  );

  return details;
}

export async function getGmailMessage(token: string, messageId: string): Promise<GmailMessageDetail> {
  const res = await googleFetch(
    `${GMAIL_API_BASE}/messages/${encodeURIComponent(messageId)}?format=full`,
    token
  );
  const data = (await res.json()) as {
    id: string;
    threadId: string;
    snippet?: string;
    labelIds?: string[];
    payload?: GmailMessagePart & { headers?: GmailHeader[] };
  };
  const labels = data.labelIds ?? [];
  const extracted = extractPlainTextFromPayload(data.payload);

  return {
    id: data.id,
    threadId: data.threadId,
    snippet: data.snippet || '',
    subject: getHeader(data.payload?.headers, 'Subject') || '(No subject)',
    from: getHeader(data.payload?.headers, 'From') || 'Unknown sender',
    to: getHeader(data.payload?.headers, 'To') || '',
    date: getHeader(data.payload?.headers, 'Date') || '',
    labelIds: labels,
    isUnread: labels.includes('UNREAD'),
    bodyText: extracted || data.snippet || '(No readable text body)',
  };
}

export async function sendGmailMessage(
  token: string,
  input: { to: string; subject: string; body: string }
): Promise<{ id: string }> {
  const safeTo = stripCrlf(input.to);
  const safeSubject = stripCrlf(input.subject);
  const safeBody = input.body.replace(/\r\n/g, '\n');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(safeTo)) {
    throw new Error('Please enter a valid recipient email address.');
  }
  if (!safeSubject) {
    throw new Error('Please enter an email subject.');
  }

  const encodedSubject = `=?UTF-8?B?${btoa(
    Array.from(new TextEncoder().encode(safeSubject), (b) => String.fromCharCode(b)).join('')
  )}?=`;

  const rfc822 = [
    `To: ${safeTo}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    safeBody,
  ].join('\r\n');

  const res = await googleFetch(`${GMAIL_API_BASE}/messages/send`, token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw: encodeBase64UrlUtf8(rfc822) }),
  });

  return (await res.json()) as { id: string };
}

export async function trashGmailMessage(token: string, messageId: string): Promise<void> {
  await googleFetch(`${GMAIL_API_BASE}/messages/${encodeURIComponent(messageId)}/trash`, token, {
    method: 'POST',
  });
}

/* ==================== GOOGLE DRIVE API ==================== */

function escapeDriveQueryString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export async function listDriveFiles(params: {
  token: string;
  folderId?: string;
  query?: string;
  pageSize?: number;
}): Promise<DriveFileItem[]> {
  const qParts = ['trashed = false'];
  if (params.query?.trim()) {
    qParts.push(`name contains '${escapeDriveQueryString(params.query.trim())}'`);
  } else {
    const parent = params.folderId ? escapeDriveQueryString(params.folderId) : 'root';
    qParts.push(`'${parent}' in parents`);
  }

  const url = new URL(`${DRIVE_API_BASE}/files`);
  url.searchParams.set('pageSize', String(params.pageSize ?? 50));
  url.searchParams.set('orderBy', 'folder,modifiedTime desc');
  url.searchParams.set('q', qParts.join(' and '));
  url.searchParams.set(
    'fields',
    'files(id,name,mimeType,modifiedTime,size,webViewLink,iconLink,parents,trashed)'
  );

  const res = await googleFetch(url.toString(), params.token);
  const data = (await res.json()) as { files?: DriveFileItem[] };
  return data.files ?? [];
}

export async function createDriveFolder(
  token: string,
  name: string,
  parentId?: string
): Promise<DriveFileItem> {
  const cleanName = name.trim();
  if (!cleanName) throw new Error('Folder name cannot be empty.');
  const metadata: Record<string, unknown> = {
    name: cleanName,
    mimeType: 'application/vnd.google-apps.folder',
  };
  if (parentId) metadata.parents = [parentId];

  const res = await googleFetch(`${DRIVE_API_BASE}/files?fields=id,name,mimeType,modifiedTime,webViewLink`, token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(metadata),
  });
  return (await res.json()) as DriveFileItem;
}

export async function uploadDriveFile(
  token: string,
  file: File,
  parentId?: string
): Promise<DriveFileItem> {
  const metadata: Record<string, unknown> = {
    name: file.name,
  };
  if (parentId) metadata.parents = [parentId];

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', file);

  const res = await googleFetch(
    `${DRIVE_UPLOAD_BASE}/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,size,webViewLink`,
    token,
    {
      method: 'POST',
      body: form,
    }
  );
  return (await res.json()) as DriveFileItem;
}

export async function renameDriveFile(
  token: string,
  fileId: string,
  newName: string
): Promise<DriveFileItem> {
  const cleanName = newName.trim();
  if (!cleanName) throw new Error('File name cannot be empty.');
  const res = await googleFetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}?fields=id,name,mimeType,modifiedTime,size,webViewLink`,
    token,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: cleanName }),
    }
  );
  return (await res.json()) as DriveFileItem;
}

export async function trashDriveFile(token: string, fileId: string): Promise<void> {
  await googleFetch(`${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}`, token, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trashed: true }),
  });
}

export async function deleteDriveFilePermanently(token: string, fileId: string): Promise<void> {
  await googleFetch(`${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}`, token, {
    method: 'DELETE',
  });
}

/* ==================== DOCUMENT VAULT (DELIVERABLES) ==================== */

export const VAULT_ROOT_FOLDER_NAME = 'DEEP TECHNOLOGIES — Project Deliverables';

export const VAULT_STAGES = [
  { id: 'proposals', folderName: '01. Discovery & Proposals', label: 'Proposals' },
  { id: 'designs', folderName: '02. UI-UX Designs', label: 'UI/UX Designs' },
  { id: 'review', folderName: '03. Staging & Review', label: 'Staging & Review' },
  { id: 'handover', folderName: '04. Final Handover & Docs', label: 'Final Handover' },
  { id: 'invoices', folderName: '05. Invoices & Terms', label: 'Invoices & Terms' },
] as const;

export type VaultStageId = (typeof VAULT_STAGES)[number]['id'];

export type VaultReviewStatus =
  | 'awaiting_review'
  | 'changes_requested'
  | 'approved'
  | 'delivered';

export interface VaultDeliverable extends DriveFileItem {
  description?: string;
  appProperties?: Record<string, string>;
  owners?: { displayName?: string; emailAddress?: string }[];
  lastModifyingUser?: { displayName?: string; emailAddress?: string };
  shared?: boolean;
  stageId: VaultStageId | 'general';
  stageLabel: string;
  reviewStatus: VaultReviewStatus;
  reviewNote: string;
}

export interface VaultFolderInfo {
  id: string;
  name: string;
  webViewLink?: string;
  modifiedTime?: string;
  stageFolders: Partial<Record<VaultStageId, DriveFileItem>>;
}

export interface DrivePermissionItem {
  id: string;
  type: 'user' | 'group' | 'domain' | 'anyone' | string;
  role: 'owner' | 'organizer' | 'fileOrganizer' | 'writer' | 'commenter' | 'reader' | string;
  emailAddress?: string;
  displayName?: string;
}

export interface DriveRevisionItem {
  id: string;
  modifiedTime?: string;
  lastModifyingUser?: { displayName?: string; emailAddress?: string };
  size?: string;
}

function parseVaultReviewStatus(raw?: string): VaultReviewStatus {
  if (
    raw === 'awaiting_review' ||
    raw === 'changes_requested' ||
    raw === 'approved' ||
    raw === 'delivered'
  ) {
    return raw;
  }
  return 'awaiting_review';
}

function resolveStageMeta(
  stageProp: string | undefined,
  parentIds: string[] | undefined,
  stageIdByFolderId: Map<string, VaultStageId>
): { stageId: VaultStageId | 'general'; stageLabel: string } {
  const fromProp = VAULT_STAGES.find((s) => s.id === stageProp);
  if (fromProp) return { stageId: fromProp.id, stageLabel: fromProp.label };

  if (parentIds) {
    for (const pid of parentIds) {
      const matched = stageIdByFolderId.get(pid);
      if (matched) {
        const meta = VAULT_STAGES.find((s) => s.id === matched);
        if (meta) return { stageId: meta.id, stageLabel: meta.label };
      }
    }
  }
  return { stageId: 'general', stageLabel: 'General' };
}

export async function listDriveFoldersForVault(token: string): Promise<DriveFileItem[]> {
  const url = new URL(`${DRIVE_API_BASE}/files`);
  url.searchParams.set('pageSize', '50');
  url.searchParams.set('orderBy', 'modifiedTime desc');
  url.searchParams.set(
    'q',
    `mimeType = 'application/vnd.google-apps.folder' and trashed = false`
  );
  url.searchParams.set('fields', 'files(id,name,mimeType,modifiedTime,webViewLink,appProperties)');
  const res = await googleFetch(url.toString(), token);
  const data = (await res.json()) as { files?: DriveFileItem[] };
  return data.files ?? [];
}

export async function loadVaultFolderInfo(
  token: string,
  folderId: string
): Promise<VaultFolderInfo> {
  const rootRes = await googleFetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(folderId)}?fields=id,name,modifiedTime,webViewLink`,
    token
  );
  const rootData = (await rootRes.json()) as DriveFileItem;

  const subUrl = new URL(`${DRIVE_API_BASE}/files`);
  subUrl.searchParams.set('pageSize', '50');
  subUrl.searchParams.set(
    'q',
    `'${escapeDriveQueryString(folderId)}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
  );
  subUrl.searchParams.set('fields', 'files(id,name,mimeType,modifiedTime,webViewLink)');
  const subRes = await googleFetch(subUrl.toString(), token);
  const subData = (await subRes.json()) as { files?: DriveFileItem[] };

  const stageFolders: Partial<Record<VaultStageId, DriveFileItem>> = {};
  for (const child of subData.files ?? []) {
    const matched = VAULT_STAGES.find(
      (s) => s.folderName.toLowerCase() === child.name.trim().toLowerCase()
    );
    if (matched) {
      stageFolders[matched.id] = child;
    }
  }

  return {
    id: rootData.id,
    name: rootData.name,
    webViewLink: rootData.webViewLink,
    modifiedTime: rootData.modifiedTime,
    stageFolders,
  };
}

export async function findExistingVaultFolder(token: string): Promise<VaultFolderInfo | null> {
  const url = new URL(`${DRIVE_API_BASE}/files`);
  url.searchParams.set('pageSize', '10');
  url.searchParams.set(
    'q',
    `name = '${escapeDriveQueryString(VAULT_ROOT_FOLDER_NAME)}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
  );
  url.searchParams.set('fields', 'files(id,name,mimeType,modifiedTime,webViewLink)');
  const res = await googleFetch(url.toString(), token);
  const data = (await res.json()) as { files?: DriveFileItem[] };
  const match = data.files?.[0];
  if (!match) return null;
  return loadVaultFolderInfo(token, match.id);
}

export async function createVaultFolderStructure(token: string): Promise<VaultFolderInfo> {
  const rootMeta = {
    name: VAULT_ROOT_FOLDER_NAME,
    mimeType: 'application/vnd.google-apps.folder',
    description:
      'Secure project deliverables vault for DEEP TECHNOLOGIES website design & development reviews.',
    appProperties: { dtVaultRole: 'root' },
  };
  const rootRes = await googleFetch(
    `${DRIVE_API_BASE}/files?fields=id,name,mimeType,modifiedTime,webViewLink`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rootMeta),
    }
  );
  const root = (await rootRes.json()) as DriveFileItem;

  const stageFolders: Partial<Record<VaultStageId, DriveFileItem>> = {};
  for (const stage of VAULT_STAGES) {
    const sub = await createDriveFolder(token, stage.folderName, root.id);
    stageFolders[stage.id] = sub;
  }

  return {
    id: root.id,
    name: root.name,
    webViewLink: root.webViewLink,
    modifiedTime: root.modifiedTime,
    stageFolders,
  };
}

export async function listVaultDeliverables(
  token: string,
  vault: VaultFolderInfo
): Promise<VaultDeliverable[]> {
  const parentIds = [vault.id];
  const stageIdByFolderId = new Map<string, VaultStageId>();
  for (const stage of VAULT_STAGES) {
    const f = vault.stageFolders[stage.id];
    if (f) {
      parentIds.push(f.id);
      stageIdByFolderId.set(f.id, stage.id);
    }
  }

  const parentClause = parentIds
    .map((pid) => `'${escapeDriveQueryString(pid)}' in parents`)
    .join(' or ');

  const url = new URL(`${DRIVE_API_BASE}/files`);
  url.searchParams.set('pageSize', '100');
  url.searchParams.set('orderBy', 'modifiedTime desc');
  url.searchParams.set(
    'q',
    `(${parentClause}) and mimeType != 'application/vnd.google-apps.folder' and trashed = false`
  );
  url.searchParams.set(
    'fields',
    'files(id,name,mimeType,modifiedTime,size,webViewLink,parents,trashed,description,appProperties,shared,owners(displayName,emailAddress),lastModifyingUser(displayName,emailAddress))'
  );

  const res = await googleFetch(url.toString(), token);
  const data = (await res.json()) as {
    files?: Array<
      DriveFileItem & {
        description?: string;
        appProperties?: Record<string, string>;
        owners?: { displayName?: string; emailAddress?: string }[];
        lastModifyingUser?: { displayName?: string; emailAddress?: string };
        shared?: boolean;
      }
    >;
  };

  return (data.files ?? []).map((f) => {
    const { stageId, stageLabel } = resolveStageMeta(
      f.appProperties?.dtVaultStage,
      f.parents,
      stageIdByFolderId
    );
    return {
      ...f,
      stageId,
      stageLabel,
      reviewStatus: parseVaultReviewStatus(f.appProperties?.dtVaultStatus),
      reviewNote: (f.description || '').trim(),
    };
  });
}

export async function uploadVaultDeliverable(
  token: string,
  file: File,
  parentId: string,
  stageId: VaultStageId | 'general',
  initialNote?: string
): Promise<DriveFileItem> {
  const metadata: Record<string, unknown> = {
    name: file.name,
    parents: [parentId],
    description: (initialNote || '').trim().slice(0, 1000),
    appProperties: {
      dtVaultStatus: 'awaiting_review',
      dtVaultStage: stageId,
    },
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', file);

  const res = await googleFetch(
    `${DRIVE_UPLOAD_BASE}/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,size,webViewLink`,
    token,
    {
      method: 'POST',
      body: form,
    }
  );
  return (await res.json()) as DriveFileItem;
}

export async function updateVaultDeliverableMeta(
  token: string,
  fileId: string,
  updates: {
    status: VaultReviewStatus;
    stageId?: VaultStageId | 'general';
    reviewNote: string;
  }
): Promise<void> {
  const appProperties: Record<string, string> = {
    dtVaultStatus: updates.status,
  };
  if (updates.stageId) {
    appProperties.dtVaultStage = updates.stageId;
  }

  await googleFetch(`${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}`, token, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      appProperties,
      description: updates.reviewNote.trim().slice(0, 1000),
    }),
  });
}

export async function listDrivePermissions(
  token: string,
  fileId: string
): Promise<DrivePermissionItem[]> {
  const res = await googleFetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}/permissions?fields=permissions(id,type,role,emailAddress,displayName)`,
    token
  );
  const data = (await res.json()) as { permissions?: DrivePermissionItem[] };
  return data.permissions ?? [];
}

export async function shareDriveFile(
  token: string,
  fileId: string,
  email: string,
  role: 'reader' | 'commenter'
): Promise<DrivePermissionItem> {
  const cleanEmail = stripCrlf(email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid client email address.');
  }
  const res = await googleFetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}/permissions?sendNotificationEmail=true&fields=id,type,role,emailAddress,displayName`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'user',
        role,
        emailAddress: cleanEmail,
      }),
    }
  );
  return (await res.json()) as DrivePermissionItem;
}

export async function revokeDrivePermission(
  token: string,
  fileId: string,
  permissionId: string
): Promise<void> {
  await googleFetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}/permissions/${encodeURIComponent(permissionId)}`,
    token,
    { method: 'DELETE' }
  );
}

export async function listDriveRevisions(
  token: string,
  fileId: string
): Promise<DriveRevisionItem[]> {
  const res = await googleFetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}/revisions?fields=revisions(id,modifiedTime,lastModifyingUser(displayName,emailAddress),size)`,
    token
  );
  const data = (await res.json()) as { revisions?: DriveRevisionItem[] };
  return (data.revisions ?? []).slice().reverse();
}

export async function fetchDriveFileBlob(
  token: string,
  file: Pick<DriveFileItem, 'id' | 'mimeType' | 'name'>
): Promise<{ blob: Blob; downloadName: string }> {
  let url = `${DRIVE_API_BASE}/files/${encodeURIComponent(file.id)}?alt=media`;
  let downloadName = file.name;

  if (file.mimeType === 'application/vnd.google-apps.document') {
    url = `${DRIVE_API_BASE}/files/${encodeURIComponent(file.id)}/export?mimeType=application/pdf`;
    if (!downloadName.toLowerCase().endsWith('.pdf')) downloadName += '.pdf';
  } else if (file.mimeType === 'application/vnd.google-apps.spreadsheet') {
    url = `${DRIVE_API_BASE}/files/${encodeURIComponent(file.id)}/export?mimeType=application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`;
    if (!downloadName.toLowerCase().endsWith('.xlsx')) downloadName += '.xlsx';
  } else if (file.mimeType === 'application/vnd.google-apps.presentation') {
    url = `${DRIVE_API_BASE}/files/${encodeURIComponent(file.id)}/export?mimeType=application/pdf`;
    if (!downloadName.toLowerCase().endsWith('.pdf')) downloadName += '.pdf';
  }

  const res = await googleFetch(url, token);
  const blob = await res.blob();
  return { blob, downloadName };
}
