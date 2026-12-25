import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Download,
  ExternalLink,
  FolderKanban,
  HelpCircle,
  Inbox,
  Layers,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AdminContactTab,
  AdminFaqTab,
  AdminPortfolioTab,
  AdminPricingTab,
} from '../components/AdminContentTabs';
import { BrandLogo } from '../components/BrandLogo';
import { useSiteContent } from '../contexts/SiteContentContext';
import { useTheme } from '../contexts/ThemeContext';
import { usePageSEO } from '../hooks/usePageSEO';
import {
  deleteAdminEnquiry,
  ENQUIRY_STATUSES,
  ENQUIRY_WORKFLOW_STEPS,
  exportAdminEnquiriesCsv,
  fetchAdminAuthStatus,
  fetchAdminEnquiries,
  fetchAdminOverview,
  loginAdmin,
  logoutAdmin,
  setupAdminAccount,
  updateAdminEnquiry,
  type AdminEnquiry,
  type AdminOverview,
  type AuthStatusResponse,
  type EnquiryStatus,
} from '../lib/adminApi';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'pricing'
  | 'portfolio'
  | 'faqs'
  | 'contact'
  | 'analytics';

const STATUS_BADGE_CLASSES: Record<EnquiryStatus, string> = {
  NEW: 'border-sky-500/40 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  REVIEWED: 'border-indigo-500/40 bg-indigo-500/12 text-indigo-700 dark:text-indigo-300',
  CONTACTED: 'border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300',
  'IN PROGRESS': 'border-blue-500/40 bg-blue-500/15 text-blue-700 dark:text-blue-300',
  COMPLETED: 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  CANCELLED: 'border-red-500/40 bg-red-500/12 text-red-700 dark:text-red-300',
};

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'pricing', label: 'Services & Pricing', icon: Layers },
  { id: 'portfolio', label: 'Portfolio', icon: FolderKanban },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'contact', label: 'Contact Info', icon: Settings },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

const inputClass =
  'w-full rounded-lg border border-theme-border bg-theme-input px-3.5 py-2.5 text-sm text-theme-primary placeholder:text-theme-secondary/65 transition-colors focus:border-theme-accent focus:outline-none focus:ring-2 focus:ring-theme-accent/25';

