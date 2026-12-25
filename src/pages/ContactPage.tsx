import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageTransition } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import {
  BUDGET_OPTIONS,
  ENQUIRY_SERVICE_OPTIONS,
  SITE_CONFIG,
  type EnquiryServiceOption,
} from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';
import { buildWhatsAppUrl, formatWhatsAppDisplay } from '../lib/whatsapp';

interface ContactFormState {
  name: string;
  businessName: string;
  email: string;
  phone: string;
  service: EnquiryServiceOption;
  budget: string;
  description: string;
  referenceUrl: string;
  expectedDate: string;
  website: string; // honeypot
}

function mapServiceParam(raw: string): EnquiryServiceOption | null {
  const value = raw.trim().toLowerCase();
  if (!value) return null;
  const exact = ENQUIRY_SERVICE_OPTIONS.find((opt) => opt.toLowerCase() === value);
  if (exact) return exact;
  if (value.includes('landing')) return 'Landing Page Development';
  if (value.includes('resume') || value.includes('cv')) return 'Resume Website';
  if (value.includes('portfolio')) return 'Personal Portfolio Website';
  if (value.includes('redesign')) return 'Website Redesign';
  if (value.includes('maintenance') || value.includes('support')) return 'Website Maintenance';
  if (
    value.includes('business') ||
    value.includes('corporate') ||
    value.includes('commerce') ||
    value.includes('web app') ||
    value.includes('custom')
  ) {
    return 'Business Website';
  }
  return null;
}

function isValidMapsEmbedUrl(raw: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'www.google.com' || parsed.hostname === 'maps.google.com') &&
      parsed.pathname.startsWith('/maps/embed')
    );
  } catch {
    return false;
  }
}

