import { Check, Info, PlusCircle } from 'lucide-react';
import { DOMAIN_INFRA_ITEMS, OPTIONAL_FEATURES } from '../data/siteData';
import { RevealBlock } from './MotionPrimitives';

export function DomainFeaturesSection() {
  return (
    <section className="border-t border-[#C8D2DF]/10 bg-[#020817] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <RevealBlock className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.14em] text-[#21C5E8]">
            Domain, Email &amp; Features
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Clear breakdown of hosting, email, and optional add-ons.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/78 sm:text-base">
            Every third-party subscription and custom enhancement is clearly separated and confirmed
            in writing before implementation.
          </p>
        </RevealBlock>

        {/* Infrastructure Row: Domain, Professional Email, Hosting */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {DOMAIN_INFRA_ITEMS.map((item, idx) => (
            <RevealBlock key={item.id} delay={idx * 0.04}>
              <div className="surface-card flex h-full flex-col justify-between rounded-2xl p-6">
                <div>
                  <p className="text-xs font-medium text-[#21C5E8]">{item.costNote}</p>
                  <h3 className="mt-2.5 font-display text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#C8D2DF]/78">
                    {item.description}
                  </p>
                </div>
              </div>
            </RevealBlock>
          ))}
        </div>

        {/* Optional Website Features */}
        <div className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#C8D2DF]/12 pb-4">
            <h3 className="font-display text-xl font-semibold text-white">
              Optional Website Features
            </h3>
            <p className="text-xs text-[#C8D2DF]/65">
              Additional costs are quoted and approved prior to implementation.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {OPTIONAL_FEATURES.map((feat, idx) => {
              const isAddon = feat.tier === 'Additional Cost';
              return (
                <RevealBlock key={feat.id} delay={idx * 0.025}>
                  <div className="flex h-full flex-col justify-between rounded-xl border border-[#C8D2DF]/12 bg-[#040d1e]/75 p-5">
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        {isAddon ? (
                          <PlusCircle className="h-3.5 w-3.5 text-[#C8D2DF]/70" aria-hidden="true" />
                        ) : (
                          <Check className="h-3.5 w-3.5 text-[#21C5E8]" aria-hidden="true" />
                        )}
                        <span className={isAddon ? 'text-[#C8D2DF]/72' : 'text-[#21C5E8]'}>
                          {feat.tier}
                        </span>
                      </div>
                      <h4 className="mt-2.5 font-display text-base font-semibold text-white">
                        {feat.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#C8D2DF]/74">
                        {feat.description}
                      </p>
                    </div>
                  </div>
                </RevealBlock>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-xl border border-[#C8D2DF]/14 bg-[#061024]/70 p-4 text-xs leading-relaxed text-[#C8D2DF]/80">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#21C5E8]" aria-hidden="true" />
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
