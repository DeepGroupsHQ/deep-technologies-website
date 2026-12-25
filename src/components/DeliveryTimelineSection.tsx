import { RevealBlock } from './MotionPrimitives';

interface DeliveryPhase {
  number: string;
  days: string;
  title: string;
  description: string;
  barClass: string;
}

const DELIVERY_PHASES: DeliveryPhase[] = [
  {
    number: '1',
    days: 'Days 1–2',
    title: 'Requirements and content collection',
    description: 'We gather your business details, content and preferences.',
    barClass: 'col-start-1 col-span-2',
  },
  {
    number: '2',
    days: 'Days 2–4',
    title: 'Design and structure',
    description: 'Page structure and visual direction take shape.',
    barClass: 'col-start-2 col-span-3',
  },
  {
    number: '3',
    days: 'Days 4–8',
    title: 'Website development',
    description: 'Your website is built and made responsive.',
    barClass: 'col-start-4 col-span-5',
  },
  {
    number: '4',
    days: 'Days 8–10',
    title: 'Review and refinements',
    description: 'You review the website and we refine it.',
    barClass: 'col-start-8 col-span-3',
  },
  {
    number: '5',
    days: 'Days 10–14',
    title: 'Deployment',
    description: 'Final testing, live deployment, and project handover.',
    barClass: 'col-start-10 col-span-5',
  },
];

interface DeliveryTimelineSectionProps {
  variant?: 'navy' | 'obsidian';
}

export function DeliveryTimelineSection({ variant = 'obsidian' }: DeliveryTimelineSectionProps) {
  const sectionBg = variant === 'navy' ? 'bg-theme-bg' : 'bg-theme-alt';

  return (
    <section className={`border-t border-theme-border ${sectionBg} py-20 sm:py-24`}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <RevealBlock className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-theme-accent-text">
            Delivery Timeline
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-theme-heading sm:text-4xl">
            Delivered in 1–2 Weeks
          </h2>
          <p className="mt-4 text-base leading-relaxed text-theme-secondary sm:text-lg">
            Our standard target is to design, develop, deploy, and deliver your website within
            approximately one to two weeks.
          </p>
        </RevealBlock>

        {/* Day 1 -> Day 7 -> Day 14 Visual Progress Track */}
        <RevealBlock delay={0.05} className="mt-10">
          <div className="mb-3 flex items-center justify-between font-mono text-xs font-semibold text-theme-accent-text">
            <span>Day 1</span>
            <span>Day 7</span>
            <span>Day 14</span>
          </div>

          <div className="relative h-2 w-full overflow-hidden rounded-full bg-theme-border">
            <div className="h-full w-full rounded-full bg-gradient-to-r from-[#0866CC] via-[#168BFF] to-[#21C5E8]" />
          </div>
        </RevealBlock>

        <div className="mt-8 space-y-3.5">
          {DELIVERY_PHASES.map((phase, idx) => (
            <RevealBlock
              key={phase.number}
              delay={idx * 0.03}
              className="surface-card rounded-2xl p-5 sm:p-6"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center md:gap-6">
                <div className="flex items-start gap-4 md:col-span-7">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-theme-accent/35 bg-theme-accent-soft font-mono text-sm font-bold text-theme-accent-text tabular-nums">
                    {phase.number}
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold tracking-wide text-theme-accent-text">
                      {phase.days}
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-semibold leading-snug text-theme-heading">
                      {phase.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-theme-secondary">
                      {phase.description}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-5" aria-hidden="true">
                  <div className="grid h-2.5 w-full grid-cols-[repeat(14,minmax(0,1fr))] overflow-hidden rounded-full bg-theme-border/70">
                    <div
                      className={`${phase.barClass} rounded-full bg-gradient-to-r from-[#0866CC] to-[#21C5E8]`}
                    />
                  </div>
                </div>
              </div>
            </RevealBlock>
          ))}
        </div>

        <p className="mt-6 text-xs leading-relaxed text-theme-secondary">
          Timeline estimates depend on project scope, timely content submission, feedback, and
          advance payment confirmation.
        </p>
      </div>
    </section>
  );
}
