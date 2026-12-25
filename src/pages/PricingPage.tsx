import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, ArrowRight, Check, Clock, MessageCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ClientChecklistSection } from '../components/ClientChecklistSection';
import { DomainFeaturesSection } from '../components/DomainFeaturesSection';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { WebsiteCostEstimator } from '../components/WebsiteCostEstimator';
import { PRICING_TIERS, STANDARD_PACKAGE } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';
import { buildWhatsAppUrl } from '../lib/whatsapp';

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function PricingPage() {
  const prefersReduced = useReducedMotion();
  const businessWhatsAppHref = buildWhatsAppUrl(
    'Hello DEEP TECHNOLOGIES, I would like to enquire about the ₹9,999 Business Website Package (₹5,000 advance / ₹4,999 remaining).'
  );

  usePageSEO({
    title: 'Pricing & Packages — ₹9,999 Business Website',
    description:
      'Transparent web development pricing from DEEP TECHNOLOGIES: Landing Page ₹2,999+, Portfolio ₹4,999+, Business Website ₹9,999 (₹5,000 advance / ₹4,999 remaining), Corporate ₹14,999+, E-commerce ₹24,999+, and custom Web Applications.',
  });

  return (
    <PageTransition>
      <PageHero seed={3306}>
        <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">
          Pricing &amp; Packages
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
          Honest website pricing with zero hidden fees.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/82 sm:text-lg">
          Compare starting ranges for every website type, anchored by our featured ₹9,999 Business
          Website package with a straightforward ₹5,000 advance and ₹4,999 balance payment.
        </p>
        <div className="mt-8 flex flex-wrap gap-3.5">
          <a
            href="#cost-estimator"
            className="inline-flex items-center gap-2 rounded-lg bg-[#168BFF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
          >
            <span>Calculate Instant Quote</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link
            to="/contact?service=Business%20Website%20Package%20(%E2%82%B99%2C999)"
            className="inline-flex items-center rounded-lg border border-[#C8D2DF]/25 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#21C5E8]/60 hover:bg-white/[0.04]"
          >
            Book ₹9,999 Package
          </Link>
        </div>
      </PageHero>

      {/* ALL 6 PRICING TIERS */}
      <section className="bg-[#020817] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">
                Package Overview
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">
                Six clear options for every stage
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#C8D2DF]/74">
              Domain, hosting, professional email, premium plugins, and payment gateway charges are
              billed separately where applicable.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {PRICING_TIERS.map((tier, idx) => (
              <RevealBlock key={tier.id} delay={idx * 0.04}>
                <article
                  className={`flex h-full flex-col justify-between rounded-2xl border p-7 transition-colors ${
                    tier.highlight
                      ? 'border-[#168BFF]/70 bg-[#071630] shadow-[0_0_40px_-12px_rgba(22,139,255,0.45)]'
                      : 'border-[#C8D2DF]/14 bg-[#050f22]/85 hover:border-[#21C5E8]/45'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`font-mono text-xs tracking-[0.12em] ${
                          tier.highlight ? 'text-[#21C5E8]' : 'text-[#C8D2DF]/65'
                        }`}
                      >
                        {tier.name}
                      </p>
                      {tier.highlight && (
                        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#21C5E8]">
                          Most Popular
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-baseline gap-2">
                      <span className="font-display text-4xl font-bold tracking-tight text-white tabular-nums">
                        {tier.price}
                      </span>
                      <span className="text-xs font-medium text-[#C8D2DF]/70">{tier.suffix}</span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/80">{tier.summary}</p>

                    <ul className="mt-5 space-y-2.5 border-t border-[#C8D2DF]/12 pt-5 text-sm text-[#C8D2DF]/86">
                      {tier.highlights.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#21C5E8]"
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
                        tier.highlight
                          ? 'bg-[#168BFF] text-white hover:bg-[#21C5E8] hover:text-[#010611]'
                          : 'border border-[#168BFF]/50 bg-[#168BFF]/12 text-white hover:bg-[#168BFF]'
                      }`}
                    >
                      <span>{tier.highlight ? 'Start ₹9,999 Package' : 'Enquire'}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/services/${tier.serviceSlug}`}
                      className="inline-flex items-center justify-center rounded-lg border border-[#C8D2DF]/20 px-4 py-2.5 text-sm font-medium text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/55 hover:text-white"
                    >
                      Details
                    </Link>
                  </div>
                </article>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE WEBSITE COST ESTIMATOR */}
      <WebsiteCostEstimator />

      {/* FEATURED ₹9,999 BUSINESS WEBSITE PACKAGE BREAKDOWN */}
      <section className="border-t border-[#C8D2DF]/10 bg-[#010611] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
            className="surface-card relative overflow-hidden rounded-3xl p-8 sm:p-12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#21C5E8] to-transparent"
            />

            <div className="flex flex-col gap-6 border-b border-[#C8D2DF]/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">
                  {STANDARD_PACKAGE.tier}
                </p>
                <div className="mt-3 flex flex-wrap items-baseline gap-4">
                  <span className="font-display text-5xl font-bold tracking-tight text-white tabular-nums sm:text-7xl">
                    {STANDARD_PACKAGE.price}
                  </span>
                  <span className="text-sm font-medium text-[#C8D2DF]/75">
                    Up to 5 pages · Two revision rounds
                  </span>
                </div>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/84">
                  {STANDARD_PACKAGE.subtitle}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:items-end">
                <div className="inline-flex items-center gap-2 rounded-lg border border-[#21C5E8]/30 bg-[#21C5E8]/10 px-3.5 py-2 text-xs font-medium text-[#21C5E8]">
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{STANDARD_PACKAGE.timeline}</span>
                </div>
                <Link
                  to="/contact?service=Business%20Website%20Package%20(%E2%82%B99%2C999)"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-7 py-3.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
                >
                  <span>Start With ₹9,999 Package</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {businessWhatsAppHref && (
                  <a
                    href={businessWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#C8D2DF]/22 px-5 py-2.5 text-xs font-semibold text-[#C8D2DF] whitespace-nowrap transition-colors hover:border-[#21C5E8]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#21C5E8]" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                )}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              {STANDARD_PACKAGE.paymentTerms.map((term, idx) => (
                <div
                  key={term.label}
                  className="rounded-2xl border border-[#168BFF]/30 bg-[#07152e]/75 p-6"
                >
                  <p className="font-mono text-xs text-[#21C5E8]">
                    {idx === 0 ? 'Advance Payment' : 'Remaining Payment'}
                  </p>
                  <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                    <span className="font-display text-4xl font-bold text-white tabular-nums">
                      {term.amount}
                    </span>
                    <span className="text-sm font-semibold text-[#C8D2DF]/80">
                      of {STANDARD_PACKAGE.price} Total Project Cost
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#C8D2DF]/82">{term.detail}</p>
                </div>
              ))}
            </div>

            <p className="mt-5 text-sm text-[#C8D2DF]/80">
              <strong className="font-semibold text-white">Delivery target: </strong>
              {STANDARD_PACKAGE.timelineDetail}
            </p>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#C8D2DF]/14 bg-[#030b1c] p-7">
                <h3 className="font-display text-xl font-semibold text-white">
                  What&apos;s Included in ₹9,999
                </h3>
                <ul className="mt-5 space-y-3 text-sm text-[#C8D2DF]/88">
                  {STANDARD_PACKAGE.includedItems.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#21C5E8]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#C8D2DF]/14 bg-[#030b1c] p-7">
                <h3 className="font-display text-xl font-semibold text-white">
                  Charged Separately (Not Hidden)
                </h3>
                <ul className="mt-5 space-y-3 text-sm text-[#C8D2DF]/82">
                  {STANDARD_PACKAGE.separateCosts.map((cost) => (
                    <li key={cost} className="flex items-start gap-3">
                      <X
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#C8D2DF]/55"
                        aria-hidden="true"
                      />
                      <span>{cost}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex items-start gap-3.5 rounded-2xl border border-[#21C5E8]/28 bg-[#06142a] p-5 sm:p-6">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#21C5E8]"
                aria-hidden="true"
              />
              <div>
                <h4 className="text-sm font-semibold text-white">
                  Package Limitations &amp; Cost Disclosure
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#C8D2DF]/82">
                  {STANDARD_PACKAGE.scopePolicy}
                </p>
              </div>
            </div>
          </motion.div>

          <RevealBlock className="mt-10 flex flex-col gap-5 rounded-2xl border border-[#C8D2DF]/14 bg-[#061024]/70 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
            <div>
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                Need a custom website or web application quotation?
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[#C8D2DF]/78">
                Extra pages, custom portals, booking tools, payment gateways, and multilingual
                builds receive a clear written quotation before work begins.
              </p>
            </div>
            <Link
              to="/contact?service=Web%20Application%20Development%20(Custom%20quotation)"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#168BFF]/55 bg-[#168BFF]/12 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#168BFF]"
            >
              <span>Request Custom Quotation</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </RevealBlock>
        </div>
      </section>

      <DomainFeaturesSection />
      <ClientChecklistSection />
    </PageTransition>
  );
}
