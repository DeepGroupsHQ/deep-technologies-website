import { ArrowRight, Check, Code2, Globe, MessageCircle, RefreshCw, ShoppingBag } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { DeliveryTimelineSection } from '../components/DeliveryTimelineSection';
import { DevicePreviewMockup } from '../components/DevicePreviewMockup';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { HeroParticleNetwork } from '../components/ParticleNetwork';
import { ProjectVisual } from '../components/ProjectVisual';
import { useSiteContent } from '../contexts/SiteContentContext';
import { BRAND, PROJECTS, STANDARD_PACKAGE } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';
import { buildWhatsAppUrl } from '../lib/whatsapp';

const SERVICE_GROUPS = [
  {
    id: 'business-corporate',
    icon: Globe,
    title: 'Business & Corporate Websites',
    price: 'From ₹9,999',
    description:
      'Clean, responsive company websites designed to present your brand clearly and convert visitors into enquiries.',
    deliverables: [
      'Up to 5–10 structured pages',
      'Mobile-first responsive layout',
      'Enquiry form & WhatsApp integration',
    ],
    enquiryLabel: 'Business Website',
  },
  {
    id: 'ecommerce-landing',
    icon: ShoppingBag,
    title: 'E-Commerce & Landing Pages',
    price: 'From ₹2,999',
    description:
      'Focused campaign pages, portfolios, and online stores built for fast loading and smooth customer journeys.',
    deliverables: [
      'High-conversion page hierarchy',
      'Product showcase or catalog setup',
      'SEO-ready metadata & analytics hook',
    ],
    enquiryLabel: 'Landing Page Development',
  },
  {
    id: 'webapps-custom',
    icon: Code2,
    title: 'Web Applications & Custom Builds',
    price: 'Custom quotation',
    description:
      'Tailored web apps, booking flows, and interactive dashboards engineered around your business requirements.',
    deliverables: [
      'Custom UI & backend workflows',
      'Secure authentication & database setup',
      'Scalable deployment configuration',
    ],
    enquiryLabel: 'Business Website',
  },
  {
    id: 'redesign-maintenance',
    icon: RefreshCw,
    title: 'Redesign & Maintenance',
    price: 'Custom quotation',
    description:
      'Modernize outdated websites for better speed and mobile usability, backed by dependable ongoing support.',
    deliverables: [
      'UI refresh & performance tuning',
      'Responsive & accessibility fixes',
      'Content updates & security care',
    ],
    enquiryLabel: 'Website Redesign',
  },
];

const WHY_PILLARS = [
  {
    title: 'Honest Scope & Pricing',
    description:
      'Clear written deliverables and upfront pricing—third-party domain, hosting, and email fees are never hidden.',
  },
  {
    title: 'Clean, Fast Engineering',
    description:
      'Mobile-first responsive layouts, accessible contrast, and lightweight code built to perform across devices.',
  },
  {
    title: 'Direct Communication',
    description:
      'Simple 1–2 week delivery workflow with direct review rounds and straightforward email or WhatsApp support.',
  },
];

