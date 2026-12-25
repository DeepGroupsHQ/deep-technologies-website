import { AlertCircle, CheckCircle2, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useSiteContent } from '../contexts/SiteContentContext';
import {
  saveAdminContent,
  type ManagedContactInfo,
  type ManagedFaqItem,
  type ManagedProjectItem,
  type ManagedServiceItem,
} from '../lib/adminApi';

interface ContentTabProps {
  token: string;
  initialPricing: ManagedServiceItem[];
  initialProjects: ManagedProjectItem[];
  initialFaqs: ManagedFaqItem[];
  initialContact: ManagedContactInfo;
  onAuthExpired: () => void;
}

const inputClass =
  'w-full rounded-lg border border-theme-border bg-theme-input px-3.5 py-2.5 text-sm text-theme-primary placeholder:text-theme-secondary/65 transition-colors focus:border-theme-accent focus:outline-none focus:ring-2 focus:ring-theme-accent/25';

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function AdminPricingTab({
  token,
  initialPricing,
  onAuthExpired,
}: Pick<ContentTabProps, 'token' | 'initialPricing' | 'onAuthExpired'>) {
  const { refreshContent } = useSiteContent();
  const [items, setItems] = useState<ManagedServiceItem[]>(initialPricing);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const updateItem = (idx: number, patch: Partial<ManagedServiceItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
    setFeedback(null);
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: makeId('tier'),
        name: 'New Website Package',
        price: '₹9,999',
        suffix: 'onwards',
        summary: 'Brief summary of what this package includes.',
        highlights: ['Responsive design', 'Mobile-friendly layout'],
      },
    ]);
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
    setFeedback(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await saveAdminContent(token, { pricingTiers: items });
      await refreshContent();
      setFeedback({ type: 'ok', text: 'Services & pricing saved successfully.' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save failed.';
      if (msg.toLowerCase().includes('expired')) onAuthExpired();
      setFeedback({ type: 'err', text: msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-theme-heading">
            Services &amp; Pricing
          </h2>
          <p className="mt-1 text-sm text-theme-secondary">
            Manage the pricing tiers displayed across the client website.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={addItem}
            className="theme-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Package</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-red-500/40 bg-red-950/40 text-red-100'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="space-y-4">
        {items.map((item, idx) => (
          <div key={item.id} className="surface-card space-y-4 rounded-2xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-theme-secondary">
                    Package Name
                  </label>
                  <input
                    className={inputClass}
                    value={item.name}
                    onChange={(e) => updateItem(idx, { name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-theme-secondary">
                    Price
                  </label>
                  <input
                    className={inputClass}
                    value={item.price}
                    onChange={(e) => updateItem(idx, { price: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-theme-secondary">
                    Price Label
                  </label>
                  <input
                    className={inputClass}
                    value={item.suffix}
                    onChange={(e) => updateItem(idx, { suffix: e.target.value })}
                    placeholder="onwards / fixed"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                aria-label={`Remove ${item.name}`}
                className="mt-5 rounded-lg border border-red-500/35 p-2 text-red-500 transition-colors hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-theme-secondary">Summary</label>
              <textarea
                rows={2}
                className={inputClass}
                value={item.summary}
                onChange={(e) => updateItem(idx, { summary: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-theme-secondary">
                Highlights (one per line)
              </label>
              <textarea
                rows={3}
                className={inputClass}
                value={item.highlights.join('\n')}
                onChange={(e) =>
                  updateItem(idx, {
                    highlights: e.target.value
                      .split('\n')
                      .map((line) => line.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-theme-primary">
              <input
                type="checkbox"
                checked={Boolean(item.featured)}
                onChange={(e) => updateItem(idx, { featured: e.target.checked })}
                className="h-4 w-4 rounded border-theme-border accent-[#168BFF]"
              />
              <span>Highlight as featured package</span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminPortfolioTab({
  token,
  initialProjects,
  onAuthExpired,
}: Pick<ContentTabProps, 'token' | 'initialProjects' | 'onAuthExpired'>) {
  const { refreshContent } = useSiteContent();
  const [items, setItems] = useState<ManagedProjectItem[]>(initialProjects);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const updateItem = (idx: number, patch: Partial<ManagedProjectItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
    setFeedback(null);
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: makeId('proj'),
        title: 'New Portfolio Project',
        category: 'web',
        categoryLabel: 'Websites',
        description: 'Short overview of the delivered project.',
        technologies: ['React', 'Tailwind CSS'],
        liveDemoUrl: '',
      },
    ]);
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
    setFeedback(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await saveAdminContent(token, { portfolioProjects: items });
      await refreshContent();
      setFeedback({ type: 'ok', text: 'Portfolio projects saved successfully.' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save failed.';
      if (msg.toLowerCase().includes('expired')) onAuthExpired();
      setFeedback({ type: 'err', text: msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-theme-heading">Portfolio Projects</h2>
          <p className="mt-1 text-sm text-theme-secondary">
            Manage completed projects and blueprint entries shown on your site.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={addItem}
            className="theme-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Project</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-red-500/40 bg-red-950/40 text-red-100'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="space-y-4">
        {items.map((item, idx) => (
          <div key={item.id} className="surface-card space-y-4 rounded-2xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-theme-secondary">
                    Project Title
                  </label>
                  <input
                    className={inputClass}
                    value={item.title}
                    onChange={(e) => updateItem(idx, { title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-theme-secondary">
                    Category
                  </label>
                  <select
                    className={inputClass}
                    value={item.category}
                    onChange={(e) => {
                      const cat = e.target.value as 'web' | 'application' | 'redesign';
                      const labelMap = {
                        web: 'Websites',
                        application: 'Applications',
                        redesign: 'Redesign',
                      };
                      updateItem(idx, { category: cat, categoryLabel: labelMap[cat] });
                    }}
                  >
                    <option value="web">Websites</option>
                    <option value="application">Applications</option>
                    <option value="redesign">Redesign</option>
                  </select>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                aria-label={`Remove ${item.title}`}
                className="mt-5 rounded-lg border border-red-500/35 p-2 text-red-500 transition-colors hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-theme-secondary">
                Description
              </label>
              <textarea
                rows={2}
                className={inputClass}
                value={item.description}
                onChange={(e) => updateItem(idx, { description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-theme-secondary">
                  Technologies (comma separated)
                </label>
                <input
                  className={inputClass}
                  value={item.technologies.join(', ')}
                  onChange={(e) =>
                    updateItem(idx, {
                      technologies: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-theme-secondary">
                  Live URL (optional)
                </label>
                <input
                  type="url"
                  className={inputClass}
                  placeholder="https://..."
                  value={item.liveDemoUrl || ''}
                  onChange={(e) => updateItem(idx, { liveDemoUrl: e.target.value })}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminFaqTab({
  token,
  initialFaqs,
  onAuthExpired,
}: Pick<ContentTabProps, 'token' | 'initialFaqs' | 'onAuthExpired'>) {
  const { refreshContent } = useSiteContent();
  const [items, setItems] = useState<ManagedFaqItem[]>(initialFaqs);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const updateItem = (idx: number, patch: Partial<ManagedFaqItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
    setFeedback(null);
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: makeId('faq'), question: 'New frequently asked question?', answer: 'Clear answer here.' },
    ]);
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
    setFeedback(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await saveAdminContent(token, { faqs: items });
      await refreshContent();
      setFeedback({ type: 'ok', text: 'FAQ content saved and published.' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save failed.';
      if (msg.toLowerCase().includes('expired')) onAuthExpired();
      setFeedback({ type: 'err', text: msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-theme-heading">FAQ Content</h2>
          <p className="mt-1 text-sm text-theme-secondary">
            Edit questions and answers shown on the public FAQ page.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={addItem}
            className="theme-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add FAQ</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-red-500/40 bg-red-950/40 text-red-100'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="space-y-4">
        {items.map((item, idx) => (
          <div key={item.id} className="surface-card space-y-3 rounded-2xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium text-theme-secondary">
                  Question
                </label>
                <input
                  className={inputClass}
                  value={item.question}
                  onChange={(e) => updateItem(idx, { question: e.target.value })}
                />
              </div>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                aria-label="Remove FAQ item"
                className="mt-5 rounded-lg border border-red-500/35 p-2 text-red-500 transition-colors hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-theme-secondary">Answer</label>
              <textarea
                rows={3}
                className={inputClass}
                value={item.answer}
                onChange={(e) => updateItem(idx, { answer: e.target.value })}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminContactTab({
  token,
  initialContact,
  onAuthExpired,
}: Pick<ContentTabProps, 'token' | 'initialContact' | 'onAuthExpired'>) {
  const { refreshContent } = useSiteContent();
  const [form, setForm] = useState<ManagedContactInfo>(initialContact);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await saveAdminContent(token, { contactInfo: form });
      await refreshContent();
      setFeedback({ type: 'ok', text: 'Contact information updated successfully.' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save failed.';
      if (msg.toLowerCase().includes('expired')) onAuthExpired();
      setFeedback({ type: 'err', text: msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-theme-heading">
            Contact &amp; Site Information
          </h2>
          <p className="mt-1 text-sm text-theme-secondary">
            Update public contact details displayed on the Contact page and Privacy Policy.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Save Contact Info</span>
        </button>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-red-500/40 bg-red-950/40 text-red-100'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="surface-card grid grid-cols-1 gap-5 rounded-2xl p-6 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-theme-secondary">
            Official Contact Email
          </label>
          <input
            type="email"
            className={inputClass}
            value={form.contactEmail}
            onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-theme-secondary">
            WhatsApp Number (international digits)
          </label>
          <input
            type="text"
            className={inputClass}
            placeholder="e.g. 919876543210"
            value={form.whatsappNumber}
            onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-theme-secondary">
            Office Address
          </label>
          <input
            type="text"
            className={inputClass}
            value={form.officeAddress}
            onChange={(e) => setForm((p) => ({ ...p, officeAddress: e.target.value }))}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-theme-secondary">
            Instagram URL
          </label>
          <input
            type="url"
            className={inputClass}
            placeholder="https://instagram.com/..."
            value={form.instagramUrl}
            onChange={(e) => setForm((p) => ({ ...p, instagramUrl: e.target.value }))}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-theme-secondary">
            LinkedIn URL
          </label>
          <input
            type="url"
            className={inputClass}
            placeholder="https://linkedin.com/..."
            value={form.linkedinUrl}
            onChange={(e) => setForm((p) => ({ ...p, linkedinUrl: e.target.value }))}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-theme-secondary">
            GitHub URL
          </label>
          <input
            type="url"
            className={inputClass}
            placeholder="https://github.com/..."
            value={form.githubUrl}
            onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
          />
        </div>
      </div>
    </form>
  );
}
