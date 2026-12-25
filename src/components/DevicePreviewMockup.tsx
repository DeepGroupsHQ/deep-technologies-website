import { motion, useReducedMotion } from 'framer-motion';
import { Globe, Smartphone } from 'lucide-react';
import { BRAND } from '../data/siteData';

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function DevicePreviewMockup() {
  const prefersReduced = useReducedMotion();

  return (
    <div
      data-fixed-dark="true"
      className="relative mx-auto w-full max-w-[540px] pb-6 sm:pb-8"
      role="img"
      aria-label="Desktop and mobile responsive website preview mockup for DEEP TECHNOLOGIES"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#168BFF]/22 via-[#21C5E8]/8 to-transparent blur-3xl"
      />

      {/* Desktop Browser Mockup */}
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE_OUT }}
        className="relative overflow-hidden rounded-2xl border border-[#C8D2DF]/20 bg-[#040c1d] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)]"
      >
        <div className="flex items-center justify-between border-b border-[#C8D2DF]/12 bg-[#020817] px-4 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C8D2DF]/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#C8D2DF]/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#168BFF]/60" />
          </div>
          <div className="flex items-center gap-1.5 rounded-md border border-[#C8D2DF]/12 bg-[#061229] px-3 py-1 text-[10px] font-mono text-[#C8D2DF]/70">
            <Globe className="h-3 w-3 text-[#21C5E8]" aria-hidden="true" />
            <span>deeptechnologies.in</span>
          </div>
          <span className="w-8" aria-hidden="true" />
        </div>

        <div className="relative bg-gradient-to-b from-[#020817] via-[#040f24] to-[#010611] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[#C8D2DF]/10 pb-3.5">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 overflow-hidden rounded bg-[#0d111d]">
                <img
                  src={BRAND.iconSrc}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="font-display text-[11px] font-bold tracking-[0.06em] text-white">
                DEEP <span className="font-medium text-[#C8D2DF]">TECHNOLOGIES</span>
              </span>
            </div>
            <div className="hidden items-center gap-3 text-[9px] text-[#C8D2DF]/65 sm:flex">
              <span>Services</span>
              <span>Pricing</span>
              <span>Process</span>
              <span className="rounded bg-[#168BFF] px-2 py-0.5 font-semibold text-white">
                Contact
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-12 items-center gap-4">
            <div className="col-span-7 space-y-2.5">
              <p className="text-[8px] font-medium tracking-[0.18em] text-[#21C5E8]">
                {BRAND.tagline}
              </p>
              <p className="font-display text-sm font-bold leading-tight text-white sm:text-[15px]">
                Building Modern Websites.
              </p>
              <div className="space-y-1.5 pt-1">
                <div className="h-1.5 w-11/12 rounded-full bg-[#C8D2DF]/22" />
                <div className="h-1.5 w-4/5 rounded-full bg-[#C8D2DF]/14" />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <span className="rounded bg-[#168BFF] px-2.5 py-1 text-[8px] font-semibold text-white">
                  Start Project
                </span>
                <span className="rounded border border-[#C8D2DF]/25 px-2.5 py-1 text-[8px] font-medium text-[#C8D2DF]">
                  Services
                </span>
              </div>
            </div>
            <div className="col-span-5 rounded-xl border border-[#C8D2DF]/15 bg-[#0d111d] p-3">
              <div className="mx-auto h-12 w-12 overflow-hidden rounded-lg bg-[#0d111d] sm:h-14 sm:w-14">
                <img
                  src={BRAND.iconSrc}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="mt-2.5 h-px w-full bg-gradient-to-r from-transparent via-[#21C5E8]/55 to-transparent" />
              <p className="mt-2 text-center font-mono text-[8px] text-[#C8D2DF]/70">
                Responsive Layout
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5 border-t border-[#C8D2DF]/10 pt-4">
            {[
              { title: 'Business', note: 'Responsive & Fast' },
              { title: 'E-com', note: 'Online Stores' },
              { title: 'Web Apps', note: 'Custom Built' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-lg border border-[#C8D2DF]/10 bg-[#061229]/75 p-2.5"
              >
                <p className="text-[9px] font-semibold text-white">{item.title}</p>
                <p className="mt-0.5 text-[8px] text-[#C8D2DF]/60">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Overlapping Mobile Frame Mockup */}
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 18, y: 24 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.78, delay: 0.16, ease: EASE_OUT }}
        className="absolute right-2 -bottom-2 w-[132px] overflow-hidden rounded-[22px] border border-[#C8D2DF]/28 bg-[#030b1c] p-1.5 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.9)] sm:-right-4 sm:w-[150px]"
      >
        <div className="mx-auto mb-1.5 h-1.5 w-10 rounded-full bg-[#C8D2DF]/20" aria-hidden="true" />
        <div className="overflow-hidden rounded-[16px] border border-[#C8D2DF]/12 bg-[#020817] p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="h-4 w-4 overflow-hidden rounded bg-[#0d111d]">
                <img
                  src={BRAND.iconSrc}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="font-display text-[7px] font-bold tracking-wider text-white">
                DEEP TECH
              </span>
            </div>
            <Smartphone className="h-3 w-3 text-[#21C5E8]" aria-hidden="true" />
          </div>

          <p className="mt-3 font-display text-[10px] font-bold leading-snug text-white">
            Built for Mobile &amp; Desktop.
          </p>
          <div className="mt-2 space-y-1">
            <div className="h-1 w-full rounded-full bg-[#C8D2DF]/20" />
            <div className="h-1 w-3/4 rounded-full bg-[#C8D2DF]/14" />
          </div>

          <div className="mt-3 rounded-lg border border-[#168BFF]/40 bg-[#168BFF]/15 p-2 text-center">
            <p className="font-mono text-[10px] font-bold tabular-nums text-white">₹9,999</p>
            <p className="text-[7px] text-[#21C5E8]">Business Site</p>
          </div>

          <div className="mt-2.5 rounded-md bg-[#168BFF] py-1 text-center text-[8px] font-semibold text-white">
            Start Project
          </div>
        </div>
      </motion.div>
    </div>
  );
}
