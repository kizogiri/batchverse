import { AmbienceModeId } from '@/src/types/classroom';

/**
 * 100% Procedural Web Audio API classroom ambience synthesizer.
 * Zero external MP3/OGG files (no network 404s, works fully offline in PWA).
 * Supports smooth gain fade-in/out and graceful teardown.
 */
class ClassroomAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeSources: AudioScheduledSourceNode[] = [];
  private timers: number[] = [];
  private currentMode: AmbienceModeId = 'off';
  private volume = 0.55;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Browser blocked autoplay until next gesture
      });
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number, kind: 'pink' | 'brown'): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch += 1) {
      const data = buffer.getChannelData(ch);
      if (kind === 'brown') {
        let last = 0;
        for (let i = 0; i < length; i += 1) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.024 * white) / 1.024;
          data[i] = Math.max(-1, Math.min(1, last * 2.8));
        }
      } else {
        // Paul Kellet pink noise approximation
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        let b3 = 0;
        let b4 = 0;
        let b5 = 0;
        let b6 = 0;
        for (let i = 0; i < length; i += 1) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.153852;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          const out = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
          b6 = white * 0.115926;
          data[i] = Math.max(-1, Math.min(1, out));
        }
      }
    }
    return buffer;
  }

  private clearActiveGraph() {
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers = [];

    this.activeSources.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Already stopped
      }
      try {
        src.disconnect();
      } catch {
        // Ignore
      }
    });
    this.activeSources = [];

    this.activeNodes.forEach((node) => {
      try {
        node.disconnect();
      } catch {
        // Ignore
      }
    });
    this.activeNodes = [];
  }

  public getMode(): AmbienceModeId {
    return this.currentMode;
  }

  public setVolume(nextVol: number) {
    this.volume = Math.max(0.05, Math.min(1, nextVol));
    if (this.ctx && this.masterGain && this.currentMode !== 'off') {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.volume * 0.34, now, 0.12);
    }
  }

  public setMode(mode: AmbienceModeId) {
    if (mode === this.currentMode) return;
    this.currentMode = mode;

    if (mode === 'off') {
      this.stopSmoothly();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.clearActiveGraph();

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume * 0.34, now + 0.75);

    if (mode === 'rain') {
      this.startRainGraph(ctx, this.masterGain);
    } else if (mode === 'chalk') {
      this.startChalkStudyGraph(ctx, this.masterGain);
    } else if (mode === 'campus') {
      this.startCampusPadGraph(ctx, this.masterGain);
    }
  }

  private startRainGraph(ctx: AudioContext, dest: GainNode) {
    // Layer 1: Steady rain sheet outside glass (band-limited pink noise)
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.createNoiseBuffer(ctx, 4.0, 'pink');
    rainSrc.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1150;
    rainFilter.Q.value = 0.55;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.65;

    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(dest);
    rainSrc.start();

    // Layer 2: Soft low-frequency window-pane rain rumble (brown noise)
    const rumbleSrc = ctx.createBufferSource();
    rumbleSrc.buffer = this.createNoiseBuffer(ctx, 4.5, 'brown');
    rumbleSrc.loop = true;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 260;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.55;

    rumbleSrc.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(dest);
    rumbleSrc.start();

    // Subtle slow intensity swell (passing shower)
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.08;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.12;
    lfo.connect(lfoDepth);
    lfoDepth.connect(rainGain.gain);
    lfo.start();

    this.activeSources.push(rainSrc, rumbleSrc, lfo);
    this.activeNodes.push(rainFilter, rainGain, rumbleFilter, rumbleGain, lfoDepth);

    // Layer 3: Gentle periodic glass raindrop taps
    const scheduleDroplet = () => {
      if (this.currentMode !== 'rain' || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const baseFreq = 950 + Math.random() * 1450;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.32, t + 0.045);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.028 + Math.random() * 0.025, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.07);

      const nextMs = 260 + Math.random() * 980;
      const tid = window.setTimeout(scheduleDroplet, nextMs);
      this.timers.push(tid);
    };
    const initialTid = window.setTimeout(scheduleDroplet, 450);
    this.timers.push(initialTid);
  }

  private startChalkStudyGraph(ctx: AudioContext, dest: GainNode) {
    // Layer 1: Warm quiet classroom air tone
    const roomSrc = ctx.createBufferSource();
    roomSrc.buffer = this.createNoiseBuffer(ctx, 4.0, 'brown');
    roomSrc.loop = true;

    const roomFilter = ctx.createBiquadFilter();
    roomFilter.type = 'lowpass';
    roomFilter.frequency.value = 210;

    const roomGain = ctx.createGain();
    roomGain.gain.value = 0.28;

    roomSrc.connect(roomFilter);
    roomFilter.connect(roomGain);
    roomGain.connect(dest);
    roomSrc.start();

    this.activeSources.push(roomSrc);
    this.activeNodes.push(roomFilter, roomGain);

    // Pre-generate short noise buffer for chalk friction strokes
    const chalkNoise = this.createNoiseBuffer(ctx, 1.2, 'pink');

    const scheduleChalkStroke = () => {
      if (this.currentMode !== 'chalk' || !this.ctx || !this.masterGain) return;
      const strokeCount = 2 + Math.floor(Math.random() * 4);
      let offset = 0;

      for (let i = 0; i < strokeCount; i += 1) {
        const startT = this.ctx.currentTime + offset;
        const duration = 0.14 + Math.random() * 0.24;

        const src = this.ctx.createBufferSource();
        src.buffer = chalkNoise;

        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2200 + Math.random() * 1100, startT);
        bp.frequency.linearRampToValueAtTime(1750 + Math.random() * 900, startT + duration);
        bp.Q.value = 4.2;

        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, startT);
        env.gain.linearRampToValueAtTime(0.16 + Math.random() * 0.08, startT + 0.03);
        env.gain.setValueAtTime(0.14, startT + duration * 0.65);
        env.gain.exponentialRampToValueAtTime(0.0001, startT + duration);

        src.connect(bp);
        bp.connect(env);
        env.connect(this.masterGain);
        src.start(startT, Math.random() * 0.4, duration + 0.02);

        offset += duration + 0.07 + Math.random() * 0.14;
      }

      const nextMs = (offset + 1.8 + Math.random() * 3.2) * 1000;
      const tid = window.setTimeout(scheduleChalkStroke, nextMs);
      this.timers.push(tid);
    };

    const initialTid = window.setTimeout(scheduleChalkStroke, 600);
    this.timers.push(initialTid);
  }

  private startCampusPadGraph(ctx: AudioContext, dest: GainNode) {
    // Gentle nostalgic warm major-9th harmonic drone (C3, G3, D4, E4) with slow breathing filter
    const frequencies = [130.81, 196.0, 293.66, 329.63];

    const lpFilter = ctx.createBiquadFilter();
    lpFilter.type = 'lowpass';
    lpFilter.frequency.value = 540;
    lpFilter.Q.value = 0.7;

    const padGain = ctx.createGain();
    padGain.gain.value = 0.22;

    lpFilter.connect(padGain);
    padGain.connect(dest);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(lpFilter.frequency);
    lfo.start();

    this.activeSources.push(lfo);
    this.activeNodes.push(lpFilter, padGain, lfoGain);

    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 3.5;

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = idx === 0 ? 0.34 : 0.2;

      osc.connect(voiceGain);
      voiceGain.connect(lpFilter);
      osc.start();

      this.activeSources.push(osc);
      this.activeNodes.push(voiceGain);
    });

    // Subtle soft distant bell note every few seconds
    const chimeNotes = [523.25, 587.33, 659.25, 783.99, 987.77];
    const scheduleChime = () => {
      if (this.currentMode !== 'campus' || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const note = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];

      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, t);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.06, t + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);

      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 2.7);

      const nextMs = 3400 + Math.random() * 4400;
      const tid = window.setTimeout(scheduleChime, nextMs);
      this.timers.push(tid);
    };

    const initialTid = window.setTimeout(scheduleChime, 1100);
    this.timers.push(initialTid);
  }

  private stopSmoothly() {
    if (!this.ctx || !this.masterGain) {
      this.clearActiveGraph();
      return;
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);

    const stopTid = window.setTimeout(() => {
      if (this.currentMode === 'off') {
        this.clearActiveGraph();
      }
    }, 360);
    this.timers.push(stopTid);
  }

  public dispose() {
    this.currentMode = 'off';
    this.clearActiveGraph();
    if (this.ctx) {
      void this.ctx.close().catch(() => {
        // Ignore
      });
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const classroomAudio = new ClassroomAudioEngine();
