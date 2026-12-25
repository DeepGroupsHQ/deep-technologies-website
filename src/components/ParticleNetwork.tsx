import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';

interface ParticleNode {
  id: number;
  x: number; // percentage 0-100 in viewBox 0-1000
  y: number; // percentage 0-100 in viewBox 0-500
  radius: number;
  color: string;
  driftX: number;
  driftY: number;
  duration: number;
  delay: number;
}

interface NetworkEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  baseOpacity: number;
}

const VIEW_WIDTH = 1200;
const VIEW_HEIGHT = 560;

// Deterministic PRNG so layout stays crisp and stable across re-renders
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildNetwork(count: number, seed: number, maxDist: number) {
  const rand = mulberry32(seed);
  const colors = ['#168BFF', '#21C5E8', '#C8D2DF'];

  const nodes: ParticleNode[] = Array.from({ length: count }, (_, idx) => ({
    id: idx,
    x: 40 + rand() * (VIEW_WIDTH - 80),
    y: 32 + rand() * (VIEW_HEIGHT - 64),
    radius: 1.5 + rand() * 2.1,
    color: colors[idx % 3 === 0 ? 0 : idx % 3 === 1 ? 1 : 2],
    driftX: (rand() - 0.5) * 28,
    driftY: (rand() - 0.5) * 22,
    duration: 9 + rand() * 10,
    delay: rand() * 2,
  }));

  const edges: NetworkEdge[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.hypot(dx, dy);
      if (dist <= maxDist) {
        const strength = 1 - dist / maxDist;
        edges.push({
          id: `${i}-${j}`,
          x1: nodes[i].x,
          y1: nodes[i].y,
          x2: nodes[j].x,
          y2: nodes[j].y,
          baseOpacity: Math.max(0.06, strength * 0.34),
        });
      }
    }
  }

  return { nodes, edges };
}

interface HeroParticleNetworkProps {
  containerRef: RefObject<HTMLElement | null>;
  density?: 'hero' | 'compact';
  seed?: number;
}

