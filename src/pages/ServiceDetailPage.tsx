import { ArrowLeft, ArrowRight, Check, Layers, MessageCircle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { ServiceIcon } from '../components/ServiceIcon';
import { useSiteContent } from '../contexts/SiteContentContext';
import { SERVICES } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface ServiceDetailPageProps {
  slug: string;
}

export function ServiceDetailPage({ slug }: ServiceDetailPageProps) {
  const { contactInfo } = useSiteContent();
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
    `Hello DEEP TECHNOLOGIES, I would like to enquire about ${service.title} (${service.startingPrice}).`,
    contactInfo.whatsappNumber
  );

  return (
    <PageTransition>
      <PageHero seed={2500 + Math.max(0, index) * 111}>
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-theme-secondary">
          <Link to="/" className="transition-colors hover:text-theme-heading">
            Home
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <Link to="/services" className="transition-colors hover:text-theme-heading">
            Services
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span className="text-theme-accent-text">{service.shortTitle}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-theme-accent/35 bg-theme-accent-soft text-theme-accent-text">
            <ServiceIcon name={service.iconName} className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-theme-accent-text">
              {service.categoryLabel}
            </p>
            <p className="mt-1 font-mono text-xs text-theme-secondary">
              Starting at <span className="font-semibold text-theme-heading">{service.startingPrice}</span>
            </p>
          </div>
        </div>

        <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.1] tracking-tight text-theme-heading">
          {service.title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-theme-secondary sm:text-lg">
          {service.extendedOverview}
        </p>

        <div className="mt-8 flex flex-wrap gap-3.5">
          <Link
            to={`/contact?service=${encodeURIComponent(
              isBusinessPackage
                ? 'Business Website'
                : service.startingPrice === 'Custom quotation'
                  ? service.title
                  : `${service.title} (${service.startingPrice})`
            )}`}
            className="theme-btn-primary inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-colors"
          >
            <span>
              {isBusinessPackage ? 'Enquire About ₹9,999 Package' : 'Request Quotation'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/pricing"
            className="theme-btn-secondary inline-flex items-center rounded-lg px-5 py-3 text-sm font-semibold transition-colors"
          >
            View Packages
          </Link>
          {serviceWhatsAppHref && (
            <a
              href={serviceWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="theme-btn-secondary inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-theme-accent-text" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          )}
        </div>
      </PageHero>

      <section className="bg-theme-bg py-16 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-10 px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <RevealBlock>
              <div className="surface-card h-full rounded-2xl p-7 sm:p-8">
                <h2 className="font-display text-xl font-semibold text-theme-heading">
                  Key Features
                </h2>
                <ul className="mt-5 space-y-3 text-sm text-theme-primary sm:text-base">
                  {service.features.map((item) => (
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
            </RevealBlock>

            <RevealBlock delay={0.04}>
              <div className="surface-card h-full rounded-2xl p-7 sm:p-8">
                <h2 className="font-display text-xl font-semibold text-theme-heading">
                  What You Receive
                </h2>
                <ul className="mt-5 space-y-3 text-sm text-theme-primary sm:text-base">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <Layers
                        className="mt-0.5 h-4 w-4 shrink-0 text-theme-accent-text"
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
            <RevealBlock delay={0.05}>
              <div className="surface-card rounded-2xl p-7 sm:p-8">
                <h2 className="font-display text-xl font-semibold text-theme-heading">
                  Key Benefits
                </h2>
                <ul className="mt-5 space-y-3 text-sm text-theme-secondary sm:text-base">
                  {service.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-3">
                      <Sparkles
                        className="mt-0.5 h-4 w-4 shrink-0 text-theme-accent-text"
                        aria-hidden="true"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealBlock>

            <RevealBlock delay={0.07}>
              <div className="surface-card rounded-2xl p-7 sm:p-8">
                <h2 className="font-display text-xl font-semibold text-theme-heading">
                  Common Examples
                </h2>
                <div className="mt-5 space-y-3">
                  {service.examples.map((example) => (
                    <div
                      key={example}
                      className="rounded-xl border border-theme-border bg-theme-bg px-5 py-3.5 text-sm leading-relaxed text-theme-primary"
                    >
                      {example}
                    </div>
                  ))}
                </div>
              </div>
            </RevealBlock>
          </div>

          <div className="flex flex-col gap-4 border-t border-theme-border pt-8 sm:flex-row sm:items-center sm:justify-between">
            <Link
              to={`/services/${prevService.slug}`}
              className="group inline-flex items-center gap-2 text-sm text-theme-secondary transition-colors hover:text-theme-heading"
            >
              <ArrowLeft
                className="h-4 w-4 text-theme-accent-text transition-transform group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              <span>Previous: {prevService.shortTitle}</span>
            </Link>

            <Link
              to={`/services/${nextService.slug}`}
              className="group inline-flex items-center gap-2 text-sm text-theme-secondary transition-colors hover:text-theme-heading"
            >
              <span>Next: {nextService.shortTitle}</span>
              <ArrowRight
                className="h-4 w-4 text-theme-accent-text transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
