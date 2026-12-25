import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { ServiceIcon } from '../components/ServiceIcon';
import { SERVICES, type ServiceCategory } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

const FILTER_OPTIONS: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services (9)' },
  { id: 'websites', label: 'Websites' },
  { id: 'applications', label: 'Web Apps & Custom' },
  { id: 'optimization', label: 'Redesign & Support' },
];

export function ServicesPage() {
  usePageSEO({
    title: 'Our Services — Website Design & Development',
    description:
      'Explore all 9 web development services by DEEP TECHNOLOGIES: Business, Corporate, E-commerce, Portfolio, Landing Pages, Web Apps, Custom Websites, Redesign, and Maintenance.',
  });

  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');

  const visibleServices =
    activeCategory === 'all'
      ? SERVICES
      : SERVICES.filter((service) => service.category === activeCategory);

  return (
    <PageTransition>
      <PageHero seed={2204}>
        <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">Our Services</p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
          Website design and development built around your goals.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/82 sm:text-lg">
          Nine focused web development services—from fast landing pages and the ₹9,999 Business
          Website package to custom web applications and ongoing site care.
        </p>

        <div
          role="tablist"
          aria-label="Filter web development services"
          className="mt-10 flex flex-wrap items-center gap-2"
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
                className={`rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] ${
                  selected
                    ? 'bg-[#168BFF] text-white'
                    : 'border border-[#C8D2DF]/16 bg-[#061024]/70 text-[#C8D2DF]/85 hover:border-[#21C5E8]/45 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </PageHero>

      <section className="bg-[#020817] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleServices.map((service, idx) => (
              <RevealBlock key={service.id} delay={idx * 0.03}>
                <article className="surface-card-interactive flex h-full flex-col justify-between rounded-2xl p-7">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#168BFF]/30 bg-[#168BFF]/10 text-[#21C5E8]">
                        <ServiceIcon name={service.iconName} className="h-5 w-5" />
                      </span>
                      <div className="text-right">
                        <p className="font-mono text-xs tabular-nums text-[#C8D2DF]/60">
                          {service.index} · {service.categoryLabel}
                        </p>
                        <p className="mt-1 font-display text-sm font-semibold text-[#21C5E8]">
                          {service.startingPrice}
                        </p>
                      </div>
                    </div>

                    <h2 className="mt-6 font-display text-xl font-semibold text-white">
                      {service.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/80">
                      {service.description}
                    </p>

                    <div className="mt-5 border-t border-[#C8D2DF]/10 pt-4">
                      <ul className="space-y-2 text-sm text-[#C8D2DF]/85">
                        {service.features.slice(0, 4).map((feature) => (
                          <li key={feature} className="flex items-start gap-2.5">
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#21C5E8]"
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
                      to={`/services/${service.slug}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#168BFF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
                    >
                      <span>View Details</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/contact?service=${encodeURIComponent(
                        service.startingPrice === 'Custom quotation'
                          ? service.title
                          : `${service.title} (${service.startingPrice})`
                      )}`}
                      className="inline-flex items-center justify-center rounded-lg border border-[#168BFF]/50 bg-[#168BFF]/12 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#168BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
                    >
                      Enquire
                    </Link>
                  </div>
                </article>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#C8D2DF]/10 bg-[#010611] py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Looking for transparent package pricing?
            </h2>
            <p className="mt-2 text-sm text-[#C8D2DF]/78 sm:text-base">
              Compare landing pages, portfolios, the ₹9,999 Business Website package, corporate
              sites, e-commerce stores, and custom web applications.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/pricing"
              className="inline-flex items-center justify-center rounded-lg border border-[#C8D2DF]/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#21C5E8]/60 hover:bg-white/[0.04]"
            >
              View Pricing &amp; Packages
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
            >
              <span>Start Your Project</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
