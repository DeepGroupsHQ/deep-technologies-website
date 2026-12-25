import type { ProjectItem } from '../data/siteData';

interface ProjectVisualProps {
  variant: ProjectItem['visualVariant'];
  title: string;
}

export function ProjectVisual({ variant, title }: ProjectVisualProps) {
  return (
    <div
      data-fixed-dark="true"
      className="relative aspect-[16/10] w-full overflow-hidden border-b border-theme-border bg-[#030b1a]"
      role="img"
      aria-label={`Conceptual wireframe visual for ${title}`}
    >
      {/* Subtle grid backdrop */}
      <div className="grid-field absolute inset-0 opacity-50" />
      <div className="absolute inset-0 bg-gradient-to-tr from-[#010611] via-transparent to-[#168BFF]/12" />

      {variant === 'corporate' && (
        <div className="relative flex h-full flex-col justify-between p-5">
          <div className="flex items-center justify-between border-b border-[#C8D2DF]/12 pb-3">
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-sm bg-[#168BFF]" />
              <div className="h-2 w-20 rounded-full bg-[#C8D2DF]/30" />
            </div>
            <div className="flex gap-2">
              <div className="h-1.5 w-8 rounded-full bg-[#C8D2DF]/20" />
              <div className="h-1.5 w-8 rounded-full bg-[#C8D2DF]/20" />
              <div className="h-1.5 w-10 rounded-full bg-[#21C5E8]/45" />
            </div>
          </div>
          <div className="grid grid-cols-12 items-center gap-4 py-4">
            <div className="col-span-7 space-y-2.5">
              <div className="h-3.5 w-11/12 rounded bg-white/80" />
              <div className="h-3.5 w-4/6 rounded bg-[#C8D2DF]/50" />
              <div className="h-2 w-10/12 rounded bg-[#C8D2DF]/20" />
              <div className="pt-2 flex gap-2">
                <div className="h-6 w-20 rounded bg-[#168BFF]/80" />
                <div className="h-6 w-16 rounded border border-[#C8D2DF]/25" />
              </div>
            </div>
            <div className="col-span-5 h-24 rounded-lg border border-[#C8D2DF]/18 bg-gradient-to-br from-[#0a1b38] to-[#040d1e] p-3">
              <div className="h-full w-full rounded border border-dashed border-[#21C5E8]/30 bg-[#168BFF]/10" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-8 rounded border border-[#C8D2DF]/12 bg-[#071329]/80"
              />
            ))}
          </div>
        </div>
      )}

      {variant === 'portal' && (
        <div className="relative flex h-full gap-3 p-4">
          <div className="flex w-16 shrink-0 flex-col gap-2.5 rounded-lg border border-[#C8D2DF]/12 bg-[#061126] p-2.5">
            <div className="h-4 w-full rounded bg-[#168BFF]/35" />
            <div className="h-2 w-10/12 rounded bg-[#C8D2DF]/20" />
            <div className="h-2 w-9/12 rounded bg-[#C8D2DF]/15" />
            <div className="h-2 w-11/12 rounded bg-[#C8D2DF]/15" />
            <div className="mt-auto h-2 w-8/12 rounded bg-[#C8D2DF]/20" />
          </div>
          <div className="flex flex-1 flex-col gap-3">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-lg border border-[#C8D2DF]/12 bg-[#061126] p-2.5">
                <div className="h-1.5 w-8 rounded bg-[#C8D2DF]/25" />
                <div className="mt-2 h-3.5 w-12 rounded bg-white/70" />
              </div>
              <div className="rounded-lg border border-[#21C5E8]/25 bg-[#061126] p-2.5">
                <div className="h-1.5 w-10 rounded bg-[#21C5E8]/55" />
                <div className="mt-2 h-3.5 w-14 rounded bg-white/70" />
              </div>
              <div className="rounded-lg border border-[#C8D2DF]/12 bg-[#061126] p-2.5">
                <div className="h-1.5 w-9 rounded bg-[#C8D2DF]/25" />
                <div className="mt-2 h-3.5 w-10 rounded bg-white/70" />
              </div>
            </div>
            <div className="flex-1 rounded-lg border border-[#C8D2DF]/12 bg-[#061126] p-3">
              <svg viewBox="0 0 280 90" className="h-full w-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="dtChartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#168BFF" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#168BFF" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 70 C 40 58, 70 64, 105 42 C 140 22, 175 48, 215 26 C 245 10, 265 18, 280 12 L280 90 L0 90 Z"
                  fill="url(#dtChartGrad)"
                />
                <path
                  d="M0 70 C 40 58, 70 64, 105 42 C 140 22, 175 48, 215 26 C 245 10, 265 18, 280 12"
                  fill="none"
                  stroke="#21C5E8"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>
        </div>
      )}

      {variant === 'automation' && (
        <div className="relative flex h-full items-center justify-center p-6">
          <svg viewBox="0 0 360 150" className="h-full w-full max-w-[360px]">
            <line x1="82" y1="75" x2="142" y2="42" stroke="#168BFF" strokeOpacity="0.6" strokeWidth="1.5" />
            <line x1="82" y1="75" x2="142" y2="108" stroke="#21C5E8" strokeOpacity="0.6" strokeWidth="1.5" />
            <line x1="218" y1="42" x2="278" y2="75" stroke="#168BFF" strokeOpacity="0.6" strokeWidth="1.5" />
            <line x1="218" y1="108" x2="278" y2="75" stroke="#21C5E8" strokeOpacity="0.6" strokeWidth="1.5" />

            <rect x="18" y="54" width="64" height="42" rx="8" fill="#071329" stroke="#C8D2DF" strokeOpacity="0.3" />
            <rect x="30" y="69" width="40" height="5" rx="2.5" fill="#C8D2DF" fillOpacity="0.7" />
            <rect x="30" y="79" width="26" height="4" rx="2" fill="#21C5E8" fillOpacity="0.6" />

            <rect x="142" y="21" width="76" height="42" rx="8" fill="#071329" stroke="#168BFF" strokeOpacity="0.65" />
            <rect x="155" y="36" width="50" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.85" />
            <rect x="155" y="46" width="32" height="4" rx="2" fill="#168BFF" fillOpacity="0.7" />

            <rect x="142" y="87" width="76" height="42" rx="8" fill="#071329" stroke="#21C5E8" strokeOpacity="0.55" />
            <rect x="155" y="102" width="46" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.85" />
            <rect x="155" y="112" width="36" height="4" rx="2" fill="#21C5E8" fillOpacity="0.7" />

            <rect x="278" y="54" width="64" height="42" rx="8" fill="#0b1f3f" stroke="#21C5E8" strokeOpacity="0.7" />
            <rect x="290" y="69" width="40" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.9" />
            <rect x="290" y="79" width="28" height="4" rx="2" fill="#C8D2DF" fillOpacity="0.5" />
          </svg>
        </div>
      )}

      <div className="absolute right-3 bottom-3 rounded bg-[#010611]/85 px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#C8D2DF]/85 backdrop-blur-sm border border-[#C8D2DF]/15">
        Conceptual preview
      </div>
    </div>
  );
}
