// Ambient Web Audio Context & Analyser Service
// Provides real-time frequency analysis and synthetic UI sound effects

class AmbientAudioManager {
  private static instance: AmbientAudioManager;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private frequencyDataArray: Uint8Array | null = null;
  private timeDomainDataArray: Uint8Array | null = null;
  private isAudioPlaying: boolean = false;
  private activeDecayTimeout: ReturnType<typeof setTimeout> | null = null;

  // Background Ambient Sound Generator
  private backgroundGain: GainNode | null = null;
  private backgroundFilter: BiquadFilterNode | null = null;
  private backgroundOscillators: OscillatorNode[] = [];
  private backgroundLfo: OscillatorNode | null = null;
  private backgroundLfoGain: GainNode | null = null;
  private isBackgroundPlaying: boolean = false;

  private constructor() {
    // Lazy initialized on first user interaction to comply with browser autoplay policies
  }

  public static getInstance(): AmbientAudioManager {
    if (!AmbientAudioManager.instance) {
      AmbientAudioManager.instance = new AmbientAudioManager();
    }
    return AmbientAudioManager.instance;
  }

  public initContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        // Create high-resolution AnalyserNode for crisp real-time waveform & spectrum
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256; // 128 frequency bins, 256 time-domain samples
        this.analyser.smoothingTimeConstant = 0.7;
        this.analyser.minDecibels = -90;
        this.analyser.maxDecibels = -10;

