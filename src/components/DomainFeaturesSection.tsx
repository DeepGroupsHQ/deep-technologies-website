import { Check, Info, PlusCircle } from 'lucide-react';
import { DOMAIN_INFRA_ITEMS, OPTIONAL_FEATURES } from '../data/siteData';
import { RevealBlock } from './MotionPrimitives';

export function DomainFeaturesSection() {
  return (
    <section className="border-t border-theme-border bg-theme-bg py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <RevealBlock className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-theme-accent-text">
            Domain, Email &amp; Features
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-theme-heading sm:text-4xl">
            Clear breakdown of hosting, email, and optional add-ons.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-theme-secondary sm:text-base">
            Every third-party subscription and custom enhancement is clearly separated and confirmed
            in writing before implementation.
          </p>
        </RevealBlock>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {DOMAIN_INFRA_ITEMS.map((item, idx) => (
            <RevealBlock key={item.id} delay={idx * 0.03}>
              <div className="surface-card flex h-full flex-col justify-between rounded-2xl p-6">
                <div>
                  <p className="text-xs font-semibold text-theme-accent-text">{item.costNote}</p>
                  <h3 className="mt-2.5 font-display text-lg font-semibold text-theme-heading">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-theme-secondary">
                    {item.description}
                  </p>
                </div>
              </div>
            </RevealBlock>
          ))}
        </div>

        <div className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-theme-border pb-4">
            <h3 className="font-display text-xl font-semibold text-theme-heading">
              Optional Website Features
            </h3>
            <p className="text-xs text-theme-secondary">
              Additional costs are quoted and approved prior to implementation.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {OPTIONAL_FEATURES.map((feat, idx) => {
              const isAddon = feat.tier === 'Additional Cost';
              return (
                <RevealBlock key={feat.id} delay={idx * 0.02}>
                  <div className="surface-card flex h-full flex-col justify-between rounded-xl p-5">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-medium">
                        {isAddon ? (
                          <PlusCircle className="h-3.5 w-3.5 text-theme-secondary" aria-hidden="true" />
                        ) : (
                          <Check className="h-3.5 w-3.5 text-theme-accent-text" aria-hidden="true" />
                        )}
                        <span className={isAddon ? 'text-theme-secondary' : 'text-theme-accent-text'}>
                          {feat.tier}
                        </span>
                      </div>
                      <h4 className="mt-2.5 font-display text-base font-semibold text-theme-heading">
                        {feat.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-theme-secondary">
                        {feat.description}
                      </p>
                    </div>
                  </div>
                </RevealBlock>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-xl border border-theme-border bg-theme-card p-4 text-xs leading-relaxed text-theme-secondary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-theme-accent-text" aria-hidden="true" />
          <span>
            Domain registration, hosting, professional email subscriptions, premium plugins, payment
            gateway fees, and advanced custom features are billed separately where applicable and
            confirmed clearly before work begins.
          </span>
        </div>
      </div>
    </section>
  );
}
