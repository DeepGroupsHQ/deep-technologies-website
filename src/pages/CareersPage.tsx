import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { CAREER_TRACKS } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

interface CareersFormState {
  name: string;
  email: string;
  phone: string;
  track: 'Internship Opportunity' | 'Developer Opportunity' | 'Designer Opportunity';
  skills: string;
  portfolioUrl: string;
  message: string;
  website: string; // honeypot
}

export function CareersPage() {
  usePageSEO({
    title: 'Careers',
    description:
      'Express general interest in future internships, developer, or designer opportunities at DEEP TECHNOLOGIES. No fake openings or fabricated listings.',
  });

  const [form, setForm] = useState<CareersFormState>({
    name: '',
    email: '',
    phone: '',
    track: 'Developer Opportunity',
    skills: '',
    portfolioUrl: '',
    message: '',
    website: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{ referenceId: string; message: string } | null>(
    null
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        referenceId?: string;
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setErrorMessage(data.error || 'Please review the highlighted fields and try again.');
        return;
      }

      setConfirmation({
        referenceId: data.referenceId || 'DTC-RECEIVED',
        message:
          data.message ||
          'Your career enquiry has been recorded. We will contact you if a matching opportunity opens.',
      });
      setForm({
        name: '',
        email: '',
        phone: '',
        track: 'Developer Opportunity',
        skills: '',
        portfolioUrl: '',
        message: '',
        website: '',
      });
    } catch {
      setErrorMessage('Unable to reach the server right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    'w-full rounded-lg border border-[#C8D2DF]/18 bg-[#030916] px-4 py-3 text-sm text-white placeholder-[#C8D2DF]/40 transition-colors focus:border-[#21C5E8] focus:outline-none focus:ring-2 focus:ring-[#168BFF]/30';

  return (
    <PageTransition>
      <PageHero seed={7118}>
        <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">Careers</p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
          Connect with us for future opportunities.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/82 sm:text-lg">
          We do not publish fake job openings or placeholder employee counts. While there are no
          guaranteed open roles listed right now, you may submit a general interest enquiry via our
          validated backend form below.
        </p>
      </PageHero>

      <section className="bg-[#020817] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-12">
          {/* General Interest Tracks */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {CAREER_TRACKS.map((track, idx) => (
              <RevealBlock key={track.id} delay={idx * 0.04}>
                <div className="surface-card flex h-full flex-col justify-between rounded-2xl p-6">
                  <div>
                    <p className="text-xs font-medium text-[#21C5E8]">{track.status}</p>
                    <h2 className="mt-2.5 font-display text-xl font-semibold text-white">
                      {track.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/78">
                      {track.summary}
                    </p>
                    <ul className="mt-4 space-y-1.5 border-t border-[#C8D2DF]/10 pt-4 text-xs text-[#C8D2DF]/72">
                      {track.focusAreas.map((area) => (
                        <li key={area}>• {area}</li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, track: track.value }))}
                    className="mt-6 w-full rounded-lg border border-[#C8D2DF]/20 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#21C5E8]/60 hover:bg-[#168BFF]/15"
                  >
                    Select {track.title}
                  </button>
                </div>
              </RevealBlock>
            ))}
          </div>

          {/* General Interest Form -> POST /api/careers */}
          <div className="mx-auto max-w-3xl">
            {confirmation ? (
              <div className="rounded-2xl border border-[#21C5E8]/40 bg-[#06152c] p-8 sm:p-10">
                <div className="flex items-start gap-4">
                  <CheckCircle2 className="h-7 w-7 shrink-0 text-[#21C5E8]" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">
                      Career Enquiry Recorded
                    </h2>
                    <p className="mt-3 text-base text-[#C8D2DF]/86">{confirmation.message}</p>
                    <p className="mt-4 font-mono text-sm text-[#21C5E8]">
                      Reference ID: {confirmation.referenceId}
                    </p>
                    <button
                      type="button"
                      onClick={() => setConfirmation(null)}
                      className="mt-6 rounded-lg border border-[#C8D2DF]/22 px-5 py-2.5 text-sm font-semibold text-white hover:border-[#21C5E8]/60"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="surface-card rounded-2xl p-7 sm:p-10 space-y-5"
              >
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    General Interest Form
                  </h2>
                  <p className="mt-1.5 text-sm text-[#C8D2DF]/74">
                    Submissions are validated and stored securely via <code className="font-mono text-xs text-[#21C5E8]">/api/careers</code>.
                  </p>
                </div>

                {/* Honeypot */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="career-website">Website</label>
                  <input
                    id="career-website"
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
                    className="flex items-start gap-3 rounded-lg border border-red-400/40 bg-red-950/40 p-4 text-sm text-red-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="career-name" className="mb-2 block text-sm font-medium text-white">
                      Full Name <span className="text-[#21C5E8]">*</span>
                    </label>
                    <input
                      id="career-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your name"
                      className={inputClass}
                    />
                    {fieldErrors.name && <p className="mt-1 text-xs text-red-300">{fieldErrors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="career-email" className="mb-2 block text-sm font-medium text-white">
                      Email Address <span className="text-[#21C5E8]">*</span>
                    </label>
                    <input
                      id="career-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                    {fieldErrors.email && <p className="mt-1 text-xs text-red-300">{fieldErrors.email}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="career-phone" className="mb-2 block text-sm font-medium text-white">
                      Phone / WhatsApp
                    </label>
                    <input
                      id="career-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="Optional"
                      className={inputClass}
                    />
                    {fieldErrors.phone && <p className="mt-1 text-xs text-red-300">{fieldErrors.phone}</p>}
                  </div>

                  <div>
                    <label htmlFor="career-track" className="mb-2 block text-sm font-medium text-white">
                      Area of Interest <span className="text-[#21C5E8]">*</span>
                    </label>
                    <select
                      id="career-track"
                      value={form.track}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          track: e.target.value as CareersFormState['track'],
                        }))
                      }
                      className={inputClass}
                    >
                      {CAREER_TRACKS.map((t) => (
                        <option key={t.id} value={t.value} className="bg-[#030916] text-white">
                          {t.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="career-skills" className="mb-2 block text-sm font-medium text-white">
                      Core Skills / Tools <span className="text-[#21C5E8]">*</span>
                    </label>
                    <input
                      id="career-skills"
                      type="text"
                      required
                      value={form.skills}
                      onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))}
                      placeholder="e.g. React, TypeScript, Figma"
                      className={inputClass}
                    />
                    {fieldErrors.skills && <p className="mt-1 text-xs text-red-300">{fieldErrors.skills}</p>}
                  </div>

                  <div>
                    <label htmlFor="career-portfolio" className="mb-2 block text-sm font-medium text-white">
                      Portfolio / GitHub URL
                    </label>
                    <input
                      id="career-portfolio"
                      type="url"
                      value={form.portfolioUrl}
                      onChange={(e) => setForm((p) => ({ ...p, portfolioUrl: e.target.value }))}
                      placeholder="https://..."
                      className={inputClass}
                    />
                    {fieldErrors.portfolioUrl && (
                      <p className="mt-1 text-xs text-red-300">{fieldErrors.portfolioUrl}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="career-message" className="mb-2 block text-sm font-medium text-white">
                    Short Introduction <span className="text-[#21C5E8]">*</span>
                  </label>
                  <textarea
                    id="career-message"
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Briefly describe your experience, interests, or sample work..."
                    className={inputClass}
                  />
                  {fieldErrors.message && <p className="mt-1 text-xs text-red-300">{fieldErrors.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611] disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Submit General Interest</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
