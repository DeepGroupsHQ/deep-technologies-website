import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { soundEngine } from '../lib/soundEngine';

interface SoundContextValue {
  soundEnabled: boolean;
  toggleSound: (currentElapsedSec?: number) => void;
  playChargingSequence: (offsetSec?: number) => void;
  replaySound: () => void;
  stopSound: () => void;
  playTransition: () => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

export function SoundProvider({ children }: { children: ReactNode }) {
  // Always default to muted until the visitor explicitly enables sound after interaction.
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  useEffect(() => {
    const markInteracted = () => {
      setHasInteracted(true);
    };
    window.addEventListener('pointerdown', markInteracted, { once: true, passive: true });
    window.addEventListener('keydown', markInteracted, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', markInteracted);
      window.removeEventListener('keydown', markInteracted);
      soundEngine.stopAll();
    };
  }, []);

  const toggleSound = useCallback((currentElapsedSec = 0) => {
    setHasInteracted(true);
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        soundEngine.unlock();
        soundEngine.playChargingSequence(currentElapsedSec);
      } else {
        soundEngine.stopAll();
      }
      return next;
    });
  }, []);

  const playChargingSequence = useCallback(
    (offsetSec = 0) => {
      if (soundEnabled && hasInteracted) {
        soundEngine.playChargingSequence(offsetSec);
      }
    },
    [soundEnabled, hasInteracted]
  );

  const replaySound = useCallback(() => {
    setHasInteracted(true);
    setSoundEnabled(true);
    soundEngine.unlock();
    soundEngine.playChargingSequence(0);
  }, []);

  const stopSound = useCallback(() => {
    soundEngine.stopAll();
  }, []);

  const playTransition = useCallback(() => {
    if (soundEnabled && hasInteracted) {
      soundEngine.playTransition();
    } else {
      soundEngine.stopAll();
    }
  }, [soundEnabled, hasInteracted]);

  return (
    <SoundContext.Provider
      value={{
        soundEnabled,
        toggleSound,
        playChargingSequence,
        replaySound,
        stopSound,
        playTransition,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    throw new Error('useSound must be used inside SoundProvider');
  }
  return ctx;
}
