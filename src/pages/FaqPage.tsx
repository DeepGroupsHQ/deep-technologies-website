import { ArrowRight, ChevronDown, HelpCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { useSiteContent } from '../contexts/SiteContentContext';
import { FAQ_ITEMS, type FaqItem } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

type FaqFilter = 'All' | FaqItem['category'] | 'General';

const BASE_CATEGORIES: FaqFilter[] = [
  'All',
  'Pricing & Payments',
  'Process & Timeline',
  'Scope & Technical',
  'Support & Ownership',
];

interface DisplayFaqItem {
  id: string;
  question: string;
  answer: string;
  category: FaqItem['category'] | 'General';
}

export function FaqPage() {
  usePageSEO({
    title: 'Frequently Asked Questions',
    description:
      'Answers to common questions about DEEP TECHNOLOGIES website design packages, ₹9,999 payment terms, timelines, domain & hosting ownership, revisions, and maintenance.',
  });

  const { faqs } = useSiteContent();

  const resolvedFaqs = useMemo<DisplayFaqItem[]>(() => {
    return faqs.map((item, idx) => {
      const byQuestion = FAQ_ITEMS.find(
        (orig) => orig.question.trim().toLowerCase() === item.question.trim().toLowerCase()
      );
      const byIndex = FAQ_ITEMS[idx];
      const matched =
        byQuestion ?? (item.id === `faq-${idx + 1}` ? byIndex : undefined);
      return {
        id: item.id,
        question: item.question,
        answer: item.answer,
        category: matched?.category ?? 'General',
      };
    });
  }, [faqs]);

  const categories = useMemo<FaqFilter[]>(() => {
    const hasGeneral = resolvedFaqs.some((item) => item.category === 'General');
    return hasGeneral ? [...BASE_CATEGORIES, 'General'] : BASE_CATEGORIES;
  }, [resolvedFaqs]);

  const [activeCategory, setActiveCategory] = useState<FaqFilter>('All');
  const [openId, setOpenId] = useState<string | null>(() => resolvedFaqs[0]?.id ?? null);

  const visibleFaqs =
    activeCategory === 'All'
      ? resolvedFaqs
      : resolvedFaqs.filter((item) => item.category === activeCategory);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <PageTransition>
      <PageHero seed={5120}>
        <p className="text-xs font-medium tracking-[0.16em] text-theme-accent-text">
          Frequently Asked Questions
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-theme-heading">
          Clear answers before we begin.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-theme-secondary sm:text-lg">
          Everything you need to know about our ₹9,999 Business Website package, payment split,
          separate infrastructure costs, timelines, and ongoing website support.
        </p>

        <div
          role="tablist"
          aria-label="Filter questions by category"
          className="mt-9 flex flex-wrap items-center gap-2"
        >
          {categories.map((category) => {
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
                      ? resolvedFaqs[0]
                      : resolvedFaqs.find((item) => item.category === category);
                  setOpenId(firstMatch?.id ?? null);
                }}
                className={`rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent ${
                  selected
                    ? 'theme-btn-primary'
                    : 'border border-theme-border bg-theme-card text-theme-secondary hover:border-theme-accent hover:text-theme-heading'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </PageHero>

      <section className="bg-theme-bg py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="space-y-4">
            {visibleFaqs.map((item, idx) => {
              const isOpen = openId === item.id;
              return (
                <RevealBlock key={item.id} delay={idx * 0.02}>
                  <div
                    className={`rounded-2xl border transition-colors ${
                      isOpen
                        ? 'border-theme-accent bg-theme-card'
                        : 'border-theme-border bg-theme-card/85 hover:border-theme-accent/60'
                    }`}
                  >
                    <button
                      type="button"
                      id={`faq-trigger-${item.id}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      onClick={() => toggleItem(item.id)}
                      className="flex w-full items-start justify-between gap-4 px-6 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:rounded-2xl"
                    >
                      <div>
                        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-theme-accent-text">
                          {item.category}
                        </span>
                        <h2 className="mt-1.5 font-display text-lg font-semibold leading-snug text-theme-heading sm:text-xl">
                          {item.question}
                        </h2>
                      </div>
                      <ChevronDown
                        className={`mt-2 h-5 w-5 shrink-0 text-theme-accent-text transition-transform duration-200 ${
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
                        className="border-t border-theme-border px-6 py-5"
                      >
                        <p className="text-sm leading-relaxed text-theme-secondary sm:text-base">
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

      <section className="border-t border-theme-border bg-theme-alt py-16 sm:py-20">
        <div className="mx-auto flex max-w-4xl flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-theme-accent/35 bg-theme-accent-soft text-theme-accent-text">
              <HelpCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold text-theme-heading">
                Have another question?
              </h2>
              <p className="mt-1.5 text-sm text-theme-secondary sm:text-base">
                Send us a quick message and we will clarify scope, pricing, or timelines directly.
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="theme-btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold whitespace-nowrap transition-colors"
          >
            <span>Ask a Question</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
