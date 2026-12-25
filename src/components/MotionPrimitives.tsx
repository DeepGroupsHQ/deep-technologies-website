import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

const SETTLE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  yOffset?: number;
}

export function RevealBlock({ children, delay = 0, className = '', yOffset = 18 }: RevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: SETTLE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface PageTransitionProps {
  children: ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.28, ease: SETTLE_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function HeroAtmosphericField() {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Subtle architectural line grid */}
      <div className="grid-field absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black_30%,transparent_100%)]" />

      {/* Controlled ambient electric-blue lighting field (compositor-only transforms) */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, 32, -16, 0],
                y: [0, -20, 12, 0],
                opacity: [0.22, 0.3, 0.2, 0.22],
              }
        }
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-44 left-1/4 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[#168BFF]/25 blur-[130px]"
      />

      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, -28, 18, 0],
                y: [0, 22, -14, 0],
                opacity: [0.14, 0.22, 0.12, 0.14],
              }
        }
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute top-24 right-[-120px] h-[440px] w-[440px] rounded-full bg-[#21C5E8]/20 blur-[140px]"
      />

      {/* Crisp horizontal metallic hairline horizon */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#C8D2DF]/20 to-transparent" />
    </div>
  );
}
