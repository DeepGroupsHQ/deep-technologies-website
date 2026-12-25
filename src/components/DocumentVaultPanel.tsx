import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  File,
  FileText,
  FolderOpen,
  FolderPlus,
  History,
  Image as ImageIcon,
  Loader2,
  Lock,
  MessageSquareWarning,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  VAULT_ROOT_FOLDER_NAME,
  VAULT_STAGES,
  WorkspaceApiError,
  createVaultFolderStructure,
  deleteDriveFilePermanently,
  fetchDriveFileBlob,
  findExistingVaultFolder,
  formatDriveFileSize,
  getMimeFriendlyLabel,
  listDriveFoldersForVault,
  listDrivePermissions,
  listDriveRevisions,
  listVaultDeliverables,
  loadVaultFolderInfo,
  revokeDrivePermission,
  shareDriveFile,
  trashDriveFile,
  updateVaultDeliverableMeta,
  uploadVaultDeliverable,
  type DriveFileItem,
  type DrivePermissionItem,
  type DriveRevisionItem,
  type VaultDeliverable,
  type VaultFolderInfo,
  type VaultReviewStatus,
  type VaultStageId,
} from '../lib/workspaceApi';
import { ConfirmActionModal } from './ConfirmActionModal';

interface DocumentVaultPanelProps {
  token: string;
  onUnauthorized: () => void;
  onNotify: (kind: 'success' | 'error', text: string) => void;
}

interface PendingConfirm {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  action: () => Promise<void>;
}

const VAULT_FOLDER_STORAGE_KEY = 'dt_vault_folder_id';

const STATUS_META: Record<
  VaultReviewStatus,
  { label: string; className: string; icon: typeof Clock }
> = {
  awaiting_review: {
    label: 'Awaiting Review',
    className: 'border-amber-400/35 bg-amber-950/35 text-amber-200',
    icon: Clock,
  },
  changes_requested: {
    label: 'Changes Requested',
    className: 'border-orange-400/35 bg-orange-950/35 text-orange-200',
    icon: MessageSquareWarning,
  },
  approved: {
    label: 'Approved',
    className: 'border-emerald-400/35 bg-emerald-950/35 text-emerald-200',
    icon: CheckCircle2,
  },
  delivered: {
    label: 'Final Handover',
    className: 'border-[#21C5E8]/40 bg-[#0b2744] text-[#21C5E8]',
    icon: ShieldCheck,
  },
};

