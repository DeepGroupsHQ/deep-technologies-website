import { AlertTriangle, ArrowRight, Check, Clock, MessageCircle, X } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ClientChecklistSection } from '../components/ClientChecklistSection';
import { DomainFeaturesSection } from '../components/DomainFeaturesSection';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { WebsiteCostEstimator } from '../components/WebsiteCostEstimator';
import { useSiteContent } from '../contexts/SiteContentContext';
import { PRICING_TIERS, STANDARD_PACKAGE } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';
import { buildWhatsAppUrl } from '../lib/whatsapp';

export function PricingPage() {
  const { pricingTiers, contactInfo } = useSiteContent();
  const businessWhatsAppHref = buildWhatsAppUrl(
    'Hello DEEP TECHNOLOGIES, I would like to enquire about the ₹9,999 Business Website Package (₹5,000 advance / ₹4,999 remaining).',
    contactInfo.whatsappNumber
  );

  const displayTiers = useMemo(() => {
    return pricingTiers.map((managed) => {
      const base = PRICING_TIERS.find((t) => t.id === managed.id);
      return {
        id: managed.id,
        name: managed.name,
        price: managed.price,
        suffix: managed.suffix,
        summary: managed.summary,
        highlights: managed.highlights,
        highlight: Boolean(managed.featured ?? base?.highlight),
        enquiryValue: base?.enquiryValue ?? `${managed.name} (${managed.price})`,
        serviceSlug: base?.serviceSlug,
      };
    });
  }, [pricingTiers]);

  usePageSEO({
    title: 'Pricing — Transparent Website Packages',
    description:
      'Transparent web development pricing from DEEP TECHNOLOGIES, anchored by our ₹9,999 Business Website package (₹5,000 advance / ₹4,999 remaining).',
  });

  return (
    <PageTransition>
      <PageHero seed={3306}>
        <p className="text-xs font-semibold tracking-[0.16em] text-theme-accent-text">Pricing</p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-theme-heading">
          Honest website pricing with zero hidden fees.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-theme-secondary sm:text-lg">
          Compare starting ranges for every website type, anchored by our featured ₹9,999 Business
          Website package with a straightforward ₹5,000 advance and ₹4,999 balance payment.
        </p>
        <div className="mt-8 flex flex-wrap gap-3.5">
          <a
            href="#cost-estimator"
            className="theme-btn-primary inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-colors"
          >
            <span>Estimate Cost</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link
            to="/contact?service=Business%20Website"
            className="theme-btn-secondary inline-flex items-center rounded-lg px-5 py-3 text-sm font-semibold transition-colors"
          >
            Enquire About ₹9,999 Package
          </Link>
        </div>
      </PageHero>

      {/* PRICING TIERS */}
      <section className="bg-theme-bg py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-theme-accent-text">
                Packages
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-theme-heading">
                Clear options for every stage
              </h2>
            </div>
            <p className="max-w-md text-sm text-theme-secondary">
              Domain, hosting, professional email, premium plugins, and payment gateway charges are
              billed separately where applicable.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {displayTiers.map((tier, idx) => (
              <RevealBlock key={tier.id} delay={idx * 0.03}>
                <article
                  className={`flex h-full flex-col justify-between rounded-2xl border p-7 transition-colors ${
                    tier.highlight
                      ? 'border-theme-accent bg-theme-card ring-1 ring-theme-accent/25'
                      : 'border-theme-border bg-theme-card hover:border-theme-accent/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-xs tracking-[0.1em] text-theme-accent-text">
                        {tier.name}
                      </p>
                      {tier.highlight && (
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-theme-accent-text">
                          Featured
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-baseline gap-2">
                      <span className="font-display text-4xl font-bold tracking-tight text-theme-heading tabular-nums">
                        {tier.price}
                      </span>
                      <span className="text-xs font-medium text-theme-secondary">{tier.suffix}</span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-theme-secondary">
                      {tier.summary}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-theme-border pt-5 text-sm text-theme-primary">
                      {tier.highlights.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-theme-accent-text"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      to={`/contact?service=${encodeURIComponent(tier.enquiryValue)}`}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                        tier.highlight ? 'theme-btn-primary' : 'theme-btn-secondary'
                      }`}
                    >
                      <span>{tier.highlight ? 'Start Package' : 'Enquire'}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    {tier.serviceSlug && (
                      <Link
                        to={`/services/${tier.serviceSlug}`}
                        className="inline-flex items-center justify-center rounded-lg border border-theme-border px-4 py-2.5 text-sm font-medium text-theme-secondary transition-colors hover:border-theme-accent hover:text-theme-heading"
                      >
                        Details
                      </Link>
                    )}
                  </div>
                </article>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      <WebsiteCostEstimator />

      {/* FEATURED ₹9,999 BREAKDOWN */}
      <section className="border-t border-theme-border bg-theme-alt py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <RevealBlock className="surface-card rounded-3xl p-8 sm:p-12">
            <div className="flex flex-col gap-6 border-b border-theme-border pb-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-theme-accent-text">
                  {STANDARD_PACKAGE.tier}
                </p>
                <div className="mt-3 flex flex-wrap items-baseline gap-4">
                  <span className="font-display text-5xl font-bold tracking-tight text-theme-heading tabular-nums sm:text-6xl">
                    {STANDARD_PACKAGE.price}
                  </span>
                  <span className="text-sm font-medium text-theme-secondary">
                    Up to 5 pages · Two revision rounds
                  </span>
                </div>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-theme-secondary">
                  {STANDARD_PACKAGE.subtitle}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:items-end">
                <div className="inline-flex items-center gap-2 rounded-lg border border-theme-accent/35 bg-theme-accent-soft px-3.5 py-2 text-xs font-semibold text-theme-accent-text">
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{STANDARD_PACKAGE.timeline}</span>
                </div>
                <Link
                  to="/contact?service=Business%20Website"
                  className="theme-btn-primary inline-flex items-center justify-center gap-2 rounded-lg px-7 py-3 text-sm font-semibold whitespace-nowrap transition-colors"
                >
                  <span>Start ₹9,999 Package</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {businessWhatsAppHref && (
                  <a
                    href={businessWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="theme-btn-secondary inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-theme-accent-text" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                )}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              {STANDARD_PACKAGE.paymentTerms.map((term, idx) => (
                <div
                  key={term.label}
                  className="rounded-2xl border border-theme-border bg-theme-bg p-6"
                >
                  <p className="font-mono text-xs font-semibold text-theme-accent-text">
                    {idx === 0 ? 'Advance Payment' : 'Remaining Payment'}
                  </p>
                  <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                    <span className="font-display text-4xl font-bold text-theme-heading tabular-nums">
                      {term.amount}
                    </span>
                    <span className="text-sm font-medium text-theme-secondary">
                      of {STANDARD_PACKAGE.price} Total
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-theme-secondary">{term.detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-theme-border bg-theme-bg p-7">
                <h3 className="font-display text-xl font-semibold text-theme-heading">
                  Included in ₹9,999
                </h3>
                <ul className="mt-5 space-y-3 text-sm text-theme-primary">
                  {STANDARD_PACKAGE.includedItems.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-theme-accent-text"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-theme-border bg-theme-bg p-7">
                <h3 className="font-display text-xl font-semibold text-theme-heading">
                  Charged Separately
                </h3>
                <ul className="mt-5 space-y-3 text-sm text-theme-secondary">
                  {STANDARD_PACKAGE.separateCosts.map((cost) => (
                    <li key={cost} className="flex items-start gap-3">
                      <X
                        className="mt-0.5 h-4 w-4 shrink-0 text-theme-secondary"
                        aria-hidden="true"
                      />
                      <span>{cost}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex items-start gap-3.5 rounded-2xl border border-theme-border bg-theme-bg p-5">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-theme-accent-text"
                aria-hidden="true"
              />
              <div>
                <h4 className="text-sm font-semibold text-theme-heading">
                  Scope &amp; Cost Policy
                </h4>
                <p className="mt-1 text-sm leading-relaxed text-theme-secondary">
                  {STANDARD_PACKAGE.scopePolicy}
                </p>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      <DomainFeaturesSection />
      <ClientChecklistSection />
    </PageTransition>
  );
}
