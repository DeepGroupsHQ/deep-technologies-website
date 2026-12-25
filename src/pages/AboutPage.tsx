import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { BRAND, CORE_VALUES } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

export function AboutPage() {
  usePageSEO({
    title: 'About',
    description:
      'Learn about DEEP TECHNOLOGIES — a Website Design & Development company guided by craftsmanship, transparency, performance, and reliable delivery.',
  });

  return (
    <PageTransition>
      <PageHero seed={1102}>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.16em] text-theme-accent-text">
              About · {BRAND.category}
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-theme-heading">
              Focused on modern website design and development.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-theme-secondary sm:text-lg">
              {BRAND.philosophy}
            </p>
          </div>

          <div className="lg:col-span-5">
            <BrandLogo variant="about" />
          </div>
        </div>
      </PageHero>

      {/* Vision & Mission */}
      <section className="bg-theme-bg py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <RevealBlock>
              <div className="surface-card h-full rounded-2xl p-8 sm:p-10">
                <p className="text-xs font-semibold tracking-[0.14em] text-theme-accent-text">
                  Our Vision
                </p>
                <h2 className="mt-4 font-display text-2xl font-semibold leading-snug text-theme-heading sm:text-3xl">
                  &ldquo;{BRAND.vision}&rdquo;
                </h2>
              </div>
            </RevealBlock>

            <RevealBlock delay={0.05}>
              <div className="surface-card h-full rounded-2xl p-8 sm:p-10">
                <p className="text-xs font-semibold tracking-[0.14em] text-theme-accent-text">
                  Our Mission
                </p>
                <h2 className="mt-4 font-display text-2xl font-semibold leading-snug text-theme-heading sm:text-3xl">
                  &ldquo;{BRAND.mission}&rdquo;
                </h2>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="border-t border-theme-border bg-theme-alt py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <RevealBlock className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-theme-accent-text">
              Core Values
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-theme-heading sm:text-4xl">
              Principles that guide how we design and build.
            </h2>
          </RevealBlock>

          <div className="mt-12 divide-y divide-theme-border border-y border-theme-border">
            {CORE_VALUES.map((value, idx) => (
              <RevealBlock
                key={value.title}
                delay={idx * 0.04}
                className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:items-baseline"
              >
                <div className="md:col-span-1">
                  <span className="font-mono text-xs tabular-nums text-theme-accent-text">
                    {value.index}
                  </span>
                </div>
                <div className="md:col-span-4">
                  <h3 className="font-display text-xl font-semibold text-theme-heading">
                    {value.title}
                  </h3>
                </div>
                <div className="md:col-span-7">
                  <p className="text-base leading-relaxed text-theme-secondary">
                    {value.description}
                  </p>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-theme-border bg-theme-bg py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-theme-heading sm:text-3xl">
              Interested in working together?
            </h2>
            <p className="mt-2 text-sm text-theme-secondary sm:text-base">
              Explore our services or send a direct project enquiry.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/services"
              className="theme-btn-secondary inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors"
            >
              View Services
            </Link>
            <Link
              to="/contact"
              className="theme-btn-primary inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors"
            >
              <span>Contact</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