export function HeroParticleNetwork({
  containerRef,
  density = 'hero',
  seed = 2026,
}: HeroParticleNetworkProps) {
  const prefersReduced = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);
  const [pointer, setPointer] = useState<{ x: number; y: number; active: boolean }>({
    x: VIEW_WIDTH / 2,
    y: VIEW_HEIGHT / 2,
    active: false,
  });

  // Smooth spring-driven pointer glow (compositor-only transforms)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 120, damping: 24, mass: 0.4 });
  const smoothY = useSpring(rawY, { stiffness: 120, damping: 24, mass: 0.4 });

  // Track viewport width to keep mobile rendering light
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const nodeCount = density === 'hero' ? (isMobile ? 22 : 38) : isMobile ? 14 : 24;
  const maxDist = density === 'hero' ? (isMobile ? 210 : 195) : 210;
  const pointerRadius = density === 'hero' ? 210 : 185;

  const { nodes, edges } = useMemo(
    () => buildNetwork(nodeCount, seed, maxDist),
    [nodeCount, seed, maxDist]
  );

  // Attach pointer listeners to parent hero section (non-blocking for clicks)
  const rafRef = useRef<number | null>(null);
  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReduced) return;

    const handleMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const localX = event.clientX - rect.left;
      const localY = event.clientY - rect.top;
      rawX.set(localX);
      rawY.set(localY);

      const svgX = (localX / rect.width) * VIEW_WIDTH;
      const svgY = (localY / rect.height) * VIEW_HEIGHT;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        setPointer({ x: svgX, y: svgY, active: true });
      });
    };

    const handleLeave = () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      setPointer((prev) => ({ ...prev, active: false }));
    };

    el.addEventListener('pointermove', handleMove, { passive: true });
    el.addEventListener('pointerleave', handleLeave, { passive: true });
    return () => {
      el.removeEventListener('pointermove', handleMove);
      el.removeEventListener('pointerleave', handleLeave);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [containerRef, prefersReduced, rawX, rawY]);

  const interactiveEdges = useMemo(() => {
    if (!pointer.active || prefersReduced) return [];
    const results: { id: string; x: number; y: number; opacity: number }[] = [];
    for (const node of nodes) {
      const dist = Math.hypot(node.x - pointer.x, node.y - pointer.y);
      if (dist <= pointerRadius) {
        const strength = 1 - dist / pointerRadius;
        results.push({
          id: `p-${node.id}`,
          x: node.x,
          y: node.y,
          opacity: Math.min(0.68, strength * 0.72),
        });
      }
    }
    return results;
  }, [nodes, pointer, pointerRadius, prefersReduced]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Subtle architectural line grid */}
      <div className="grid-field absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_85%_80%_at_50%_25%,black_25%,transparent_100%)]" />

      {/* Pointer-following electric-blue ambient glow */}
      {!prefersReduced && pointer.active && (
        <motion.div
          style={{
            x: smoothX,
            y: smoothY,
            translateX: '-50%',
            translateY: '-50%',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: density === 'hero' ? 0.28 : 0.2 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="absolute top-0 left-0 h-[360px] w-[360px] rounded-full bg-[#168BFF] blur-[120px]"
        />
      )}

      {/* Drifting atmospheric ambient field */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, 30, -18, 0],
                y: [0, -16, 12, 0],
                opacity: [0.18, 0.26, 0.16, 0.18],
              }
        }
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -top-36 left-1/4 rounded-full bg-[#168BFF]/25 blur-[130px] ${
          density === 'hero' ? 'h-[480px] w-[480px]' : 'h-[320px] w-[320px]'
        }`}
      />

      {/* Interactive Framer Motion SVG Particle Network */}
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_92%_88%_at_50%_45%,black_45%,transparent_100%)]"
      >
        {/* Ambient constellation edges */}
        <g>
          {edges.map((edge, idx) => (
            <motion.line
              key={edge.id}
              x1={edge.x1}
              y1={edge.y1}
              x2={edge.x2}
              y2={edge.y2}
              stroke="#168BFF"
              strokeWidth={density === 'hero' ? 0.85 : 0.7}
              initial={{ opacity: edge.baseOpacity * 0.6 }}
              animate={
                prefersReduced
                  ? { opacity: edge.baseOpacity * 0.75 }
                  : {
                      opacity: [
                        edge.baseOpacity * 0.45,
                        edge.baseOpacity * 1.15,
                        edge.baseOpacity * 0.45,
                      ],
                    }
              }
              transition={{
                duration: 6 + (idx % 5) * 1.8,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: (idx % 7) * 0.35,
              }}
            />
          ))}
        </g>

        {/* Pointer-reactive magnetic threads */}
        {interactiveEdges.length > 0 && (
          <g>
            {interactiveEdges.map((edge) => (
              <line
                key={edge.id}
                x1={pointer.x}
                y1={pointer.y}
                x2={edge.x}
                y2={edge.y}
                stroke="#21C5E8"
                strokeWidth="1.05"
                strokeOpacity={edge.opacity}
              />
            ))}
          </g>
        )}

        {/* Active pointer focal node */}
        {pointer.active && !prefersReduced && (
          <circle
            cx={pointer.x}
            cy={pointer.y}
            r="3.2"
            fill="#21C5E8"
            fillOpacity="0.85"
          />
        )}

        {/* Animated drifting particle nodes */}
        <g>
          {nodes.map((node) => {
            const nearPointer =
              pointer.active &&
              !prefersReduced &&
              Math.hypot(node.x - pointer.x, node.y - pointer.y) <= pointerRadius;

            return (
              <motion.circle
                key={node.id}
                cx={node.x}
                cy={node.y}
                r={nearPointer ? node.radius * 1.55 : node.radius}
                fill={nearPointer ? '#21C5E8' : node.color}
                initial={{ opacity: 0.35 }}
                animate={
                  prefersReduced
                    ? { opacity: 0.55 }
                    : {
                        x: [0, node.driftX, -node.driftX * 0.65, 0],
                        y: [0, node.driftY, -node.driftY * 0.7, 0],
                        opacity: nearPointer ? 0.95 : [0.32, 0.78, 0.32],
                      }
                }
                transition={{
                  duration: node.duration,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: node.delay,
                  r: { duration: 0.2 },
                  opacity: nearPointer
                    ? { duration: 0.18 }
                    : { duration: node.duration * 0.65, repeat: Infinity, ease: 'easeInOut' },
                }}
              />
            );
          })}
        </g>
      </svg>

      {/* Crisp bottom platinum hairline */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#C8D2DF]/22 to-transparent" />
    </div>
  );
}
