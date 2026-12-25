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
    title: 'Technologies We Use',
    description:
      'Modern web development technologies used by DEEP TECHNOLOGIES: HTML5, CSS3, JavaScript, React, Tailwind CSS, Bootstrap, Node.js, PHP, Python Flask, Supabase, Firebase, MySQL, Git, GitHub, VS Code, Cloudflare Pages, Vercel, and Netlify.',
  });

  return (
    <PageTransition>
      <PageHero seed={4108}>
        <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">
          Technologies We Use
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
          Proven web technologies chosen for speed and reliability.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/82 sm:text-lg">
          We select clean, widely supported frameworks, databases, and edge hosting platforms
          tailored to your website type—avoiding unnecessary complexity so your site remains fast
          and easy to maintain.
        </p>
        <div className="mt-8 flex flex-wrap gap-3.5">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 rounded-lg bg-[#168BFF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
          >
            <span>Explore Our Services</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center rounded-lg border border-[#C8D2DF]/25 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#21C5E8]/60 hover:bg-white/[0.04]"
          >
            Start Your Project
          </Link>
        </div>
      </PageHero>

      <section className="bg-[#020817] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {TECH_STACK.map((group, idx) => {
              const Icon = GROUP_ICONS[group.id] ?? Code2;
              return (
                <RevealBlock key={group.id} delay={idx * 0.04}>
                  <article className="surface-card flex h-full flex-col rounded-2xl p-7">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#168BFF]/35 bg-[#168BFF]/12 text-[#21C5E8]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h2 className="font-display text-xl font-semibold text-white">
                        {group.category}
                      </h2>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#C8D2DF]/78">
                      {group.description}
                    </p>

                    <ul className="mt-6 flex-1 space-y-3 border-t border-[#C8D2DF]/12 pt-5">
                      {group.items.map((item) => (
                        <li
                          key={item.name}
                          className="rounded-xl border border-[#C8D2DF]/12 bg-[#030b1c]/80 px-4 py-3"
                        >
                          <p className="font-display text-sm font-semibold text-white">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#C8D2DF]/72">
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

      <section className="border-t border-[#C8D2DF]/10 bg-[#010611] py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Not sure which stack fits your website?
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#C8D2DF]/78 sm:text-base">
              Share your goals and we will recommend the cleanest, most cost-effective technology
              setup for your business website, online store, or web application.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
          >
            <span>Discuss Your Project</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
