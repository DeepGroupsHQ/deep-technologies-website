import { ArrowLeft, ArrowRight, Check, Layers, MessageCircle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { ServiceIcon } from '../components/ServiceIcon';
import { SERVICES } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface ServiceDetailPageProps {
  slug: string;
}

export function ServiceDetailPage({ slug }: ServiceDetailPageProps) {
  const index = SERVICES.findIndex((item) => item.slug === slug);
  const service = SERVICES[index] ?? SERVICES[0];
  const prevService = index > 0 ? SERVICES[index - 1] : SERVICES[SERVICES.length - 1];
  const nextService = index < SERVICES.length - 1 ? SERVICES[index + 1] : SERVICES[0];

  usePageSEO({
    title: service.title,
    description: `${service.title} (${service.startingPrice}) at DEEP TECHNOLOGIES — ${service.description}`,
  });

  const isBusinessPackage = service.slug === 'business-website';
  const serviceWhatsAppHref = buildWhatsAppUrl(
    `Hello DEEP TECHNOLOGIES, I would like to enquire about ${service.title} (${service.startingPrice}).`
  );

  return (
    <PageTransition>
      <PageHero seed={2500 + Math.max(0, index) * 111}>
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C8D2DF]/75 transition-colors hover:text-[#21C5E8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Services Overview</span>
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#168BFF]/35 bg-[#168BFF]/12 text-[#21C5E8]">
            <ServiceIcon name={service.iconName} className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">
              Service {service.index} · {service.categoryLabel}
            </p>
            <p className="mt-1 font-mono text-xs text-[#C8D2DF]/80">
              Starting at <span className="font-semibold text-white">{service.startingPrice}</span>
            </p>
          </div>
        </div>

        <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.1] tracking-tight text-white">
          {service.title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/84 sm:text-lg">
          {service.extendedOverview}
        </p>

        <div className="mt-8 flex flex-wrap gap-3.5">
          <Link
            to={`/contact?service=${encodeURIComponent(
              isBusinessPackage
                ? 'Business Website Package (₹9,999)'
                : service.startingPrice === 'Custom quotation'
                  ? service.title
                  : `${service.title} (${service.startingPrice})`
            )}`}
            className="inline-flex items-center gap-2 rounded-lg bg-[#168BFF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
          >
            <span>
              {isBusinessPackage ? 'Start ₹9,999 Business Website' : 'Request Quotation'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/pricing"
            className="inline-flex items-center rounded-lg border border-[#C8D2DF]/25 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#21C5E8]/60 hover:bg-white/[0.04]"
          >
            View All Packages
          </Link>
          {serviceWhatsAppHref && (
            <a
              href={serviceWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#C8D2DF]/22 px-5 py-3 text-sm font-semibold text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
            >
              <MessageCircle className="h-4 w-4 text-[#21C5E8]" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          )}
        </div>
      </PageHero>

      <section className="bg-[#020817] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-10 px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <RevealBlock>
              <div className="surface-card h-full rounded-2xl p-7 sm:p-8">
                <h2 className="font-display text-xl font-semibold text-white">Key Features</h2>
                <ul className="mt-5 space-y-3 text-sm text-[#C8D2DF]/86 sm:text-base">
                  {service.features.map((item) => (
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
            </RevealBlock>

            <RevealBlock delay={0.05}>
              <div className="surface-card h-full rounded-2xl p-7 sm:p-8">
                <h2 className="font-display text-xl font-semibold text-white">
                  What You Receive
                </h2>
                <ul className="mt-5 space-y-3 text-sm text-[#C8D2DF]/86 sm:text-base">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <Layers
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#21C5E8]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealBlock>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <RevealBlock delay={0.06}>
              <div className="rounded-2xl border border-[#C8D2DF]/14 bg-[#061024]/75 p-7 sm:p-8">
                <h2 className="font-display text-xl font-semibold text-white">Key Benefits</h2>
                <ul className="mt-5 space-y-3 text-sm text-[#C8D2DF]/84 sm:text-base">
                  {service.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-3">
                      <Sparkles
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#21C5E8]"
                        aria-hidden="true"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealBlock>

            <RevealBlock delay={0.09}>
              <div className="rounded-2xl border border-[#C8D2DF]/14 bg-[#061024]/75 p-7 sm:p-8">
                <h2 className="font-display text-xl font-semibold text-white">Common Examples</h2>
                <div className="mt-5 space-y-3">
                  {service.examples.map((example) => (
                    <div
                      key={example}
                      className="rounded-xl border border-[#C8D2DF]/12 bg-[#030b1c] px-5 py-3.5 text-sm leading-relaxed text-[#C8D2DF]/84"
                    >
                      {example}
                    </div>
                  ))}
                </div>
              </div>
            </RevealBlock>
          </div>

          <div className="flex flex-col gap-4 border-t border-[#C8D2DF]/12 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <Link
              to={`/services/${prevService.slug}`}
              className="group inline-flex items-center gap-2 text-sm text-[#C8D2DF]/80 transition-colors hover:text-white"
            >
              <ArrowLeft
                className="h-4 w-4 text-[#21C5E8] transition-transform group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              <span>Previous: {prevService.shortTitle}</span>
            </Link>

            <Link
              to={`/services/${nextService.slug}`}
              className="group inline-flex items-center gap-2 text-sm text-[#C8D2DF]/80 transition-colors hover:text-white"
            >
              <span>Next: {nextService.shortTitle}</span>
              <ArrowRight
                className="h-4 w-4 text-[#21C5E8] transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
