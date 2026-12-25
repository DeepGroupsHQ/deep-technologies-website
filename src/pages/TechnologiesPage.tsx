import { ArrowRight, Code2, Database, Globe, Layers, Palette, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { TECH_STACK } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

const GROUP_ICONS: Record<string, typeof Code2> = {
  frontend: Code2,
  styling: Palette,
  backend: Layers,
  database: Database,
  tools: Wrench,
  deployment: Globe,
};

export function TechnologiesPage() {
  usePageSEO({
    title: 'Technologies',
    description:
      'Proven web development technologies used by DEEP TECHNOLOGIES across frontend, backend, database, and hosting.',
  });

  return (
    <PageTransition>
      <PageHero seed={4108}>
        <p className="text-xs font-semibold tracking-[0.16em] text-theme-accent-text">
          Technologies
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-theme-heading">
          Proven web technologies chosen for speed and reliability.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-theme-secondary sm:text-lg">
          We select clean, widely supported frameworks, databases, and hosting platforms tailored to
          each project so your site stays fast and maintainable.
        </p>
      </PageHero>

      <section className="bg-theme-bg py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {TECH_STACK.map((group, idx) => {
              const Icon = GROUP_ICONS[group.id] ?? Code2;
              return (
                <RevealBlock key={group.id} delay={idx * 0.03}>
                  <article className="surface-card flex h-full flex-col rounded-2xl p-7">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-theme-accent/35 bg-theme-accent-soft text-theme-accent-text">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h2 className="font-display text-xl font-semibold text-theme-heading">
                        {group.category}
                      </h2>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-theme-secondary">
                      {group.description}
                    </p>

                    <ul className="mt-6 flex-1 space-y-2.5 border-t border-theme-border pt-5">
                      {group.items.map((item) => (
                        <li
                          key={item.name}
                          className="rounded-xl border border-theme-border bg-theme-bg px-4 py-3"
                        >
                          <p className="font-display text-sm font-semibold text-theme-heading">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-theme-secondary">
                            {item.role}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </article>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-theme-border bg-theme-alt py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-theme-heading">
              Not sure which stack fits your website?
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-theme-secondary sm:text-base">
              Share your goals and we will recommend the cleanest, most cost-effective setup.
            </p>
          </div>
          <Link
            to="/contact"
            className="theme-btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold whitespace-nowrap transition-colors"
          >
            <span>Discuss Your Project</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
