import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CLIENT_REQUIREMENTS } from '../data/siteData';
import { RevealBlock } from './MotionPrimitives';

export function ClientChecklistSection() {
  return (
    <section className="border-t border-theme-border bg-theme-alt py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <RevealBlock className="flex flex-col gap-5 border-b border-theme-border pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-theme-accent-text">
              Project Readiness
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-theme-heading sm:text-4xl">
              What we need from clients to get started.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-theme-secondary">
            Sharing these items upfront helps keep design, development, and handover smoothly on
            track within our 1–2 week target timeline.
          </p>
        </RevealBlock>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CLIENT_REQUIREMENTS.map((item, idx) => (
            <RevealBlock key={item.index} delay={idx * 0.025}>
              <div className="surface-card flex h-full flex-col justify-between rounded-2xl p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tabular-nums text-theme-accent-text">
                      {item.index}
                    </span>
                    <CheckCircle2
                      className="h-4 w-4 text-theme-accent-text"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-theme-heading">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-theme-secondary">
                    {item.description}
                  </p>
                </div>
              </div>
            </RevealBlock>
          ))}

          <RevealBlock delay={0.2}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-theme-accent/40 bg-theme-accent-soft p-6">
              <div>
                <p className="text-xs font-semibold text-theme-accent-text">Ready to begin?</p>
                <h3 className="mt-3 font-display text-lg font-semibold text-theme-heading">
                  Missing a few details?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-theme-secondary">
                  Send what you currently have and we will confirm the remaining items together
                  during discovery.
                </p>
              </div>
              <Link
                to="/contact"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-theme-accent-text transition-colors hover:text-theme-heading"
              >
                <span>Send your brief</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