function formatDateTime(raw?: string): string {
  if (!raw) return '—';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function DeliverableIcon({ mimeType }: { mimeType: string }) {
  if (mimeType.startsWith('image/')) {
    return <ImageIcon className="h-5 w-5 text-[#38bdf8]" aria-hidden="true" />;
  }
  if (
    mimeType.includes('document') ||
    mimeType === 'application/pdf' ||
    mimeType.startsWith('text/')
  ) {
    return <FileText className="h-5 w-5 text-[#168BFF]" aria-hidden="true" />;
  }
  return <File className="h-5 w-5 text-[#C8D2DF]/80" aria-hidden="true" />;
}

export function DocumentVaultPanel({
  token,
  onUnauthorized,
  onNotify,
}: DocumentVaultPanelProps) {
  const [vault, setVault] = useState<VaultFolderInfo | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [creatingVault, setCreatingVault] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [availableFolders, setAvailableFolders] = useState<DriveFileItem[]>([]);
  const [showFolderPicker, setShowFolderPicker] = useState(false);
  const [loadingFolders, setLoadingFolders] = useState(false);

  const [deliverables, setDeliverables] = useState<VaultDeliverable[]>([]);
  const [stageFilter, setStageFilter] = useState<'all' | VaultStageId | 'general'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | VaultReviewStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Upload state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadStage, setUploadStage] = useState<VaultStageId | 'general'>('review');
  const [uploadNote, setUploadNote] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  // Selected Deliverable Review Drawer
  const [selected, setSelected] = useState<VaultDeliverable | null>(null);
  const [drawerTab, setDrawerTab] = useState<'review' | 'access' | 'versions'>('review');
  const [reviewStatusDraft, setReviewStatusDraft] =
    useState<VaultReviewStatus>('awaiting_review');
  const [reviewNoteDraft, setReviewNoteDraft] = useState('');

  // Preview state (authenticated blob URL safely revoked on cleanup)
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [previewText, setPreviewText] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Access / Permissions state
  const [permissions, setPermissions] = useState<DrivePermissionItem[]>([]);
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  const [shareRole, setShareRole] = useState<'reader' | 'commenter'>('commenter');

  // Revision history state
  const [revisions, setRevisions] = useState<DriveRevisionItem[]>([]);
  const [loadingRevisions, setLoadingRevisions] = useState(false);
  const [revisionsNote, setRevisionsNote] = useState<string | null>(null);

  // Mandatory confirm modal
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const handleApiError = useCallback(
    (err: unknown, fallbackSetter?: (msg: string) => void) => {
      if (err instanceof WorkspaceApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      const message =
        err instanceof Error ? err.message : 'Unable to reach Google Drive right now.';
      if (fallbackSetter) fallbackSetter(message);
      else onNotify('error', message);
    },
    [onUnauthorized, onNotify]
  );

  // Revoke any object URL on change/unmount
  useEffect(() => {
    return () => {
      if (previewImageUrl) {
        URL.revokeObjectURL(previewImageUrl);
      }
    };
  }, [previewImageUrl]);

  const loadDeliverables = useCallback(
    async (activeVault: VaultFolderInfo) => {
      setLoadingFiles(true);
      setError(null);
      try {
        const items = await listVaultDeliverables(token, activeVault);
        setDeliverables(items);
        setSelected((prev) =>
          prev ? items.find((item) => item.id === prev.id) ?? null : null
        );
      } catch (err) {
        handleApiError(err, setError);
      } finally {
        setLoadingFiles(false);
      }
    },
    [token, handleApiError]
  );

  const discoverVault = useCallback(async () => {
    setInitializing(true);
    setError(null);
    try {
      let rememberedId = '';
      try {
        rememberedId = window.localStorage.getItem(VAULT_FOLDER_STORAGE_KEY) || '';
      } catch {
        // Ignore storage errors
      }

      if (rememberedId) {
        try {
          const info = await loadVaultFolderInfo(token, rememberedId);
          setVault(info);
          await loadDeliverables(info);
          return;
        } catch (err) {
          if (err instanceof WorkspaceApiError && err.status === 401) {
            onUnauthorized();
            return;
          }
          // Stored folder missing or inaccessible — fall back to discovery
          try {
            window.localStorage.removeItem(VAULT_FOLDER_STORAGE_KEY);
          } catch {
            // Ignore
          }
        }
      }

      const existing = await findExistingVaultFolder(token);
      if (existing) {
        setVault(existing);
        try {
          window.localStorage.setItem(VAULT_FOLDER_STORAGE_KEY, existing.id);
        } catch {
          // Ignore
        }
        await loadDeliverables(existing);
      } else {
        setVault(null);
        setDeliverables([]);
      }
    } catch (err) {
      handleApiError(err, setError);
    } finally {
      setInitializing(false);
    }
  }, [token, loadDeliverables, handleApiError, onUnauthorized]);

  useEffect(() => {
    void discoverVault();
  }, [discoverVault]);

  const openFolderPicker = async () => {
    setShowFolderPicker(true);
    setLoadingFolders(true);
    try {
      const folders = await listDriveFoldersForVault(token);
      setAvailableFolders(folders);
    } catch (err) {
      handleApiError(err);
    } finally {
      setLoadingFolders(false);
    }
  };

  const handleSelectExistingFolder = async (folderId: string) => {
    setShowFolderPicker(false);
    setInitializing(true);
    setError(null);
    try {
      const info = await loadVaultFolderInfo(token, folderId);
      setVault(info);
      try {
        window.localStorage.setItem(VAULT_FOLDER_STORAGE_KEY, info.id);
      } catch {
        // Ignore
      }
      await loadDeliverables(info);
      onNotify('success', `Connected "${info.name}" as your Document Vault.`);
    } catch (err) {
      handleApiError(err, setError);
    } finally {
      setInitializing(false);
    }
  };

  const requestCreateVault = () => {
    setConfirmState({
      title: 'Initialize Project Deliverables Vault?',
      description: `This will create "${VAULT_ROOT_FOLDER_NAME}" in your Google Drive with 5 stage folders (Proposals, UI/UX Designs, Staging & Review, Final Handover, and Invoices & Terms).`,
      confirmLabel: 'Create Vault Folders',
      destructive: false,
      action: async () => {
        setCreatingVault(true);
        try {
          const info = await createVaultFolderStructure(token);
          setVault(info);
          try {
            window.localStorage.setItem(VAULT_FOLDER_STORAGE_KEY, info.id);
          } catch {
            // Ignore
          }
          setDeliverables([]);
          onNotify('success', 'Document Vault folder structure created in Google Drive.');
        } finally {
          setCreatingVault(false);
        }
      },
    });
  };

  const executeConfirmedAction = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    try {
      await confirmState.action();
      setConfirmState(null);
    } catch (err) {
      setConfirmState(null);
      handleApiError(err);
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleUploadSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!vault || !uploadFile) return;

    const targetFolder =
      uploadStage !== 'general' && vault.stageFolders[uploadStage]
        ? vault.stageFolders[uploadStage]!.id
        : vault.id;

    setUploading(true);
    try {
      await uploadVaultDeliverable(token, uploadFile, targetFolder, uploadStage, uploadNote);
      setUploadModalOpen(false);
      setUploadFile(null);
      setUploadNote('');
      onNotify('success', `Uploaded "${uploadFile.name}" to the deliverables vault.`);
      await loadDeliverables(vault);
    } catch (err) {
      handleApiError(err);
    } finally {
      setUploading(false);
    }
  };

  const loadDrawerDetails = useCallback(
    async (item: VaultDeliverable) => {
      setPreviewImageUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      setPreviewText(null);
      setPreviewError(null);
      setPermissions([]);
      setRevisions([]);
      setRevisionsNote(null);

      // Load permissions
      setLoadingPermissions(true);
      listDrivePermissions(token, item.id)
        .then(setPermissions)
        .catch((err) => handleApiError(err))
        .finally(() => setLoadingPermissions(false));

      // Load revisions
      setLoadingRevisions(true);
      listDriveRevisions(token, item.id)
        .then((list) => {
          setRevisions(list);
          if (list.length === 0) {
            setRevisionsNote('No revision snapshots returned for this file.');
          }
        })
        .catch(() => {
          setRevisionsNote(
            'Version history is not exposed for this file type or requires owner access.'
          );
        })
        .finally(() => setLoadingRevisions(false));
    },
    [token, handleApiError]
  );

  const openDeliverableDrawer = (item: VaultDeliverable) => {
    setSelected(item);
    setDrawerTab('review');
    setReviewStatusDraft(item.reviewStatus);
    setReviewNoteDraft(item.reviewNote);
    setShareEmail('');
    void loadDrawerDetails(item);
  };

  const handleLoadInlinePreview = async (item: VaultDeliverable) => {
    setPreviewLoading(true);
    setPreviewError(null);
    setPreviewText(null);
    setPreviewImageUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });

    try {
      if (
        item.mimeType.startsWith('image/') ||
        item.mimeType.startsWith('text/') ||
        item.mimeType === 'application/json'
      ) {
        const { blob } = await fetchDriveFileBlob(token, item);
        if (item.mimeType.startsWith('image/')) {
          const objectUrl = URL.createObjectURL(blob);
          setPreviewImageUrl(objectUrl);
        } else {
          const text = await blob.text();
          setPreviewText(text.slice(0, 12000));
        }
      } else {
        setPreviewError(
          'Inline preview supports images and plain-text files. Use Download or Open in Drive to review this file.'
        );
      }
    } catch (err) {
      handleApiError(err, setPreviewError);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleDownload = async (item: VaultDeliverable) => {
    setDownloadingId(item.id);
    try {
      const { blob, downloadName } = await fetchDriveFileBlob(token, item);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = downloadName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      onNotify('success', `Downloaded "${downloadName}".`);
    } catch (err) {
      handleApiError(err);
    } finally {
      setDownloadingId(null);
    }
  };

  const requestSaveReview = (nextStatus?: VaultReviewStatus) => {
    if (!selected || !vault) return;
    const statusToSave = nextStatus ?? reviewStatusDraft;
    const label = STATUS_META[statusToSave].label;

    setConfirmState({
      title: `Update status to "${label}"?`,
      description: `Save review status "${label}" and your review note on "${selected.name}" in Google Drive?`,
      confirmLabel: 'Save Review',
      destructive: false,
      action: async () => {
        await updateVaultDeliverableMeta(token, selected.id, {
          status: statusToSave,
          stageId: selected.stageId,
          reviewNote: reviewNoteDraft,
        });
        setReviewStatusDraft(statusToSave);
        onNotify('success', `Updated "${selected.name}" to ${label}.`);
        await loadDeliverables(vault);
      },
    });
  };

  const handleShareSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    const email = shareEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      onNotify('error', 'Please enter a valid email address.');
      return;
    }
    const roleLabel = shareRole === 'commenter' ? 'Commenter' : 'Viewer';

    setConfirmState({
      title: 'Share deliverable with client?',
      description: `Grant ${roleLabel} access for "${selected.name}" to ${email}? Google Drive will send a notification email.`,
      confirmLabel: 'Grant Access',
      destructive: false,
      action: async () => {
        await shareDriveFile(token, selected.id, email, shareRole);
        setShareEmail('');
        onNotify('success', `Shared "${selected.name}" with ${email} (${roleLabel}).`);
        const updated = await listDrivePermissions(token, selected.id);
        setPermissions(updated);
      },
    });
  };

  const requestRevokeAccess = (perm: DrivePermissionItem) => {
    if (!selected) return;
    const targetName = perm.emailAddress || perm.displayName || perm.type;
    setConfirmState({
      title: 'Revoke access?',
      description: `Remove ${targetName}'s access to "${selected.name}"?`,
      confirmLabel: 'Revoke Access',
      destructive: true,
      action: async () => {
        await revokeDrivePermission(token, selected.id, perm.id);
        setPermissions((prev) => prev.filter((p) => p.id !== perm.id));
        onNotify('success', `Revoked access for ${targetName}.`);
      },
    });
  };

  const requestTrashDeliverable = (item: VaultDeliverable) => {
    if (!vault) return;
    setConfirmState({
      title: 'Move deliverable to Trash?',
      description: `Move "${item.name}" to Google Drive Trash?`,
      confirmLabel: 'Move to Trash',
      destructive: true,
      action: async () => {
        await trashDriveFile(token, item.id);
        if (selected?.id === item.id) setSelected(null);
        onNotify('success', `Moved "${item.name}" to Trash.`);
        await loadDeliverables(vault);
      },
    });
  };

  const requestDeleteDeliverable = (item: VaultDeliverable) => {
    if (!vault) return;
    setConfirmState({
      title: 'Delete deliverable permanently?',
      description: `Permanently delete "${item.name}" from Google Drive? This action cannot be undone.`,
      confirmLabel: 'Delete Permanently',
      destructive: true,
      action: async () => {
        await deleteDriveFilePermanently(token, item.id);
        if (selected?.id === item.id) setSelected(null);
        onNotify('success', `Deleted "${item.name}" permanently.`);
        await loadDeliverables(vault);
      },
    });
  };

  const counts = useMemo(() => {
    const result = {
      all: deliverables.length,
      awaiting_review: 0,
      changes_requested: 0,
      approved: 0,
      delivered: 0,
    };
    for (const item of deliverables) {
      result[item.reviewStatus] += 1;
    }
    return result;
  }, [deliverables]);

  const filteredDeliverables = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return deliverables.filter((item) => {
      if (stageFilter !== 'all' && item.stageId !== stageFilter) return false;
      if (statusFilter !== 'all' && item.reviewStatus !== statusFilter) return false;
      if (q) {
        const hay = `${item.name} ${item.stageLabel} ${item.reviewNote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [deliverables, stageFilter, statusFilter, searchQuery]);

  if (initializing) {
    return (
      <div className="surface-card flex flex-col items-center justify-center rounded-2xl px-6 py-20 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#21C5E8]" aria-hidden="true" />
        <p className="mt-3 text-sm text-[#C8D2DF]/80">
          Locating your Google Drive Deliverables Vault...
        </p>
      </div>
    );
  }

  // Empty/Setup state when no vault folder is linked yet
  if (!vault) {
    return (
      <div className="space-y-6">
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/40 bg-red-950/35 p-4 text-sm text-red-100"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void discoverVault()}
              className="rounded-lg border border-red-300/40 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500/20"
            >
              Retry
            </button>
          </div>
        )}

        <div className="surface-card rounded-3xl p-8 sm:p-12">
          <div className="mx-auto max-w-2xl text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#21C5E8]/35 bg-[#168BFF]/12 text-[#21C5E8]">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">
              Set up your Project Deliverables Vault
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/80 sm:text-base">
              Keep proposals, UI/UX mockups, staging previews, handover docs, and invoices organized
              inside a dedicated Google Drive folder—with review statuses, client notes, sharing
              controls, and version history.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
              {VAULT_STAGES.map((stage) => (
                <div
                  key={stage.id}
                  className="flex items-center gap-2.5 rounded-xl border border-[#C8D2DF]/12 bg-[#040d1e] px-4 py-2.5 text-xs text-[#C8D2DF]/85"
                >
                  <FolderOpen className="h-4 w-4 shrink-0 text-[#21C5E8]" aria-hidden="true" />
                  <span>{stage.folderName}</span>
                </div>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                disabled={creatingVault}
                onClick={requestCreateVault}
                className="inline-flex items-center gap-2 rounded-lg bg-[#168BFF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611] disabled:opacity-60"
              >
                {creatingVault ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <FolderPlus className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Initialize Vault Folder</span>
              </button>

              <button
                type="button"
                onClick={() => void openFolderPicker()}
                className="inline-flex items-center gap-2 rounded-lg border border-[#C8D2DF]/25 px-5 py-3 text-sm font-semibold text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/60 hover:text-white"
              >
                <FolderOpen className="h-4 w-4 text-[#21C5E8]" aria-hidden="true" />
                <span>Connect Existing Folder</span>
              </button>
            </div>
          </div>
        </div>

        {/* Existing Folder Picker Modal */}
        <AnimatePresence>
          {showFolderPicker && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#010611]/85 p-4 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-labelledby="vault-folder-picker-title"
              onClick={() => setShowFolderPicker(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg rounded-2xl border border-[#C8D2DF]/20 bg-[#061024] p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between gap-4">
                  <h3
                    id="vault-folder-picker-title"
                    className="font-display text-lg font-bold text-white"
                  >
                    Select a Google Drive folder
                  </h3>
                  <button
                    type="button"
                    aria-label="Close folder picker"
                    onClick={() => setShowFolderPicker(false)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] hover:text-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
                  {loadingFolders ? (
                    <div className="flex items-center justify-center py-10">
                      <Loader2 className="h-5 w-5 animate-spin text-[#21C5E8]" aria-hidden="true" />
                    </div>
                  ) : availableFolders.length === 0 ? (
                    <p className="py-8 text-center text-sm text-[#C8D2DF]/68">
                      No folders found in your Google Drive. Use &ldquo;Initialize Vault Folder&rdquo;
                      instead.
                    </p>
                  ) : (
                    availableFolders.map((folder) => (
                      <button
                        key={folder.id}
                        type="button"
                        onClick={() => void handleSelectExistingFolder(folder.id)}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#C8D2DF]/12 bg-[#040d1e] px-4 py-3 text-left text-sm text-white transition-colors hover:border-[#21C5E8]/55 hover:bg-[#091c3a]"
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <FolderOpen className="h-4 w-4 shrink-0 text-[#21C5E8]" aria-hidden="true" />
                          <span className="truncate font-medium">{folder.name}</span>
                        </span>
                        <span className="shrink-0 text-xs text-[#C8D2DF]/55">Select</span>
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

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
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Vault Header Bar */}
      <div className="surface-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-[#21C5E8]">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Connected Google Drive Vault</span>
          </div>
          <h2 className="mt-1 truncate font-display text-xl font-bold text-white">{vault.name}</h2>
          <p className="mt-0.5 text-xs text-[#C8D2DF]/68">
            All deliverables are stored securely inside your Google Drive account. No files are
            copied to third-party servers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {vault.webViewLink && (
            <a
              href={vault.webViewLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8D2DF]/22 px-3.5 py-2 text-xs font-semibold text-[#C8D2DF] hover:border-[#21C5E8]/60 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open in Drive</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => void openFolderPicker()}
            className="rounded-lg border border-[#C8D2DF]/22 px-3.5 py-2 text-xs font-semibold text-[#C8D2DF] hover:border-[#21C5E8]/60 hover:text-white"
          >
            Switch Folder
          </button>
          <button
            type="button"
            onClick={() => void loadDeliverables(vault)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8D2DF]/22 px-3.5 py-2 text-xs font-semibold text-[#C8D2DF] hover:border-[#21C5E8]/60 hover:text-white"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingFiles ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setUploadStage(stageFilter !== 'all' ? stageFilter : 'review');
              setUploadNote('');
              setUploadFile(null);
              setUploadModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#168BFF] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload Deliverable</span>
          </button>
        </div>
      </div>

      {/* Live Review Status Counts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {(
          [
            { id: 'all', label: 'All Deliverables', value: counts.all },
            { id: 'awaiting_review', label: 'Awaiting Review', value: counts.awaiting_review },
            {
              id: 'changes_requested',
              label: 'Changes Requested',
              value: counts.changes_requested,
            },
            { id: 'approved', label: 'Approved', value: counts.approved },
            { id: 'delivered', label: 'Final Handover', value: counts.delivered },
          ] as const
        ).map((card) => {
          const active = statusFilter === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setStatusFilter(card.id)}
              className={`rounded-xl border p-4 text-left transition-colors ${
                active
                  ? 'border-[#168BFF] bg-[#168BFF]/15'
                  : 'border-[#C8D2DF]/14 bg-[#050f22] hover:border-[#21C5E8]/45'
              }`}
            >
              <p className="text-[11px] font-medium text-[#C8D2DF]/70">{card.label}</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-white">
                {card.value}
              </p>
            </button>
          );
        })}
      </div>

      {/* Stage Filter & Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStageFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              stageFilter === 'all'
                ? 'border border-[#21C5E8]/55 bg-[#21C5E8]/18 text-[#21C5E8]'
                : 'border border-[#C8D2DF]/15 bg-[#061024] text-[#C8D2DF]/80 hover:text-white'
            }`}
          >
            All Stages
          </button>
          {VAULT_STAGES.map((stage) => (
            <button
              key={stage.id}
              type="button"
              onClick={() => setStageFilter(stage.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                stageFilter === stage.id
                  ? 'border border-[#21C5E8]/55 bg-[#21C5E8]/18 text-[#21C5E8]'
                  : 'border border-[#C8D2DF]/15 bg-[#061024] text-[#C8D2DF]/80 hover:text-white'
              }`}
            >
              {stage.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#C8D2DF]/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter deliverables..."
            aria-label="Filter project deliverables"
            className="w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] py-2 pr-3 pl-9 text-sm text-white placeholder-[#C8D2DF]/45 focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30 sm:w-64"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/40 bg-red-950/35 p-4 text-sm text-red-100"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadDeliverables(vault)}
            className="rounded-lg border border-red-300/40 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500/20"
          >
            Retry
          </button>
        </div>
      )}

      {/* Deliverables Table + Inline Review Drawer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className={`surface-card overflow-hidden rounded-2xl ${selected ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          {loadingFiles ? (
            <div className="space-y-3 p-6">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-white/[0.06]" />
              ))}
            </div>
          ) : filteredDeliverables.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <Lock className="h-9 w-9 text-[#C8D2DF]/30" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-white">No deliverables match this view</p>
              <p className="mt-1 max-w-md text-xs text-[#C8D2DF]/65">
                Upload a proposal, design mockup, invoice, or final handover document into this
                vault, or clear your current stage/status filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-[#C8D2DF]/12 text-xs font-medium text-[#C8D2DF]/65">
                  <tr>
                    <th className="px-5 py-3.5">Deliverable</th>
                    <th className="px-4 py-3.5">Stage</th>
                    <th className="px-4 py-3.5">Review Status</th>
                    <th className="px-4 py-3.5">Modified</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C8D2DF]/10">
                  {filteredDeliverables.map((item) => {
                    const meta = STATUS_META[item.reviewStatus];
                    const StatusIcon = meta.icon;
                    const isSelected = selected?.id === item.id;
                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-[#168BFF]/14' : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => openDeliverableDrawer(item)}
                            className="flex items-center gap-3 text-left"
                          >
                            <DeliverableIcon mimeType={item.mimeType} />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-white hover:text-[#21C5E8]">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-[#C8D2DF]/58">
                                {getMimeFriendlyLabel(item.mimeType)} ·{' '}
                                {formatDriveFileSize(item.size)}
                                {item.shared ? ' · Shared' : ' · Private'}
                              </p>
                            </div>
                          </button>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#C8D2DF]/80">{item.stageLabel}</td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${meta.className}`}
                          >
                            <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{meta.label}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#C8D2DF]/70 whitespace-nowrap">
                          {formatDateTime(item.modifiedTime)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openDeliverableDrawer(item)}
                              aria-label={`Review ${item.name}`}
                              title="Review Deliverable"
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#168BFF]/45 bg-[#168BFF]/12 px-2.5 text-xs font-semibold text-white hover:bg-[#168BFF]"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Review</span>
                            </button>
                            <button
                              type="button"
                              disabled={downloadingId === item.id}
                              onClick={() => void handleDownload(item)}
                              aria-label={`Download ${item.name}`}
                              title="Download / Export"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] hover:border-[#21C5E8]/60 hover:text-white disabled:opacity-50"
                            >
                              {downloadingId === item.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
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

        {/* Review Detail Panel */}
        {selected && (
          <aside className="surface-card rounded-2xl p-6 lg:col-span-5">
            <div className="flex items-start justify-between gap-3 border-b border-[#C8D2DF]/12 pb-4">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#21C5E8]">{selected.stageLabel}</p>
                <h3 className="mt-1 break-words font-display text-lg font-bold text-white">
                  {selected.name}
                </h3>
                <p className="mt-1 text-xs text-[#C8D2DF]/65">
                  {getMimeFriendlyLabel(selected.mimeType)} · {formatDriveFileSize(selected.size)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close review panel"
                onClick={() => setSelected(null)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Quick Actions */}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleLoadInlinePreview(selected)}
                disabled={previewLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8D2DF]/22 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#21C5E8]/60 disabled:opacity-60"
              >
                {previewLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5 text-[#21C5E8]" aria-hidden="true" />
                )}
                <span>Preview</span>
              </button>
              <button
                type="button"
                disabled={downloadingId === selected.id}
                onClick={() => void handleDownload(selected)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8D2DF]/22 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#21C5E8]/60 disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5 text-[#21C5E8]" aria-hidden="true" />
                <span>Download</span>
              </button>
              {selected.webViewLink && (
                <a
                  href={selected.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8D2DF]/22 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#21C5E8]/60"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#21C5E8]" aria-hidden="true" />
                  <span>Open in Drive</span>
                </a>
              )}
            </div>

            {/* Inline Preview Box */}
            {(previewImageUrl || previewText || previewError) && (
              <div className="mt-4 overflow-hidden rounded-xl border border-[#C8D2DF]/15 bg-[#030916] p-3">
                {previewImageUrl && (
                  <img
                    src={previewImageUrl}
                    alt={`Preview of ${selected.name}`}
                    className="max-h-64 w-full rounded-lg object-contain"
                  />
                )}
                {previewText && (
                  <pre className="max-h-60 overflow-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#C8D2DF]/88">
                    {previewText}
                  </pre>
                )}
                {previewError && <p className="text-xs text-[#C8D2DF]/78">{previewError}</p>}
              </div>
            )}

            {/* Drawer Sub-tabs */}
            <div className="mt-5 flex gap-2 border-b border-[#C8D2DF]/12 pb-3">
              {(
                [
                  { id: 'review', label: 'Review', icon: CheckCircle2 },
                  { id: 'access', label: `Access (${permissions.length})`, icon: Users },
                  { id: 'versions', label: 'Versions', icon: History },
                ] as const
              ).map((t) => {
                const TabIcon = t.icon;
                const active = drawerTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDrawerTab(t.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#168BFF]/20 text-[#21C5E8] border border-[#21C5E8]/45'
                        : 'text-[#C8D2DF]/72 hover:text-white'
                    }`}
                  >
                    <TabIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {drawerTab === 'review' && (
              <div className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="vault-status-select"
                    className="mb-1.5 block text-xs font-medium text-white"
                  >
                    Review Status
                  </label>
                  <select
                    id="vault-status-select"
                    value={reviewStatusDraft}
                    onChange={(e) => setReviewStatusDraft(e.target.value as VaultReviewStatus)}
                    className="w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-3 py-2 text-sm text-white focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30"
                  >
                    <option value="awaiting_review" className="bg-[#030916]">
                      Awaiting Review
                    </option>
                    <option value="changes_requested" className="bg-[#030916]">
                      Changes Requested
                    </option>
                    <option value="approved" className="bg-[#030916]">
                      Approved
                    </option>
                    <option value="delivered" className="bg-[#030916]">
                      Final Handover
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="vault-review-note"
                    className="mb-1.5 block text-xs font-medium text-white"
                  >
                    Client Review Note
                  </label>
                  <textarea
                    id="vault-review-note"
                    rows={4}
                    maxLength={1000}
                    value={reviewNoteDraft}
                    onChange={(e) => setReviewNoteDraft(e.target.value)}
                    placeholder="Add feedback, requested revisions, or handover confirmation notes..."
                    className="w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-3 py-2 text-sm text-white placeholder-[#C8D2DF]/45 focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => requestSaveReview()}
                    className="flex-1 rounded-lg bg-[#168BFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#21C5E8] hover:text-[#010611]"
                  >
                    Save Review Status
                  </button>
                  <button
                    type="button"
                    onClick={() => requestSaveReview('approved')}
                    className="rounded-lg border border-emerald-400/40 bg-emerald-950/35 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-600 hover:text-white"
                  >
                    Quick Approve
                  </button>
                </div>

                <div className="space-y-1.5 border-t border-[#C8D2DF]/12 pt-4 text-xs text-[#C8D2DF]/70">
                  <p>
                    <span className="text-[#C8D2DF]/50">Last modified: </span>
                    {formatDateTime(selected.modifiedTime)}
                  </p>
                  {selected.lastModifyingUser?.displayName && (
                    <p>
                      <span className="text-[#C8D2DF]/50">Updated by: </span>
                      {selected.lastModifyingUser.displayName}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 border-t border-[#C8D2DF]/12 pt-4">
                  <button
                    type="button"
                    onClick={() => requestTrashDeliverable(selected)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Move to Trash</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => requestDeleteDeliverable(selected)}
                    className="rounded-lg border border-red-400/35 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-600 hover:text-white"
                  >
                    Delete Permanently
                  </button>
                </div>
              </div>
            )}

            {drawerTab === 'access' && (
              <div className="mt-4 space-y-4">
                <form onSubmit={handleShareSubmit} className="space-y-2.5">
                  <label htmlFor="vault-share-email" className="block text-xs font-medium text-white">
                    Share Deliverable With Client Email
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id="vault-share-email"
                      type="email"
                      required
                      value={shareEmail}
                      onChange={(e) => setShareEmail(e.target.value)}
                      placeholder="client@company.com"
                      className="flex-1 rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-3 py-2 text-sm text-white placeholder-[#C8D2DF]/45 focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30"
                    />
                    <select
                      aria-label="Access role"
                      value={shareRole}
                      onChange={(e) => setShareRole(e.target.value as 'reader' | 'commenter')}
                      className="rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-3 py-2 text-xs text-white"
                    >
                      <option value="commenter" className="bg-[#030916]">
                        Commenter
                      </option>
                      <option value="reader" className="bg-[#030916]">
                        Viewer
                      </option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#168BFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#21C5E8] hover:text-[#010611]"
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Grant Access</span>
                  </button>
                </form>

                <div className="space-y-2 border-t border-[#C8D2DF]/12 pt-4">
                  <p className="text-xs font-medium text-[#C8D2DF]/75">Current Access List</p>
                  {loadingPermissions ? (
                    <div className="py-4 text-center">
                      <Loader2 className="mx-auto h-4 w-4 animate-spin text-[#21C5E8]" />
                    </div>
                  ) : permissions.length === 0 ? (
                    <p className="text-xs text-[#C8D2DF]/60">No permission records returned.</p>
                  ) : (
                    <ul className="space-y-2">
                      {permissions.map((perm) => (
                        <li
                          key={perm.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#C8D2DF]/12 bg-[#040d1e] px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-white">
                              {perm.displayName || perm.emailAddress || perm.type}
                            </p>
                            {perm.emailAddress && (
                              <p className="truncate text-[11px] text-[#C8D2DF]/60">
                                {perm.emailAddress}
                              </p>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="rounded bg-white/[0.06] px-2 py-0.5 text-[10px] uppercase text-[#C8D2DF]/80">
                              {perm.role}
                            </span>
                            {perm.role !== 'owner' && (
                              <button
                                type="button"
                                onClick={() => requestRevokeAccess(perm)}
                                aria-label={`Revoke access for ${perm.emailAddress || perm.type}`}
                                title="Revoke access"
                                className="inline-flex h-7 w-7 items-center justify-center rounded border border-red-400/30 text-red-200 hover:bg-red-600 hover:text-white"
                              >
                                <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {drawerTab === 'versions' && (
              <div className="mt-4 space-y-3">
                {loadingRevisions ? (
                  <div className="py-6 text-center">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#21C5E8]" />
                  </div>
                ) : revisions.length === 0 ? (
                  <p className="text-xs leading-relaxed text-[#C8D2DF]/68">
                    {revisionsNote || 'No revision snapshots available for this file.'}
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {revisions.map((rev, idx) => (
                      <li
                        key={rev.id}
                        className="rounded-lg border border-[#C8D2DF]/12 bg-[#040d1e] px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white">
                            Version {revisions.length - idx}
                            {idx === 0 ? ' (Latest)' : ''}
                          </span>
                          <span className="font-mono text-[11px] text-[#C8D2DF]/60">
                            {formatDriveFileSize(rev.size)}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#C8D2DF]/65">
                          {formatDateTime(rev.modifiedTime)}
                          {rev.lastModifyingUser?.displayName
                            ? ` · ${rev.lastModifyingUser.displayName}`
                            : ''}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Upload Deliverable Modal */}
      <AnimatePresence>
        {uploadModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#010611]/85 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vault-upload-title"
            onClick={() => {
              if (!uploading) setUploadModalOpen(false);
            }}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleUploadSubmit}
              className="w-full max-w-lg space-y-4 rounded-2xl border border-[#C8D2DF]/20 bg-[#061024] p-6 shadow-2xl sm:p-7"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 id="vault-upload-title" className="font-display text-xl font-bold text-white">
                  Upload Project Deliverable
                </h2>
                <button
                  type="button"
                  disabled={uploading}
                  aria-label="Close upload modal"
                  onClick={() => setUploadModalOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div>
                <label
                  htmlFor="vault-upload-stage"
                  className="mb-1.5 block text-xs font-medium text-white"
                >
                  Deliverable Stage
                </label>
                <select
                  id="vault-upload-stage"
                  value={uploadStage}
                  onChange={(e) => setUploadStage(e.target.value as VaultStageId | 'general')}
                  className="w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-3 py-2.5 text-sm text-white"
                >
                  {VAULT_STAGES.map((stage) => (
                    <option key={stage.id} value={stage.id} className="bg-[#030916]">
                      {stage.folderName}
                    </option>
                  ))}
                  <option value="general" className="bg-[#030916]">
                    Vault Root (General)
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="vault-upload-file"
                  className="mb-1.5 block text-xs font-medium text-white"
                >
                  Select File
                </label>
                <input
                  id="vault-upload-file"
                  ref={uploadInputRef}
                  type="file"
                  required
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setUploadFile(e.target.files?.[0] ?? null)
                  }
                  className="w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-3 py-2 text-xs text-[#C8D2DF] file:mr-3 file:rounded-md file:border-0 file:bg-[#168BFF] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#21C5E8] hover:file:text-[#010611]"
                />
              </div>

              <div>
                <label
                  htmlFor="vault-upload-note"
                  className="mb-1.5 block text-xs font-medium text-white"
                >
                  Initial Review Note (Optional)
                </label>
                <textarea
                  id="vault-upload-note"
                  rows={3}
                  maxLength={1000}
                  value={uploadNote}
                  onChange={(e) => setUploadNote(e.target.value)}
                  placeholder="Summary of what the client should review..."
                  className="w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-3 py-2 text-sm text-white placeholder-[#C8D2DF]/45 focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => setUploadModalOpen(false)}
                  className="rounded-lg border border-[#C8D2DF]/22 px-4 py-2 text-sm text-[#C8D2DF] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !uploadFile}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#168BFF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#21C5E8] hover:text-[#010611] disabled:opacity-60"
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Switch Folder Modal */}
      <AnimatePresence>
        {showFolderPicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#010611]/85 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vault-switch-folder-title"
            onClick={() => setShowFolderPicker(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-[#C8D2DF]/20 bg-[#061024] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4">
                <h3
                  id="vault-switch-folder-title"
                  className="font-display text-lg font-bold text-white"
                >
                  Switch Vault Folder
                </h3>
                <button
                  type="button"
                  aria-label="Close folder switcher"
                  onClick={() => setShowFolderPicker(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
                {loadingFolders ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-5 w-5 animate-spin text-[#21C5E8]" aria-hidden="true" />
                  </div>
                ) : availableFolders.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#C8D2DF]/68">
                    No folders found in your Google Drive.
                  </p>
                ) : (
                  availableFolders.map((folder) => (
                    <button
                      key={folder.id}
                      type="button"
                      onClick={() => void handleSelectExistingFolder(folder.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                        folder.id === vault.id
                          ? 'border-[#21C5E8]/60 bg-[#0b2342] text-white'
                          : 'border-[#C8D2DF]/12 bg-[#040d1e] text-white hover:border-[#21C5E8]/55 hover:bg-[#091c3a]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <FolderOpen className="h-4 w-4 shrink-0 text-[#21C5E8]" aria-hidden="true" />
                        <span className="truncate font-medium">{folder.name}</span>
                      </span>
                      <span className="shrink-0 text-xs text-[#C8D2DF]/60">
                        {folder.id === vault.id ? 'Active' : 'Select'}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mandatory Confirmation Modal */}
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
    </div>
  );
}
