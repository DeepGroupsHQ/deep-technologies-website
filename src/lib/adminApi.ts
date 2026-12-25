export type EnquiryStatus =
  | 'NEW'
  | 'REVIEWED'
  | 'CONTACTED'
  | 'IN PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'NEW',
  'REVIEWED',
  'CONTACTED',
  'IN PROGRESS',
  'COMPLETED',
  'CANCELLED',
];

export const ENQUIRY_WORKFLOW_STEPS: EnquiryStatus[] = [
  'NEW',
  'REVIEWED',
  'CONTACTED',
  'IN PROGRESS',
  'COMPLETED',
];

export interface AdminEnquiry {
  referenceId: string;
  name: string;
  businessName: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  description: string;
  referenceUrl: string;
  expectedDate: string;
  submittedAt: string;
  submittedAtIST: string;
  status: EnquiryStatus;
  adminNotes: string;
  updatedAt: string;
}

export interface AdminOverview {
  counts: {
    total: number;
    new: number;
    pending: number;
    reviewed: number;
    contacted: number;
    inProgress: number;
    completed: number;
    cancelled: number;
  };
  recentEnquiries: AdminEnquiry[];
  byService: { service: string; count: number }[];
  dailyVolume: { date: string; label: string; count: number }[];
  recentActivity: { id: string; message: string; timestamp: string }[];
}

export interface ManagedServiceItem {
  id: string;
  name: string;
  price: string;
  suffix: string;
  summary: string;
  highlights: string[];
  featured?: boolean;
}

export interface ManagedProjectItem {
  id: string;
  title: string;
  category: 'web' | 'application' | 'redesign';
  categoryLabel: string;
  description: string;
  technologies: string[];
  liveDemoUrl?: string;
}

export interface ManagedFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ManagedContactInfo {
  contactEmail: string;
  whatsappNumber: string;
  officeAddress: string;
  instagramUrl: string;
  linkedinUrl: string;
  githubUrl: string;
}

export interface ManagedSiteContent {
  pricingTiers: ManagedServiceItem[];
  portfolioProjects: ManagedProjectItem[];
  faqs: ManagedFaqItem[];
  contactInfo: ManagedContactInfo;
  updatedAt?: string;
}

export interface AuthStatusResponse {
  setupRequired: boolean;
  configuredViaEnv: boolean;
  adminEmailHint: string;
}

export interface PublicEnquiryPayload {
  name: string;
  businessName: string;
  email?: string;
  phone: string;
  service: string;
  description: string;
  website?: string; // honeypot
}

export interface PublicEnquiryResponse {
  ok: boolean;
  referenceId?: string;
  submittedAtIST?: string;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

async function parseJsonSafe<T>(res: Response): Promise<T> {
  try {
    return (await res.json()) as T;
  } catch {
    return {} as T;
  }
}

function authHeaders(token: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function submitPublicEnquiry(
  payload: PublicEnquiryPayload
): Promise<{ status: number; data: PublicEnquiryResponse }> {
  const res = await fetch('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe<PublicEnquiryResponse>(res);
  return { status: res.status, data };
}

export async function fetchPublicSiteContent(): Promise<Partial<ManagedSiteContent> | null> {
  try {
    const res = await fetch('/api/site-content');
    if (!res.ok) return null;
    const data = await parseJsonSafe<{ content?: Partial<ManagedSiteContent> | null }>(res);
    return data.content ?? null;
  } catch {
    return null;
  }
}

export async function fetchAdminAuthStatus(): Promise<AuthStatusResponse> {
  const res = await fetch('/api/admin/auth/status');
  if (!res.ok) {
    throw new Error('Could not check admin authentication status.');
  }
  return parseJsonSafe<AuthStatusResponse>(res);
}

export async function setupAdminAccount(
  email: string,
  password: string
): Promise<{ token: string; email: string }> {
  const res = await fetch('/api/admin/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJsonSafe<{ token?: string; email?: string; error?: string }>(res);
  if (!res.ok || !data.token || !data.email) {
    throw new Error(data.error || 'Admin setup failed.');
  }
  return { token: data.token, email: data.email };
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ token: string; email: string }> {
  const res = await fetch('/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJsonSafe<{ token?: string; email?: string; error?: string }>(res);
  if (!res.ok || !data.token || !data.email) {
    throw new Error(data.error || 'Invalid credentials.');
  }
  return { token: data.token, email: data.email };
}

export async function logoutAdmin(token: string): Promise<void> {
  await fetch('/api/admin/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});
}

export async function fetchAdminOverview(token: string): Promise<AdminOverview> {
  const res = await fetch('/api/admin/overview', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseJsonSafe<AdminOverview & { error?: string }>(res);
  if (!res.ok) {
    const err = new Error(data.error || 'Could not load dashboard overview.');
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }
  return data;
}

export async function fetchAdminEnquiries(
  token: string,
  params: { search?: string; status?: string; sort?: 'newest' | 'oldest' | 'status' }
): Promise<AdminEnquiry[]> {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set('search', params.search.trim());
  if (params.status && params.status !== 'ALL') qs.set('status', params.status);
  if (params.sort) qs.set('sort', params.sort);
  const res = await fetch(`/api/admin/enquiries?${qs.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseJsonSafe<{ enquiries?: AdminEnquiry[]; error?: string }>(res);
  if (!res.ok) {
    const err = new Error(data.error || 'Could not load enquiries.');
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }
  return data.enquiries ?? [];
}

export async function updateAdminEnquiry(
  token: string,
  referenceId: string,
  updates: { status?: EnquiryStatus; adminNotes?: string }
): Promise<AdminEnquiry> {
  const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(referenceId)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(updates),
  });
  const data = await parseJsonSafe<{ enquiry?: AdminEnquiry; error?: string }>(res);
  if (!res.ok || !data.enquiry) {
    throw new Error(data.error || 'Could not update enquiry.');
  }
  return data.enquiry;
}

export async function deleteAdminEnquiry(token: string, referenceId: string): Promise<void> {
  const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(referenceId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const data = await parseJsonSafe<{ error?: string }>(res);
    throw new Error(data.error || 'Could not delete enquiry.');
  }
}

export async function exportAdminEnquiriesCsv(
  token: string,
  params: { search?: string; status?: string; sort?: 'newest' | 'oldest' | 'status' }
): Promise<void> {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set('search', params.search.trim());
  if (params.status && params.status !== 'ALL') qs.set('status', params.status);
  if (params.sort) qs.set('sort', params.sort);
  const res = await fetch(`/api/admin/enquiries/export?${qs.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error('Could not export enquiries to CSV.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `deep-technologies-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function fetchAdminContent(token: string): Promise<Partial<ManagedSiteContent> | null> {
  const res = await fetch('/api/admin/content', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseJsonSafe<{ content?: Partial<ManagedSiteContent> | null; error?: string }>(res);
  if (!res.ok) {
    throw new Error(data.error || 'Could not load website content.');
  }
  return data.content ?? null;
}

export async function saveAdminContent(
  token: string,
  content: Partial<ManagedSiteContent>
): Promise<Partial<ManagedSiteContent>> {
  const res = await fetch('/api/admin/content', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(content),
  });
  const data = await parseJsonSafe<{ content?: Partial<ManagedSiteContent>; error?: string }>(res);
  if (!res.ok || !data.content) {
    throw new Error(data.error || 'Could not save website content.');
  }
  return data.content;
}
