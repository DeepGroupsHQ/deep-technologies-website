import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Quote,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { CLIENT_STORIES } from '../data/siteData';

const SETTLE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface ClientStoriesCarouselProps {
  context?: 'home' | 'projects';
}

export function ClientStoriesCarousel({ context = 'home' }: ClientStoriesCarouselProps) {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const total = CLIENT_STORIES.length;
  const activeStory = CLIENT_STORIES[activeIndex];

  const goNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goTo = useCallback(
    (index: number) => {
      if (index === activeIndex) return;
      setDirection(index > activeIndex ? 1 : -1);
      setActiveIndex(index);
    },
    [activeIndex]
  );

  useEffect(() => {
    if (prefersReduced || isPaused || isHovered) return;
    const timer = window.setInterval(() => {
      goNext();
    }, 7500);
    return () => window.clearInterval(timer);
  }, [prefersReduced, isPaused, isHovered, goNext]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    }
  };

  return (
    <section
      aria-label="Client success stories and enterprise case study carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      className="border-t border-[#C8D2DF]/10 bg-[#010611] py-20 sm:py-28 focus:outline-none"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header Row */}
        <div className="flex flex-col gap-6 border-b border-[#C8D2DF]/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">
              Client Success &amp; Case Studies
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Verified client stories and enterprise case studies.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/78 sm:text-base">
              Built to showcase signed-off outcomes, architecture decisions, and attributable
              client endorsements. Entries below remain clearly marked pending verification—no
              fabricated quotes, logos, or statistics are published.
            </p>
          </div>

          {/* Carousel Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#C8D2DF]/18 bg-[#061024]/70 px-3 text-xs font-medium text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/55 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous case study"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#C8D2DF]/18 bg-[#061024]/70 text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/55 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next case study"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#C8D2DF]/18 bg-[#061024]/70 text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/55 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Active Slide */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-[#C8D2DF]/15 bg-gradient-to-br from-[#071329] via-[#040c1b] to-[#020817]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeStory.id}
              initial={
                prefersReduced ? { opacity: 0 } : { opacity: 0, x: direction * 28 }
              }
              animate={prefersReduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
              exit={
                prefersReduced ? { opacity: 0 } : { opacity: 0, x: direction * -28 }
              }
              transition={{ duration: 0.3, ease: SETTLE_EASE }}
              className="grid grid-cols-1 items-stretch lg:grid-cols-12"
            >
              {/* Left: Enterprise Case Study Breakdown */}
              <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#C8D2DF]/70">
                    <span className="font-mono tabular-nums text-[#21C5E8]">
                      {activeStory.index} / 0{total}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeStory.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5 text-[#C8D2DF]/85">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#21C5E8]" aria-hidden="true" />
                      <span>{activeStory.verificationStatus}</span>
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {activeStory.title}
                  </h3>

                  <div className="mt-7 grid grid-cols-1 gap-6 border-t border-[#C8D2DF]/12 pt-6 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-[#C8D2DF]/60">
                        Challenge
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#C8D2DF]/82">
                        {activeStory.challenge}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-[#C8D2DF]/60">
                        Solution Architecture
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#C8D2DF]/82">
                        {activeStory.solution}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#C8D2DF]/12 pt-5">
                  <p className="text-xs text-[#C8D2DF]/65">
                    {activeStory.technologies.join(' · ')}
                  </p>
                  <p className="text-xs text-[#21C5E8]">
                    {activeStory.outcomeLabel}: pending written sign-off
                  </p>
                </div>
              </div>

              {/* Right: Testimonial Attribution & Outcome Verification Panel */}
              <div className="flex flex-col justify-between border-t border-[#C8D2DF]/12 bg-[#020817]/75 p-7 sm:p-10 lg:col-span-5 lg:border-t-0 lg:border-l">
                <div>
                  <Quote className="h-7 w-7 text-[#168BFF]/70" aria-hidden="true" />
                  <blockquote className="mt-5 font-display text-lg font-medium leading-relaxed text-white sm:text-xl">
                    &ldquo;{activeStory.quote}&rdquo;
                  </blockquote>

                  <div className="mt-6 border-t border-[#C8D2DF]/12 pt-5">
                    <p className="text-sm font-semibold text-white">
                      {activeStory.attributionName}
                    </p>
                    <p className="mt-1 text-xs text-[#C8D2DF]/68">
                      {activeStory.attributionRole}
                    </p>
                  </div>
                </div>

                <div className="mt-8 rounded-xl border border-[#C8D2DF]/12 bg-[#061024]/65 p-4">
                  <p className="text-xs font-semibold text-[#C8D2DF]">Verification Policy</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#C8D2DF]/72">
                    {activeStory.outcomeNote}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Slide Index Selectors + Context Action */}
        <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Select case study slide"
            className="flex flex-wrap items-center gap-2"
          >
            {CLIENT_STORIES.map((story, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={story.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`View slide ${story.index}: ${story.category}`}
                  onClick={() => goTo(idx)}
                  className={`flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] ${
                    selected
                      ? 'bg-[#168BFF] text-white'
                      : 'border border-[#C8D2DF]/14 bg-[#061024]/60 text-[#C8D2DF]/75 hover:border-[#21C5E8]/45 hover:text-white'
                  }`}
                >
                  <span className="font-mono tabular-nums">{story.index}</span>
                  <span className="hidden md:inline">{story.category}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {context === 'home' ? (
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C8D2DF] transition-colors hover:text-white"
              >
                <span>View portfolio structure</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#21C5E8] transition-colors hover:text-white"
              >
                <span>Discuss your enterprise project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
