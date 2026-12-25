import { AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { useSiteContent } from '../contexts/SiteContentContext';
import { usePageSEO } from '../hooks/usePageSEO';

const LAST_UPDATED = 'December 25, 2026';

export function PrivacyPage() {
  usePageSEO({
    title: 'Privacy Policy',
    description:
      'Privacy Policy explaining what enquiry details DEEP TECHNOLOGIES collects, how information is used and protected, browser storage, and your privacy rights.',
  });

  const { contactInfo } = useSiteContent();
  const contactEmail = contactInfo.contactEmail || 'deepgrouphq@gmail.com';

  const sections = [
    {
      title: '1. Introduction and Scope',
      body: (
        <>
          This Privacy Policy describes how DEEP TECHNOLOGIES (&ldquo;we&rdquo;, &ldquo;our&rdquo;,
          or &ldquo;us&rdquo;) handles personal information provided through this website and
          direct project enquiries. It applies to visitors browsing our public pages and clients
          contacting us regarding website design and development services.
        </>
      ),
    },
    {
      title: '2. Information Collected Through Enquiry Forms',
      body: (
        <>
          When you use the Contact page, we ask only for the details needed to understand and
          respond to your request: your name, business name (optional), email address (optional),
          phone or WhatsApp number, selected website type, and project description. Please avoid
          submitting sensitive personal, financial, or confidential credentials through enquiry
          forms.
        </>
      ),
    },
    {
      title: '3. Purpose of Collecting Information',
      body: (
        <>
          Information you share is used solely to review your website requirements, prepare project
          scopes or quotations, communicate regarding your enquiry, and manage ongoing client
          communication if you choose to proceed with a project.
        </>
      ),
    },
    {
      title: '4. How Enquiry Information Is Stored and Used',
      body: (
        <>
          The public Contact form uses a <strong>Send via email ↗</strong> action that opens your
          own email application with your message pre-filled for{' '}
          <a
            href={`mailto:${contactEmail}`}
            className="font-medium text-theme-accent-text underline underline-offset-4 hover:text-theme-heading"
          >
            {contactEmail}
          </a>
          . No email is sent automatically by this website until you choose to send it from your
          email client. Enquiries received by DEEP TECHNOLOGIES and recorded inside the private
          admin workspace are used strictly for internal review, status tracking, and follow-up.
          Where a deployment uses local server files or a cloud database, the business owner must
          confirm the final production storage provider and backup policy.
        </>
      ),
    },
    {
      title: '5. How Information Is Shared',
      body: (
        <>
          We do not sell, rent, or trade your personal contact details to third parties. Information
          is only shared where necessary to deliver requested services (for example, domain or
          hosting providers selected with your approval) or when required by applicable law.
        </>
      ),
    },
    {
      title: '6. Data Security Practices',
      body: (
        <>
          This website applies practical baseline safeguards including server-side authentication
          for the private admin area, hashed admin credentials, input validation, and rate limiting
          on backend routes. Because no internet transmission or storage method is guaranteed to be
          100% secure, please do not share passwords or payment details via email or enquiry forms.
          We do not claim independent security certifications (such as ISO 27001 or SOC 2).
        </>
      ),
    },
    {
      title: '7. Data Retention',
      body: (
        <>
          Enquiry communications and project records are retained only for as long as needed to
          respond to your request, manage active projects, or meet applicable legal and accounting
          obligations. <em>[Retention period to be confirmed by DEEP TECHNOLOGIES.]</em>
        </>
      ),
    },
    {
      title: '8. Cookies and Website Analytics',
      body: (
        <>
          This website does not use advertising cookies or third-party behavioral tracking scripts.
          We use your browser&apos;s{' '}
          <code className="rounded bg-theme-accent-soft px-1.5 py-0.5 font-mono text-xs text-theme-accent-text">
            localStorage
          </code>{' '}
          only to remember your Dark Mode / Light Mode theme preference (
          <code className="rounded bg-theme-accent-soft px-1.5 py-0.5 font-mono text-xs text-theme-accent-text">
            dt_theme
          </code>
          ) across visits. No third-party visitor analytics tool is currently connected; if
          analytics is added in the future, this policy will be updated.
        </>
      ),
    },
    {
      title: '9. Third-Party Services',
      body: (
        <>
          Depending on how you interact with this website, third-party services operate under their
          own privacy policies:
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>
              <strong>Email clients:</strong> Clicking <strong>Send via email ↗</strong> opens your
              chosen email application outside this website.
            </li>
            <li>
              <strong>WhatsApp:</strong> If a verified WhatsApp link is active and you choose to
              chat on WhatsApp, communication is governed by WhatsApp&apos;s privacy terms.
            </li>
            <li>
              <strong>Google Fonts:</strong> Typography assets load from Google Fonts.
            </li>
            <li>
              <strong>Hosting provider:</strong> Infrastructure hosting processes standard technical
              request metadata (such as IP address and browser user agent) to serve the website.
            </li>
          </ul>
          <p className="mt-3">
            Optional Google Workspace features (Gmail/Drive) are only used if you explicitly sign in
            and authorize access.
          </p>
        </>
      ),
    },
    {
      title: '10. Your Rights and Privacy Requests',
      body: (
        <>
          Subject to applicable law, you may request access to, correction of, or deletion of
          personal information you have shared with us via email or enquiry records. To make a
          request, contact us directly using the email address below.
        </>
      ),
    },
    {
      title: '11. Contact Information for Privacy Questions',
      body: (
        <>
          For privacy questions, corrections, or deletion requests, please email{' '}
          <a
            href={`mailto:${contactEmail}?subject=${encodeURIComponent(
              'Privacy Request – DEEP TECHNOLOGIES'
            )}`}
            className="font-semibold text-theme-accent-text underline underline-offset-4 hover:text-theme-heading"
          >
            {contactEmail}
          </a>
          . <em>[Official registered business address and grievance officer details, if applicable,
          to be confirmed by DEEP TECHNOLOGIES.]</em>
        </>
      ),
    },
  ];

  return (
    <PageTransition>
      <PageHero seed={7142}>
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-theme-secondary">
          <Link to="/" className="transition-colors hover:text-theme-heading">
            Home
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span className="text-theme-accent-text">Privacy Policy</span>
        </nav>
        <p className="text-xs font-semibold tracking-[0.16em] text-theme-accent-text">
          Legal · Last updated {LAST_UPDATED}
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.1] tracking-tight text-theme-heading">
          Privacy Policy
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-theme-secondary sm:text-lg">
          Clear, honest information on how DEEP TECHNOLOGIES handles enquiry details, browser
          preferences, and third-party services.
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
              <strong>Policy Notice:</strong> This is a business-specific website privacy policy
              prepared to reflect the current website setup. It is not formal legal advice and
              should be reviewed by a qualified legal advisor where required.
            </p>
          </div>

          {sections.map((section, idx) => (
            <RevealBlock
              key={section.title}
              delay={idx * 0.015}
              className="surface-card rounded-2xl p-6 sm:p-8"
            >
              <h2 className="font-display text-xl font-bold text-theme-heading">{section.title}</h2>
              <div className="mt-3 text-sm leading-relaxed text-theme-secondary sm:text-base">
                {section.body}
              </div>
            </RevealBlock>
          ))}

          <div className="flex flex-wrap gap-3 pt-4">
            <Link
              to="/terms"
              className="theme-btn-secondary inline-flex items-center rounded-lg px-5 py-2.5 text-sm font-semibold"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              to="/copyright"
              className="theme-btn-secondary inline-flex items-center rounded-lg px-5 py-2.5 text-sm font-semibold"
            >
              Copyright Notice
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
