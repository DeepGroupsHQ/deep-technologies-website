import { AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { useSiteContent } from '../contexts/SiteContentContext';
import { usePageSEO } from '../hooks/usePageSEO';

const LAST_UPDATED = 'December 25, 2026';

export function CopyrightPage() {
  usePageSEO({
    title: 'Copyright Notice',
    description:
      'Copyright and intellectual property notice for original content, branding, graphics, and design published by DEEP TECHNOLOGIES.',
  });

  const { contactInfo } = useSiteContent();
  const contactEmail = contactInfo.contactEmail || 'deepgrouphq@gmail.com';

  return (
    <PageTransition>
      <PageHero seed={7356}>
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-theme-secondary">
          <Link to="/" className="transition-colors hover:text-theme-heading">
            Home
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span className="text-theme-accent-text">Copyright</span>
        </nav>
        <p className="text-xs font-semibold tracking-[0.16em] text-theme-accent-text">
          Legal · Last updated {LAST_UPDATED}
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.1] tracking-tight text-theme-heading">
          Copyright Notice
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-theme-secondary sm:text-lg">
          &copy; 2026 DEEP TECHNOLOGIES. All Rights Reserved.
        </p>
      </PageHero>

      <section className="bg-theme-bg py-16 sm:py-24">
        <div className="mx-auto max-w-4xl space-y-6 px-5 sm:px-8">
          <div className="flex items-start gap-3 rounded-2xl border border-theme-accent/35 bg-theme-accent-soft p-5 text-sm leading-relaxed text-theme-primary">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-theme-accent-text"
              aria-hidden="true"
            />
            <p>
              <strong>Policy Notice:</strong> This copyright notice applies to original website
              materials published by DEEP TECHNOLOGIES and is provided for informational clarity,
              not as formal legal advice.
            </p>
          </div>

          <RevealBlock className="surface-card rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-theme-heading">
              1. Original Content Ownership
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-theme-secondary sm:text-base">
              Unless otherwise noted, all original text, layout structure, branding, logo artwork,
              custom graphics, and visual design created and published on this website are the
              intellectual property of DEEP TECHNOLOGIES and are protected by applicable copyright
              and intellectual property laws.
            </p>
          </RevealBlock>

          <RevealBlock delay={0.03} className="surface-card rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-theme-heading">
              2. Permitted Use
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-theme-secondary sm:text-base">
              You may view, bookmark, and link to pages on this website for personal or business
              evaluation purposes. You may not reproduce, republish, modify, redistribute, or use
              DEEP TECHNOLOGIES branding, copy, or visual assets for commercial purposes without
              prior written permission.
            </p>
          </RevealBlock>

          <RevealBlock delay={0.06} className="surface-card rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-theme-heading">
              3. Third-Party Materials &amp; Open-Source Software
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-theme-secondary sm:text-base">
              DEEP TECHNOLOGIES does not claim ownership of third-party software libraries,
              open-source packages (such as React, TypeScript, Tailwind CSS, Vite, Lucide Icons, and
              Framer Motion), web fonts (such as Plus Jakarta Sans, DM Sans, and IBM Plex Mono), or
              any external trademarks referenced for descriptive purposes. Those assets remain the
              property of their respective owners and are governed by their own licenses.
            </p>
          </RevealBlock>

          <RevealBlock delay={0.09} className="surface-card rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-theme-heading">
              4. Permissions &amp; Infringement Notices
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-theme-secondary sm:text-base">
              To request permission to reference materials from this website, or to report a concern
              regarding copyrighted content, please contact{' '}
              <a
                href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                  'Copyright Enquiry – DEEP TECHNOLOGIES'
                )}`}
                className="font-semibold text-theme-accent-text underline underline-offset-4 hover:text-theme-heading"
              >
                {contactEmail}
              </a>
              . <em>[Official legal entity name and mailing address to be confirmed by DEEP
              TECHNOLOGIES.]</em>
            </p>
          </RevealBlock>

          <div className="flex flex-wrap gap-3 pt-4">
            <Link
              to="/privacy"
              className="theme-btn-secondary inline-flex items-center rounded-lg px-5 py-2.5 text-sm font-semibold"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="theme-btn-secondary inline-flex items-center rounded-lg px-5 py-2.5 text-sm font-semibold"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