function isValidHttpUrl(raw: string): boolean {
  if (!raw.trim()) return true;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function validateClientForm(form: ContactFormState): Record<string, string> {
  const errors: Record<string, string> = {};

  if (form.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(form.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const phoneTrimmed = form.phone.trim();
  const digitsOnly = phoneTrimmed.replace(/\D/g, '');
  if (!phoneTrimmed) {
    errors.phone = 'Please enter your phone or WhatsApp number.';
  } else if (!/^\+?[0-9\s\-()]+$/.test(phoneTrimmed) || digitsOnly.length < 7 || digitsOnly.length > 15) {
    errors.phone = 'Please enter a valid phone or WhatsApp number (7–15 digits).';
  }

  if (form.description.trim().length < 10) {
    errors.description = 'Please share a brief project description (at least 10 characters).';
  }

  if (form.referenceUrl.trim() && !isValidHttpUrl(form.referenceUrl)) {
    errors.referenceUrl = 'Please enter a valid URL starting with http:// or https://.';
  }

  return errors;
}

export function ContactPage() {
  usePageSEO({
    title: 'Contact Us / Start a Project',
    description:
      'Submit a website design and development project enquiry to DEEP TECHNOLOGIES. Select your required service, budget, reference website, and expected completion date.',
  });

  const [searchParams] = useSearchParams();
  const initialServiceParam = searchParams.get('service') || '';
  const initialBudgetParam = searchParams.get('budget') || '';
  const initialPackageParam = searchParams.get('package') || '';
  const initialEstimateParam = searchParams.get('estimate') || '';

  const matchedService = mapServiceParam(initialServiceParam) ?? 'Business Website';
  const matchedBudget = BUDGET_OPTIONS.find((opt) => opt === initialBudgetParam) || '';

  const [form, setForm] = useState<ContactFormState>({
    name: '',
    businessName: '',
    email: '',
    phone: '',
    service: matchedService,
    budget: matchedBudget,
    description: initialEstimateParam
      ? initialEstimateParam
      : initialPackageParam
        ? `Interested in the ${initialPackageParam} package. Project goals: `
        : '',
    referenceUrl: '',
    expectedDate: '',
    website: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState('');
  const [errorReferenceId, setErrorReferenceId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());
  const [emailStatus, setEmailStatus] = useState<{
    checked: boolean;
    ready: boolean;
    confirmationAvailable: boolean;
  }>({ checked: false, ready: true, confirmationAvailable: false });

  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    message: string;
    confirmationEmailSent: boolean;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/contact/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { emailDeliveryReady?: boolean; confirmationAvailable?: boolean } | null) => {
        if (!active || !data) return;
        setEmailStatus({
          checked: true,
          ready: Boolean(data.emailDeliveryReady),
          confirmationAvailable: Boolean(data.confirmationAvailable),
        });
      })
      .catch(() => {
        // Leave default so server validates honestly on submit
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const nextService = mapServiceParam(searchParams.get('service') || '');
    const nextBudget = searchParams.get('budget');
    const nextPackage = searchParams.get('package');
    const nextEstimate = searchParams.get('estimate');

    setForm((prev) => {
      const updated = { ...prev };
      if (nextService) updated.service = nextService;
      if (nextBudget && BUDGET_OPTIONS.includes(nextBudget)) {
        updated.budget = nextBudget;
      }
      if (nextEstimate && !prev.description) {
        updated.description = nextEstimate;
      } else if (nextPackage && !prev.description) {
        updated.description = `Interested in the ${nextPackage} package. Project goals: `;
      }
      return updated;
    });
  }, [searchParams]);

  const updateField = <K extends keyof ContactFormState>(key: K, value: ContactFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    // Rotate idempotency key when user meaningfully edits after an error/submission
    idempotencyKeyRef.current = generateIdempotencyKey();
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;

    setErrorMessage('');
    setErrorReferenceId('');

    const clientErrors = validateClientForm(form);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setErrorMessage('Please review the highlighted fields and try again.');
      return;
    }

    setFieldErrors({});
    submittingRef.current = true;
    setSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          idempotencyKey: idempotencyKeyRef.current,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        emailDelivered?: boolean;
        confirmationEmailSent?: boolean;
        referenceId?: string;
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !data.ok || !data.emailDelivered) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        if (data.referenceId) setErrorReferenceId(data.referenceId);
        setErrorMessage(
          data.error ||
            'Your enquiry email could not be delivered right now. Please review your details and try again.'
        );
        return;
      }

      setConfirmation({
        referenceId: data.referenceId || 'DT-RECEIVED',
        confirmationEmailSent: Boolean(data.confirmationEmailSent),
        message:
          data.message ||
          'Your project enquiry has been delivered to DEEP TECHNOLOGIES. Our team will follow up shortly.',
      });

      setForm({
        name: '',
        businessName: '',
        email: '',
        phone: '',
        service: 'Business Website',
        budget: '',
        description: '',
        referenceUrl: '',
        expectedDate: '',
        website: '',
      });
      idempotencyKeyRef.current = generateIdempotencyKey();
    } catch {
      setErrorMessage(
        'Unable to reach the enquiry server right now. Please check your connection and try again.'
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const verifiedMapsUrl = isValidMapsEmbedUrl(SITE_CONFIG.mapsEmbedUrl)
    ? SITE_CONFIG.mapsEmbedUrl
    : '';

  const whatsappHref = buildWhatsAppUrl(
    'Hello DEEP TECHNOLOGIES, I would like to discuss a website project.'
  );
  const whatsappDisplay = formatWhatsAppDisplay();

  const inputClass =
    'w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-4 py-3 text-sm text-white placeholder-[#C8D2DF]/40 transition-colors focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30';
  const inputErrorClass = 'border-red-400/70 focus:border-red-400 focus:ring-red-400/25';

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <PageTransition>
      <PageHero seed={8816}>
        <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">
          Contact Us · Client Enquiry &amp; Project Request
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
          Start your website project.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/82 sm:text-lg">
          Fill in your project requirements below. Every verified request is sent directly to{' '}
          <a
            href="mailto:deepgrouphq@gmail.com"
            className="font-medium text-[#21C5E8] underline decoration-[#21C5E8]/40 underline-offset-4 hover:text-white"
          >
            deepgrouphq@gmail.com
          </a>{' '}
          with a unique Reference ID.
        </p>
      </PageHero>

      <section className="bg-[#020817] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Form Column */}
            <div className="lg:col-span-8">
              {emailStatus.checked && !emailStatus.ready && !confirmation && (
                <div
                  role="status"
                  className="mb-6 flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-950/35 p-4 text-sm text-amber-100"
                >
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-white">
                      Mail transport credentials required for automated delivery
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-amber-100/85 sm:text-sm">
                      All enquiries are routed to <strong>deepgrouphq@gmail.com</strong>. To enable
                      automatic server-side email sending (and client confirmation emails), add SMTP
                      or Resend credentials in server Secrets. You can also email{' '}
                      <a
                        href="mailto:deepgrouphq@gmail.com?subject=Website%20Project%20Enquiry%20%E2%80%94%20DEEP%20TECHNOLOGIES"
                        className="font-semibold text-amber-200 underline underline-offset-2 hover:text-white"
                      >
                        deepgrouphq@gmail.com
                      </a>{' '}
                      directly at any time.
                    </p>
                  </div>
                </div>
              )}

              {confirmation ? (
                <div
                  role="status"
                  className="rounded-2xl border border-[#21C5E8]/45 bg-[#06152c] p-8 sm:p-10"
                >
                  <div className="flex items-start gap-4">
                    <CheckCircle2
                      className="h-7 w-7 shrink-0 text-[#21C5E8]"
                      aria-hidden="true"
                    />
                    <div>
                      <h2 className="font-display text-2xl font-bold text-white">
                        Project Enquiry Delivered
                      </h2>
                      <p className="mt-3 text-base leading-relaxed text-[#C8D2DF]/86">
                        {confirmation.message}
                      </p>
                      <p className="mt-4 font-mono text-sm text-[#21C5E8]">
                        Reference ID: {confirmation.referenceId}
                      </p>
                      <p className="mt-2 text-xs text-[#C8D2DF]/68">
                        {confirmation.confirmationEmailSent
                          ? 'A confirmation copy was also emailed to your provided email address.'
                          : 'Please keep this Reference ID for follow-up correspondence.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setConfirmation(null)}
                        className="mt-7 rounded-lg border border-[#C8D2DF]/22 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#21C5E8]/60"
                      >
                        Send Another Enquiry
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="surface-card space-y-6 rounded-2xl p-7 sm:p-10"
                >
                  {/* Honeypot anti-spam field */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="contact-website">Leave this field blank</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
                    />
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-lg border border-red-400/45 bg-red-950/40 p-4 text-sm text-red-100"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
                      <div>
                        <p>{errorMessage}</p>
                        {errorReferenceId && (
                          <p className="mt-1 font-mono text-xs text-red-200/90">
                            Reference ID: {errorReferenceId}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Row 1: Full Name & Business Name */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-2 block text-sm font-medium text-white"
                      >
                        Full Name <span className="text-[#21C5E8]">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        autoComplete="name"
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                        value={form.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        placeholder="Your full name"
                        className={`${inputClass} ${fieldErrors.name ? inputErrorClass : ''}`}
                      />
                      {fieldErrors.name && (
                        <p id="contact-name-error" className="mt-1.5 text-xs text-red-300">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-business"
                        className="mb-2 block text-sm font-medium text-white"
                      >
                        Business / Company Name{' '}
                        <span className="text-xs font-normal text-[#C8D2DF]/60">(Optional)</span>
                      </label>
                      <input
                        id="contact-business"
                        type="text"
                        autoComplete="organization"
                        value={form.businessName}
                        onChange={(e) => updateField('businessName', e.target.value)}
                        placeholder="Company, brand, or studio name"
                        className={inputClass}
                      />
                      {fieldErrors.businessName && (
                        <p className="mt-1.5 text-xs text-red-300">{fieldErrors.businessName}</p>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Email & Phone / WhatsApp */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-2 block text-sm font-medium text-white"
                      >
                        Email Address <span className="text-[#21C5E8]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        autoComplete="email"
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                        value={form.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="you@example.com"
                        className={`${inputClass} ${fieldErrors.email ? inputErrorClass : ''}`}
                      />
                      {fieldErrors.email && (
                        <p id="contact-email-error" className="mt-1.5 text-xs text-red-300">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="mb-2 block text-sm font-medium text-white"
                      >
                        Phone / WhatsApp Number <span className="text-[#21C5E8]">*</span>
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        aria-invalid={Boolean(fieldErrors.phone)}
                        aria-describedby={fieldErrors.phone ? 'contact-phone-error' : undefined}
                        value={form.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder="+91 98765 43210"
                        className={`${inputClass} ${fieldErrors.phone ? inputErrorClass : ''}`}
                      />
                      {fieldErrors.phone && (
                        <p id="contact-phone-error" className="mt-1.5 text-xs text-red-300">
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 3: Required Website Service & Estimated Budget */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-service"
                        className="mb-2 block text-sm font-medium text-white"
                      >
                        Required Website Service <span className="text-[#21C5E8]">*</span>
                      </label>
                      <select
                        id="contact-service"
                        required
                        value={form.service}
                        onChange={(e) =>
                          updateField('service', e.target.value as EnquiryServiceOption)
                        }
                        className={`${inputClass} ${fieldErrors.service ? inputErrorClass : ''}`}
                      >
                        {ENQUIRY_SERVICE_OPTIONS.map((service) => (
                          <option key={service} value={service} className="bg-[#030916] text-white">
                            {service}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.service && (
                        <p className="mt-1.5 text-xs text-red-300">{fieldErrors.service}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-budget"
                        className="mb-2 block text-sm font-medium text-white"
                      >
                        Estimated Budget{' '}
                        <span className="text-xs font-normal text-[#C8D2DF]/60">(Optional)</span>
                      </label>
                      <select
                        id="contact-budget"
                        value={form.budget}
                        onChange={(e) => updateField('budget', e.target.value)}
                        className={inputClass}
                      >
                        <option value="" className="bg-[#030916] text-[#C8D2DF]">
                          Select an estimated budget
                        </option>
                        {BUDGET_OPTIONS.map((budget) => (
                          <option key={budget} value={budget} className="bg-[#030916] text-white">
                            {budget}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.budget && (
                        <p className="mt-1.5 text-xs text-red-300">{fieldErrors.budget}</p>
                      )}
                    </div>
                  </div>

                  {/* Row 4: Reference Website URL & Expected Completion Date */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-reference-url"
                        className="mb-2 block text-sm font-medium text-white"
                      >
                        Reference Website URL{' '}
                        <span className="text-xs font-normal text-[#C8D2DF]/60">(Optional)</span>
                      </label>
                      <input
                        id="contact-reference-url"
                        type="url"
                        aria-invalid={Boolean(fieldErrors.referenceUrl)}
                        aria-describedby={
                          fieldErrors.referenceUrl ? 'contact-reference-url-error' : undefined
                        }
                        value={form.referenceUrl}
                        onChange={(e) => updateField('referenceUrl', e.target.value)}
                        placeholder="https://example.com"
                        className={`${inputClass} ${fieldErrors.referenceUrl ? inputErrorClass : ''}`}
                      />
                      {fieldErrors.referenceUrl && (
                        <p id="contact-reference-url-error" className="mt-1.5 text-xs text-red-300">
                          {fieldErrors.referenceUrl}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-expected-date"
                        className="mb-2 block text-sm font-medium text-white"
                      >
                        Expected Completion Date{' '}
                        <span className="text-xs font-normal text-[#C8D2DF]/60">(Optional)</span>
                      </label>
                      <input
                        id="contact-expected-date"
                        type="date"
                        min={todayIso}
                        aria-invalid={Boolean(fieldErrors.expectedDate)}
                        value={form.expectedDate}
                        onChange={(e) => updateField('expectedDate', e.target.value)}
                        className={`${inputClass} ${fieldErrors.expectedDate ? inputErrorClass : ''} [color-scheme:dark]`}
                      />
                      {fieldErrors.expectedDate && (
                        <p className="mt-1.5 text-xs text-red-300">{fieldErrors.expectedDate}</p>
                      )}
                    </div>
                  </div>

                  {/* Project Description */}
                  <div>
                    <label
                      htmlFor="contact-description"
                      className="mb-2 block text-sm font-medium text-white"
                    >
                      Project Description <span className="text-[#21C5E8]">*</span>
                    </label>
                    <textarea
                      id="contact-description"
                      rows={5}
                      required
                      aria-invalid={Boolean(fieldErrors.description)}
                      aria-describedby={
                        fieldErrors.description ? 'contact-description-error' : undefined
                      }
                      value={form.description}
                      onChange={(e) => updateField('description', e.target.value)}
                      placeholder="Describe your website goals, expected pages, key features (WhatsApp, Google Maps, booking form), and any existing content..."
                      className={`${inputClass} ${fieldErrors.description ? inputErrorClass : ''}`}
                    />
                    {fieldErrors.description && (
                      <p id="contact-description-error" className="mt-1.5 text-xs text-red-300">
                        {fieldErrors.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611] disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Sending Project Request...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span>Submit Project Request</span>
                        </>
                      )}
                    </button>
                    <p className="text-xs text-[#C8D2DF]/62">
                      Protected with server-side validation, spam filtering, and duplicate checks.
                    </p>
                  </div>
                </form>
              )}
            </div>

            {/* Direct Channels & Location Column */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="surface-card rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#21C5E8]/30 bg-[#21C5E8]/10 text-[#21C5E8]">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-lg font-semibold text-white">WhatsApp</h2>
                </div>
                {whatsappHref ? (
                  <>
                    <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/78">
                      Connect directly via WhatsApp for quick introductory questions.
                    </p>
                    {whatsappDisplay && (
                      <p className="mt-2 font-mono text-xs text-[#21C5E8]">{whatsappDisplay}</p>
                    )}
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#21C5E8]/50 bg-[#21C5E8]/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  </>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/70">
                    Direct WhatsApp chat will appear here once an official verified number is
                    published. You can submit the enquiry form anytime.
                  </p>
                )}
              </div>

              <div className="surface-card rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#168BFF]/30 bg-[#168BFF]/10 text-[#21C5E8]">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-lg font-semibold text-white">Email</h2>
                </div>
                {SITE_CONFIG.contactEmail ? (
                  <>
                    <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/78">
                      Reach our team directly via email for proposals or documentation.
                    </p>
                    <a
                      href={`mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(
                        'Website Project Enquiry — DEEP TECHNOLOGIES'
                      )}`}
                      className="mt-4 inline-block break-all text-sm font-semibold text-[#21C5E8] hover:text-white"
                    >
                      {SITE_CONFIG.contactEmail}
                    </a>
                  </>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/70">
                    An official public email link will appear here once published. Please use the
                    enquiry form alongside this panel in the meantime.
                  </p>
                )}
              </div>

              {(SITE_CONFIG.instagramUrl || SITE_CONFIG.linkedinUrl || SITE_CONFIG.githubUrl) && (
                <div className="surface-card rounded-2xl p-6">
                  <h2 className="font-display text-lg font-semibold text-white">Social Links</h2>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {SITE_CONFIG.instagramUrl && (
                      <a
                        href={SITE_CONFIG.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-[#C8D2DF]/20 px-3.5 py-2 text-xs font-semibold text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/60 hover:text-white"
                      >
                        Instagram
                      </a>
                    )}
                    {SITE_CONFIG.linkedinUrl && (
                      <a
                        href={SITE_CONFIG.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-[#C8D2DF]/20 px-3.5 py-2 text-xs font-semibold text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/60 hover:text-white"
                      >
                        LinkedIn
                      </a>
                    )}
                    {SITE_CONFIG.githubUrl && (
                      <a
                        href={SITE_CONFIG.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-[#C8D2DF]/20 px-3.5 py-2 text-xs font-semibold text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/60 hover:text-white"
                      >
                        GitHub
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="surface-card rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C8D2DF]/20 bg-white/[0.04] text-[#C8D2DF]">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-lg font-semibold text-white">Office Location</h2>
                </div>
                {SITE_CONFIG.officeAddress && (
                  <p className="mt-3 text-sm text-[#C8D2DF]/85">{SITE_CONFIG.officeAddress}</p>
                )}
                {verifiedMapsUrl ? (
                  <div className="mt-4 overflow-hidden rounded-xl border border-[#C8D2DF]/15">
                    <iframe
                      title="DEEP TECHNOLOGIES verified office map"
                      src={verifiedMapsUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-56 w-full border-0"
                    />
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/70">
                    A verified Google Maps embed will be published here once an official business
                    address is confirmed and configured.
                  </p>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
