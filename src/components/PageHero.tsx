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
      className={`site-hero-surface relative overflow-hidden border-b border-theme-border py-16 sm:py-24 transition-colors duration-200 ${className}`}
    >
      <HeroParticleNetwork containerRef={sectionRef} density="compact" seed={seed} />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">{children}</div>
    </section>
  );
}
