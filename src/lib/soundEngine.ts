// Cinematic procedural Web Audio synthesizer for the DEEP TECHNOLOGIES
// electric-energy charging animation (~5.6s synchronized sequence).
// Never forces autoplay — audio only plays after explicit user interaction.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: AudioNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeStoppers: Array<() => void> = [];
  private activeTimeouts: number[] = [];

  private ensureContext(): { ctx: AudioContext; bus: AudioNode } | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master safety compressor/limiter to avoid sudden harsh peaks on desktop or mobile
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.008, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.72, this.ctx.currentTime);

      compressor.connect(master);
      master.connect(this.ctx.destination);
      this.masterGain = compressor;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.masterGain ? { ctx: this.ctx, bus: this.masterGain } : null;
  }

  public unlock() {
    this.ensureContext();
  }

  public stopAll() {
    for (const id of this.activeTimeouts) {
      window.clearTimeout(id);
    }
    this.activeTimeouts = [];

    for (const stopper of this.activeStoppers) {
      try {
        stopper();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeStoppers = [];

    for (const node of this.activeNodes) {
      try {
        node.disconnect();
      } catch {
        // Ignore disconnected nodes
      }
    }
    this.activeNodes = [];
  }

  private track(node: AudioNode & { stop?: (when?: number) => void }) {
    this.activeNodes.push(node);
    if (typeof node.stop === 'function') {
      this.activeStoppers.push(() => {
        try {
          node.stop?.();
        } catch {
          // Ignore already stopped
        }
      });
    }
  }

  // Synchronized 5.6-second cinematic electric charging sequence.
  // Accepts offsetSec so toggling Sound On mid-animation locks cleanly to current progress.
  public playChargingSequence(offsetSec = 0) {
    this.stopAll();
    const audio = this.ensureContext();
    if (!audio) return;

    const { ctx, bus } = audio;
    const now = ctx.currentTime;
    const clampedOffset = Math.max(0, Math.min(4.8, offsetSec));
    const chargeEnd = 3.25; // Matches CHARGE_DURATION_MS / PULSE_AT_MS in IntroOverlay
    const t = (absSec: number) => now + Math.max(0, absSec - clampedOffset);

    // Master envelope for the entire sequence (clean fade in & smooth tail fade)
    const seqGain = ctx.createGain();
    seqGain.gain.setValueAtTime(0.0001, now);
    seqGain.gain.linearRampToValueAtTime(0.95, now + 0.08);
    seqGain.gain.setValueAtTime(0.95, t(5.1));
    seqGain.gain.exponentialRampToValueAtTime(0.0001, t(5.65));
    seqGain.connect(bus);
    this.track(seqGain);

    // ------------------------------------------------------------------
    // 1. Deep subtle futuristic electronic power-up hum (0.0s -> 3.3s)
    // ------------------------------------------------------------------
    if (clampedOffset < chargeEnd) {
      const humFilter = ctx.createBiquadFilter();
      humFilter.type = 'lowpass';
      humFilter.Q.setValueAtTime(2.2, now);
      humFilter.frequency.setValueAtTime(140 + (clampedOffset / chargeEnd) * 320, now);
      humFilter.frequency.exponentialRampToValueAtTime(560, t(chargeEnd));

      const humGain = ctx.createGain();
      humGain.gain.setValueAtTime(0.0001, now);
      humGain.gain.exponentialRampToValueAtTime(0.16, t(Math.max(clampedOffset + 0.12, 0.45)));
      humGain.gain.exponentialRampToValueAtTime(0.24, t(chargeEnd - 0.05));
      humGain.gain.exponentialRampToValueAtTime(0.0001, t(chargeEnd + 0.2));

      humFilter.connect(humGain);
      humGain.connect(seqGain);
      this.track(humFilter);
      this.track(humGain);

      const subOsc = ctx.createOscillator();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(48 + (clampedOffset / chargeEnd) * 24, now);
      subOsc.frequency.exponentialRampToValueAtTime(73.42, t(chargeEnd)); // D2
      subOsc.connect(humFilter);
      subOsc.start(now);
      subOsc.stop(t(chargeEnd + 0.25));
      this.track(subOsc);

      const fifthOsc = ctx.createOscillator();
      fifthOsc.type = 'triangle';
      fifthOsc.frequency.setValueAtTime(98 + (clampedOffset / chargeEnd) * 48, now);
      fifthOsc.frequency.exponentialRampToValueAtTime(146.83, t(chargeEnd)); // D3
      fifthOsc.connect(humFilter);
      fifthOsc.start(now);
      fifthOsc.stop(t(chargeEnd + 0.25));
      this.track(fifthOsc);
    }

    // ------------------------------------------------------------------
    // 2. Smooth digital activation sound when ring appears (0.08s -> 0.72s)
    // ------------------------------------------------------------------
    if (clampedOffset < 0.4) {
      const actStart = t(0.08);
      const actOsc = ctx.createOscillator();
      const actGain = ctx.createGain();
      actOsc.type = 'sine';
      actOsc.frequency.setValueAtTime(523.25, actStart);
      actOsc.frequency.exponentialRampToValueAtTime(880, actStart + 0.14);

      actGain.gain.setValueAtTime(0.0001, actStart);
      actGain.gain.exponentialRampToValueAtTime(0.085, actStart + 0.03);
      actGain.gain.exponentialRampToValueAtTime(0.0001, actStart + 0.52);

      actOsc.connect(actGain);
      actGain.connect(seqGain);
      actOsc.start(actStart);
      actOsc.stop(actStart + 0.56);
      this.track(actOsc);
      this.track(actGain);
    }

    // ------------------------------------------------------------------
    // 3. Layered rising sci-fi charging tones + subtle energy pulse (0.2s -> 3.25s)
    // ------------------------------------------------------------------
    if (clampedOffset < chargeEnd) {
      const riseStart = t(Math.max(0.2, clampedOffset));
      const frac = Math.min(1, clampedOffset / chargeEnd);

      const riseFilter = ctx.createBiquadFilter();
      riseFilter.type = 'bandpass';
      riseFilter.Q.setValueAtTime(3.0, riseStart);
      riseFilter.frequency.setValueAtTime(240 + frac * 1950, riseStart);
      riseFilter.frequency.exponentialRampToValueAtTime(2450, t(chargeEnd));

      const riseGain = ctx.createGain();
      riseGain.gain.setValueAtTime(0.0001, riseStart);
      riseGain.gain.linearRampToValueAtTime(0.045 + frac * 0.08, riseStart + 0.18);
      riseGain.gain.exponentialRampToValueAtTime(0.14, t(chargeEnd - 0.04));
      riseGain.gain.exponentialRampToValueAtTime(0.0001, t(chargeEnd + 0.12));

      // Gentle LFO energy shimmer accelerating as ring fills
      const lfo = ctx.createOscillator();
      const lfoDepth = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(3.2 + frac * 10, riseStart);
      lfo.frequency.exponentialRampToValueAtTime(14, t(chargeEnd));
      lfoDepth.gain.setValueAtTime(0.025, riseStart);
      lfo.connect(lfoDepth);
      lfoDepth.connect(riseGain.gain);
      lfo.start(riseStart);
      lfo.stop(t(chargeEnd + 0.15));
      this.track(lfo);
      this.track(lfoDepth);

      riseFilter.connect(riseGain);
      riseGain.connect(seqGain);
      this.track(riseFilter);
      this.track(riseGain);

      const oscA = ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscA.frequency.setValueAtTime(146.83 + frac * 380, riseStart);
      oscA.frequency.exponentialRampToValueAtTime(587.33, t(chargeEnd)); // D5
      oscA.connect(riseFilter);
      oscA.start(riseStart);
      oscA.stop(t(chargeEnd + 0.15));
      this.track(oscA);

      const oscB = ctx.createOscillator();
      oscB.type = 'triangle';
      oscB.frequency.setValueAtTime(220 + frac * 540, riseStart);
      oscB.frequency.exponentialRampToValueAtTime(880, t(chargeEnd)); // A5
      oscB.connect(riseFilter);
      oscB.start(riseStart);
      oscB.stop(t(chargeEnd + 0.15));
      this.track(oscB);
    }

    // ------------------------------------------------------------------
    // 4. Subtle electric crackling sparks accelerating toward 100%
    // ------------------------------------------------------------------
    if (clampedOffset < chargeEnd - 0.15) {
      const sparkDur = Math.max(0.15, chargeEnd - clampedOffset);
      const bufferSize = Math.floor(ctx.sampleRate * sparkDur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i += 1) {
        const progress = (clampedOffset + i / ctx.sampleRate) / chargeEnd;
        const density = 0.0004 + progress * progress * 0.0032;
        if (Math.random() < density) {
          const burstLen = Math.min(bufferSize - i, 18 + Math.floor(Math.random() * 55));
          const amp = (0.28 + Math.random() * 0.45) * (0.4 + progress * 0.6);
          for (let j = 0; j < burstLen; j += 1) {
            data[i + j] = (Math.random() * 2 - 1) * amp * (1 - j / burstLen);
          }
          i += burstLen;
        }
      }

      const crackle = ctx.createBufferSource();
      crackle.buffer = buffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(3200, now);
      hp.Q.setValueAtTime(1.8, now);

      const crackleGain = ctx.createGain();
      crackleGain.gain.setValueAtTime(0.055, now);

      crackle.connect(hp);
      hp.connect(crackleGain);
      crackleGain.connect(seqGain);
      crackle.start(now);
      crackle.stop(t(chargeEnd));
      this.track(crackle);
      this.track(hp);
      this.track(crackleGain);
    }

    // ------------------------------------------------------------------
    // 5. At 100% (3.25s): Clean electric energy pulse + sweep
    // ------------------------------------------------------------------
    if (clampedOffset < 3.9) {
      const pulseAt = t(chargeEnd);

      // Clean descending high-energy sweep burst
      const sweepLen = 0.72;
      const sweepBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * sweepLen), ctx.sampleRate);
      const sd = sweepBuf.getChannelData(0);
      for (let i = 0; i < sd.length; i += 1) {
        sd[i] = Math.random() * 2 - 1;
      }
      const sweepNoise = ctx.createBufferSource();
      sweepNoise.buffer = sweepBuf;

      const sweepFilter = ctx.createBiquadFilter();
      sweepFilter.type = 'bandpass';
      sweepFilter.Q.setValueAtTime(2.0, pulseAt);
      sweepFilter.frequency.setValueAtTime(3600, pulseAt);
      sweepFilter.frequency.exponentialRampToValueAtTime(260, pulseAt + sweepLen);

      const sweepGain = ctx.createGain();
      sweepGain.gain.setValueAtTime(0.0001, pulseAt);
      sweepGain.gain.exponentialRampToValueAtTime(0.14, pulseAt + 0.025);
      sweepGain.gain.exponentialRampToValueAtTime(0.0001, pulseAt + sweepLen);

      sweepNoise.connect(sweepFilter);
      sweepFilter.connect(sweepGain);
      sweepGain.connect(seqGain);
      sweepNoise.start(pulseAt);
      sweepNoise.stop(pulseAt + sweepLen + 0.04);
      this.track(sweepNoise);
      this.track(sweepFilter);
      this.track(sweepGain);

      // Crisp arc release ping
      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(1174.66, pulseAt);
      ping.frequency.exponentialRampToValueAtTime(587.33, pulseAt + 0.28);
      pingGain.gain.setValueAtTime(0.0001, pulseAt);
      pingGain.gain.exponentialRampToValueAtTime(0.09, pulseAt + 0.015);
      pingGain.gain.exponentialRampToValueAtTime(0.0001, pulseAt + 0.36);
      ping.connect(pingGain);
      pingGain.connect(seqGain);
      ping.start(pulseAt);
      ping.stop(pulseAt + 0.4);
      this.track(ping);
      this.track(pingGain);
    }

    // ------------------------------------------------------------------
    // 6. Cinematic bass impact (3.28s) + digital confirmation chime (3.55s)
    // ------------------------------------------------------------------
    if (clampedOffset < 4.5) {
      const impactAt = t(chargeEnd + 0.03);
      const bass = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(122, impactAt);
      bass.frequency.exponentialRampToValueAtTime(42, impactAt + 0.55);

      bassGain.gain.setValueAtTime(0.0001, impactAt);
      bassGain.gain.exponentialRampToValueAtTime(0.28, impactAt + 0.018);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, impactAt + 1.05);

      bass.connect(bassGain);
      bassGain.connect(seqGain);
      bass.start(impactAt);
      bass.stop(impactAt + 1.1);
      this.track(bass);
      this.track(bassGain);
    }

    if (clampedOffset < 5.0) {
      const chimeBase = t(3.55); // Matches WORDMARK_AT_MS
      const chord = [
        { freq: 587.33, delay: 0, gainVal: 0.068, dur: 1.45 }, // D5
        { freq: 880.0, delay: 0.09, gainVal: 0.056, dur: 1.55 }, // A5
        { freq: 1318.51, delay: 0.19, gainVal: 0.044, dur: 1.65 }, // E6
      ];

      chord.forEach(({ freq, delay, gainVal, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = chimeBase + delay;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

        osc.connect(gain);
        gain.connect(seqGain);
        osc.start(start);
        osc.stop(start + dur + 0.05);
        this.track(osc);
        this.track(gain);
      });
    }

    // Auto-cleanup references once sequence finishes
    const remainingMs = Math.max(200, (5.75 - clampedOffset) * 1000);
    const cleanupId = window.setTimeout(() => {
      this.stopAll();
    }, remainingMs);
    this.activeTimeouts.push(cleanupId);
  }

  // Soft exit fade cue on Skip Intro
  public playTransition() {
    this.stopAll();
    const audio = this.ensureContext();
    if (!audio) return;

    const { ctx, bus } = audio;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.18);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.26);
  }
}

export const soundEngine = new SoundEngine();
