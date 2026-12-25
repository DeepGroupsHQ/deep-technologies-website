import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { ServiceIcon } from '../components/ServiceIcon';
import { SERVICES, type ServiceCategory } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

const FILTER_OPTIONS: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'websites', label: 'Websites' },
  { id: 'applications', label: 'Web Apps & Custom' },
  { id: 'optimization', label: 'Redesign & Support' },
];

export function ServicesPage() {
  usePageSEO({
    title: 'Services — Website Design & Development',
    description:
      'Explore DEEP TECHNOLOGIES web development services grouped across websites, custom web applications, redesign, and ongoing maintenance.',
  });

  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');

  const visibleServices =
    activeCategory === 'all'
      ? SERVICES
      : SERVICES.filter((service) => service.category === activeCategory);

  return (
    <PageTransition>
      <PageHero seed={2204}>
        <p className="text-xs font-semibold tracking-[0.16em] text-theme-accent-text">
          Services
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-theme-heading">
          Website design and development built around your goals.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-theme-secondary sm:text-lg">
          Clear, organized web development services—from responsive business sites and landing pages
          to custom web applications and ongoing support.
        </p>

        <div
          role="tablist"
          aria-label="Filter web development services"
          className="mt-9 flex flex-wrap items-center gap-2"
        >
          {FILTER_OPTIONS.map((tab) => {
            const selected = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveCategory(tab.id)}
                className={`rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent ${
                  selected
                    ? 'theme-btn-primary'
                    : 'border border-theme-border bg-theme-card text-theme-secondary hover:border-theme-accent hover:text-theme-heading'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </PageHero>

      <section className="bg-theme-bg py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleServices.map((service, idx) => (
              <RevealBlock key={service.id} delay={idx * 0.03}>
                <article className="surface-card-interactive flex h-full flex-col justify-between rounded-2xl p-7">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-theme-accent/30 bg-theme-accent-soft text-theme-accent-text">
                        <ServiceIcon name={service.iconName} className="h-5 w-5" />
                      </span>
                      <div className="text-right">
                        <p className="font-mono text-xs text-theme-secondary">
                          {service.categoryLabel}
                        </p>
                        <p className="mt-1 font-display text-sm font-semibold text-theme-accent-text">
                          {service.startingPrice}
                        </p>
                      </div>
                    </div>

                    <h2 className="mt-6 font-display text-xl font-semibold text-theme-heading">
                      {service.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-theme-secondary">
                      {service.description}
                    </p>

                    <div className="mt-5 border-t border-theme-border pt-4">
                      <ul className="space-y-2 text-sm text-theme-primary">
                        {service.features.slice(0, 3).map((feature) => (
                          <li key={feature} className="flex items-start gap-2.5">
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-theme-accent-text"
                              aria-hidden="true"
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      to={`/contact?service=${encodeURIComponent(
                        service.startingPrice === 'Custom quotation'
                          ? service.title
                          : `${service.title} (${service.startingPrice})`
                      )}`}
                      className="theme-btn-primary inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors"
                    >
                      <span>Enquire</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/services/${service.slug}`}
                      className="theme-btn-secondary inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors"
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

      <section className="border-t border-theme-border bg-theme-alt py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-theme-heading">
              Looking for transparent package pricing?
            </h2>
            <p className="mt-2 text-sm text-theme-secondary sm:text-base">
              Compare starting prices for business sites, landing pages, portfolios, and custom builds.
            </p>
          </div>
          <Link
            to="/pricing"
            className="theme-btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors"
          >
            <span>View Pricing</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
