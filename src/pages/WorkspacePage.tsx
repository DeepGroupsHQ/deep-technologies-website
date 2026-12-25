import { AnimatePresence, motion } from 'framer-motion';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  File,
  FileText,
  Folder,
  FolderPlus,
  HardDrive,
  Image as ImageIcon,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { DocumentVaultPanel } from '../components/DocumentVaultPanel';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { PageTransition } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { SITE_CONFIG } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';
import {
  WorkspaceApiError,
  createDriveFolder,
  deleteDriveFilePermanently,
  formatDriveFileSize,
  getGmailMessage,
  getMimeFriendlyLabel,
  isFolderMime,
  listDriveFiles,
  listGmailMessages,
  renameDriveFile,
  sendGmailMessage,
  trashDriveFile,
  trashGmailMessage,
  uploadDriveFile,
  type DriveFileItem,
  type GmailMessageDetail,
  type GmailMessageSummary,
} from '../lib/workspaceApi';
import {
  clearWorkspaceAccessToken,
  googleWorkspaceSignIn,
  initWorkspaceAuth,
  workspaceSignOut,
} from '../lib/workspaceAuth';

type WorkspaceTab = 'gmail' | 'drive' | 'vault';

interface FolderCrumb {
  id: string;
  name: string;
}

interface PendingConfirm {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  action: () => Promise<void>;
}

const GMAIL_LABELS = [
  { id: 'INBOX', label: 'Inbox' },
  { id: 'SENT', label: 'Sent' },
  { id: 'STARRED', label: 'Starred' },
  { id: 'DRAFT', label: 'Drafts' },
  { id: 'ALL', label: 'All Mail' },
] as const;

