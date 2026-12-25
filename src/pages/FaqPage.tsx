import { ArrowRight, ChevronDown, HelpCircle } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { FAQ_ITEMS, type FaqItem } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

type FaqFilter = 'All' | FaqItem['category'];

const FAQ_CATEGORIES: FaqFilter[] = [
  'All',
  'Pricing & Payments',
  'Process & Timeline',
  'Scope & Technical',
  'Support & Ownership',
];

export function FaqPage() {
  usePageSEO({
    title: 'Frequently Asked Questions',
    description:
      'Answers to common questions about DEEP TECHNOLOGIES website design packages, ₹9,999 payment terms, timelines, domain & hosting ownership, revisions, and maintenance.',
  });

  const [activeCategory, setActiveCategory] = useState<FaqFilter>('All');
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const visibleFaqs =
    activeCategory === 'All'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <PageTransition>
      <PageHero seed={5120}>
        <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">
          Frequently Asked Questions
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
          Clear answers before we begin.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/82 sm:text-lg">
          Everything you need to know about our ₹9,999 Business Website package, payment split,
          separate infrastructure costs, timelines, and ongoing website support.
        </p>

        <div
          role="tablist"
          aria-label="Filter questions by category"
          className="mt-9 flex flex-wrap items-center gap-2"
        >
          {FAQ_CATEGORIES.map((category) => {
            const selected = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => {
                  setActiveCategory(category);
                  const firstMatch =
                    category === 'All'
                      ? FAQ_ITEMS[0]
                      : FAQ_ITEMS.find((item) => item.category === category);
                  setOpenId(firstMatch?.id ?? null);
                }}
                className={`rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] ${
                  selected
                    ? 'bg-[#168BFF] text-white'
                    : 'border border-[#C8D2DF]/16 bg-[#061024]/70 text-[#C8D2DF]/85 hover:border-[#21C5E8]/45 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </PageHero>

      <section className="bg-[#020817] py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="space-y-4">
            {visibleFaqs.map((item, idx) => {
              const isOpen = openId === item.id;
              return (
                <RevealBlock key={item.id} delay={idx * 0.02}>
                  <div
                    className={`rounded-2xl border transition-colors ${
                      isOpen
                        ? 'border-[#168BFF]/55 bg-[#061229]'
                        : 'border-[#C8D2DF]/14 bg-[#040c1d]/80 hover:border-[#21C5E8]/35'
                    }`}
                  >
                    <button
                      type="button"
                      id={`faq-trigger-${item.id}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      onClick={() => toggleItem(item.id)}
                      className="flex w-full items-start justify-between gap-4 px-6 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] focus-visible:rounded-2xl"
                    >
                      <div>
                        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#21C5E8]">
                          {item.category}
                        </span>
                        <h2 className="mt-1.5 font-display text-lg font-semibold leading-snug text-white sm:text-xl">
                          {item.question}
                        </h2>
                      </div>
                      <ChevronDown
                        className={`mt-2 h-5 w-5 shrink-0 text-[#21C5E8] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <div
                        id={`faq-panel-${item.id}`}
                        role="region"
                        aria-labelledby={`faq-trigger-${item.id}`}
                        className="border-t border-[#C8D2DF]/10 px-6 py-5"
                      >
                        <p className="text-sm leading-relaxed text-[#C8D2DF]/86 sm:text-base">
                          {item.answer}
                        </p>
                      </div>
                    )}
                  </div>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-[#C8D2DF]/10 bg-[#010611] py-16 sm:py-20">
        <div className="mx-auto flex max-w-4xl flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#21C5E8]/30 bg-[#21C5E8]/10 text-[#21C5E8]">
              <HelpCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Have another question?
              </h2>
              <p className="mt-1.5 text-sm text-[#C8D2DF]/78 sm:text-base">
                Send us a quick message and we will clarify scope, pricing, or timelines directly.
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
          >
            <span>Ask a Question</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
