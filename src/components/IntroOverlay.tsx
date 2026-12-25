import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSound } from '../contexts/SoundContext';
import { BRAND } from '../data/siteData';

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const TAGLINE_WORDS = ['INNOVATE', '•', 'BUILD', '•', 'TRANSFORM'];

// Total timeline (~5.6s)
const CHARGE_DURATION_MS = 3200;
const PULSE_AT_MS = 3250;
const WORDMARK_AT_MS = 3550;
const TAGLINE_AT_MS = 4080;
const COMPLETE_AT_MS = 5650;

// SVG circle geometry
const RING_SIZE = 280;
const RING_CENTER = RING_SIZE / 2;
const RING_RADIUS = 112;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

// Precomputed energy particles circling the ring
const ORBIT_PARTICLES = [
  { angle: 0, radius: 126, size: 3.2, delay: 0, duration: 5.5, color: '#21C5E8' },
  { angle: 48, radius: 132, size: 2.2, delay: 0.4, duration: 7.2, color: '#168BFF' },
  { angle: 96, radius: 124, size: 2.8, delay: 0.9, duration: 6.4, color: '#C8D2DF' },
  { angle: 145, radius: 134, size: 2.4, delay: 1.3, duration: 8.1, color: '#21C5E8' },
  { angle: 198, radius: 126, size: 3.0, delay: 0.2, duration: 6.8, color: '#168BFF' },
  { angle: 248, radius: 131, size: 2.0, delay: 1.1, duration: 7.6, color: '#C8D2DF' },
  { angle: 302, radius: 125, size: 2.6, delay: 0.6, duration: 5.9, color: '#21C5E8' },
  { angle: 336, radius: 136, size: 1.8, delay: 1.5, duration: 8.6, color: '#168BFF' },
];

type Phase = 'charging' | 'pulse' | 'wordmark' | 'tagline';

interface IntroOverlayProps {
  visible: boolean;
  onComplete: () => void;
}

