import { AlertCircle, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageTransition } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { useSiteContent } from '../contexts/SiteContentContext';
import {
  ENQUIRY_SERVICE_OPTIONS,
  SITE_CONFIG,
  type EnquiryServiceOption,
} from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';
import { buildWhatsAppUrl, formatWhatsAppDisplay } from '../lib/whatsapp';

const ENQUIRY_EMAIL_SUBJECT = 'New Website Enquiry – DEEP TECHNOLOGIES';

interface ContactFormState {
  name: string;
  businessName: string;
  email: string;
  phone: string;
  service: EnquiryServiceOption;
  description: string;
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

function validateContactForm(form: ContactFormState): Record<string, string> {
  const errors: Record<string, string> = {};

  if (form.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }

  const emailTrimmed = form.email.trim();
  if (emailTrimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = 'Please enter a valid email address.';
  }

  const phoneTrimmed = form.phone.trim();
  const digitsOnly = phoneTrimmed.replace(/\D/g, '');
  if (!phoneTrimmed) {
    errors.phone = 'Please enter your phone or WhatsApp number.';
  } else if (
    !/^\+?[0-9\s\-()]+$/.test(phoneTrimmed) ||
    digitsOnly.length < 7 ||
    digitsOnly.length > 15
  ) {
    errors.phone = 'Please enter a valid phone or WhatsApp number (7–15 digits).';
  }

  if (!ENQUIRY_SERVICE_OPTIONS.includes(form.service)) {
    errors.service = 'Please select a website type.';
  }

  if (form.description.trim().length < 10) {
    errors.description = 'Please tell us a little about your project (at least 10 characters).';
  }

  return errors;
}

function buildMailtoUrl(form: ContactFormState, recipientEmail: string): string {
  const bodyLines = [
    'Hello DEEP TECHNOLOGIES,',
    '',
    'I would like to enquire about a website project. Here are my details:',
    '',
    `Your name: ${form.name.trim()}`,
    `Business name: ${form.businessName.trim() || 'Not provided'}`,
    `Email address: ${form.email.trim() || 'Not provided'}`,
    `Phone or WhatsApp: ${form.phone.trim()}`,
    `Website type: ${form.service}`,
    '',
    'Tell us about your project:',
    form.description.trim(),
  ];

  const query = `subject=${encodeURIComponent(ENQUIRY_EMAIL_SUBJECT)}&body=${encodeURIComponent(
    bodyLines.join('\r\n')
  )}`;
  return `mailto:${recipientEmail}?${query}`;
}

export function ContactPage() {
  usePageSEO({
    title: 'Contact Us / Start a Project',
    description:
      'Start your website project with DEEP TECHNOLOGIES. Fill out your project details and click Send via email to open a pre-filled email draft.',
  });

  const { contactInfo } = useSiteContent();
  const recipientEmail = contactInfo.contactEmail || 'deepgrouphq@gmail.com';

  const [searchParams] = useSearchParams();
  const initialServiceParam = searchParams.get('service') || '';
  const initialPackageParam = searchParams.get('package') || '';
  const initialEstimateParam = searchParams.get('estimate') || '';
  const matchedService = mapServiceParam(initialServiceParam) ?? 'Business Website';

  const [form, setForm] = useState<ContactFormState>({
    name: '',
    businessName: '',
    email: '',
    phone: '',
    service: matchedService,
    description: initialEstimateParam
      ? initialEstimateParam
      : initialPackageParam
        ? `Interested in the ${initialPackageParam} package. Project goals: `
        : '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState('');
  const [preparedMailto, setPreparedMailto] = useState<string | null>(null);

  useEffect(() => {
    const nextService = mapServiceParam(searchParams.get('service') || '');
    const nextPackage = searchParams.get('package');
    const nextEstimate = searchParams.get('estimate');

    setForm((prev) => {
      const updated = { ...prev };
      if (nextService) updated.service = nextService;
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
    if (preparedMailto) setPreparedMailto(null);
  };

  function handleSendViaEmail(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setErrorMessage('');
    const validationErrors = validateContactForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setErrorMessage('Please review the highlighted fields and try again.');
      return;
    }

    setFieldErrors({});
    const mailtoUrl = buildMailtoUrl(form, recipientEmail);
    setPreparedMailto(mailtoUrl);

    const link = document.createElement('a');
    link.href = mailtoUrl;
    link.className = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const verifiedMapsUrl = isValidMapsEmbedUrl(SITE_CONFIG.mapsEmbedUrl)
    ? SITE_CONFIG.mapsEmbedUrl
    : '';

  const activeWhatsApp = contactInfo.whatsappNumber || '';
  const whatsappHref = activeWhatsApp
    ? `https://wa.me/${activeWhatsApp.replace(/\D/g, '')}?text=${encodeURIComponent(
        'Hello DEEP TECHNOLOGIES, I would like to discuss a website project.'
      )}`
    : buildWhatsAppUrl('Hello DEEP TECHNOLOGIES, I would like to discuss a website project.');
  const whatsappDisplay = activeWhatsApp
    ? `+${activeWhatsApp.replace(/\D/g, '')}`
    : formatWhatsAppDisplay();

  const inputClass =
    'w-full rounded-lg border border-theme-border bg-theme-input px-4 py-3 text-sm text-theme-primary placeholder:text-theme-secondary/70 transition-colors focus:border-theme-accent focus:outline-none focus:ring-2 focus:ring-theme-accent/25';
  const inputErrorClass = 'border-red-500/80 focus:border-red-500 focus:ring-red-500/20';

  return (
    <PageTransition>
      <PageHero seed={8816}>
        <p className="text-xs font-medium tracking-[0.16em] text-theme-accent-text">
          Contact Us · Client Enquiry &amp; Project Request
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-theme-heading">
          Start your website project.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-theme-secondary sm:text-lg">
          Share your project details below and click{' '}
          <strong className="font-semibold text-theme-heading">Send via email ↗</strong> to open
          your email app pre-filled for{' '}
          <a
            href={`mailto:${recipientEmail}?subject=${encodeURIComponent(ENQUIRY_EMAIL_SUBJECT)}`}
            className="font-medium text-theme-accent-text underline decoration-theme-accent/40 underline-offset-4 hover:text-theme-heading"
          >
            {recipientEmail}
          </a>
          .
        </p>
      </PageHero>

      <section className="bg-theme-bg py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Form Column */}
            <div className="lg:col-span-8">
              <form
                onSubmit={handleSendViaEmail}
                noValidate
                className="surface-card space-y-6 rounded-2xl p-7 sm:p-10"
              >

                  {errorMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-lg border border-red-400/45 bg-red-950/40 p-4 text-sm text-red-100"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
                      <p>{errorMessage}</p>
                    </div>
                  )}

                  {preparedMailto && (
                    <div
                      role="status"
                      className="flex items-start gap-3 rounded-lg border border-theme-accent/40 bg-theme-accent-soft p-4 text-sm text-theme-primary"
                    >
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-theme-accent-text" aria-hidden="true" />
                      <div className="space-y-1.5">
                        <p className="font-semibold text-theme-heading">
                          Your email app should open with the enquiry filled in for {recipientEmail}.
                        </p>
                        <p className="text-xs leading-relaxed text-theme-secondary">
                          No email has been sent automatically—review the draft and press send in
                          your email app. If it did not open automatically,{' '}
                          <a
                            href={preparedMailto}
                            className="font-semibold text-theme-accent-text underline underline-offset-2 hover:text-theme-heading"
                          >
                            click here to open your email app
                          </a>
                          .
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Row 1: Your name & Business name */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-2 block text-sm font-medium text-theme-heading"
                      >
                        Your name <span className="text-theme-accent-text">*</span>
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
                        <p id="contact-name-error" className="mt-1.5 text-xs text-red-500">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-business"
                        className="mb-2 block text-sm font-medium text-theme-heading"
                      >
                        Business name{' '}
                        <span className="text-xs font-normal text-theme-secondary">(Optional)</span>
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
                    </div>
                  </div>

                  {/* Row 2: Phone or WhatsApp & Website type */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="mb-2 block text-sm font-medium text-theme-heading"
                      >
                        Phone or WhatsApp <span className="text-theme-accent-text">*</span>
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
                        <p id="contact-phone-error" className="mt-1.5 text-xs text-red-500">
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-service"
                        className="mb-2 block text-sm font-medium text-theme-heading"
                      >
                        Website type <span className="text-theme-accent-text">*</span>
                      </label>
                      <select
                        id="contact-service"
                        required
                        aria-invalid={Boolean(fieldErrors.service)}
                        aria-describedby={fieldErrors.service ? 'contact-service-error' : undefined}
                        value={form.service}
                        onChange={(e) =>
                          updateField('service', e.target.value as EnquiryServiceOption)
                        }
                        className={`${inputClass} ${fieldErrors.service ? inputErrorClass : ''}`}
                      >
                        {ENQUIRY_SERVICE_OPTIONS.map((service) => (
                          <option key={service} value={service}>
                            {service}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.service && (
                        <p id="contact-service-error" className="mt-1.5 text-xs text-red-500">
                          {fieldErrors.service}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Email Address (Optional) */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block text-sm font-medium text-theme-heading"
                    >
                      Email address{' '}
                      <span className="text-xs font-normal text-theme-secondary">(Optional)</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="you@example.com"
                      className={`${inputClass} ${fieldErrors.email ? inputErrorClass : ''}`}
                    />
                    {fieldErrors.email && (
                      <p id="contact-email-error" className="mt-1.5 text-xs text-red-500">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  {/* Tell us about your project */}
                  <div>
                    <label
                      htmlFor="contact-description"
                      className="mb-2 block text-sm font-medium text-theme-heading"
                    >
                      Tell us about your project <span className="text-theme-accent-text">*</span>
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
                      placeholder="Share your website goals, expected pages, key features (WhatsApp, Google Maps, booking form), and any existing links..."
                      className={`${inputClass} ${fieldErrors.description ? inputErrorClass : ''}`}
                    />
                    {fieldErrors.description && (
                      <p id="contact-description-error" className="mt-1.5 text-xs text-red-500">
                        {fieldErrors.description}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 pt-1">
                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center rounded-lg bg-yellow-400 px-7 py-3.5 text-sm font-semibold text-[#010611] transition-colors hover:bg-yellow-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-theme-bg sm:w-auto"
                    >
                      Send via email ↗
                    </button>
                    <p className="text-xs text-theme-secondary">
                      Opens your email app with the details filled in.
                    </p>
                  </div>
                </form>
            </div>

            {/* Direct Channels & Location Column */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="surface-card rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-theme-accent/30 bg-theme-accent-soft text-theme-accent-text">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-lg font-semibold text-theme-heading">WhatsApp</h2>
                </div>
                {whatsappHref ? (
                  <>
                    <p className="mt-3 text-sm leading-relaxed text-theme-secondary">
                      Connect directly via WhatsApp for quick introductory questions.
                    </p>
                    {whatsappDisplay && (
                      <p className="mt-2 font-mono text-xs text-theme-accent-text">
                        {whatsappDisplay}
                      </p>
                    )}
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white dark:text-emerald-300"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  </>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-theme-secondary">
                    Direct WhatsApp chat will appear here once an official verified number is
                    configured in site settings.
                  </p>
                )}
              </div>

              <div className="surface-card rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-theme-accent/30 bg-theme-accent-soft text-theme-accent-text">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-lg font-semibold text-theme-heading">Email</h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-theme-secondary">
                  Reach our team directly via email for proposals or documentation.
                </p>
                <a
                  href={`mailto:${recipientEmail}?subject=${encodeURIComponent(
                    ENQUIRY_EMAIL_SUBJECT
                  )}`}
                  className="mt-4 inline-block break-all text-sm font-semibold text-theme-accent-text hover:text-theme-heading"
                >
                  {recipientEmail}
                </a>
              </div>

              {(contactInfo.instagramUrl || contactInfo.linkedinUrl || contactInfo.githubUrl) && (
                <div className="surface-card rounded-2xl p-6">
                  <h2 className="font-display text-lg font-semibold text-theme-heading">
                    Social Links
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {contactInfo.instagramUrl && (
                      <a
                        href={contactInfo.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="theme-btn-secondary rounded-lg px-3.5 py-2 text-xs font-semibold"
                      >
                        Instagram
                      </a>
                    )}
                    {contactInfo.linkedinUrl && (
                      <a
                        href={contactInfo.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="theme-btn-secondary rounded-lg px-3.5 py-2 text-xs font-semibold"
                      >
                        LinkedIn
                      </a>
                    )}
                    {contactInfo.githubUrl && (
                      <a
                        href={contactInfo.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="theme-btn-secondary rounded-lg px-3.5 py-2 text-xs font-semibold"
                      >
                        GitHub
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="surface-card rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-theme-border bg-theme-bg text-theme-primary">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-lg font-semibold text-theme-heading">
                    Office Location
                  </h2>
                </div>
                {contactInfo.officeAddress && (
                  <p className="mt-3 text-sm text-theme-primary">{contactInfo.officeAddress}</p>
                )}
                {verifiedMapsUrl ? (
                  <div className="mt-4 overflow-hidden rounded-xl border border-theme-border">
                    <iframe
                      title="DEEP TECHNOLOGIES verified office map"
                      src={verifiedMapsUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-56 w-full border-0"
                    />
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-theme-secondary">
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