function formatShortDate(raw?: string): string {
  if (!raw) return '—';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function DriveItemIcon({ mimeType }: { mimeType: string }) {
  if (isFolderMime(mimeType)) return <Folder className="h-5 w-5 text-[#21C5E8]" aria-hidden="true" />;
  if (mimeType.startsWith('image/')) return <ImageIcon className="h-5 w-5 text-[#38bdf8]" aria-hidden="true" />;
  if (mimeType.includes('document') || mimeType === 'application/pdf' || mimeType.startsWith('text/')) {
    return <FileText className="h-5 w-5 text-[#168BFF]" aria-hidden="true" />;
  }
  return <File className="h-5 w-5 text-[#C8D2DF]/80" aria-hidden="true" />;
}

export function WorkspacePage() {
  usePageSEO({
    title: 'Google Workspace — Gmail & Google Drive',
    description:
      'Connect your Google account to read and send Gmail messages and browse, upload, and organize Google Drive files inside DEEP TECHNOLOGIES.',
  });

  // Auth gate state
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Workspace state
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('gmail');
  const [statusBanner, setStatusBanner] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null
  );
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Gmail state
  const [gmailLabel, setGmailLabel] = useState<string>('INBOX');
  const [gmailQuery, setGmailQuery] = useState('');
  const [messages, setMessages] = useState<GmailMessageSummary[]>([]);
  const [gmailLoading, setGmailLoading] = useState(false);
  const [gmailError, setGmailError] = useState<string | null>(null);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [messageDetail, setMessageDetail] = useState<GmailMessageDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Compose modal state
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');

  // Drive state
  const [driveQuery, setDriveQuery] = useState('');
  const [breadcrumbs, setBreadcrumbs] = useState<FolderCrumb[]>([{ id: 'root', name: 'My Drive' }]);
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [driveLoading, setDriveLoading] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New folder / rename dialog state
  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [folderBusy, setFolderBusy] = useState(false);
  const [renameTarget, setRenameTarget] = useState<DriveFileItem | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const currentFolder = breadcrumbs[breadcrumbs.length - 1];

  const notify = useCallback((kind: 'success' | 'error', text: string) => {
    setStatusBanner({ kind, text });
  }, []);

  const handleApiFailure = useCallback((err: unknown, setter: (msg: string) => void) => {
    if (err instanceof WorkspaceApiError && err.status === 401) {
      clearWorkspaceAccessToken();
      setToken(null);
      setNeedsAuth(true);
      setAuthNotice('Your Google session expired. Please sign in again to continue.');
      return;
    }
    setter(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
  }, []);

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const fetchGmail = useCallback(
    async (overrideToken?: string, overrideQuery?: string) => {
      const activeToken = overrideToken ?? token;
      if (!activeToken) return;
      setGmailLoading(true);
      setGmailError(null);
      try {
        const list = await listGmailMessages({
          token: activeToken,
          labelId: gmailLabel,
          query: overrideQuery ?? gmailQuery,
          maxResults: 20,
        });
        setMessages(list);
        if (list.length === 0) {
          setSelectedMessageId(null);
          setMessageDetail(null);
        }
      } catch (err) {
        handleApiFailure(err, (msg) => setGmailError(msg));
      } finally {
        setGmailLoading(false);
      }
    },
    [token, gmailLabel, gmailQuery, handleApiFailure]
  );

  const fetchDrive = useCallback(
    async (overrideToken?: string, overrideFolderId?: string, overrideQuery?: string) => {
      const activeToken = overrideToken ?? token;
      if (!activeToken) return;
      setDriveLoading(true);
      setDriveError(null);
      try {
        const files = await listDriveFiles({
          token: activeToken,
          folderId: overrideFolderId ?? currentFolder.id,
          query: overrideQuery ?? driveQuery,
          pageSize: 50,
        });
        setDriveFiles(files);
      } catch (err) {
        handleApiFailure(err, (msg) => setDriveError(msg));
      } finally {
        setDriveLoading(false);
      }
    },
    [token, currentFolder.id, driveQuery, handleApiFailure]
  );

  useEffect(() => {
    if (!token || needsAuth) return;
    if (activeTab === 'gmail') {
      void fetchGmail(token);
    } else if (activeTab === 'drive') {
      void fetchDrive(token);
    }
  }, [token, needsAuth, activeTab, gmailLabel, currentFolder.id, fetchGmail, fetchDrive]);

  const handleOpenMessage = useCallback(
    async (msg: GmailMessageSummary) => {
      if (!token) return;
      setSelectedMessageId(msg.id);
      setDetailLoading(true);
      setGmailError(null);
      try {
        const detail = await getGmailMessage(token, msg.id);
        setMessageDetail(detail);
      } catch (err) {
        handleApiFailure(err, (m) => setGmailError(m));
      } finally {
        setDetailLoading(false);
      }
    },
    [token, handleApiFailure]
  );

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    setStatusBanner(null);
    try {
      const result = await googleWorkspaceSignIn();
      setUser(result.user);
      setToken(result.accessToken);
      setNeedsAuth(false);
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes('popup-closed-by-user')
          ? 'Sign-in pop-up was closed before completing.'
          : 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.';
      setAuthNotice(msg);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await workspaceSignOut();
    setMessages([]);
    setSelectedMessageId(null);
    setMessageDetail(null);
    setDriveFiles([]);
    setBreadcrumbs([{ id: 'root', name: 'My Drive' }]);
    setToken(null);
    setUser(null);
    setNeedsAuth(true);
    setStatusBanner(null);
  };

  const executeConfirmedAction = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    try {
      await confirmState.action();
      setConfirmState(null);
    } catch (err) {
      setConfirmState(null);
      handleApiFailure(err, (msg) => notify('error', msg));
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleComposeSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    const to = composeTo.trim();
    const subject = composeSubject.trim();
    const body = composeBody;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      notify('error', 'Please enter a valid recipient email address.');
      return;
    }
    if (!subject) {
      notify('error', 'Please enter an email subject before sending.');
      return;
    }

    setConfirmState({
      title: 'Send this email?',
      description: `Send "${subject}" to ${to} using your connected Gmail account?`,
      confirmLabel: 'Send Email',
      destructive: false,
      action: async () => {
        await sendGmailMessage(token, { to, subject, body });
        setComposeOpen(false);
        setComposeTo('');
        setComposeSubject('');
        setComposeBody('');
        notify('success', `Email sent to ${to}.`);
        if (gmailLabel === 'SENT' || gmailLabel === 'ALL') {
          await fetchGmail(token);
        }
      },
    });
  };

  const requestTrashEmail = (msg: GmailMessageDetail | GmailMessageSummary) => {
    if (!token) return;
    setConfirmState({
      title: 'Move email to Trash?',
      description: `Move "${msg.subject}" from ${msg.from} to Gmail Trash?`,
      confirmLabel: 'Move to Trash',
      destructive: true,
      action: async () => {
        await trashGmailMessage(token, msg.id);
        setMessages((prev) => prev.filter((item) => item.id !== msg.id));
        if (selectedMessageId === msg.id) {
          setSelectedMessageId(null);
          setMessageDetail(null);
        }
        notify('success', 'Email moved to Trash.');
      },
    });
  };

  const handleCreateFolder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || !newFolderName.trim()) return;
    setFolderBusy(true);
    try {
      const parentId = currentFolder.id === 'root' ? undefined : currentFolder.id;
      const folder = await createDriveFolder(token, newFolderName.trim(), parentId);
      setFolderDialogOpen(false);
      setNewFolderName('');
      notify('success', `Folder "${folder.name}" created.`);
      await fetchDrive(token);
    } catch (err) {
      handleApiFailure(err, (msg) => notify('error', msg));
    } finally {
      setFolderBusy(false);
    }
  };

  const handleUploadSelectedFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !token) return;

    setUploadingFile(true);
    try {
      const parentId = currentFolder.id === 'root' ? undefined : currentFolder.id;
      const uploaded = await uploadDriveFile(token, file, parentId);
      notify('success', `Uploaded "${uploaded.name}" to Google Drive.`);
      await fetchDrive(token);
    } catch (err) {
      handleApiFailure(err, (msg) => notify('error', msg));
    } finally {
      setUploadingFile(false);
    }
  };

  const handleRenameSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || !renameTarget) return;
    const target = renameTarget;
    const nextName = renameValue.trim();
    if (!nextName || nextName === target.name) {
      setRenameTarget(null);
      return;
    }

    setConfirmState({
      title: 'Rename file in Google Drive?',
      description: `Rename "${target.name}" to "${nextName}"?`,
      confirmLabel: 'Rename',
      destructive: false,
      action: async () => {
        await renameDriveFile(token, target.id, nextName);
        setRenameTarget(null);
        notify('success', `Renamed to "${nextName}".`);
        await fetchDrive(token);
      },
    });
  };

  const requestTrashFile = (file: DriveFileItem) => {
    if (!token) return;
    setConfirmState({
      title: 'Move item to Trash?',
      description: `Move "${file.name}" to Google Drive Trash? You can restore it later from Trash in Google Drive.`,
      confirmLabel: 'Move to Trash',
      destructive: true,
      action: async () => {
        await trashDriveFile(token, file.id);
        setDriveFiles((prev) => prev.filter((item) => item.id !== file.id));
        notify('success', `"${file.name}" moved to Trash.`);
      },
    });
  };

  const requestPermanentDeleteFile = (file: DriveFileItem) => {
    if (!token) return;
    setConfirmState({
      title: 'Delete permanently?',
      description: `Permanently delete "${file.name}" from Google Drive? This action cannot be undone.`,
      confirmLabel: 'Delete Permanently',
      destructive: true,
      action: async () => {
        await deleteDriveFilePermanently(token, file.id);
        setDriveFiles((prev) => prev.filter((item) => item.id !== file.id));
        notify('success', `"${file.name}" was permanently deleted.`);
      },
    });
  };

  if (isCheckingAuth) {
    return (
      <PageTransition>
        <section className="flex min-h-[65vh] items-center justify-center bg-[#020817] px-5 py-24">
          <div className="flex flex-col items-center gap-4 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#21C5E8]" aria-hidden="true" />
            <p className="text-sm text-[#C8D2DF]/80">Checking Google Workspace session...</p>
          </div>
        </section>
      </PageTransition>
    );
  }

  if (needsAuth) {
    return (
      <PageTransition>
        <PageHero seed={7420}>
          <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">
            Google Workspace · Gmail &amp; Google Drive
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.4rem)] font-bold leading-[1.1] tracking-tight text-white">
            Connect Gmail and Google Drive.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/82 sm:text-lg">
            Sign in with Google to view live Gmail messages, draft and send project emails, and
            browse, upload, or organize Google Drive files directly inside your browser.
          </p>
        </PageHero>

        <section className="bg-[#020817] py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <div className="surface-card rounded-3xl p-8 sm:p-12">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="rounded-2xl border border-[#168BFF]/25 bg-[#040d1e] p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#168BFF]/35 bg-[#168BFF]/12 text-[#21C5E8]">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-display text-xl font-semibold text-white">Gmail</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#C8D2DF]/78">
                    Browse Inbox, Sent, Starred, and Drafts, read messages safely, compose and send
                    new emails with confirmation, and move messages to Trash.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#168BFF]/25 bg-[#040d1e] p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#168BFF]/35 bg-[#168BFF]/12 text-[#21C5E8]">
                    <HardDrive className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-display text-xl font-semibold text-white">
                    Google Drive
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#C8D2DF]/78">
                    Search files across Drive, navigate folders, create new folders, upload project
                    assets, rename items, and manage Trash or permanent deletions safely.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#21C5E8]/35 bg-[#06142c] p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#21C5E8]/40 bg-[#21C5E8]/12 text-[#21C5E8]">
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-display text-xl font-semibold text-white">
                    Document Vault
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#C8D2DF]/78">
                    Securely review project deliverables by stage, save approval statuses &amp;
                    notes, preview or download files, inspect versions, and control client access.
                  </p>
                </div>
              </div>

              <div className="mt-10 flex flex-col items-center gap-5 border-t border-[#C8D2DF]/12 pt-8 text-center">
                {authNotice && (
                  <div
                    role="alert"
                    className="flex w-full max-w-xl items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-950/35 p-4 text-left text-sm text-amber-100"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                    <span>{authNotice}</span>
                  </div>
                )}

                <GoogleSignInButton onClick={handleLogin} disabled={isLoggingIn} />

                <p className="flex max-w-xl items-center justify-center gap-2 text-xs text-[#C8D2DF]/68">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#21C5E8]" aria-hidden="true" />
                  <span>
                    Access tokens are kept strictly in browser memory for your current session and
                    cleared when you sign out. No emails or Drive files are stored on this server.
                  </span>
                </p>
              </div>
            </div>
          </div>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <section className="border-b border-[#C8D2DF]/12 bg-[#010611] py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">
              Google Workspace Hub
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Gmail &amp; Google Drive
            </h1>
            <p className="mt-1 text-xs text-[#C8D2DF]/74">
              Signed in as <span className="font-medium text-white">{user?.email || user?.displayName}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {activeTab !== 'vault' && (
              <button
                type="button"
                onClick={() => {
                  if (activeTab === 'gmail') void fetchGmail();
                  else void fetchDrive();
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-[#C8D2DF]/22 px-4 py-2 text-xs font-semibold text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/60 hover:text-white"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${gmailLoading || driveLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-[#C8D2DF]/22 px-4 py-2 text-xs font-semibold text-[#C8D2DF] transition-colors hover:border-red-400/60 hover:text-red-200"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="mx-auto mt-6 max-w-7xl px-5 sm:px-8">
          <div role="tablist" aria-label="Workspace tools" className="flex flex-wrap gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'gmail'}
              onClick={() => {
                setActiveTab('gmail');
                setStatusBanner(null);
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                activeTab === 'gmail'
                  ? 'bg-[#168BFF] text-white'
                  : 'border border-[#C8D2DF]/18 bg-[#061024] text-[#C8D2DF] hover:border-[#21C5E8]/55 hover:text-white'
              }`}
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Gmail</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'drive'}
              onClick={() => {
                setActiveTab('drive');
                setStatusBanner(null);
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                activeTab === 'drive'
                  ? 'bg-[#168BFF] text-white'
                  : 'border border-[#C8D2DF]/18 bg-[#061024] text-[#C8D2DF] hover:border-[#21C5E8]/55 hover:text-white'
              }`}
            >
              <HardDrive className="h-4 w-4" aria-hidden="true" />
              <span>Google Drive</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'vault'}
              onClick={() => {
                setActiveTab('vault');
                setStatusBanner(null);
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                activeTab === 'vault'
                  ? 'bg-[#168BFF] text-white'
                  : 'border border-[#C8D2DF]/18 bg-[#061024] text-[#C8D2DF] hover:border-[#21C5E8]/55 hover:text-white'
              }`}
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Deliverables Vault</span>
            </button>
          </div>
        </div>
      </section>

      <section className="bg-[#020817] py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {statusBanner && (
            <div
              role="status"
              className={`mb-6 flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
                statusBanner.kind === 'success'
                  ? 'border-[#21C5E8]/40 bg-[#061c34] text-white'
                  : 'border-red-400/40 bg-red-950/40 text-red-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {statusBanner.kind === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#21C5E8]" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
                )}
                <span>{statusBanner.text}</span>
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setStatusBanner(null)}
                className="text-[#C8D2DF] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* ==================== GMAIL TAB ==================== */}
          {activeTab === 'gmail' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2">
                  {GMAIL_LABELS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setGmailLabel(item.id)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                        gmailLabel === item.id
                          ? 'bg-[#21C5E8]/20 text-[#21C5E8] border border-[#21C5E8]/50'
                          : 'border border-[#C8D2DF]/15 bg-[#061024] text-[#C8D2DF]/82 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void fetchGmail(token ?? undefined, gmailQuery);
                    }}
                    className="flex flex-1 items-center gap-2 sm:flex-none"
                  >
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#C8D2DF]/45"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={gmailQuery}
                        onChange={(e) => setGmailQuery(e.target.value)}
                        placeholder="Search Gmail..."
                        aria-label="Search Gmail messages"
                        className="w-56 rounded-lg border border-[#C8D2DF]/18 bg-[#030916] py-2 pr-3 pl-9 text-sm text-white placeholder-[#C8D2DF]/45 focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-lg border border-[#C8D2DF]/22 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#21C5E8]/60"
                    >
                      Search
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={() => {
                      setComposeTo(SITE_CONFIG.contactEmail || '');
                      setComposeSubject('');
                      setComposeBody('');
                      setComposeOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#168BFF] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Compose</span>
                  </button>
                </div>
              </div>

              {gmailError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/40 bg-red-950/35 p-4 text-sm text-red-100"
                >
                  <span>{gmailError}</span>
                  <button
                    type="button"
                    onClick={() => void fetchGmail()}
                    className="rounded-lg border border-red-300/40 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500/20"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Message List */}
                <div className="surface-card overflow-hidden rounded-2xl lg:col-span-5">
                  <div className="border-b border-[#C8D2DF]/12 px-5 py-3.5 text-xs font-semibold text-[#C8D2DF]/75">
                    Messages ({messages.length})
                  </div>

                  {gmailLoading ? (
                    <div className="space-y-3 p-5">
                      {[0, 1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="h-18 animate-pulse rounded-xl bg-white/[0.06]"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                      <Inbox className="h-8 w-8 text-[#C8D2DF]/35" aria-hidden="true" />
                      <p className="mt-3 text-sm font-medium text-white">No messages found</p>
                      <p className="mt-1 text-xs text-[#C8D2DF]/65">
                        Try another label or clear your search query.
                      </p>
                    </div>
                  ) : (
                    <ul className="max-h-[620px] divide-y divide-[#C8D2DF]/10 overflow-y-auto">
                      {messages.map((msg) => {
                        const active = selectedMessageId === msg.id;
                        return (
                          <li key={msg.id}>
                            <button
                              type="button"
                              onClick={() => void handleOpenMessage(msg)}
                              className={`w-full px-5 py-4 text-left transition-colors ${
                                active
                                  ? 'bg-[#168BFF]/16'
                                  : 'hover:bg-white/[0.04]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`truncate text-xs ${
                                    msg.isUnread
                                      ? 'font-semibold text-[#21C5E8]'
                                      : 'text-[#C8D2DF]/72'
                                  }`}
                                >
                                  {msg.from}
                                </span>
                                <span className="shrink-0 text-[11px] text-[#C8D2DF]/55">
                                  {formatShortDate(msg.date)}
                                </span>
                              </div>
                              <p
                                className={`mt-1 truncate text-sm ${
                                  msg.isUnread ? 'font-semibold text-white' : 'text-[#C8D2DF]/92'
                                }`}
                              >
                                {msg.subject}
                              </p>
                              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#C8D2DF]/62">
                                {msg.snippet}
                              </p>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* Message Reader */}
                <div className="surface-card rounded-2xl p-6 lg:col-span-7 sm:p-8">
                  {detailLoading ? (
                    <div className="space-y-4">
                      <div className="h-7 w-2/3 animate-pulse rounded bg-white/[0.08]" />
                      <div className="h-4 w-1/2 animate-pulse rounded bg-white/[0.06]" />
                      <div className="h-44 animate-pulse rounded-xl bg-white/[0.05]" />
                    </div>
                  ) : !messageDetail ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                      <Mail className="h-9 w-9 text-[#C8D2DF]/30" aria-hidden="true" />
                      <p className="mt-3 text-sm font-medium text-white">Select an email to read</p>
                      <p className="mt-1 max-w-sm text-xs text-[#C8D2DF]/65">
                        Messages are displayed safely as plain text without running embedded HTML or
                        external trackers.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C8D2DF]/12 pb-5">
                        <div className="min-w-0 flex-1">
                          <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                            {messageDetail.subject}
                          </h2>
                          <div className="mt-3 space-y-1 text-xs text-[#C8D2DF]/78">
                            <p>
                              <span className="text-[#C8D2DF]/55">From: </span>
                              {messageDetail.from}
                            </p>
                            {messageDetail.to && (
                              <p>
                                <span className="text-[#C8D2DF]/55">To: </span>
                                {messageDetail.to}
                              </p>
                            )}
                            <p>
                              <span className="text-[#C8D2DF]/55">Date: </span>
                              {formatShortDate(messageDetail.date)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const emailMatch = messageDetail.from.match(/<([^>]+)>/);
                              setComposeTo(emailMatch ? emailMatch[1] : messageDetail.from);
                              setComposeSubject(
                                messageDetail.subject.startsWith('Re:')
                                  ? messageDetail.subject
                                  : `Re: ${messageDetail.subject}`
                              );
                              setComposeBody('');
                              setComposeOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#168BFF]/50 bg-[#168BFF]/12 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#168BFF]"
                          >
                            <Send className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reply</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => requestTrashEmail(messageDetail)}
                            aria-label="Move email to Trash"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/35 bg-red-950/25 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-600 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Trash</span>
                          </button>
                        </div>
                      </div>

                      <div className="mt-6 max-h-[480px] overflow-y-auto rounded-xl border border-[#C8D2DF]/10 bg-[#030916] p-5">
                        <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[#C8D2DF]/90">
                          {messageDetail.bodyText}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== GOOGLE DRIVE TAB ==================== */}
          {activeTab === 'drive' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                {/* Breadcrumbs */}
                <nav aria-label="Google Drive folders" className="flex flex-wrap items-center gap-1.5 text-sm">
                  {breadcrumbs.map((crumb, idx) => (
                    <div key={crumb.id} className="flex items-center gap-1.5">
                      {idx > 0 && (
                        <ChevronRight className="h-4 w-4 text-[#C8D2DF]/45" aria-hidden="true" />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setDriveQuery('');
                          setBreadcrumbs((prev) => prev.slice(0, idx + 1));
                        }}
                        className={`rounded px-2 py-1 text-xs font-semibold transition-colors ${
                          idx === breadcrumbs.length - 1
                            ? 'text-[#21C5E8]'
                            : 'text-[#C8D2DF]/78 hover:text-white'
                        }`}
                      >
                        {crumb.name}
                      </button>
                    </div>
                  ))}
                </nav>

                {/* Drive Actions */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void fetchDrive(token ?? undefined, currentFolder.id, driveQuery);
                    }}
                    className="flex items-center gap-2"
                  >
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#C8D2DF]/45"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={driveQuery}
                        onChange={(e) => setDriveQuery(e.target.value)}
                        placeholder="Search Drive files..."
                        aria-label="Search Google Drive files"
                        className="w-52 rounded-lg border border-[#C8D2DF]/18 bg-[#030916] py-2 pr-3 pl-9 text-sm text-white placeholder-[#C8D2DF]/45 focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-lg border border-[#C8D2DF]/22 px-3 py-2 text-xs font-semibold text-white hover:border-[#21C5E8]/60"
                    >
                      Search
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={() => {
                      setNewFolderName('');
                      setFolderDialogOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8D2DF]/22 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#21C5E8]/60"
                  >
                    <FolderPlus className="h-4 w-4 text-[#21C5E8]" aria-hidden="true" />
                    <span>New Folder</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleUploadSelectedFile}
                    className="hidden"
                    aria-label="Upload file to Google Drive"
                  />
                  <button
                    type="button"
                    disabled={uploadingFile}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#168BFF] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611] disabled:opacity-60"
                  >
                    {uploadingFile ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Upload className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{uploadingFile ? 'Uploading...' : 'Upload File'}</span>
                  </button>
                </div>
              </div>

              {driveError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/40 bg-red-950/35 p-4 text-sm text-red-100"
                >
                  <span>{driveError}</span>
                  <button
                    type="button"
                    onClick={() => void fetchDrive()}
                    className="rounded-lg border border-red-300/40 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500/20"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div className="surface-card overflow-hidden rounded-2xl">
                {driveLoading ? (
                  <div className="space-y-3 p-6">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-12 animate-pulse rounded-lg bg-white/[0.06]" />
                    ))}
                  </div>
                ) : driveFiles.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                    <HardDrive className="h-9 w-9 text-[#C8D2DF]/30" aria-hidden="true" />
                    <p className="mt-3 text-sm font-medium text-white">No files in this folder</p>
                    <p className="mt-1 text-xs text-[#C8D2DF]/65">
                      Upload a file, create a new folder, or try a different search term.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-sm">
                      <thead className="border-b border-[#C8D2DF]/12 text-xs font-medium text-[#C8D2DF]/65">
                        <tr>
                          <th className="px-5 py-3.5">Name</th>
                          <th className="px-4 py-3.5">Type</th>
                          <th className="px-4 py-3.5">Modified</th>
                          <th className="px-4 py-3.5">Size</th>
                          <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#C8D2DF]/10">
                        {driveFiles.map((file) => {
                          const folder = isFolderMime(file.mimeType);
                          return (
                            <tr key={file.id} className="transition-colors hover:bg-white/[0.03]">
                              <td className="px-5 py-3.5">
                                {folder ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDriveQuery('');
                                      setBreadcrumbs((prev) => [
                                        ...prev,
                                        { id: file.id, name: file.name },
                                      ]);
                                    }}
                                    className="inline-flex items-center gap-3 font-medium text-white hover:text-[#21C5E8]"
                                  >
                                    <DriveItemIcon mimeType={file.mimeType} />
                                    <span>{file.name}</span>
                                  </button>
                                ) : (
                                  <div className="inline-flex items-center gap-3 font-medium text-white">
                                    <DriveItemIcon mimeType={file.mimeType} />
                                    <span>{file.name}</span>
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-3.5 text-xs text-[#C8D2DF]/74">
                                {getMimeFriendlyLabel(file.mimeType)}
                              </td>
                              <td className="px-4 py-3.5 text-xs text-[#C8D2DF]/74">
                                {formatShortDate(file.modifiedTime)}
                              </td>
                              <td className="px-4 py-3.5 font-mono text-xs text-[#C8D2DF]/74">
                                {folder ? '—' : formatDriveFileSize(file.size)}
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex items-center justify-end gap-2">
                                  {file.webViewLink && (
                                    <a
                                      href={file.webViewLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      aria-label={`Open ${file.name} in Google Drive`}
                                      title="Open in Drive"
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] hover:border-[#21C5E8]/60 hover:text-white"
                                    >
                                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRenameTarget(file);
                                      setRenameValue(file.name);
                                    }}
                                    aria-label={`Rename ${file.name}`}
                                    title="Rename"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] hover:border-[#21C5E8]/60 hover:text-white"
                                  >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => requestTrashFile(file)}
                                    aria-label={`Move ${file.name} to Trash`}
                                    title="Move to Trash"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] hover:border-amber-400/60 hover:text-amber-200"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => requestPermanentDeleteFile(file)}
                                    className="rounded-lg border border-red-400/30 px-2.5 py-1.5 text-[11px] font-semibold text-red-200 hover:bg-red-600 hover:text-white"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== DELIVERABLES VAULT TAB ==================== */}
          {activeTab === 'vault' && token && (
            <DocumentVaultPanel
              token={token}
              onUnauthorized={() => {
                clearWorkspaceAccessToken();
                setToken(null);
                setNeedsAuth(true);
                setAuthNotice('Your Google session expired. Please sign in again to continue.');
              }}
              onNotify={notify}
            />
          )}
        </div>
      </section>

      {/* Compose Email Modal */}
      <AnimatePresence>
        {composeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#010611]/85 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="compose-email-title"
            onClick={() => setComposeOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleComposeSubmit}
              className="w-full max-w-xl space-y-4 rounded-2xl border border-[#C8D2DF]/20 bg-[#061024] p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 id="compose-email-title" className="font-display text-xl font-bold text-white">
                  Compose Email
                </h2>
                <button
                  type="button"
                  aria-label="Close compose dialog"
                  onClick={() => setComposeOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div>
                <label htmlFor="compose-to" className="mb-1.5 block text-xs font-medium text-white">
                  Recipient Email
                </label>
                <input
                  id="compose-to"
                  type="email"
                  required
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  placeholder="client@example.com"
                  className="w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-4 py-2.5 text-sm text-white placeholder-[#C8D2DF]/45 focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30"
                />
              </div>

              <div>
                <label htmlFor="compose-subject" className="mb-1.5 block text-xs font-medium text-white">
                  Subject
                </label>
                <input
                  id="compose-subject"
                  type="text"
                  required
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  placeholder="Project enquiry update"
                  className="w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-4 py-2.5 text-sm text-white placeholder-[#C8D2DF]/45 focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30"
                />
              </div>

              <div>
                <label htmlFor="compose-body" className="mb-1.5 block text-xs font-medium text-white">
                  Message
                </label>
                <textarea
                  id="compose-body"
                  rows={6}
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  placeholder="Write your message..."
                  className="w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-4 py-2.5 text-sm text-white placeholder-[#C8D2DF]/45 focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setComposeOpen(false)}
                  className="rounded-lg border border-[#C8D2DF]/22 px-4 py-2 text-sm font-medium text-[#C8D2DF] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#168BFF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#21C5E8] hover:text-[#010611]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Review &amp; Send</span>
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Folder Dialog */}
      <AnimatePresence>
        {folderDialogOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#010611]/85 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-folder-title"
            onClick={() => setFolderDialogOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleCreateFolder}
              className="w-full max-w-md space-y-4 rounded-2xl border border-[#C8D2DF]/20 bg-[#061024] p-6 shadow-2xl"
            >
              <h2 id="new-folder-title" className="font-display text-lg font-bold text-white">
                Create New Folder
              </h2>
              <input
                type="text"
                required
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Folder name"
                className="w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-4 py-2.5 text-sm text-white placeholder-[#C8D2DF]/45 focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30"
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setFolderDialogOpen(false)}
                  className="rounded-lg border border-[#C8D2DF]/22 px-4 py-2 text-sm text-[#C8D2DF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={folderBusy}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#168BFF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#21C5E8] hover:text-[#010611] disabled:opacity-60"
                >
                  {folderBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>Create</span>
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rename File Dialog */}
      <AnimatePresence>
        {renameTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#010611]/85 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rename-file-title"
            onClick={() => setRenameTarget(null)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleRenameSubmit}
              className="w-full max-w-md space-y-4 rounded-2xl border border-[#C8D2DF]/20 bg-[#061024] p-6 shadow-2xl"
            >
              <h2 id="rename-file-title" className="font-display text-lg font-bold text-white">
                Rename Item
              </h2>
              <input
                type="text"
                required
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                className="w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-4 py-2.5 text-sm text-white placeholder-[#C8D2DF]/45 focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30"
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRenameTarget(null)}
                  className="rounded-lg border border-[#C8D2DF]/22 px-4 py-2 text-sm text-[#C8D2DF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#168BFF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#21C5E8] hover:text-[#010611]"
                >
                  Continue
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mandatory Confirmation Modal for All Mutating / Destructive Operations */}
      <ConfirmActionModal
        open={confirmState !== null}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel || 'Confirm'}
        destructive={confirmState?.destructive}
        busy={confirmBusy}
        onConfirm={() => void executeConfirmedAction()}
        onCancel={() => {
          if (!confirmBusy) setConfirmState(null);
        }}
      />
    </PageTransition>
  );
}
