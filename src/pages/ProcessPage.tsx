import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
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
import { DeliveryTimelineSection } from '../components/DeliveryTimelineSection';
import { PageTransition } from '../components/MotionPrimitives';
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
    title: 'Development Process',
    description:
      'Follow our structured website development workflow from initial enquiry to live deployment and handover.',
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeStep = PROCESS_STEPS[selectedIndex];
  const ActiveIcon = STAGE_ICONS[selectedIndex] ?? ClipboardList;

  return (
    <PageTransition>
      <PageHero seed={6612}>
        <p className="text-xs font-semibold tracking-[0.16em] text-theme-accent-text">
          Development Process · {PROCESS_TARGET_TIMELINE}
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-theme-heading">
          Nine clear steps from enquiry to launch.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-theme-secondary sm:text-lg">
          Every website follows a transparent, repeatable workflow—so you always know what comes
          next and when milestones are due.
        </p>
      </PageHero>

      <section className="bg-theme-bg py-16 sm:py-24">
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
                  className={`rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent ${
                    isSelected
                      ? 'border-theme-accent bg-theme-accent-soft'
                      : 'border-theme-border bg-theme-card hover:border-theme-accent/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isSelected ? 'text-theme-accent-text' : 'text-theme-secondary'
                      }`}
                    >
                      {step.number}
                    </span>
                    <StepIcon
                      className={`h-4 w-4 ${
                        isSelected ? 'text-theme-accent-text' : 'text-theme-secondary'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <div
                    className={`mt-2 font-display text-xs font-semibold leading-snug ${
                      isSelected ? 'text-theme-heading' : 'text-theme-primary'
                    }`}
                  >
                    {step.title}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="surface-card mt-8 rounded-2xl p-7 sm:p-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-theme-accent/35 bg-theme-accent-soft text-theme-accent-text">
                    <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="font-mono text-xs tabular-nums text-theme-accent-text">
                    Stage {activeStep.number} of 09
                  </p>
                </div>
                <h2 className="mt-4 font-display text-3xl font-bold text-theme-heading">
                  {activeStep.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-theme-secondary">
                  {activeStep.summary}
                </p>
                <div className="mt-6 border-t border-theme-border pt-5">
                  <p className="text-xs font-medium text-theme-secondary">Primary Deliverable</p>
                  <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-theme-heading">
                    <CheckCircle2 className="h-4 w-4 text-theme-accent-text" aria-hidden="true" />
                    <span>{activeStep.deliverable}</span>
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 lg:border-l lg:border-theme-border lg:pl-10">
                <p className="text-xs font-semibold tracking-wide text-theme-secondary">
                  Key Activities
                </p>
                <ul className="mt-4 space-y-3 text-sm text-theme-primary sm:text-base">
                  {activeStep.activities.map((activity) => (
                    <li key={activity} className="flex items-start gap-3">
                      <Check
                        className="mt-1 h-4 w-4 shrink-0 text-theme-accent-text"
                        aria-hidden="true"
                      />
                      <span>{activity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              to="/contact"
              className="theme-btn-primary inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-colors"
            >
              <span>Start Your Project</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/pricing"
              className="theme-btn-secondary inline-flex items-center rounded-lg px-6 py-3 text-sm font-semibold transition-colors"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      <DeliveryTimelineSection variant="obsidian" />
      <ClientChecklistSection />
    </PageTransition>
  );
}