export function HomePage() {
  usePageSEO({
    title: 'DEEP TECHNOLOGIES — Modern Website Design & Development',
    description:
      'DEEP TECHNOLOGIES helps businesses, startups, and professionals establish a strong digital presence through modern website design and development.',
  });

  const heroRef = useRef<HTMLElement>(null);
  const { contactInfo, portfolioProjects } = useSiteContent();
  const whatsappHref = buildWhatsAppUrl(
    'Hello DEEP TECHNOLOGIES, I would like to discuss a website project.',
    contactInfo.whatsappNumber
  );

  const visualOrder: ('corporate' | 'portal' | 'automation')[] = [
    'corporate',
    'portal',
    'automation',
  ];

  const featuredProjects = portfolioProjects.slice(0, 3).map((item, idx) => {
    const base = PROJECTS.find((p) => p.id === item.id);
    return {
      id: item.id,
      index: String(idx + 1).padStart(2, '0'),
      title: item.title,
      categoryLabel: item.categoryLabel || base?.categoryLabel || 'Web Project',
      description: item.description,
      technologies: item.technologies,
      visualVariant: base?.visualVariant ?? visualOrder[idx % visualOrder.length],
    };
  });

  return (
    <PageTransition>
      {/* HERO */}
      <section
        ref={heroRef}
        className="site-hero-surface relative overflow-hidden pt-16 pb-20 sm:pt-22 sm:pb-28"
      >
        <HeroParticleNetwork containerRef={heroRef} density="hero" seed={2026} />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-[0.18em] text-theme-accent-text">
                {BRAND.tagline}
              </p>

              <h1 className="mt-5 font-display text-[clamp(2.35rem,4.4vw,3.85rem)] font-bold leading-[1.08] tracking-[-0.03em] text-theme-heading">
                Building Modern Websites. Creating Digital Experiences.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-theme-secondary sm:text-lg">
                DEEP TECHNOLOGIES builds fast, responsive websites for businesses, startups, and
                professionals—grounded in clean code and transparent pricing.
              </p>

              <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  to="/contact"
                  className="theme-btn-primary inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors"
                >
                  <span>Start Your Project</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/services"
                  className="theme-btn-secondary inline-flex items-center justify-center rounded-lg px-6 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors"
                >
                  View Services
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <DevicePreviewMockup />
            </div>
          </div>
        </div>
      </section>

      {/* WHY DEEP TECHNOLOGIES (Merged About snapshot) */}
      <section className="border-t border-theme-border bg-theme-bg py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <RevealBlock className="flex flex-col gap-6 border-b border-theme-border pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] text-theme-accent-text">
                Why DEEP TECHNOLOGIES
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-theme-heading sm:text-4xl">
                Modern websites crafted with honest scope and clean code.
              </h2>
            </div>
            <Link
              to="/about"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-theme-accent-text transition-colors hover:text-theme-heading"
            >
              <span>About our team</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </RevealBlock>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WHY_PILLARS.map((pillar, idx) => (
              <RevealBlock key={pillar.title} delay={idx * 0.04}>
                <div className="surface-card h-full rounded-2xl p-7">
                  <span className="font-mono text-xs text-theme-accent-text">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-theme-heading">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-theme-secondary">
                    {pillar.description}
                  </p>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES (4 clear categories) */}
      <section className="border-t border-theme-border bg-theme-alt py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <RevealBlock className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] text-theme-accent-text">
                Services
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-theme-heading sm:text-4xl">
                Focused web development tailored to your goals.
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-theme-accent-text transition-colors hover:text-theme-heading"
            >
              <span>Explore all services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </RevealBlock>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {SERVICE_GROUPS.map((group, idx) => {
              const Icon = group.icon;
              return (
                <RevealBlock key={group.id} delay={idx * 0.04}>
                  <article className="surface-card-interactive flex h-full flex-col justify-between rounded-2xl p-7">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-theme-accent/30 bg-theme-accent-soft text-theme-accent-text">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="font-display text-sm font-semibold text-theme-accent-text">
                          {group.price}
                        </span>
                      </div>
                      <h3 className="mt-5 font-display text-xl font-semibold text-theme-heading">
                        {group.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-theme-secondary">
                        {group.description}
                      </p>
                      <ul className="mt-5 space-y-2 border-t border-theme-border pt-4 text-sm text-theme-primary">
                        {group.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-theme-accent-text"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-2">
                      <Link
                        to={`/contact?service=${encodeURIComponent(group.enquiryLabel)}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-theme-accent-text transition-colors hover:text-theme-heading"
                      >
                        <span>Enquire now</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </section>

      {/* PORTFOLIO PREVIEW */}
      <section className="border-t border-theme-border bg-theme-bg py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <RevealBlock className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] text-theme-accent-text">
                Portfolio
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-theme-heading sm:text-4xl">
                Reference website architectures and prototypes.
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-theme-accent-text transition-colors hover:text-theme-heading"
            >
              <span>View full portfolio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </RevealBlock>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredProjects.map((project, idx) => (
              <RevealBlock key={project.id} delay={idx * 0.04}>
                <Link
                  to="/projects"
                  className="surface-card-interactive group flex h-full flex-col overflow-hidden rounded-2xl"
                >
                  <ProjectVisual variant={project.visualVariant} title={project.title} />
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-theme-accent-text">
                        {project.index} · {project.categoryLabel}
                      </p>
                      <h3 className="mt-2 font-display text-lg font-semibold text-theme-heading transition-colors group-hover:text-theme-accent-text">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-theme-secondary">
                        {project.description}
                      </p>
                    </div>
                    <p className="mt-4 border-t border-theme-border pt-3 text-xs text-theme-secondary">
                      {project.technologies.join(' · ')}
                    </p>
                  </div>
                </Link>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING HIGHLIGHT */}
      <section className="border-t border-theme-border bg-theme-alt py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <RevealBlock className="surface-card overflow-hidden rounded-3xl p-8 sm:p-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="space-y-5 lg:col-span-6">
                <p className="text-xs font-semibold tracking-[0.14em] text-theme-accent-text">
                  Featured Package
                </p>
                <div className="flex flex-wrap items-baseline gap-4">
                  <span className="font-display text-5xl font-bold tracking-tight text-theme-heading tabular-nums sm:text-6xl">
                    {STANDARD_PACKAGE.price}
                  </span>
                  <span className="text-sm font-medium text-theme-secondary">
                    Business Website · Up to 5 pages
                  </span>
                </div>
                <p className="text-base leading-relaxed text-theme-secondary">
                  {STANDARD_PACKAGE.subtitle}
                </p>

                <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                  {STANDARD_PACKAGE.paymentTerms.map((term) => (
                    <div
                      key={term.label}
                      className="rounded-xl border border-theme-border bg-theme-bg p-4"
                    >
                      <p className="font-mono text-lg font-bold text-theme-heading tabular-nums">
                        {term.amount}{' '}
                        <span className="text-xs font-semibold text-theme-accent-text">
                          {term.percent}
                        </span>
                      </p>
                      <p className="mt-1 text-xs font-semibold text-theme-heading">{term.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 lg:border-l lg:border-theme-border lg:pl-10">
                <h3 className="text-sm font-semibold text-theme-heading">Key Inclusions</h3>
                <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm text-theme-primary sm:grid-cols-2">
                  {STANDARD_PACKAGE.includedItems.slice(0, 6).map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-theme-accent-text"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-xs leading-relaxed text-theme-secondary">
                  Domain registration, hosting, professional email, and payment gateway charges are
                  billed separately where applicable.
                </p>
                <div className="mt-7 flex flex-wrap gap-3.5">
                  <Link
                    to="/contact?service=Business%20Website"
                    className="theme-btn-primary inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-colors"
                  >
                    <span>Enquire About This Package</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/pricing"
                    className="theme-btn-secondary inline-flex items-center rounded-lg px-5 py-3 text-sm font-semibold transition-colors"
                  >
                    Compare All Packages
                  </Link>
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* 1–2 WEEK DELIVERY TIMELINE */}
      <DeliveryTimelineSection variant="navy" />

      {/* FINAL CONTACT CTA */}
      <section className="border-t border-theme-border bg-theme-alt py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <RevealBlock>
            <p className="text-xs font-semibold tracking-[0.16em] text-theme-accent-text">
              Start Your Project
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-theme-heading sm:text-5xl">
              Ready to launch a website your customers trust?
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-theme-secondary sm:text-lg">
              Share your requirements to confirm scope, pricing, and delivery timeline.
            </p>
            <div className="mt-9 flex flex-col justify-center gap-3.5 sm:flex-row">
              <Link
                to="/contact"
                className="theme-btn-primary inline-flex items-center justify-center gap-2 rounded-lg px-7 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors"
              >
                <span>Start Your Project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="theme-btn-secondary inline-flex items-center justify-center gap-2 rounded-lg px-7 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-theme-accent-text" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
              )}
            </div>
          </RevealBlock>
        </div>
      </section>
    </PageTransition>
  );
}