        // Create Master Gain Node
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);

        // Connect Analyser -> Master Gain -> Destination
        this.analyser.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.frequencyDataArray = new Uint8Array(this.analyser.frequencyBinCount);
        this.timeDomainDataArray = new Uint8Array(this.analyser.fftSize);
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      return this.ctx;
    } catch {
      return null;
    }
  }

  public getAnalyser(): AnalyserNode | null {
    if (!this.analyser) {
      this.initContext();
    }
    return this.analyser;
  }

  public getAudioContext(): AudioContext | null {
    return this.ctx;
  }

  public getLiveFrequencyData(): { data: Uint8Array; isLiveAudio: boolean; peakEnergy: number } {
    if (!this.analyser || !this.frequencyDataArray) {
      return { data: new Uint8Array(16), isLiveAudio: false, peakEnergy: 0 };
    }

    try {
      this.analyser.getByteFrequencyData(this.frequencyDataArray);
      let sum = 0;
      let maxVal = 0;
      for (let i = 0; i < this.frequencyDataArray.length; i++) {
        const val = this.frequencyDataArray[i];
        sum += val;
        if (val > maxVal) maxVal = val;
      }
      const avg = sum / (this.frequencyDataArray.length || 1);
      const isLive = avg > 2 || maxVal > 10 || this.isAudioPlaying || this.isBackgroundPlaying;

      return {
        data: this.frequencyDataArray,
        isLiveAudio: isLive,
        peakEnergy: maxVal / 255,
      };
    } catch {
      return { data: new Uint8Array(16), isLiveAudio: false, peakEnergy: 0 };
    }
  }

  /**
   * Real-time oscilloscope time-domain waveform data
   * Directly extracts the audio signal wave to visualize acoustic peaks and troughs
   */
  public getTimeDomainData(): {
    timeDomain: Uint8Array;
    rms: number;
    peak: number;
    isLiveAudio: boolean;
  } {
    if (!this.analyser || !this.timeDomainDataArray) {
      return {
        timeDomain: new Uint8Array(128).fill(128),
        rms: 0,
        peak: 0,
        isLiveAudio: false,
      };
    }

    try {
      this.analyser.getByteTimeDomainData(this.timeDomainDataArray);
      let sumSquares = 0;
      let maxDeviation = 0;

      for (let i = 0; i < this.timeDomainDataArray.length; i++) {
        const norm = (this.timeDomainDataArray[i] - 128) / 128; // -1.0 to 1.0
        sumSquares += norm * norm;
        const dev = Math.abs(norm);
        if (dev > maxDeviation) maxDeviation = dev;
      }

      const rms = Math.sqrt(sumSquares / this.timeDomainDataArray.length);
      const isLive = maxDeviation > 0.02 || rms > 0.01 || this.isAudioPlaying || this.isBackgroundPlaying;

      return {
        timeDomain: this.timeDomainDataArray,
        rms,
        peak: maxDeviation,
        isLiveAudio: isLive,
      };
    } catch {
      return {
        timeDomain: new Uint8Array(128).fill(128),
        rms: 0,
        peak: 0,
        isLiveAudio: false,
      };
    }
  }

  /**
   * Start or toggle warm continuous background ambient soundscape
   * Calibrated with gentle harmonics (110Hz, 164Hz, 220Hz) through a warm low-pass filter
   */
  public startBackgroundSound(volume: number, isMuted: boolean): void {
    if (this.isBackgroundPlaying) {
      this.updateBackgroundVolume(volume, isMuted);
      return;
    }

    try {
      const ctx = this.initContext();
      if (!ctx || !this.analyser) return;

      const now = ctx.currentTime;
      const targetGain = isMuted ? 0.0001 : Math.max(0.0001, Math.min(1, volume) * 0.14);

      // Low-pass warm acoustic filter to eliminate harshness
      this.backgroundFilter = ctx.createBiquadFilter();
      this.backgroundFilter.type = 'lowpass';
      this.backgroundFilter.frequency.setValueAtTime(380, now);
      this.backgroundFilter.Q.setValueAtTime(0.8, now);

      // Master background gain
      this.backgroundGain = ctx.createGain();
      this.backgroundGain.gain.setValueAtTime(0.0001, now);
      this.backgroundGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, targetGain), now + 0.5);

      // LFO for organic breathing pulsation
      this.backgroundLfo = ctx.createOscillator();
      this.backgroundLfo.type = 'sine';
      this.backgroundLfo.frequency.setValueAtTime(0.18, now);

      this.backgroundLfoGain = ctx.createGain();
      this.backgroundLfoGain.gain.setValueAtTime(targetGain * 0.18, now);
      this.backgroundLfo.connect(this.backgroundLfoGain);

      // Harmonic oscillators for peaceful background drone
      const freqs = [110, 164.81, 220]; // A2, E3, A3 warm triad
      this.backgroundOscillators = [];

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'sine' : idx === 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);

        const oscGain = ctx.createGain();
        oscGain.gain.setValueAtTime(1.0 / (idx + 1.2), now);

        osc.connect(oscGain);
        oscGain.connect(this.backgroundFilter!);

        osc.start(now);
        this.backgroundOscillators.push(osc);
      });

      this.backgroundFilter.connect(this.backgroundGain);
      this.backgroundGain.connect(this.analyser);

      this.backgroundLfo.start(now);
      this.isBackgroundPlaying = true;
    } catch {
      // Audio playback failsafe
    }
  }

  /**
   * Dynamically react to playback volume changes in real-time
   */
  public updateBackgroundVolume(volume: number, isMuted: boolean): void {
    if (!this.backgroundGain || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const targetGain = isMuted || volume <= 0 ? 0.0001 : Math.max(0.0001, Math.min(1, volume) * 0.14);
      this.backgroundGain.gain.cancelScheduledValues(now);
      this.backgroundGain.gain.setValueAtTime(this.backgroundGain.gain.value, now);
      this.backgroundGain.gain.exponentialRampToValueAtTime(targetGain, now + 0.08);

      if (this.backgroundLfoGain) {
        this.backgroundLfoGain.gain.cancelScheduledValues(now);
        this.backgroundLfoGain.gain.setValueAtTime(targetGain * 0.18, now);
      }
    } catch {
      // Gain ramp failsafe
    }
  }

  public stopBackgroundSound(): void {
    if (!this.isBackgroundPlaying) return;
    try {
      if (this.ctx && this.backgroundGain) {
        const now = this.ctx.currentTime;
        this.backgroundGain.gain.cancelScheduledValues(now);
        this.backgroundGain.gain.setValueAtTime(this.backgroundGain.gain.value, now);
        this.backgroundGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

        setTimeout(() => {
          this.backgroundOscillators.forEach((osc) => {
            try {
              osc.stop();
              osc.disconnect();
            } catch {}
          });
          this.backgroundOscillators = [];
          if (this.backgroundLfo) {
            try {
              this.backgroundLfo.stop();
              this.backgroundLfo.disconnect();
            } catch {}
            this.backgroundLfo = null;
          }
          this.isBackgroundPlaying = false;
        }, 300);
      } else {
        this.isBackgroundPlaying = false;
      }
    } catch {
      this.isBackgroundPlaying = false;
    }
  }

  public isBackgroundSoundActive(): boolean {
    return this.isBackgroundPlaying;
  }

  public playSound(
    type: 'click' | 'chime' | 'refresh' | 'pulse',
    ambientVolume: number,
    isAmbientMuted: boolean,
    isDarkMode: boolean
  ) {
    if (isAmbientMuted || ambientVolume <= 0) return;

    try {
      const ctx = this.initContext();
      if (!ctx || !this.analyser) return;

      this.isAudioPlaying = true;
      if (this.activeDecayTimeout) clearTimeout(this.activeDecayTimeout);

      const now = ctx.currentTime;
      const freqMultiplier = isDarkMode ? 0.85 : 1.2;
      const attackTime = 0.006;

      if (type === 'click') {
        const duration = 0.08;
        const peakGain = Math.max(0.0001, ambientVolume * (isDarkMode ? 0.16 : 0.12));

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = isDarkMode ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(520 * freqMultiplier, now);
        osc.frequency.exponentialRampToValueAtTime(260 * freqMultiplier, now + duration);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(peakGain, now + attackTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(this.analyser);

        osc.start(now);
        osc.stop(now + duration);

        this.activeDecayTimeout = setTimeout(() => {
          this.isAudioPlaying = false;
        }, (duration + 0.15) * 1000);
      } else if (type === 'chime') {
        const duration = 0.45;
        const peakGain = Math.max(0.0001, ambientVolume * (isDarkMode ? 0.22 : 0.15));

        // Create harmonic pair for richer chime texture
        const chordFrequencies = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
        
        chordFrequencies.forEach((baseFreq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const noteStart = now + index * 0.05;
          const noteDuration = duration - index * 0.04;

          osc.type = index % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(baseFreq * freqMultiplier, noteStart);

          gain.gain.setValueAtTime(0.0001, noteStart);
          gain.gain.exponentialRampToValueAtTime(peakGain / (index + 1), noteStart + attackTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + noteDuration);

          osc.connect(gain);
          gain.connect(this.analyser!);

          osc.start(noteStart);
          osc.stop(noteStart + noteDuration);
        });

        this.activeDecayTimeout = setTimeout(() => {
          this.isAudioPlaying = false;
        }, (duration + 0.2) * 1000);
      } else if (type === 'pulse') {
        const duration = 0.25;
        const peakGain = Math.max(0.0001, ambientVolume * (isDarkMode ? 0.2 : 0.14));

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(440 * freqMultiplier, now);
        osc.frequency.exponentialRampToValueAtTime(880 * freqMultiplier, now + duration * 0.5);
        osc.frequency.exponentialRampToValueAtTime(660 * freqMultiplier, now + duration);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(peakGain, now + attackTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(this.analyser);

        osc.start(now);
        osc.stop(now + duration);

        this.activeDecayTimeout = setTimeout(() => {
          this.isAudioPlaying = false;
        }, (duration + 0.15) * 1000);
      } else {
        // Refresh sound: sweep with resonance
        const duration = 0.28;
        const peakGain = Math.max(0.0001, ambientVolume * (isDarkMode ? 0.2 : 0.14));

        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        const gain2 = ctx.createGain();

        osc1.type = 'triangle';
        osc2.type = 'sine';

        osc1.frequency.setValueAtTime(320 * freqMultiplier, now);
        osc1.frequency.exponentialRampToValueAtTime(680 * freqMultiplier, now + duration);

        osc2.frequency.setValueAtTime(640 * freqMultiplier, now);
        osc2.frequency.exponentialRampToValueAtTime(1020 * freqMultiplier, now + duration);

        gain1.gain.setValueAtTime(0.0001, now);
        gain1.gain.exponentialRampToValueAtTime(peakGain * 0.7, now + attackTime);
        gain1.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        gain2.gain.setValueAtTime(0.0001, now);
        gain2.gain.exponentialRampToValueAtTime(peakGain * 0.4, now + attackTime * 1.5);
        gain2.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc1.connect(gain1);
        osc2.connect(gain2);
        gain1.connect(this.analyser);
        gain2.connect(this.analyser);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + duration);
        osc2.stop(now + duration);

        this.activeDecayTimeout = setTimeout(() => {
          this.isAudioPlaying = false;
        }, (duration + 0.15) * 1000);
      }
    } catch {
      // Audio playback failsafe
    }
  }
}

export const ambientAudio = AmbientAudioManager.getInstance();