export function IntroOverlay({ visible, onComplete }: IntroOverlayProps) {
  const prefersReduced = useReducedMotion();
  const { soundEnabled, toggleSound, playChargingSequence, replaySound, stopSound, playTransition } =
    useSound();

  const [progress, setProgress] = useState(0); // 0..100
  const [phase, setPhase] = useState<Phase>('charging');

  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const playChargingRef = useRef(playChargingSequence);
  const stopSoundRef = useRef(stopSound);
  const playTransitionRef = useRef(playTransition);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    playChargingRef.current = playChargingSequence;
    stopSoundRef.current = stopSound;
    playTransitionRef.current = playTransition;
    onCompleteRef.current = onComplete;
  }, [playChargingSequence, stopSound, playTransition, onComplete]);

  const stopAll = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const handleFinish = useCallback(() => {
    stopAll();
    playTransitionRef.current();
    onCompleteRef.current();
  }, [stopAll]);

  const handleToggleSound = useCallback(() => {
    const elapsedSec = startTimeRef.current
      ? Math.max(0, (performance.now() - startTimeRef.current) / 1000)
      : 0;
    toggleSound(elapsedSec);
  }, [toggleSound]);

  useEffect(() => {
    if (!visible) {
      stopSoundRef.current();
      return;
    }

    if (prefersReduced) {
      setProgress(100);
      setPhase('tagline');
      const quick = window.setTimeout(() => onCompleteRef.current(), 1200);
      timersRef.current = [quick];
      return stopAll;
    }

    setProgress(0);
    setPhase('charging');
    startTimeRef.current = performance.now();
    playChargingRef.current(0);

    const startTime = startTimeRef.current;
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / CHARGE_DURATION_MS);
      // Smooth ease-in-out curve for futuristic energy charging feel
      const eased =
        linear < 0.5
          ? 2 * linear * linear
          : 1 - Math.pow(-2 * linear + 2, 2) / 2;
      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);
      if (linear < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);

    const tPulse = window.setTimeout(() => {
      setProgress(100);
      setPhase('pulse');
    }, PULSE_AT_MS);

    const tWordmark = window.setTimeout(() => {
      setPhase('wordmark');
    }, WORDMARK_AT_MS);

    const tTagline = window.setTimeout(() => {
      setPhase('tagline');
    }, TAGLINE_AT_MS);

    const tDone = window.setTimeout(() => {
      handleFinish();
    }, COMPLETE_AT_MS);

    timersRef.current = [tPulse, tWordmark, tTagline, tDone];
    return () => {
      stopAll();
      stopSoundRef.current();
    };
  }, [visible, prefersReduced, stopAll, handleFinish]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleFinish();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, handleFinish]);

  const normalized = progress / 100;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - normalized);
  const chargeComplete = phase !== 'charging';
  const showWordmark = phase === 'wordmark' || phase === 'tagline';
  const showTagline = phase === 'tagline';

  // Position of glowing energy head at the tip of the clockwise arc
  const headAngleRad = ((normalized * 360 - 90) * Math.PI) / 180;
  const headX = RING_CENTER + Math.cos(headAngleRad) * RING_RADIUS;
  const headY = RING_CENTER + Math.sin(headAngleRad) * RING_RADIUS;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          data-fixed-dark="true"
          aria-label="DEEP TECHNOLOGIES energy initialization intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.65, ease: EASE_OUT }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#020817]"
        >
          {/* Subtle architectural dot/grid texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                'radial-gradient(circle at center, rgba(22,139,255,0.08) 0%, transparent 60%), linear-gradient(to right, rgba(200,210,223,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(200,210,223,0.03) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 72px 72px, 72px 72px',
            }}
          />

          {/* Ambient blue light halo that intensifies smoothly with charge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[460px] w-[460px] rounded-full transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(circle, rgba(22,139,255,0.28) 0%, rgba(33,197,232,0.12) 38%, transparent 72%)',
              opacity: 0.25 + normalized * 0.75,
            }}
          />

          {/* Top-right controls: Replay Sound + Sound ON/OFF + Skip Intro */}
          <div className="absolute top-5 right-5 z-30 flex flex-wrap items-center justify-end gap-2 sm:top-7 sm:right-8 sm:gap-2.5">
            <button
              type="button"
              onClick={replaySound}
              aria-label="Replay intro sound"
              title="Replay intro sound"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#C8D2DF]/22 bg-[#040d1e]/85 px-3 text-xs font-medium text-[#C8D2DF] backdrop-blur-md transition-colors hover:border-[#21C5E8]/65 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#21C5E8]" aria-hidden="true" />
              <span className="hidden sm:inline">Replay Sound</span>
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute intro sound' : 'Enable intro sound'}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#C8D2DF]/22 bg-[#040d1e]/85 px-3.5 text-xs font-medium text-[#C8D2DF] backdrop-blur-md transition-colors hover:border-[#21C5E8]/65 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-[#21C5E8]" aria-hidden="true" />
                  <span>Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-[#C8D2DF]/70" aria-hidden="true" />
                  <span>Sound Off</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#C8D2DF]/22 bg-[#040d1e]/85 px-4 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:border-[#168BFF] hover:bg-[#168BFF]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
            >
              <span>Skip Intro</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Center Electric-Energy Charging Assembly */}
          <div className="relative z-20 flex flex-col items-center px-6">
            <div className="relative flex h-[240px] w-[240px] items-center justify-center sm:h-[280px] sm:w-[280px]">
              {/* Controlled electric-blue energy pulse ripple at 100% */}
              {chargeComplete && !prefersReduced && (
                <>
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0.85, opacity: 0.78 }}
                    animate={{ scale: 1.65, opacity: 0 }}
                    transition={{ duration: 0.95, ease: EASE_OUT }}
                    className="pointer-events-none absolute inset-4 rounded-full border-2 border-[#21C5E8]"
                    style={{ boxShadow: '0 0 28px rgba(33,197,232,0.55)' }}
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0.9, opacity: 0.5 }}
                    animate={{ scale: 2.05, opacity: 0 }}
                    transition={{ duration: 1.2, delay: 0.12, ease: EASE_OUT }}
                    className="pointer-events-none absolute inset-4 rounded-full border border-[#168BFF]/80"
                  />
                </>
              )}

              {/* Circular Charging SVG Ring (0% -> 100% clockwise) */}
              <svg
                viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                className="h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="dt-energy-arc" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#168BFF" />
                    <stop offset="55%" stopColor="#21C5E8" />
                    <stop offset="100%" stopColor="#C8D2DF" />
                  </linearGradient>
                  <filter id="dt-energy-glow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Faint outer platinum orbital reference track */}
                <circle
                  cx={RING_CENTER}
                  cy={RING_CENTER}
                  r={RING_RADIUS + 14}
                  fill="none"
                  stroke="rgba(200,210,223,0.14)"
                  strokeWidth="1"
                  strokeDasharray="3 8"
                />

                {/* Recessed charging channel track */}
                <circle
                  cx={RING_CENTER}
                  cy={RING_CENTER}
                  r={RING_RADIUS}
                  fill="none"
                  stroke="rgba(200,210,223,0.12)"
                  strokeWidth="4"
                />

                {/* Inner segmented calibration ring */}
                <circle
                  cx={RING_CENTER}
                  cy={RING_CENTER}
                  r={RING_RADIUS - 14}
                  fill="none"
                  stroke="rgba(22,139,255,0.22)"
                  strokeWidth="1.5"
                  strokeDasharray="2 10"
                />

                {/* Active clockwise electric-blue charging arc */}
                <circle
                  cx={RING_CENTER}
                  cy={RING_CENTER}
                  r={RING_RADIUS}
                  fill="none"
                  stroke="url(#dt-energy-arc)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  transform={`rotate(-90 ${RING_CENTER} ${RING_CENTER})`}
                  filter="url(#dt-energy-glow)"
                />

                {/* Leading bright energy node traveling around the arc */}
                {progress > 0 && progress < 100 && !prefersReduced && (
                  <g>
                    <circle cx={headX} cy={headY} r="9" fill="rgba(33,197,232,0.28)" />
                    <circle cx={headX} cy={headY} r="4" fill="#FFFFFF" />
                  </g>
                )}

                {/* Subtle orbiting energy particles around the circular ring */}
                {!prefersReduced &&
                  ORBIT_PARTICLES.map((p, i) => (
                    <motion.g
                      key={i}
                      initial={{ rotate: p.angle }}
                      animate={{ rotate: p.angle + 360 }}
                      transition={{
                        duration: p.duration,
                        delay: p.delay,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      style={{ transformOrigin: `${RING_CENTER}px ${RING_CENTER}px` }}
                    >
                      <circle
                        cx={RING_CENTER}
                        cy={RING_CENTER - p.radius}
                        r={p.size}
                        fill={p.color}
                        opacity={0.2 + normalized * 0.65}
                      />
                    </motion.g>
                  ))}
              </svg>

              {/* Center Unmodified Metallic D Logo gradually illuminating as charge reaches 100% */}
              <div
                className="absolute flex h-[112px] w-[112px] items-center justify-center overflow-hidden rounded-2xl bg-[#0d111d] p-2 ring-1 transition-all duration-300 sm:h-[132px] sm:w-[132px]"
                style={{
                  opacity: 0.28 + normalized * 0.72,
                  borderColor: `rgba(200,210,223,${0.12 + normalized * 0.3})`,
                  boxShadow: chargeComplete
                    ? '0 0 48px -6px rgba(33,197,232,0.7), inset 0 0 24px rgba(200,210,223,0.16)'
                    : `0 0 ${Math.round(normalized * 36)}px -6px rgba(22,139,255,${0.2 + normalized * 0.45})`,
                  filter: `brightness(${0.72 + normalized * 0.32})`,
                }}
              >
                <img
                  src={BRAND.iconSrc}
                  alt="DEEP TECHNOLOGIES official D logo"
                  referrerPolicy="no-referrer"
                  className="h-full w-full rounded-xl object-contain"
                />
                {/* Soft platinum-silver specular reflection sweep at 100% */}
                {chargeComplete && !prefersReduced && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ x: '-140%', opacity: 0 }}
                    animate={{ x: '160%', opacity: [0, 0.55, 0] }}
                    transition={{ duration: 0.9, ease: EASE_OUT }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent"
                  />
                )}
              </div>
            </div>

            {/* Live charging telemetry readout (minimal, clean numeric counter) */}
            <motion.p
              initial={{ opacity: 0.65 }}
              animate={{ opacity: showWordmark ? 0 : 1 }}
              transition={{ duration: 0.35 }}
              className="mt-4 font-mono text-xs tracking-[0.26em] text-[#21C5E8] tabular-nums"
              aria-live="polite"
            >
              {progress < 100 ? `CHARGING · ${String(progress).padStart(2, '0')}%` : 'ONLINE · 100%'}
            </motion.p>

            {/* Wordmark Reveal */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={showWordmark ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.65, ease: EASE_OUT }}
              className="-mt-3 text-center"
            >
              <p className="font-display text-2xl font-bold tracking-[0.14em] text-white sm:text-4xl">
                DEEP <span className="font-medium text-[#C8D2DF]">TECHNOLOGIES</span>
              </p>
            </motion.div>

            {/* Tagline Reveal */}
            <motion.div
              initial={{ opacity: 0, letterSpacing: '0.38em', y: 6 }}
              animate={
                showTagline
                  ? { opacity: 1, letterSpacing: '0.24em', y: 0 }
                  : { opacity: 0, letterSpacing: '0.38em', y: 6 }
              }
              transition={{ duration: 0.65, ease: EASE_OUT }}
              className="mt-3.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] font-medium uppercase sm:gap-x-3.5 sm:text-xs"
            >
              {TAGLINE_WORDS.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className={word === '•' ? 'text-[#21C5E8]' : 'text-[#C8D2DF]/90'}
                >
                  {word}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Hairline bottom energy progress rail */}
          <div className="absolute inset-x-0 bottom-0 z-30 h-[2px] bg-[#C8D2DF]/10">
            <div
              className="h-full bg-gradient-to-r from-[#168BFF] via-[#21C5E8] to-[#C8D2DF] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
