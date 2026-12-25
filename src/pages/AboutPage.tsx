import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { BRAND, CORE_VALUES } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

export function AboutPage() {
  usePageSEO({
    title: 'About Us',
    description:
      'Learn about DEEP TECHNOLOGIES — a Website Design & Development company guided by craftsmanship, transparency, performance, and reliable delivery.',
  });

  return (
    <PageTransition>
      {/* Page Header */}
      <PageHero seed={1102}>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">
                About Us · {BRAND.category}
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
                Focused on modern website design and development.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/82 sm:text-lg">
                DEEP TECHNOLOGIES builds responsive business websites, corporate sites, e-commerce
                storefronts, portfolios, landing pages, and custom web applications grounded in
                clean engineering and transparent pricing.
              </p>
            </div>

            <div className="lg:col-span-5">
              <BrandLogo variant="about" />
            </div>
        </div>
      </PageHero>

      {/* Vision & Mission */}
      <section className="bg-[#020817] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <RevealBlock>
              <div className="surface-card h-full rounded-2xl p-8 sm:p-10">
                <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">Our Vision</p>
                <h2 className="mt-4 font-display text-2xl font-semibold leading-snug text-white sm:text-3xl">
                  &ldquo;{BRAND.vision}&rdquo;
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-[#C8D2DF]/78">
                  We believe modern digital capability should be approachable, understandable, and
                  thoughtfully designed—serving real needs without unnecessary complexity.
                </p>
              </div>
            </RevealBlock>

            <RevealBlock delay={0.06}>
              <div className="surface-card h-full rounded-2xl p-8 sm:p-10">
                <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">Our Mission</p>
                <h2 className="mt-4 font-display text-2xl font-semibold leading-snug text-white sm:text-3xl">
                  &ldquo;{BRAND.mission}&rdquo;
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-[#C8D2DF]/78">
                  Every project is scoped transparently and built around clean code, responsive
                  design, and practical utility so clients can operate with confidence.
                </p>
              </div>
            </RevealBlock>
          </div>

          <RevealBlock delay={0.1} className="mt-8">
            <div className="rounded-2xl border border-[#168BFF]/28 bg-[#061329]/80 p-8 sm:p-10">
              <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">
                Our Philosophy &amp; Approach
              </p>
              <p className="mt-4 max-w-4xl text-base leading-relaxed text-[#C8D2DF]/88 sm:text-lg">
                {BRAND.philosophy}
              </p>
              <p className="mt-3 text-sm text-[#C8D2DF]/68">
                We do not publish invented history, awards, employee counts, client logos, or
                unverified statistics. Every claim and deliverable is scoped clearly in writing.
              </p>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Core Values */}
      <section className="border-t border-[#C8D2DF]/10 bg-[#010611] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <RevealBlock className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">Core Values</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Principles that guide how we design and build.
            </h2>
          </RevealBlock>

          <div className="mt-12 divide-y divide-[#C8D2DF]/12 border-y border-[#C8D2DF]/12">
            {CORE_VALUES.map((value, idx) => (
              <RevealBlock
                key={value.title}
                delay={idx * 0.04}
                className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:items-baseline"
              >
                <div className="md:col-span-1">
                  <span className="font-mono text-xs tabular-nums text-[#21C5E8]">
                    {value.index}
                  </span>
                </div>
                <div className="md:col-span-4">
                  <h3 className="font-display text-xl font-semibold text-white">{value.title}</h3>
                </div>
                <div className="md:col-span-7">
                  <p className="text-base leading-relaxed text-[#C8D2DF]/80">{value.description}</p>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-[#C8D2DF]/10 bg-[#020817] py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Interested in working together?
            </h2>
            <p className="mt-2 text-sm text-[#C8D2DF]/78 sm:text-base">
              Explore our services or send a direct project enquiry.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/services"
              className="inline-flex items-center justify-center rounded-lg border border-[#C8D2DF]/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#21C5E8]/60 hover:bg-white/[0.04]"
            >
              View Services
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
            >
              <span>Contact Us</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
