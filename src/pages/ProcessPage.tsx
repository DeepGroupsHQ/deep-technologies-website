import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Code2,
  Compass,
  Eye,
  Handshake,
  MessageSquare,
  Palette,
  Rocket,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ClientChecklistSection } from '../components/ClientChecklistSection';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { PROCESS_STEPS, PROCESS_TARGET_TIMELINE } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

const STAGE_ICONS = [
  MessageSquare,
  ClipboardList,
  Compass,
  Palette,
  Code2,
  ShieldCheck,
  Eye,
  Rocket,
  Handshake,
];

export function ProcessPage() {
  usePageSEO({
    title: 'Our Development Process',
    description:
      'Follow our 9-step website development process: Client Enquiry, Requirements Discussion, Project Planning, UI/UX Design, Website Development, Testing & Quality Check, Client Review, Deployment, and Final Handover.',
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeStep = PROCESS_STEPS[selectedIndex];
  const ActiveIcon = STAGE_ICONS[selectedIndex] ?? ClipboardList;

  return (
    <PageTransition>
      <PageHero seed={6612}>
        <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">
          Our Development Process · {PROCESS_TARGET_TIMELINE}
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
          Nine clear steps from enquiry to launch.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/82 sm:text-lg">
          Every website follows a transparent, repeatable workflow—so you always know what comes
          next, what we need from you, and when milestones are due.
        </p>
      </PageHero>

      <section className="bg-[#020817] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div
            role="tablist"
            aria-label="Development workflow stages"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-9"
          >
            {PROCESS_STEPS.map((step, idx) => {
              const isSelected = idx === selectedIndex;
              const StepIcon = STAGE_ICONS[idx] ?? ClipboardList;
              return (
                <button
                  key={step.number}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedIndex(idx)}
                  className={`rounded-xl border p-3.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] ${
                    isSelected
                      ? 'border-[#168BFF] bg-[#168BFF]/15'
                      : 'border-[#C8D2DF]/14 bg-[#050f22]/70 hover:border-[#21C5E8]/45'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isSelected ? 'text-[#21C5E8]' : 'text-[#C8D2DF]/55'
                      }`}
                    >
                      {step.number}
                    </span>
                    <StepIcon
                      className={`h-4 w-4 ${isSelected ? 'text-[#21C5E8]' : 'text-[#C8D2DF]/55'}`}
                      aria-hidden="true"
                    />
                  </div>
                  <div
                    className={`mt-2 font-display text-xs font-semibold leading-snug ${
                      isSelected ? 'text-white' : 'text-[#C8D2DF]/85'
                    }`}
                  >
                    {step.title}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-[#C8D2DF]/15 bg-[#050f22] p-7 sm:p-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#168BFF]/35 bg-[#168BFF]/12 text-[#21C5E8]">
                    <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="font-mono text-xs tabular-nums text-[#21C5E8]">
                    Stage {activeStep.number} of 09
                  </p>
                </div>
                <h2 className="mt-4 font-display text-3xl font-bold text-white">
                  {activeStep.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#C8D2DF]/84">
                  {activeStep.summary}
                </p>
                <div className="mt-6 border-t border-[#C8D2DF]/12 pt-5">
                  <p className="text-xs font-medium text-[#C8D2DF]/60">Primary Deliverable</p>
                  <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-white">
                    <CheckCircle2 className="h-4 w-4 text-[#21C5E8]" aria-hidden="true" />
                    <span>{activeStep.deliverable}</span>
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 lg:border-l lg:border-[#C8D2DF]/12 lg:pl-10">
                <p className="text-xs font-medium tracking-wide text-[#C8D2DF]/60">
                  Key Activities in This Stage
                </p>
                <ul className="mt-4 space-y-3.5 text-sm text-[#C8D2DF]/88 sm:text-base">
                  {activeStep.activities.map((activity) => (
                    <li key={activity} className="flex items-start gap-3">
                      <Check
                        className="mt-1 h-4 w-4 shrink-0 text-[#21C5E8]"
                        aria-hidden="true"
                      />
                      <span>{activity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-16 divide-y divide-[#C8D2DF]/12 border-y border-[#C8D2DF]/12">
            {PROCESS_STEPS.map((step, idx) => {
              const RowIcon = STAGE_ICONS[idx] ?? ClipboardList;
              return (
                <RevealBlock
                  key={step.number}
                  delay={idx * 0.025}
                  className="grid grid-cols-1 gap-4 py-6 md:grid-cols-12 md:items-center"
                >
                  <div className="flex items-center gap-3 md:col-span-1">
                    <span className="font-mono text-xs tabular-nums text-[#21C5E8]">
                      {step.number}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 md:col-span-3">
                    <RowIcon className="h-4 w-4 shrink-0 text-[#21C5E8]" aria-hidden="true" />
                    <span className="font-display text-lg font-semibold text-white">
                      {step.title}
                    </span>
                  </div>
                  <div className="text-sm leading-relaxed text-[#C8D2DF]/78 md:col-span-5">
                    {step.summary}
                  </div>
                  <div className="text-xs text-[#C8D2DF]/65 md:col-span-3 md:text-right">
                    {step.deliverable}
                  </div>
                </RevealBlock>
              );
            })}
          </div>

          <RevealBlock className="mt-12 rounded-2xl border border-[#C8D2DF]/16 bg-[#061024]/70 p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#21C5E8]/30 bg-[#21C5E8]/10 text-[#21C5E8]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Delivery Target: {PROCESS_TARGET_TIMELINE}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#C8D2DF]/82">
                  The standard Business Website target is{' '}
                  <strong className="font-semibold text-white">
                    7–14 working days, subject to scope, timely submission of required content,
                    approvals, and advance payment
                  </strong>
                  . Corporate sites, e-commerce stores, and custom web applications receive a
                  tailored schedule during Project Planning.
                </p>
              </div>
            </div>
          </RevealBlock>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-[#168BFF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
            >
              <span>Start Step 01: Client Enquiry</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex items-center rounded-lg border border-[#C8D2DF]/22 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-[#21C5E8]/60 hover:bg-white/[0.04]"
            >
              Review Pricing &amp; Packages
            </Link>
          </div>
        </div>
      </section>

      <ClientChecklistSection />
    </PageTransition>
  );
}
