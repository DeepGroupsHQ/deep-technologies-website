import { useRef } from 'react';
import type { ReactNode } from 'react';
import { HeroParticleNetwork } from './ParticleNetwork';

interface PageHeroProps {
  children: ReactNode;
  seed?: number;
  className?: string;
}

export function PageHero({ children, seed = 101, className = '' }: PageHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      className={`relative overflow-hidden border-b border-[#C8D2DF]/12 bg-gradient-to-b from-[#020817] via-[#030b1e] to-[#010611] py-16 sm:py-24 ${className}`}
    >
      <HeroParticleNetwork containerRef={sectionRef} density="compact" seed={seed} />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">{children}</div>
    </section>
  );
}
