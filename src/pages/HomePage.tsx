import { ArrowRight, ArrowUpRight, Check, Code2, HelpCircle, Users } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ClientChecklistSection } from '../components/ClientChecklistSection';
import { DevicePreviewMockup } from '../components/DevicePreviewMockup';
import { DomainFeaturesSection } from '../components/DomainFeaturesSection';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { HeroParticleNetwork } from '../components/ParticleNetwork';
import { ProjectVisual } from '../components/ProjectVisual';
import { ServiceIcon } from '../components/ServiceIcon';
import {
  BRAND,
  PRICING_TIERS,
  PROCESS_STEPS,
  PROCESS_TARGET_TIMELINE,
  PROJECTS,
  SERVICES,
  STANDARD_PACKAGE,
} from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

export function HomePage() {
  usePageSEO({
    title: 'DEEP TECHNOLOGIES — Building Modern Websites. Creating Digital Experiences.',
    description:
      'DEEP TECHNOLOGIES helps businesses, startups and professionals establish a powerful digital presence through modern website design and development.',
  });

  const heroRef = useRef<HTMLElement>(null);

  return (
    <PageTransition>
      {/* HERO SECTION */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-[#020817] pt-14 pb-20 sm:pt-22 sm:pb-28"
      >
        <HeroParticleNetwork containerRef={heroRef} density="hero" seed={2026} />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium tracking-[0.18em] text-[#21C5E8]">
                {BRAND.tagline}
              </p>

              <h1 className="mt-5 font-display text-[clamp(2.35rem,4.4vw,3.9rem)] font-bold leading-[1.07] tracking-[-0.03em] text-white">
                Building Modern Websites. Creating Digital Experiences.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#C8D2DF]/86 sm:text-lg">
                DEEP TECHNOLOGIES helps businesses, startups and professionals establish a powerful
                digital presence through modern website design and development.
              </p>

              <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#21C5E8] hover:text-[#010611] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#010611]"
                >
                  <span>Start Your Project</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center rounded-lg border border-[#C8D2DF]/25 px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:border-[#21C5E8]/60 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
                >
                  Explore Our Services
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <DevicePreviewMockup />
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT DEEP TECHNOLOGIES */}
      <section className="border-t border-[#C8D2DF]/10 bg-[#020817] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <RevealBlock className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">
                About DEEP TECHNOLOGIES
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Modern websites crafted with honest scope and clean code.
              </h2>
            </div>

            <div className="space-y-6 lg:col-span-7 lg:pl-8">
              <p className="text-base leading-relaxed text-[#C8D2DF]/85 sm:text-lg">
                {BRAND.philosophy}
              </p>

              <div className="grid grid-cols-1 gap-6 border-t border-[#C8D2DF]/12 pt-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold text-white">Our Vision</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#C8D2DF]/78">{BRAND.vision}</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Our Mission</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#C8D2DF]/78">{BRAND.mission}</p>
                </div>
              </div>

              <div className="pt-1">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#21C5E8] transition-colors hover:text-white"
                >
                  <span>Read more about us and our values</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* SERVICES (All 9 Web Development Services) */}
      <section className="border-t border-[#C8D2DF]/10 bg-[#010611] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <RevealBlock className="flex flex-col gap-6 border-b border-[#C8D2DF]/12 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">
                Our Services
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Nine dedicated website design and development services.
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C8D2DF] whitespace-nowrap transition-colors hover:text-white"
            >
              <span>Filter all 9 services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </RevealBlock>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service, idx) => (
              <RevealBlock key={service.id} delay={idx * 0.03}>
                <div className="surface-card-interactive flex h-full flex-col justify-between rounded-2xl p-6 sm:p-7">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#168BFF]/30 bg-[#168BFF]/10 text-[#21C5E8]">
                        <ServiceIcon name={service.iconName} className="h-5 w-5" />
                      </span>
                      <div className="text-right">
                        <span className="font-mono text-xs tabular-nums text-[#C8D2DF]/55">
                          {service.index}
                        </span>
                        <p className="mt-0.5 font-display text-xs font-semibold text-[#21C5E8]">
                          {service.startingPrice}
                        </p>
                      </div>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-semibold text-white">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#C8D2DF]/78">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#C8D2DF]/10 pt-4">
                    <Link
                      to={`/services/${service.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#21C5E8] transition-colors hover:text-white"
                    >
                      <span>Explore service</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING PREVIEW & FEATURED ₹9,999 BUSINESS WEBSITE PACKAGE */}
      <section className="border-t border-[#C8D2DF]/10 bg-[#020817] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <RevealBlock className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">
                Pricing &amp; Packages
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Transparent packages for every budget.
              </h2>
            </div>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C8D2DF] whitespace-nowrap transition-colors hover:text-white"
            >
              <span>Compare all packages</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </RevealBlock>

          {/* Compact 6-tier strip */}
          <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRICING_TIERS.map((tier) => (
              <Link
                key={tier.id}
                to="/pricing"
                className={`rounded-xl border p-5 transition-colors ${
                  tier.highlight
                    ? 'border-[#168BFF]/70 bg-[#071630]'
                    : 'border-[#C8D2DF]/14 bg-[#040d1e]/80 hover:border-[#21C5E8]/45'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] tracking-[0.1em] text-[#21C5E8]">
                    {tier.name}
                  </span>
                  {tier.highlight && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#21C5E8]">
                      Featured
                    </span>
                  )}
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
                  {tier.price}{' '}
                  <span className="text-xs font-medium text-[#C8D2DF]/68">{tier.suffix}</span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#C8D2DF]/74">{tier.summary}</p>
              </Link>
            ))}
          </div>

          <RevealBlock className="surface-card overflow-hidden rounded-3xl p-8 sm:p-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="space-y-5 lg:col-span-6">
                <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">
                  {STANDARD_PACKAGE.tier}
                </p>
                <div className="flex flex-wrap items-baseline gap-4">
                  <span className="font-display text-5xl font-bold tracking-tight text-white tabular-nums sm:text-6xl">
                    {STANDARD_PACKAGE.price}
                  </span>
                  <span className="text-sm font-medium text-[#C8D2DF]/75">
                    Up to 5 pages · Two revision rounds
                  </span>
                </div>
                <p className="text-base leading-relaxed text-[#C8D2DF]/82">
                  {STANDARD_PACKAGE.subtitle}
                </p>

                <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                  {STANDARD_PACKAGE.paymentTerms.map((term) => (
                    <div
                      key={term.label}
                      className="rounded-xl border border-[#168BFF]/30 bg-[#07152e]/80 p-4"
                    >
                      <p className="font-mono text-lg font-bold tabular-nums text-white">
                        {term.amount}{' '}
                        <span className="text-xs font-medium text-[#21C5E8]">{term.percent}</span>
                      </p>
                      <p className="mt-1 text-xs font-semibold text-white">{term.label}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#C8D2DF]/72">
                        {term.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 lg:border-l lg:border-[#C8D2DF]/12 lg:pl-10">
                <h3 className="text-sm font-semibold text-white">Included in ₹9,999</h3>
                <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm text-[#C8D2DF]/84 sm:grid-cols-2">
                  {STANDARD_PACKAGE.includedItems.slice(0, 8).map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#21C5E8]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-xs leading-relaxed text-[#C8D2DF]/65">
                  Domain registration, hosting, professional email, premium plugins, payment gateway
                  charges, and advanced functionality are billed separately where applicable.
                </p>
                <div className="mt-7 flex flex-wrap gap-3.5">
                  <Link
                    to="/contact?service=Business%20Website%20Package%20(%E2%82%B99%2C999)"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#168BFF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
                  >
                    <span>Book ₹9,999 Package</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/pricing"
                    className="inline-flex items-center rounded-lg border border-[#C8D2DF]/25 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#21C5E8]/60 hover:bg-white/[0.04]"
                  >
                    View Full Breakdown
                  </Link>
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* FEATURED DEMO PROJECTS */}
      <section className="border-t border-[#C8D2DF]/10 bg-[#010611] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <RevealBlock className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">
                Featured Blueprints (Demo)
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Reference website architectures and prototypes.
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C8D2DF] whitespace-nowrap transition-colors hover:text-white"
            >
              <span>Inspect all case studies</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </RevealBlock>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PROJECTS.map((project, idx) => (
              <RevealBlock key={project.id} delay={idx * 0.04}>
                <Link
                  to="/projects"
                  className="surface-card-interactive group flex h-full flex-col overflow-hidden rounded-2xl"
                >
                  <ProjectVisual variant={project.visualVariant} title={project.title} />
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#21C5E8]">
                        {project.index} · {project.categoryLabel}
                      </p>
                      <h3 className="mt-2 font-display text-lg font-semibold text-white group-hover:text-[#21C5E8] transition-colors">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#C8D2DF]/78">
                        {project.description}
                      </p>
                    </div>
                    <p className="mt-4 border-t border-[#C8D2DF]/10 pt-3 text-xs text-[#C8D2DF]/62">
                      {project.technologies.join(' · ')}
                    </p>
                  </div>
                </Link>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* NINE-STEP PROCESS PREVIEW */}
      <section className="border-t border-[#C8D2DF]/10 bg-[#020817] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <RevealBlock className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">
                Our Development Process · {PROCESS_TARGET_TIMELINE}
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Nine structured steps from enquiry to handover.
              </h2>
            </div>
            <Link
              to="/process"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C8D2DF] whitespace-nowrap transition-colors hover:text-white"
            >
              <span>Inspect full process</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </RevealBlock>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROCESS_STEPS.map((step, idx) => (
              <RevealBlock
                key={step.number}
                delay={idx * 0.025}
                className="rounded-xl border border-[#C8D2DF]/12 bg-[#040d1e]/90 p-5"
              >
                <span className="font-mono text-xs tabular-nums text-[#21C5E8]">{step.number}</span>
                <h3 className="mt-2 font-display text-base font-semibold leading-snug text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#C8D2DF]/74">{step.summary}</p>
              </RevealBlock>
            ))}
          </div>

          <p className="mt-6 text-xs leading-relaxed text-[#C8D2DF]/65">
            Delivery target: {PROCESS_TARGET_TIMELINE}, subject to scope, timely content
            submission, approvals, and advance payment.
          </p>
        </div>
      </section>

      <ClientChecklistSection />
      <DomainFeaturesSection />

      {/* TECHNOLOGIES, FAQ & CAREERS QUICK LINKS */}
      <section className="border-t border-[#C8D2DF]/10 bg-[#010611] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 md:grid-cols-3 sm:px-8">
          <Link
            to="/technologies"
            className="surface-card-interactive flex flex-col justify-between rounded-2xl p-7"
          >
            <div>
              <Code2 className="h-6 w-6 text-[#21C5E8]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-xl font-semibold text-white">
                Technologies We Use
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#C8D2DF]/76">
                HTML5, CSS3, JavaScript, React, Tailwind CSS, Node.js, PHP, Flask, Supabase,
                Firebase, MySQL, and modern edge deployment.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#21C5E8]">
              Explore stack <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            to="/faq"
            className="surface-card-interactive flex flex-col justify-between rounded-2xl p-7"
          >
            <div>
              <HelpCircle className="h-6 w-6 text-[#21C5E8]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-xl font-semibold text-white">
                Frequently Asked Questions
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#C8D2DF]/76">
                Clear answers about our ₹9,999 payment split, separate domain and hosting costs,
                timelines, revisions, and maintenance.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#21C5E8]">
              Read FAQs <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            to="/careers"
            className="surface-card-interactive flex flex-col justify-between rounded-2xl p-7"
          >
            <div>
              <Users className="h-6 w-6 text-[#21C5E8]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-xl font-semibold text-white">
                Careers &amp; Interest
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#C8D2DF]/76">
                Share a general interest enquiry for future internship, developer, or designer
                opportunities with our team.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#21C5E8]">
              Explore Careers <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      {/* STRONG CONTACT CTA */}
      <section className="border-t border-[#C8D2DF]/10 bg-[#020817] py-20 sm:py-24">
        <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
          <RevealBlock>
            <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">
              Start Your Project
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Ready to launch a website your customers trust?
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/80 sm:text-lg">
              Share your requirements to confirm scope, timelines, and whether the ₹9,999 Business
              Website package or a custom quotation best fits your goals.
            </p>
            <div className="mt-9 flex flex-col justify-center gap-3.5 sm:flex-row">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-7 py-3.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
              >
                <span>Start Your Project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center justify-center rounded-lg border border-[#C8D2DF]/25 px-7 py-3.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:border-[#21C5E8]/60 hover:bg-white/[0.04]"
              >
                Explore Our Services
              </Link>
            </div>
          </RevealBlock>
        </div>
      </section>
    </PageTransition>
  );
}