export function AdminPage() {
  usePageSEO({
    title: 'Admin Dashboard',
    description: 'Protected DEEP TECHNOLOGIES admin console for managing enquiries and content.',
  });

  const { theme, toggleTheme } = useTheme();
  const siteContent = useSiteContent();

  // Session token held ONLY in React memory (never persisted to localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');

  // Enquiry filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'status'>('newest');
  const [exporting, setExporting] = useState(false);

  // Selected enquiry detail modal
  const [selected, setSelected] = useState<AdminEnquiry | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('NEW');
  const [editNotes, setEditNotes] = useState('');
  const [savingEnquiry, setSavingEnquiry] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [detailFeedback, setDetailFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const handleAuthExpired = useCallback(() => {
    setToken(null);
    setAdminEmail('');
    setAuthError('Your session expired. Please sign in again.');
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminAuthStatus()
      .then((status) => {
        if (!active) return;
        setAuthStatus(status);
        setEmailInput(status.adminEmailHint || '');
      })
      .catch(() => {
        if (!active) return;
        setAuthError('Could not connect to the admin server.');
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setDataLoading(true);
    setDataError('');
    try {
      const [ov, list] = await Promise.all([
        fetchAdminOverview(token),
        fetchAdminEnquiries(token, { search, status: statusFilter, sort: sortBy }),
      ]);
      setOverview(ov);
      setEnquiries(list);
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      if (status === 401) {
        handleAuthExpired();
        return;
      }
      setDataError(err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setDataLoading(false);
    }
  }, [token, search, statusFilter, sortBy, handleAuthExpired]);

  useEffect(() => {
    if (token) {
      void loadDashboard();
    }
  }, [token, loadDashboard]);

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.length < 10) {
      setAuthError('Please choose a strong password with at least 10 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const result = await setupAdminAccount(emailInput, passwordInput);
      setToken(result.token);
      setAdminEmail(result.email);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAuthStatus({ setupRequired: false, configuredViaEnv: false, adminEmailHint: result.email });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Admin setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const result = await loginAdmin(emailInput, passwordInput);
      setToken(result.token);
      setAdminEmail(result.email);
      setPasswordInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) await logoutAdmin(token);
    setToken(null);
    setAdminEmail('');
    setOverview(null);
    setEnquiries([]);
    setSelected(null);
  };

  const openEnquiry = (enq: AdminEnquiry) => {
    setSelected(enq);
    setEditStatus(enq.status);
    setEditNotes(enq.adminNotes);
    setDetailFeedback(null);
    setConfirmDeleteId(null);
  };

  const handleSaveEnquiry = async () => {
    if (!token || !selected) return;
    setSavingEnquiry(true);
    setDetailFeedback(null);
    try {
      const updated = await updateAdminEnquiry(token, selected.referenceId, {
        status: editStatus,
        adminNotes: editNotes,
      });
      setSelected(updated);
      setDetailFeedback({ type: 'ok', text: 'Changes saved.' });
      await loadDashboard();
    } catch (err) {
      setDetailFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not update enquiry.',
      });
    } finally {
      setSavingEnquiry(false);
    }
  };

  const handleDeleteEnquiry = async (refId: string) => {
    if (!token) return;
    try {
      await deleteAdminEnquiry(token, refId);
      setSelected(null);
      setConfirmDeleteId(null);
      await loadDashboard();
    } catch (err) {
      setDetailFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not delete enquiry.',
      });
    }
  };

  const handleExportCsv = async () => {
    if (!token || exporting) return;
    setExporting(true);
    try {
      await exportAdminEnquiriesCsv(token, { search, status: statusFilter, sort: sortBy });
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setExporting(false);
    }
  };

  // Unauthenticated / Setup view
  if (!token) {
    return (
      <div className="flex min-h-screen flex-col bg-theme-bg text-theme-primary transition-colors">
        <header className="border-b border-theme-border bg-theme-bg/90 backdrop-blur-md">
          <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5 sm:px-8">
            <Link to="/" aria-label="DEEP TECHNOLOGIES Home">
              <BrandLogo variant="navbar" />
            </Link>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-theme-border bg-theme-card text-theme-primary transition-colors hover:border-theme-accent"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <Link
                to="/"
                className="theme-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
              >
                <span>Back to Site</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-5 py-16">
          <div className="surface-card w-full max-w-md rounded-2xl p-7 sm:p-9">
            {authLoading ? (
              <div className="flex flex-col items-center py-10 text-center">
                <Loader2 className="h-7 w-7 animate-spin text-theme-accent-text" />
                <p className="mt-3 text-sm text-theme-secondary">Checking admin access...</p>
              </div>
            ) : authStatus?.setupRequired ? (
              <form onSubmit={handleSetup} className="space-y-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-theme-accent/30 bg-theme-accent-soft text-theme-accent-text">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <h1 className="font-display text-xl font-bold text-theme-heading">
                      First-Run Admin Setup
                    </h1>
                    <p className="text-xs text-theme-secondary">
                      Claim your admin account securely.
                    </p>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-theme-secondary">
                  No admin password is set yet. Create your administrator login below—it is hashed
                  on the server with scrypt and locks setup permanently once saved. You can also
                  override it anytime via <code className="font-mono">ADMIN_PASSCODE</code> in
                  server environment variables.
                </p>

                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-red-400/45 bg-red-950/40 p-3 text-xs text-red-100"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                    <span>{authError}</span>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-theme-heading">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="deepgrouphq@gmail.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-theme-heading">
                    Create Strong Password (min 10 characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={10}
                    autoComplete="new-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter a strong password"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-theme-heading">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={10}
                    autoComplete="new-password"
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Re-enter your password"
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="theme-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold disabled:opacity-60"
                >
                  {authSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  <span>Create Admin Account</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-theme-accent/30 bg-theme-accent-soft text-theme-accent-text">
                    <Lock className="h-5 w-5" />
                  </span>
                  <div>
                    <h1 className="font-display text-xl font-bold text-theme-heading">
                      Admin Sign In
                    </h1>
                    <p className="text-xs text-theme-secondary">
                      Authorized DEEP TECHNOLOGIES team only.
                    </p>
                  </div>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-red-400/45 bg-red-950/40 p-3 text-xs text-red-100"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                    <span>{authError}</span>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-theme-heading">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@domain.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-theme-heading">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter your password"
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="theme-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold disabled:opacity-60"
                >
                  {authSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                  <span>Sign In to Dashboard</span>
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  const maxDaily = Math.max(1, ...(overview?.dailyVolume.map((d) => d.count) ?? [1]));

  return (
    <div className="flex min-h-screen bg-theme-bg text-theme-primary transition-colors">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-theme-border bg-theme-card lg:flex">
        <div className="flex h-18 items-center border-b border-theme-border px-5">
          <Link to="/" aria-label="DEEP TECHNOLOGIES Home">
            <BrandLogo variant="navbar" />
          </Link>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-theme-accent-soft text-theme-heading font-semibold'
                    : 'text-theme-secondary hover:bg-theme-hover hover:text-theme-heading'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-theme-accent-text' : ''}`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-theme-border p-4">
          <p className="truncate text-xs text-theme-secondary" title={adminEmail}>
            Signed in as <strong className="text-theme-heading">{adminEmail}</strong>
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="theme-btn-secondary inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="site-header sticky top-0 z-30 flex h-18 items-center justify-between border-b px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle admin menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-theme-border bg-theme-card text-theme-primary lg:hidden"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-theme-accent-text">
                Admin Dashboard
              </p>
              <p className="font-display text-sm font-bold text-theme-heading sm:text-base">
                {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadDashboard()}
              title="Refresh data"
              aria-label="Refresh dashboard data"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-theme-border bg-theme-card text-theme-primary transition-colors hover:border-theme-accent"
            >
              <RefreshCw className={`h-4 w-4 ${dataLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-theme-border bg-theme-card text-theme-primary transition-colors hover:border-theme-accent"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/"
              className="theme-btn-secondary hidden items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold sm:inline-flex"
            >
              <span>View Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        {/* Mobile Admin Nav */}
        {mobileNavOpen && (
          <nav
            aria-label="Mobile admin navigation"
            className="border-b border-theme-border bg-theme-card p-3 lg:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                      active
                        ? 'bg-theme-accent-soft text-theme-heading font-semibold'
                        : 'text-theme-secondary'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="theme-btn-secondary mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </nav>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 p-5 sm:p-8">
          {dataError && (
            <div
              role="alert"
              className="mb-6 flex items-center gap-2.5 rounded-xl border border-red-400/45 bg-red-950/40 px-4 py-3 text-sm text-red-100"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-300" />
              <span>{dataError}</span>
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                {[
                  { label: 'Total', value: overview?.counts.total ?? 0, tone: 'text-theme-heading' },
                  { label: 'New', value: overview?.counts.new ?? 0, tone: 'text-sky-600 dark:text-sky-300' },
                  { label: 'Pending', value: overview?.counts.pending ?? 0, tone: 'text-amber-600 dark:text-amber-300' },
                  { label: 'In Progress', value: overview?.counts.inProgress ?? 0, tone: 'text-blue-600 dark:text-blue-300' },
                  { label: 'Completed', value: overview?.counts.completed ?? 0, tone: 'text-emerald-600 dark:text-emerald-300' },
                  { label: 'Cancelled', value: overview?.counts.cancelled ?? 0, tone: 'text-red-600 dark:text-red-300' },
                ].map((stat) => (
                  <div key={stat.label} className="surface-card rounded-2xl p-5">
                    <p className="text-xs font-medium text-theme-secondary">{stat.label}</p>
                    <p className={`mt-2 font-display text-3xl font-bold tabular-nums ${stat.tone}`}>
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="surface-card rounded-2xl p-6 lg:col-span-7">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display text-lg font-bold text-theme-heading">
                      Recent Enquiries
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('enquiries')}
                      className="text-xs font-semibold text-theme-accent-text hover:underline"
                    >
                      Manage all
                    </button>
                  </div>
                  {overview && overview.recentEnquiries.length > 0 ? (
                    <div className="mt-4 divide-y divide-theme-border">
                      {overview.recentEnquiries.map((enq) => (
                        <button
                          key={enq.referenceId}
                          type="button"
                          onClick={() => openEnquiry(enq)}
                          className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-theme-hover"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-theme-heading">
                              {enq.name}{' '}
                              <span className="font-mono text-xs font-normal text-theme-secondary">
                                · {enq.referenceId}
                              </span>
                            </p>
                            <p className="truncate text-xs text-theme-secondary">
                              {enq.service} · {enq.submittedAtIST}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_BADGE_CLASSES[enq.status]}`}
                          >
                            {enq.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-6 text-sm text-theme-secondary">
                      No enquiries submitted yet. New client submissions from the Contact page will
                      appear here.
                    </p>
                  )}
                </div>

                <div className="surface-card rounded-2xl p-6 lg:col-span-5">
                  <h2 className="font-display text-lg font-bold text-theme-heading">
                    Recent Activity
                  </h2>
                  {overview && overview.recentActivity.length > 0 ? (
                    <ul className="mt-4 space-y-3">
                      {overview.recentActivity.map((act) => (
                        <li
                          key={act.id}
                          className="rounded-xl border border-theme-border bg-theme-bg px-3.5 py-2.5 text-xs"
                        >
                          <p className="font-medium text-theme-primary">{act.message}</p>
                          <p className="mt-1 text-[11px] text-theme-secondary">
                            {new Date(act.timestamp).toLocaleString('en-IN')}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-6 text-sm text-theme-secondary">
                      Status changes and content updates will be logged here.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ENQUIRIES MANAGEMENT */}
          {activeTab === 'enquiries' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold text-theme-heading">
                    Client Enquiries
                  </h2>
                  <p className="mt-1 text-sm text-theme-secondary">
                    Search, filter, update workflow status, add private notes, or export to CSV.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={exporting || enquiries.length === 0}
                  className="theme-btn-primary inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
                >
                  {exporting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span>Export CSV</span>
                </button>
              </div>

              <div className="surface-card grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-12">
                <div className="relative sm:col-span-6">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-theme-secondary" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, ID, business, phone, or project..."
                    className={`${inputClass} pl-9`}
                  />
                </div>
                <div className="sm:col-span-3">
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className={inputClass}
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="PENDING">Pending (Reviewed/Contacted)</option>
                    {ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <select
                    aria-label="Sort enquiries"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'status')}
                    className={inputClass}
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="status">By Workflow Status</option>
                  </select>
                </div>
              </div>

              {dataLoading ? (
                <div className="surface-card flex flex-col items-center justify-center rounded-2xl py-16">
                  <Loader2 className="h-6 w-6 animate-spin text-theme-accent-text" />
                  <p className="mt-3 text-sm text-theme-secondary">Loading enquiries...</p>
                </div>
              ) : enquiries.length === 0 ? (
                <div className="surface-card rounded-2xl py-16 text-center">
                  <Inbox className="mx-auto h-8 w-8 text-theme-secondary" />
                  <p className="mt-3 text-sm font-medium text-theme-heading">No enquiries found</p>
                  <p className="mt-1 text-xs text-theme-secondary">
                    Try adjusting your search or filter criteria.
                  </p>
                </div>
              ) : (
                <div className="surface-card overflow-hidden rounded-2xl">
                  {/* Desktop Table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-theme-border bg-theme-bg text-xs uppercase tracking-wider text-theme-secondary">
                        <tr>
                          <th className="px-4 py-3 font-medium">ID</th>
                          <th className="px-4 py-3 font-medium">Client</th>
                          <th className="px-4 py-3 font-medium">Website Type</th>
                          <th className="px-4 py-3 font-medium">Submitted</th>
                          <th className="px-4 py-3 font-medium">Status</th>
                          <th className="px-4 py-3 text-right font-medium">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-theme-border">
                        {enquiries.map((enq) => (
                          <tr
                            key={enq.referenceId}
                            className="transition-colors hover:bg-theme-hover"
                          >
                            <td className="px-4 py-3.5 font-mono text-xs text-theme-accent-text">
                              {enq.referenceId}
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-semibold text-theme-heading">{enq.name}</p>
                              <p className="text-xs text-theme-secondary">
                                {enq.businessName || enq.phone}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-theme-primary">{enq.service}</td>
                            <td className="px-4 py-3.5 text-xs text-theme-secondary">
                              {enq.submittedAtIST}
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_CLASSES[enq.status]}`}
                              >
                                {enq.status}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => openEnquiry(enq)}
                                className="theme-btn-secondary rounded-lg px-3 py-1.5 text-xs font-semibold"
                              >
                                View / Manage
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card List */}
                  <div className="divide-y divide-theme-border md:hidden">
                    {enquiries.map((enq) => (
                      <div key={enq.referenceId} className="space-y-2 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-theme-heading">{enq.name}</p>
                            <p className="font-mono text-[11px] text-theme-accent-text">
                              {enq.referenceId}
                            </p>
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_BADGE_CLASSES[enq.status]}`}
                          >
                            {enq.status}
                          </span>
                        </div>
                        <p className="text-xs text-theme-primary">{enq.service}</p>
                        <p className="text-xs text-theme-secondary">{enq.submittedAtIST}</p>
                        <button
                          type="button"
                          onClick={() => openEnquiry(enq)}
                          className="theme-btn-secondary mt-1 w-full rounded-lg px-3 py-2 text-xs font-semibold"
                        >
                          View Details &amp; Update
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CONTENT MANAGEMENT TABS */}
          {activeTab === 'pricing' && (
            <AdminPricingTab
              token={token}
              initialPricing={siteContent.pricingTiers}
              onAuthExpired={handleAuthExpired}
            />
          )}
          {activeTab === 'portfolio' && (
            <AdminPortfolioTab
              token={token}
              initialProjects={siteContent.portfolioProjects}
              onAuthExpired={handleAuthExpired}
            />
          )}
          {activeTab === 'faqs' && (
            <AdminFaqTab
              token={token}
              initialFaqs={siteContent.faqs}
              onAuthExpired={handleAuthExpired}
            />
          )}
          {activeTab === 'contact' && (
            <AdminContactTab
              token={token}
              initialContact={siteContent.contactInfo}
              onAuthExpired={handleAuthExpired}
            />
          )}

          {/* HONEST REAL ENQUIRY ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-theme-heading">
                  Enquiry Analytics
                </h2>
                <p className="mt-1 text-sm text-theme-secondary">
                  Live metrics calculated directly from stored client enquiries. Connect an
                  external analytics provider if you also want visitor pageview tracking.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="surface-card rounded-2xl p-6">
                  <h3 className="font-display text-base font-bold text-theme-heading">
                    Last 14 Days Enquiry Volume
                  </h3>
                  <div className="mt-6 flex h-40 items-end gap-1.5">
                    {(overview?.dailyVolume ?? []).map((day) => {
                      const heightPct = day.count > 0 ? Math.max(12, Math.round((day.count / maxDaily) * 100)) : 4;
                      return (
                        <div
                          key={day.date}
                          className="flex flex-1 flex-col items-center gap-1.5"
                          title={`${day.label}: ${day.count}`}
                        >
                          <div className="flex h-32 w-full items-end">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full rounded-t-md transition-all ${
                                day.count > 0 ? 'bg-theme-accent' : 'bg-theme-track'
                              }`}
                            />
                          </div>
                          <span className="hidden text-[9px] text-theme-secondary sm:block">
                            {day.label.split(' ')[0]}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="surface-card rounded-2xl p-6">
                  <h3 className="font-display text-base font-bold text-theme-heading">
                    Enquiries by Website Type
                  </h3>
                  {overview && overview.byService.length > 0 ? (
                    <div className="mt-5 space-y-3">
                      {overview.byService.map((row) => {
                        const pct =
                          overview.counts.total > 0
                            ? Math.round((row.count / overview.counts.total) * 100)
                            : 0;
                        return (
                          <div key={row.service} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-theme-primary">{row.service}</span>
                              <span className="font-mono text-theme-secondary">
                                {row.count} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-theme-track">
                              <div
                                style={{ width: `${Math.max(4, pct)}%` }}
                                className="h-full rounded-full bg-theme-accent"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-6 text-sm text-theme-secondary">
                      No enquiry breakdown data available yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Enquiry Detail Drawer / Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Enquiry ${selected.referenceId}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-theme-overlay p-4 backdrop-blur-sm"
        >
          <div className="surface-card max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-theme-border pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-theme-accent-text">
                  {selected.referenceId}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-theme-heading">
                  {selected.name}
                </h2>
                <p className="text-xs text-theme-secondary">{selected.submittedAtIST}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close enquiry details"
                className="rounded-lg border border-theme-border p-2 text-theme-primary hover:border-theme-accent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl border border-theme-border bg-theme-bg p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-theme-secondary">
                  Business Name
                </p>
                <p className="mt-1 font-medium text-theme-heading">
                  {selected.businessName || 'Not provided'}
                </p>
              </div>
              <div className="rounded-xl border border-theme-border bg-theme-bg p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-theme-secondary">
                  Phone / WhatsApp
                </p>
                <p className="mt-1 font-medium text-theme-heading">{selected.phone}</p>
              </div>
              <div className="rounded-xl border border-theme-border bg-theme-bg p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-theme-secondary">Email</p>
                <p className="mt-1 break-all font-medium text-theme-heading">
                  {selected.email || 'Not provided'}
                </p>
              </div>
              <div className="rounded-xl border border-theme-border bg-theme-bg p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-theme-secondary">
                  Website Type
                </p>
                <p className="mt-1 font-medium text-theme-heading">{selected.service}</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-theme-border bg-theme-bg p-4">
              <p className="text-[11px] uppercase tracking-wider text-theme-secondary">
                Project Description
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-theme-primary">
                {selected.description}
              </p>
            </div>

            {/* Workflow Status Stepper */}
            <div className="mt-6 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-theme-secondary">
                Workflow Stage
              </p>
              <div className="flex flex-wrap gap-2">
                {ENQUIRY_WORKFLOW_STEPS.map((step) => {
                  const active = editStatus === step;
                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setEditStatus(step)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-theme-accent bg-theme-accent text-white'
                          : 'border-theme-border bg-theme-bg text-theme-secondary hover:border-theme-accent hover:text-theme-heading'
                      }`}
                    >
                      {step}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setEditStatus('CANCELLED')}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    editStatus === 'CANCELLED'
                      ? 'border-red-500 bg-red-600 text-white'
                      : 'border-red-500/35 bg-theme-bg text-red-600 hover:bg-red-500/10 dark:text-red-300'
                  }`}
                >
                  CANCELLED
                </button>
              </div>
            </div>

            {/* Internal Admin Notes */}
            <div className="mt-5">
              <label
                htmlFor="admin-notes-input"
                className="mb-1.5 flex items-center justify-between text-xs font-semibold text-theme-heading"
              >
                <span>Internal Admin Notes</span>
                <span className="font-normal text-theme-secondary">Private — never shown to clients</span>
              </label>
              <textarea
                id="admin-notes-input"
                rows={4}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Add call notes, follow-up dates, quote details..."
                className={inputClass}
              />
            </div>

            {detailFeedback && (
              <div
                role={detailFeedback.type === 'err' ? 'alert' : 'status'}
                className={`mt-4 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
                  detailFeedback.type === 'ok'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-red-500/40 bg-red-950/40 text-red-100'
                }`}
              >
                {detailFeedback.type === 'ok' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{detailFeedback.text}</span>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-theme-border pt-4">
              {confirmDeleteId === selected.referenceId ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-red-500">Delete permanently?</span>
                  <button
                    type="button"
                    onClick={() => void handleDeleteEnquiry(selected.referenceId)}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="theme-btn-secondary rounded-lg px-3 py-1.5 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selected.referenceId)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/35 px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => void handleSaveEnquiry()}
                disabled={savingEnquiry}
                className="theme-btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                {savingEnquiry && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
