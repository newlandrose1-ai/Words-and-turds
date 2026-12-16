// Custom Web Audio API Cartoon Sound Synthesizer for "My Second Asshole"
// Zero external asset dependencies - 100% reliable and instantaneous!

export interface AudioEffectVisualizerSnapshot {
  strainIntensity: number;
  fartIntensity: number;
  combinedIntensity: number;
  strainBands: Float32Array;
  fartBands: Float32Array;
}

export type AmbienceContext = 'mall' | 'foodcourt' | 'toilet';

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  private strainBus: GainNode | null = null;
  private strainAnalyser: AnalyserNode | null = null;
  private strainTimeData: Uint8Array<ArrayBuffer> | null = null;
  private strainFreqData: Uint8Array<ArrayBuffer> | null = null;

  private fartBus: GainNode | null = null;
  private fartAnalyser: AnalyserNode | null = null;
  private fartTimeData: Uint8Array<ArrayBuffer> | null = null;
  private fartFreqData: Uint8Array<ArrayBuffer> | null = null;

  // Multi-layer Mall / Supermarket / Food Court / Public Toilet Ambience
  private ambienceStarted: boolean = false;
  private ambienceContext: AmbienceContext = 'mall';
  private ambienceMaster: GainNode | null = null;
  private mallBus: GainNode | null = null;
  private toiletBus: GainNode | null = null;
  private ambienceNodes: AudioNode[] = [];
  private ambienceSources: Array<AudioBufferSourceNode | OscillatorNode> = [];
  private ambienceTimer: number | null = null;
  private lastFlushAmbienceAt: number = 0;
  private lastEventKind: string = '';

  private readonly strainBandsOut = new Float32Array(16);
  private readonly fartBandsOut = new Float32Array(16);
  private readonly snapshot: AudioEffectVisualizerSnapshot = {
    strainIntensity: 0,
    fartIntensity: 0,
    combinedIntensity: 0,
    strainBands: this.strainBandsOut,
    fartBands: this.fartBandsOut
  };

  private setupAnalysisBus(ctx: AudioContext): {
    bus: GainNode;
    analyser: AnalyserNode;
    timeData: Uint8Array<ArrayBuffer>;
    freqData: Uint8Array<ArrayBuffer>;
  } {
    const bus = ctx.createGain();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.72;
    bus.connect(analyser);
    analyser.connect(ctx.destination);
    const binCount = analyser.frequencyBinCount;
    return {
      bus,
      analyser,
      timeData: new Uint8Array(new ArrayBuffer(analyser.fftSize)),
      freqData: new Uint8Array(new ArrayBuffer(binCount))
    };
  }

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        if (this.enabled && !this.ambienceStarted) {
          this.startAmbience();
        }
      }).catch(() => {});
    }
    if (this.ctx && !this.strainAnalyser) {
      const strain = this.setupAnalysisBus(this.ctx);
      this.strainBus = strain.bus;
      this.strainAnalyser = strain.analyser;
      this.strainTimeData = strain.timeData;
      this.strainFreqData = strain.freqData;

      const fart = this.setupAnalysisBus(this.ctx);
      this.fartBus = fart.bus;
      this.fartAnalyser = fart.analyser;
      this.fartTimeData = fart.timeData;
      this.fartFreqData = fart.freqData;
    }
    if (this.ctx && this.ctx.state === 'running' && !this.ambienceStarted) {
      this.startAmbience();
    }
    return this.ctx;
  }

  public setEnabled(next: boolean) {
    this.enabled = next;
    if (!next) {
      this.stopAmbience();
    } else {
      this.unlockAndStartAmbience();
    }
  }

  public unlockAndStartAmbience() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (this.enabled && !this.ambienceStarted) {
          this.startAmbience();
        }
      }).catch(() => {});
    } else if (!this.ambienceStarted) {
      this.startAmbience();
    }
  }

  public setAmbienceContext(nextContext: AmbienceContext) {
    this.ambienceContext = nextContext;
    if (!this.ctx || !this.mallBus || !this.toiletBus || !this.enabled) return;
    const now = this.ctx.currentTime;
    const mallGain = nextContext === 'foodcourt' ? 1.15 : nextContext === 'toilet' ? 0.58 : 0.95;
    const toiletGain = nextContext === 'toilet' ? 1.18 : nextContext === 'foodcourt' ? 0.55 : 0.85;
    this.mallBus.gain.setTargetAtTime(mallGain, now, 0.45);
    this.toiletBus.gain.setTargetAtTime(toiletGain, now, 0.45);
  }

  private duckAmbience(duckDurationSec: number = 0.42) {
    if (!this.ctx || !this.ambienceMaster || !this.ambienceStarted || !this.enabled) return;
    const now = this.ctx.currentTime;
    try {
      this.ambienceMaster.gain.cancelScheduledValues(now);
      this.ambienceMaster.gain.setTargetAtTime(0.042, now, 0.03);
      this.ambienceMaster.gain.setTargetAtTime(0.095, now + duckDurationSec, 0.25);
    } catch {
      // ignore scheduling edge cases
    }
  }

  // Tactile button click
  playClick() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  }

  // Straining push sound (comic low groan/pulse)
  playStrain(intensity: number = 0.5, volumeScale: number = 1.0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    subOsc.type = 'sine';

    const clampedIntensity = Math.max(0, Math.min(1, intensity));
    const baseFreq = 70 + clampedIntensity * 35;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.linearRampToValueAtTime(baseFreq + (Math.random() * 20 - 10), now + 0.08);

    subOsc.frequency.setValueAtTime(baseFreq * 0.5, now);

    const peakGain = (0.1 + clampedIntensity * 0.1) * Math.max(0.1, volumeScale);
    gain.gain.setValueAtTime(peakGain, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    // Subtle low-pass filter to make it squishy rather than harsh
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320 + clampedIntensity * 200, now);

    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(gain);
    gain.connect(this.strainBus ?? ctx.destination);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + 0.13);
    subOsc.stop(now + 0.13);
  }

  // Cute squishy emergence squeak
  playSqueak(pitch: number = 1.0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    const startFreq = 300 * pitch;
    const endFreq = 650 * pitch;

    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 0.8, now + 0.15);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  // High tension warning tick
  playTensionWarning() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.04);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  // Quality Tier Up Sparkle Chime (Plays on advancing quality level)
  playQualityTierUp(tierLevel: number = 1) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const baseFreqs = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
    const baseFreq = baseFreqs[Math.min(tierLevel, baseFreqs.length - 1)];

    [0, 1, 2].forEach((idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const time = now + idx * 0.055;
      const freq = baseFreq * (1 + idx * 0.25);

      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.05, time + 0.18);

      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.12, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 0.24);
    });
  }

  private lastHoverChoirAt: number = 0;

  // Gentle Heavenly Choir shimmer on stall door hover / highlight
  playStallHoverChoir() {
    const perfNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (perfNow - this.lastHoverChoirAt < 420) return;

    const ctx = this.getContext();
    if (!ctx) return;

    const triggerVoices = () => {
      if (!this.enabled || ctx.state !== 'running') return;
      const playNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (playNow - this.lastHoverChoirAt < 420) return;
      this.lastHoverChoirAt = playNow;

      const now = ctx.currentTime;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1650, now);
      lp.frequency.exponentialRampToValueAtTime(2400, now + 0.35);
      lp.connect(ctx.destination);

      // Warm airy D-major9 pastel choir voicing
      const voices = [
        { freq: 293.66, detune: -4, amp: 0.045 },
        { freq: 440.0, detune: 5, amp: 0.05 },
        { freq: 554.37, detune: -5, amp: 0.045 },
        { freq: 659.25, detune: 4, amp: 0.036 },
        { freq: 880.0, detune: 0, amp: 0.022 }
      ];

      voices.forEach((v) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(v.freq, now);
        osc.detune.setValueAtTime(v.detune, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(v.amp, now + 0.14);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.85);

        osc.connect(gain);
        gain.connect(lp);
        osc.start(now);
        osc.stop(now + 0.9);
      });
    };

    if (ctx.state === 'running') {
      triggerVoices();
    } else {
      ctx.resume().then(triggerVoices).catch(() => {});
    }
  }

  // Radiant Heavenly Choir swell + soft stall hinge creak + porcelain water plonk on door open
  playStallOpenChoirAndPlonk() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Soft pastel stall hinge creak (0 - 380ms)
    const creakOsc = ctx.createOscillator();
    const creakGain = ctx.createGain();
    const creakFilter = ctx.createBiquadFilter();
    creakFilter.type = 'bandpass';
    creakFilter.frequency.setValueAtTime(340, now);
    creakFilter.Q.setValueAtTime(3.2, now);

    creakOsc.type = 'triangle';
    creakOsc.frequency.setValueAtTime(118, now);
    creakOsc.frequency.linearRampToValueAtTime(164, now + 0.22);
    creakOsc.frequency.exponentialRampToValueAtTime(98, now + 0.42);

    creakGain.gain.setValueAtTime(0.001, now);
    creakGain.gain.linearRampToValueAtTime(0.09, now + 0.06);
    creakGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

    creakOsc.connect(creakFilter);
    creakFilter.connect(creakGain);
    creakGain.connect(ctx.destination);
    creakOsc.start(now);
    creakOsc.stop(now + 0.46);

    // 2. Full Heavenly Choir crescendo chord blooming with golden light spill
    const choirBus = ctx.createBiquadFilter();
    choirBus.type = 'lowpass';
    choirBus.frequency.setValueAtTime(1200, now);
    choirBus.frequency.exponentialRampToValueAtTime(3600, now + 0.65);
    choirBus.frequency.exponentialRampToValueAtTime(1800, now + 1.55);
    choirBus.connect(ctx.destination);

    const chord = [
      { freq: 220.0, type: 'triangle' as OscillatorType, detune: -3, amp: 0.065 },
      { freq: 293.66, type: 'sine' as OscillatorType, detune: 5, amp: 0.075 },
      { freq: 440.0, type: 'sine' as OscillatorType, detune: -6, amp: 0.085 },
      { freq: 440.0, type: 'sine' as OscillatorType, detune: 6, amp: 0.07 },
      { freq: 554.37, type: 'sine' as OscillatorType, detune: -4, amp: 0.072 },
      { freq: 659.25, type: 'sine' as OscillatorType, detune: 5, amp: 0.062 },
      { freq: 880.0, type: 'sine' as OscillatorType, detune: 0, amp: 0.044 },
      { freq: 1108.73, type: 'sine' as OscillatorType, detune: 3, amp: 0.024 }
    ];

    chord.forEach((voice) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = voice.type;
      osc.frequency.setValueAtTime(voice.freq, now);
      osc.detune.setValueAtTime(voice.detune, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(voice.amp, now + 0.34);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.55);

      osc.connect(gain);
      gain.connect(choirBus);
      osc.start(now);
      osc.stop(now + 1.6);
    });

    // 3. Delayed signature water-plonk as door swings wide into Main Menu
    window.setTimeout(() => {
      if (this.enabled) {
        this.playPlonkTransition(0.95);
      }
    }, 620);
  }

  // Heavenly Choral Sparkle for Transcendent Golden Log (Tier 5)
  playTranscendentChoir() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [440, 554.37, 659.25, 880]; // A major heavenly triad

    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.08 / (idx + 1), now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.9);
    });
  }

  // THE SNIP! Sharp scissor cut / clean pinch sound
  playSnip() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Metallic snip component
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.09);

    oscGain.gain.setValueAtTime(0.25, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    // High frequency white-noise snip whoosh
    const bufferSize = ctx.sampleRate * 0.07;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(2200, now);
    noiseFilter.Q.setValueAtTime(3, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.3, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    osc.start(now);
    noise.start(now);
    osc.stop(now + 0.1);
    noise.stop(now + 0.08);
  }

  // Satisfying water splash / PLOP
  playPlop(sizeRatio: number = 1.0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Deep water body thump
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    const baseF = Math.max(70, 160 - sizeRatio * 40);
    osc1.frequency.setValueAtTime(baseF, now);
    osc1.frequency.exponentialRampToValueAtTime(35, now + 0.25);

    gain1.gain.setValueAtTime(0.35, now);
    gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    // Water droplet bubble "bloop"
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(300, now + 0.04);
    osc2.frequency.exponentialRampToValueAtTime(800, now + 0.16);

    gain2.gain.setValueAtTime(0, now);
    gain2.gain.setValueAtTime(0.2, now + 0.04);
    gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now + 0.04);
    osc1.stop(now + 0.3);
    osc2.stop(now + 0.25);
  }

  // Heavy organic mass plonking into porcelain bowl water (page transition SFX)
  playPlonkTransition(intensity: number = 1.0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.max(0.35, Math.min(1.15, intensity));

    // 1. Mass entry drop whoosh into water surface (0 - 65ms)
    const dropOsc = ctx.createOscillator();
    const dropGain = ctx.createGain();
    dropOsc.type = 'triangle';
    dropOsc.frequency.setValueAtTime(145, now);
    dropOsc.frequency.exponentialRampToValueAtTime(52, now + 0.07);
    dropGain.gain.setValueAtTime(0.22 * vol, now);
    dropGain.gain.exponentialRampToValueAtTime(0.01, now + 0.075);
    dropOsc.connect(dropGain);
    dropGain.connect(ctx.destination);
    dropOsc.start(now);
    dropOsc.stop(now + 0.08);

    // 2. Deep resonant water-cavity "PLONK" (40 - 270ms)
    const cavityOsc = ctx.createOscillator();
    const cavityGain = ctx.createGain();
    cavityOsc.type = 'sine';
    cavityOsc.frequency.setValueAtTime(195, now + 0.035);
    cavityOsc.frequency.exponentialRampToValueAtTime(44, now + 0.25);
    cavityGain.gain.setValueAtTime(0.001, now);
    cavityGain.gain.linearRampToValueAtTime(0.42 * vol, now + 0.05);
    cavityGain.gain.exponentialRampToValueAtTime(0.004, now + 0.27);
    cavityOsc.connect(cavityGain);
    cavityGain.connect(ctx.destination);
    cavityOsc.start(now + 0.03);
    cavityOsc.stop(now + 0.28);

    // 3. Wet water splash burst (filtered noise 45 - 260ms)
    const splashLen = Math.floor(ctx.sampleRate * 0.23);
    const splashBuf = ctx.createBuffer(1, splashLen, ctx.sampleRate);
    const splashData = splashBuf.getChannelData(0);
    for (let i = 0; i < splashLen; i++) {
      splashData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.065));
    }
    const splashSrc = ctx.createBufferSource();
    splashSrc.buffer = splashBuf;

    const splashFilter = ctx.createBiquadFilter();
    splashFilter.type = 'bandpass';
    splashFilter.frequency.setValueAtTime(1050, now + 0.04);
    splashFilter.frequency.exponentialRampToValueAtTime(320, now + 0.25);
    splashFilter.Q.setValueAtTime(2.2, now + 0.04);

    const splashGain = ctx.createGain();
    splashGain.gain.setValueAtTime(0.28 * vol, now + 0.04);
    splashGain.gain.exponentialRampToValueAtTime(0.008, now + 0.25);

    splashSrc.connect(splashFilter);
    splashFilter.connect(splashGain);
    splashGain.connect(ctx.destination);
    splashSrc.start(now + 0.04);
    splashSrc.stop(now + 0.26);

    // 4. Twin rising porcelain-bowl water bubble bloops ("bloop-bloop")
    const bubbles = [
      { delay: 0.085, startF: 280, endF: 860, amp: 0.23, dur: 0.14 },
      { delay: 0.165, startF: 430, endF: 1090, amp: 0.14, dur: 0.11 }
    ];
    bubbles.forEach((b) => {
      const bOsc = ctx.createOscillator();
      const bGain = ctx.createGain();
      const t = now + b.delay;
      bOsc.type = 'sine';
      bOsc.frequency.setValueAtTime(b.startF, t);
      bOsc.frequency.exponentialRampToValueAtTime(b.endF, t + b.dur);

      bGain.gain.setValueAtTime(0.001, t);
      bGain.gain.linearRampToValueAtTime(b.amp * vol, t + 0.015);
      bGain.gain.exponentialRampToValueAtTime(0.001, t + b.dur + 0.03);

      bOsc.connect(bGain);
      bGain.connect(ctx.destination);
      bOsc.start(t);
      bOsc.stop(t + b.dur + 0.04);
    });
  }

  // Sad premature break / rubber snap
  playSnapBreak() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(500, now);
    osc.frequency.linearRampToValueAtTime(120, now + 0.15);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  // Victory fanfare chords
  playFanfare() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [261.63, 329.63, 392.0, 523.25]; // C, E, G, C (Major Chord)

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);

      gain.gain.setValueAtTime(0, now);
      gain.gain.setValueAtTime(0.18, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8 + idx * 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + 1.0);
    });
  }

  // Heavy thunk impact SFX on toilet bowl (porcelain ceramic clunk + visceral sub-bass splash)
  playHeavyThunk(sizeRatio: number = 1.0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const clampedRatio = Math.max(0.5, Math.min(3.0, sizeRatio));

    // 1. Sub-bass visceral room rumble (30Hz - 90Hz)
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(95, now);
    subOsc.frequency.exponentialRampToValueAtTime(32, now + 0.35);

    const subVol = Math.min(0.7, 0.35 + clampedRatio * 0.15);
    subGain.gain.setValueAtTime(subVol, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 0.5);

    // 2. Ceramic porcelain "THUNK" resonance (hollow porcelain thud)
    const thunkOsc = ctx.createOscillator();
    const thunkGain = ctx.createGain();
    thunkOsc.type = 'triangle';
    thunkOsc.frequency.setValueAtTime(190, now);
    thunkOsc.frequency.exponentialRampToValueAtTime(55, now + 0.14);

    thunkGain.gain.setValueAtTime(0.45, now);
    thunkGain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);

    thunkOsc.connect(thunkGain);
    thunkGain.connect(ctx.destination);
    thunkOsc.start(now);
    thunkOsc.stop(now + 0.18);

    // 3. Water body impact slap (filtered burst)
    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.05));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450 + clampedRatio * 200, now);
    filter.frequency.exponentialRampToValueAtTime(100, now + 0.2);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + 0.25);

    // 4. Secondary water droplet ring
    const dropOsc = ctx.createOscillator();
    const dropGain = ctx.createGain();
    dropOsc.type = 'sine';
    dropOsc.frequency.setValueAtTime(260, now + 0.06);
    dropOsc.frequency.exponentialRampToValueAtTime(900, now + 0.18);

    dropGain.gain.setValueAtTime(0, now);
    dropGain.gain.setValueAtTime(0.2, now + 0.06);
    dropGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    dropOsc.connect(dropGain);
    dropGain.connect(ctx.destination);
    dropOsc.start(now + 0.06);
    dropOsc.stop(now + 0.25);
  }

  // Cheek spread sound: rubbery elastic stretch + release whoosh
  playCheekSpread() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.1);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  // Quick snip razor pinch
  playQuickSnip() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // High velocity metallic snap
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(2100, now);
    osc.frequency.exponentialRampToValueAtTime(450, now + 0.05);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(600, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // Hilarious brassy cartoon fart boost sound (modulating saw + pressure squeal)
  playFartBoost(volumeScale: number = 1.0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const scale = Math.max(0.1, volumeScale);

    // 1. Modulated rasp / rumble oscillator
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    const baseFreq = 85 + Math.random() * 30;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.linearRampToValueAtTime(baseFreq * 0.7, now + 0.1);
    osc.frequency.linearRampToValueAtTime(baseFreq * 1.3, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.38);

    // Filter to give it brassy bathroom acoustics
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(380, now);
    filter.Q.setValueAtTime(4, now);

    gain.gain.setValueAtTime(0.4 * scale, now);
    gain.gain.linearRampToValueAtTime(0.45 * scale, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.fartBus ?? ctx.destination);

    // 2. High squeak flutter
    const squeak = ctx.createOscillator();
    const squeakGain = ctx.createGain();
    squeak.type = 'sine';
    squeak.frequency.setValueAtTime(320, now);
    squeak.frequency.exponentialRampToValueAtTime(140, now + 0.25);
    squeakGain.gain.setValueAtTime(0.2 * scale, now);
    squeakGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    squeak.connect(squeakGain);
    squeakGain.connect(this.fartBus ?? ctx.destination);

    osc.start(now);
    squeak.start(now);
    osc.stop(now + 0.42);
    squeak.stop(now + 0.3);
  }

  // Wet, bubbly comic "Shart" burst + tiny poop droplet splatters hitting porcelain
  playShart() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Wet choppy sawtooth splutter
    const osc = ctx.createOscillator();
    const oscFilter = ctx.createBiquadFilter();
    const oscGain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.linearRampToValueAtTime(58, now + 0.06);
    osc.frequency.linearRampToValueAtTime(96, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.28);

    oscFilter.type = 'bandpass';
    oscFilter.frequency.setValueAtTime(520, now);
    oscFilter.frequency.linearRampToValueAtTime(260, now + 0.25);
    oscFilter.Q.setValueAtTime(3.2, now);

    oscGain.gain.setValueAtTime(0.42, now);
    oscGain.gain.linearRampToValueAtTime(0.32, now + 0.09);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.29);

    osc.connect(oscFilter);
    oscFilter.connect(oscGain);
    oscGain.connect(this.fartBus ?? ctx.destination);
    osc.start(now);
    osc.stop(now + 0.31);

    // 2. Wet squelch noise burst
    const dur = 0.24;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / ctx.sampleRate;
      const flutter = 0.55 + 0.45 * Math.sin(t * 95);
      data[i] = (Math.random() * 2 - 1) * flutter * Math.exp(-t * 9.5);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const sqFilter = ctx.createBiquadFilter();
    sqFilter.type = 'bandpass';
    sqFilter.frequency.setValueAtTime(620, now);
    sqFilter.frequency.exponentialRampToValueAtTime(1450, now + 0.14);
    sqFilter.Q.setValueAtTime(2.4, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.48, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + dur);

    noise.connect(sqFilter);
    sqFilter.connect(noiseGain);
    noiseGain.connect(this.fartBus ?? ctx.destination);
    noise.start(now);

    // 3. Tiny porcelain splat droplet pops right after
    [0.08, 0.14, 0.2].forEach((delay, idx) => {
      const t = now + delay;
      const drop = ctx.createOscillator();
      const dropGain = ctx.createGain();
      drop.type = 'sine';
      const base = 240 + idx * 55;
      drop.frequency.setValueAtTime(base, t);
      drop.frequency.exponentialRampToValueAtTime(base * 2.1, t + 0.045);

      dropGain.gain.setValueAtTime(0.14, t);
      dropGain.gain.exponentialRampToValueAtTime(0.005, t + 0.055);

      drop.connect(dropGain);
      dropGain.connect(ctx.destination);
      drop.start(t);
      drop.stop(t + 0.06);
    });
  }

  // Visceral skin-slap transient + either reward chime or comical "oops drop" slide
  playButtSmack(survived: boolean = true) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Crisp skin-slap noise snap
    const bufferSize = Math.floor(ctx.sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.018));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, now);
    bp.Q.setValueAtTime(1.4, now);

    const slapGain = ctx.createGain();
    slapGain.gain.setValueAtTime(0.65, now);
    slapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);

    noise.connect(bp);
    bp.connect(slapGain);
    slapGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.1);

    // 2. Fleshy cheek thwack resonance
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(240, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(68, now + 0.11);

    thumpGain.gain.setValueAtTime(0.42, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.13);

    // 3. Outcome cue: Bright bonus ding vs Oops early drop slide
    const cueOsc = ctx.createOscillator();
    const cueGain = ctx.createGain();
    if (survived) {
      cueOsc.type = 'triangle';
      cueOsc.frequency.setValueAtTime(523.25, now + 0.06);
      cueOsc.frequency.setValueAtTime(783.99, now + 0.13);
      cueGain.gain.setValueAtTime(0, now);
      cueGain.gain.setValueAtTime(0.18, now + 0.06);
      cueGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      cueOsc.connect(cueGain);
      cueGain.connect(ctx.destination);
      cueOsc.start(now + 0.06);
      cueOsc.stop(now + 0.3);
    } else {
      cueOsc.type = 'sawtooth';
      cueOsc.frequency.setValueAtTime(420, now + 0.05);
      cueOsc.frequency.exponentialRampToValueAtTime(110, now + 0.28);
      cueGain.gain.setValueAtTime(0, now);
      cueGain.gain.setValueAtTime(0.16, now + 0.05);
      cueGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      cueOsc.connect(cueGain);
      cueGain.connect(ctx.destination);
      cueOsc.start(now + 0.05);
      cueOsc.stop(now + 0.32);
    }
  }

  // Squish sound for bending soft-body segments
  playSquish() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.12);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  // Toilet flush with vortex rushing water and comical drain suction pop
  playFlush(withSuctionPop: boolean = true) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const duration = withSuctionPop ? 2.2 : 1.5;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    // Resonant swirling low-pass filter
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.linearRampToValueAtTime(1200, now + 0.6);
    filter.frequency.exponentialRampToValueAtTime(140, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.linearRampToValueAtTime(0.42, now + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration);

    // Deep vortex whirlpool hum
    const swirlOsc = ctx.createOscillator();
    const swirlGain = ctx.createGain();
    swirlOsc.type = 'sine';
    swirlOsc.frequency.setValueAtTime(130, now);
    swirlOsc.frequency.linearRampToValueAtTime(85, now + 1.2);
    swirlOsc.frequency.exponentialRampToValueAtTime(40, now + duration);

    swirlGain.gain.setValueAtTime(0.22, now);
    swirlGain.gain.exponentialRampToValueAtTime(0.01, now + duration);

    swirlOsc.connect(swirlGain);
    swirlGain.connect(ctx.destination);
    swirlOsc.start(now);
    swirlOsc.stop(now + duration);

    // Final drain suction pop "SLURP!"
    if (withSuctionPop) {
      const popTime = now + 1.4;
      const popOsc = ctx.createOscillator();
      const popGain = ctx.createGain();
      popOsc.type = 'triangle';
      popOsc.frequency.setValueAtTime(650, popTime);
      popOsc.frequency.exponentialRampToValueAtTime(90, popTime + 0.16);

      popGain.gain.setValueAtTime(0, popTime);
      popGain.gain.setValueAtTime(0.35, popTime + 0.01);
      popGain.gain.exponentialRampToValueAtTime(0.001, popTime + 0.2);

      popOsc.connect(popGain);
      popGain.connect(ctx.destination);
      popOsc.start(popTime);
      popOsc.stop(popTime + 0.22);
    }
  }

  private sampleAnalyser(
    analyser: AnalyserNode | null,
    timeData: Uint8Array<ArrayBuffer> | null,
    freqData: Uint8Array<ArrayBuffer> | null,
    bandsOut: Float32Array,
    rmsBoost: number
  ): number {
    if (!analyser || !timeData || !freqData || !this.enabled || !this.ctx || this.ctx.state !== 'running') {
      bandsOut.fill(0);
      return 0;
    }

    analyser.getByteTimeDomainData(timeData);
    analyser.getByteFrequencyData(freqData);

    let sumSq = 0;
    for (let i = 0; i < timeData.length; i++) {
      const centered = (timeData[i] - 128) / 128;
      sumSq += centered * centered;
    }
    const rms = Math.sqrt(sumSq / timeData.length);

    let lowMidAvg = 0;
    const count = Math.min(bandsOut.length, freqData.length);
    for (let i = 0; i < count; i++) {
      const norm = freqData[i] / 255;
      bandsOut[i] = norm;
      if (i < 8) lowMidAvg += norm;
    }
    lowMidAvg /= 8;

    return Math.min(1, Math.max(rms * rmsBoost, lowMidAvg * 0.95));
  }

  // Aggressive, mouth-watering cartoon bite SFX for Confirm & Eat sequence
  playChompBite(biteIndex: number = 0, crunchy: boolean = true) {
    const ctx = this.getContext();
    if (!ctx) return;
    this.duckAmbience(0.45);
    const now = ctx.currentTime;
    const pitchBoost = 1 + biteIndex * 0.09;

    // 1. Heavy jaw-slam impact (sub punch + crisp bone/jaw transient)
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(175 * pitchBoost, now);
    subOsc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
    subGain.gain.setValueAtTime(0.46, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.125);
    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 0.13);

    const jawOsc = ctx.createOscillator();
    const jawGain = ctx.createGain();
    jawOsc.type = 'triangle';
    jawOsc.frequency.setValueAtTime(340 * pitchBoost, now);
    jawOsc.frequency.exponentialRampToValueAtTime(88, now + 0.07);
    jawGain.gain.setValueAtTime(0.34, now);
    jawGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    jawOsc.connect(jawGain);
    jawGain.connect(ctx.destination);
    jawOsc.start(now);
    jawOsc.stop(now + 0.09);

    // 2. Layered high-energy crunch/shred noise bursts + meaty chew tear
    const burstCount = crunchy ? 4 : 3;
    for (let b = 0; b < burstCount; b++) {
      const startOffset = now + b * (crunchy ? 0.024 : 0.032);
      const dur = crunchy ? 0.055 : 0.072;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        const snap = crunchy && i < bufSize * 0.25 ? 1.55 : 1.0;
        data[i] = (Math.random() * 2 - 1) * snap * Math.exp(-i / (bufSize * 0.45));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(
        (crunchy ? 2150 : 760) * pitchBoost + b * (crunchy ? 480 : -95),
        startOffset
      );
      filter.Q.value = crunchy ? 2.1 : 3.2;

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(crunchy ? 0.34 : 0.26, startOffset);
      nGain.gain.exponentialRampToValueAtTime(0.001, startOffset + dur);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(startOffset);
      noise.stop(startOffset + dur + 0.015);
    }

    // 3. Juicy mouth-watering wet squelch / lip smack
    const wetTime = now + 0.042;
    const wetOsc = ctx.createOscillator();
    const wetFilter = ctx.createBiquadFilter();
    const wetGain = ctx.createGain();
    wetOsc.type = 'sawtooth';
    wetOsc.frequency.setValueAtTime(290 * pitchBoost, wetTime);
    wetOsc.frequency.exponentialRampToValueAtTime(145, wetTime + 0.06);
    wetOsc.frequency.exponentialRampToValueAtTime(430, wetTime + 0.11);
    wetFilter.type = 'bandpass';
    wetFilter.frequency.setValueAtTime(920, wetTime);
    wetFilter.frequency.exponentialRampToValueAtTime(1650, wetTime + 0.1);
    wetFilter.Q.value = 3.6;
    wetGain.gain.setValueAtTime(0.14, wetTime);
    wetGain.gain.exponentialRampToValueAtTime(0.001, wetTime + 0.12);
    wetOsc.connect(wetFilter);
    wetFilter.connect(wetGain);
    wetGain.connect(ctx.destination);
    wetOsc.start(wetTime);
    wetOsc.stop(wetTime + 0.13);

    // 4. Final devour swallow + satisfied "MMMPH!" hum + sparkle chime
    if (biteIndex >= 3) {
      const gulpTime = now + 0.095;
      const gulpOsc = ctx.createOscillator();
      const gulpGain = ctx.createGain();
      gulpOsc.type = 'sine';
      gulpOsc.frequency.setValueAtTime(520, gulpTime);
      gulpOsc.frequency.exponentialRampToValueAtTime(96, gulpTime + 0.14);
      gulpGain.gain.setValueAtTime(0.32, gulpTime);
      gulpGain.gain.exponentialRampToValueAtTime(0.001, gulpTime + 0.16);
      gulpOsc.connect(gulpGain);
      gulpGain.connect(ctx.destination);
      gulpOsc.start(gulpTime);
      gulpOsc.stop(gulpTime + 0.17);

      const mmmOsc = ctx.createOscillator();
      const mmmGain = ctx.createGain();
      mmmOsc.type = 'triangle';
      mmmOsc.frequency.setValueAtTime(175, gulpTime + 0.06);
      mmmOsc.frequency.linearRampToValueAtTime(215, gulpTime + 0.2);
      mmmGain.gain.setValueAtTime(0.14, gulpTime + 0.06);
      mmmGain.gain.exponentialRampToValueAtTime(0.001, gulpTime + 0.25);
      mmmOsc.connect(mmmGain);
      mmmGain.connect(ctx.destination);
      mmmOsc.start(gulpTime + 0.06);
      mmmOsc.stop(gulpTime + 0.27);

      const chimeOsc = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chimeOsc.type = 'sine';
      chimeOsc.frequency.setValueAtTime(880, gulpTime + 0.06);
      chimeOsc.frequency.exponentialRampToValueAtTime(1318.5, gulpTime + 0.18);
      chimeGain.gain.setValueAtTime(0.16, gulpTime + 0.06);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, gulpTime + 0.3);
      chimeOsc.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chimeOsc.start(gulpTime + 0.06);
      chimeOsc.stop(gulpTime + 0.32);
    }
  }

  // Heavy vacuum slurp, icy fizz crackle & refreshing gulp SFX for Drinks
  playSlurpSip(sipIndex: number = 0, fizzy: boolean = true) {
    const ctx = this.getContext();
    if (!ctx) return;
    this.duckAmbience(0.4);
    const now = ctx.currentTime;
    const pitchBoost = 1 + sipIndex * 0.12;

    // 1. Deep straw suction pull
    const sipOsc = ctx.createOscillator();
    const sipGain = ctx.createGain();
    sipOsc.type = 'sine';
    sipOsc.frequency.setValueAtTime(230 * pitchBoost, now);
    sipOsc.frequency.exponentialRampToValueAtTime(780 * pitchBoost, now + 0.12);
    sipOsc.frequency.exponentialRampToValueAtTime(420 * pitchBoost, now + 0.17);
    sipGain.gain.setValueAtTime(0.24, now);
    sipGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    sipOsc.connect(sipGain);
    sipGain.connect(ctx.destination);
    sipOsc.start(now);
    sipOsc.stop(now + 0.2);

    // 2. Bandpass straw slurp air / loud fizzy bubble crackle
    const dur = 0.17;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const env = Math.sin((i / bufSize) * Math.PI);
      const pop = fizzy && Math.random() < 0.12 ? 2.2 : 0.85;
      data[i] = (Math.random() * 2 - 1) * env * pop;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(680 * pitchBoost, now);
    filter.frequency.exponentialRampToValueAtTime(fizzy ? 3100 : 1750, now + dur);
    filter.Q.value = 2.8;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.3, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur + 0.015);

    // 3. Final cup drain bottom-straw vacuum gulp & crisp ice clink
    if (sipIndex >= 3) {
      const doneTime = now + 0.085;
      const gulp = ctx.createOscillator();
      const gulpGain = ctx.createGain();
      gulp.type = 'sine';
      gulp.frequency.setValueAtTime(580, doneTime);
      gulp.frequency.exponentialRampToValueAtTime(110, doneTime + 0.14);
      gulpGain.gain.setValueAtTime(0.28, doneTime);
      gulpGain.gain.exponentialRampToValueAtTime(0.001, doneTime + 0.16);
      gulp.connect(gulpGain);
      gulpGain.connect(ctx.destination);
      gulp.start(doneTime);
      gulp.stop(doneTime + 0.17);

      const clink = ctx.createOscillator();
      const clinkGain = ctx.createGain();
      clink.type = 'triangle';
      clink.frequency.setValueAtTime(1174, doneTime + 0.03);
      clink.frequency.exponentialRampToValueAtTime(1760, doneTime + 0.14);
      clinkGain.gain.setValueAtTime(0.18, doneTime + 0.03);
      clinkGain.gain.exponentialRampToValueAtTime(0.001, doneTime + 0.27);
      clink.connect(clinkGain);
      clinkGain.connect(ctx.destination);
      clink.start(doneTime + 0.03);
      clink.stop(doneTime + 0.29);
    }
  }

  // Crisp ceramic-wood tap when switching course tabs
  playMenuTab() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.048);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  // Uplifting two-note tray stamp chime when unlocking next course or confirming contender
  playStepUnlock() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.065;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t + 0.14);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.21);
    });
  }

  // Course-specific appetizing selection SFX (plate tap + sizzle / crunch / frosted glass clink)
  playMealSelect(category: 'side' | 'main' | 'drink', itemId: string) {
    const ctx = this.getContext();
    if (!ctx) return;
    this.duckAmbience(0.28);
    const now = ctx.currentTime;

    // Tactile porcelain tray plop
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(category === 'main' ? 195 : category === 'drink' ? 320 : 260, now);
    thud.frequency.exponentialRampToValueAtTime(92, now + 0.065);
    thudGain.gain.setValueAtTime(0.16, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.08);

    if (category === 'drink') {
      // Bright glass clink + subtle cold fizz shimmer
      const clinkF = itemId === 'triple_espresso' || itemId === 'garlic_ramen' ? 1180 : 1620;
      [clinkF, clinkF * 1.48].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + 0.015);
        gain.gain.setValueAtTime(idx === 0 ? 0.09 : 0.06, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + 0.015);
        osc.stop(now + 0.24);
      });

      const dur = 0.1;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.45));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2600, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.08, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now + 0.01);
      noise.stop(now + dur + 0.02);
    } else if (category === 'main') {
      // Warm savory platter sizzle + satisfying chime
      const dur = 0.12;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.5));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(3200, now);
      bp.frequency.exponentialRampToValueAtTime(1400, now + dur);
      bp.Q.value = 1.6;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.11, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now + 0.01);
      noise.stop(now + dur + 0.02);

      const chime = ctx.createOscillator();
      const cGain = ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(523.25, now + 0.02);
      chime.frequency.exponentialRampToValueAtTime(659.25, now + 0.12);
      cGain.gain.setValueAtTime(0.09, now + 0.02);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      chime.connect(cGain);
      cGain.connect(ctx.destination);
      chime.start(now + 0.02);
      chime.stop(now + 0.2);
    } else {
      // Crisp starter tray crackle + bright snack pop
      const pop = ctx.createOscillator();
      const popGain = ctx.createGain();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(540, now + 0.015);
      pop.frequency.exponentialRampToValueAtTime(784, now + 0.09);
      popGain.gain.setValueAtTime(0.11, now + 0.015);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      pop.connect(popGain);
      popGain.connect(ctx.destination);
      pop.start(now + 0.015);
      pop.stop(now + 0.16);
    }
  }

  // ---- Subtle Procedural Mall / Supermarket / Food Court / Public Toilet Ambience ----

  private connectWithPan(ctx: AudioContext, node: AudioNode, target: AudioNode, pan: number) {
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      node.connect(panner);
      panner.connect(target);
    } else {
      node.connect(target);
    }
  }

  private createSoftNoiseBuffer(ctx: AudioContext, seconds: number, warmth: number = 0.92): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = last * warmth + white * (1 - warmth);
      // Crossfade edges smoothly for seamless looping
      const fadeSamples = Math.min(2048, Math.floor(length * 0.06));
      let env = 1;
      if (i < fadeSamples) env = i / fadeSamples;
      else if (i > length - fadeSamples) env = (length - i) / fadeSamples;
      data[i] = last * env * 2.4;
    }
    return buf;
  }

  public startAmbience() {
    if (!this.enabled || !this.ctx || this.ambienceStarted) return;
    const ctx = this.ctx;
    if (ctx.state !== 'running') return;

    this.ambienceStarted = true;
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.setTargetAtTime(0.095, now, 0.75);
    master.connect(ctx.destination);
    this.ambienceMaster = master;

    const mallBus = ctx.createGain();
    mallBus.gain.setValueAtTime(
      this.ambienceContext === 'foodcourt' ? 1.15 : this.ambienceContext === 'toilet' ? 0.58 : 0.95,
      now
    );
    mallBus.connect(master);
    this.mallBus = mallBus;

    const toiletBus = ctx.createGain();
    toiletBus.gain.setValueAtTime(
      this.ambienceContext === 'toilet' ? 1.18 : this.ambienceContext === 'foodcourt' ? 0.55 : 0.85,
      now
    );
    toiletBus.connect(master);
    this.toiletBus = toiletBus;

    this.ambienceNodes = [master, mallBus, toiletBus];
    this.ambienceSources = [];

    // Layer 1: Distant shopping centre / food court concourse HVAC + crowd wash
    const mallAir = ctx.createBufferSource();
    mallAir.buffer = this.createSoftNoiseBuffer(ctx, 5.5, 0.955);
    mallAir.loop = true;

    const mallLP = ctx.createBiquadFilter();
    mallLP.type = 'lowpass';
    mallLP.frequency.setValueAtTime(760, now);

    const mallWarmBP = ctx.createBiquadFilter();
    mallWarmBP.type = 'peaking';
    mallWarmBP.frequency.setValueAtTime(340, now);
    mallWarmBP.gain.setValueAtTime(4.5, now);

    const mallBedGain = ctx.createGain();
    mallBedGain.gain.setValueAtTime(0.22, now);

    mallAir.connect(mallLP);
    mallLP.connect(mallWarmBP);
    mallWarmBP.connect(mallBedGain);
    mallBedGain.connect(mallBus);
    mallAir.start(now);
    this.ambienceSources.push(mallAir);

    // Layer 2: Public toilet extractor vent air + subtle fluorescent tube hum
    const ventNoise = ctx.createBufferSource();
    ventNoise.buffer = this.createSoftNoiseBuffer(ctx, 4.2, 0.91);
    ventNoise.loop = true;

    const ventBP = ctx.createBiquadFilter();
    ventBP.type = 'bandpass';
    ventBP.frequency.setValueAtTime(210, now);
    ventBP.Q.setValueAtTime(1.1, now);

    const ventGain = ctx.createGain();
    ventGain.gain.setValueAtTime(0.14, now);

    ventNoise.connect(ventBP);
    ventBP.connect(ventGain);
    ventGain.connect(toiletBus);
    ventNoise.start(now);
    this.ambienceSources.push(ventNoise);

    // Ultra-quiet fluorescent ceiling ballast hum (120Hz + soft 240Hz)
    const hum1 = ctx.createOscillator();
    const hum1Gain = ctx.createGain();
    hum1.type = 'sine';
    hum1.frequency.setValueAtTime(120, now);
    hum1Gain.gain.setValueAtTime(0.022, now);
    hum1.connect(hum1Gain);
    hum1Gain.connect(toiletBus);
    hum1.start(now);

    const hum2 = ctx.createOscillator();
    const hum2Gain = ctx.createGain();
    hum2.type = 'sine';
    hum2.frequency.setValueAtTime(240, now);
    hum2Gain.gain.setValueAtTime(0.009, now);
    hum2.connect(hum2Gain);
    hum2Gain.connect(toiletBus);
    hum2.start(now);
    this.ambienceSources.push(hum1, hum2);

    this.scheduleNextAmbientEvent(true);
  }

  public stopAmbience() {
    this.ambienceStarted = false;
    if (this.ambienceTimer !== null) {
      window.clearTimeout(this.ambienceTimer);
      this.ambienceTimer = null;
    }

    const ctx = this.ctx;
    if (ctx && this.ambienceMaster) {
      const now = ctx.currentTime;
      try {
        this.ambienceMaster.gain.cancelScheduledValues(now);
        this.ambienceMaster.gain.setTargetAtTime(0.0001, now, 0.04);
      } catch {
        // ignore
      }
    }

    const sources = this.ambienceSources;
    const nodes = this.ambienceNodes;
    this.ambienceSources = [];
    this.ambienceNodes = [];
    this.ambienceMaster = null;
    this.mallBus = null;
    this.toiletBus = null;

    window.setTimeout(() => {
      sources.forEach((src) => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore already stopped
        }
      });
      nodes.forEach((n) => {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      });
    }, 180);
  }

  private scheduleNextAmbientEvent(initial: boolean = false) {
    if (this.ambienceTimer !== null) {
      window.clearTimeout(this.ambienceTimer);
      this.ambienceTimer = null;
    }
    if (!this.ambienceStarted || !this.enabled) return;

    const delayMs = initial ? 900 + Math.random() * 900 : 2100 + Math.random() * 2500;
    this.ambienceTimer = window.setTimeout(() => {
      if (!this.ambienceStarted || !this.enabled) return;
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        this.triggerRandomAmbientVignette();
      }
      this.scheduleNextAmbientEvent(false);
    }, delayMs);
  }

  private triggerRandomAmbientVignette() {
    if (!this.ctx || !this.mallBus || !this.toiletBus || this.ctx.state !== 'running') return;
    const perfNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const canFlush = perfNow - this.lastFlushAmbienceAt > 11500;

    // Weighted vignette pool tuned subtly per room context
    const pool: string[] =
      this.ambienceContext === 'toilet'
        ? ['chatter', 'drip', 'drip', 'trolley', 'checkout', 'pa', ...(canFlush ? ['flush', 'flush'] : [])]
        : this.ambienceContext === 'foodcourt'
        ? ['chatter', 'chatter', 'trolley', 'trolley', 'checkout', 'checkout', 'pa', ...(canFlush ? ['flush'] : [])]
        : ['chatter', 'chatter', 'trolley', 'checkout', 'checkout', 'drip', 'pa', ...(canFlush ? ['flush'] : [])];

    const filtered = pool.filter((k) => k !== this.lastEventKind || pool.length <= 2);
    const pick = filtered[Math.floor(Math.random() * filtered.length)] ?? 'chatter';
    this.lastEventKind = pick;

    switch (pick) {
      case 'checkout':
        this.playAmbientCheckoutBuzzAndBeep();
        break;
      case 'trolley':
        this.playAmbientSupermarketTrolley();
        break;
      case 'chatter':
        this.playAmbientCrowdChatter();
        break;
      case 'flush':
        this.lastFlushAmbienceAt = perfNow;
        this.playAmbientDistantFlush();
        break;
      case 'drip':
        this.playAmbientToiletDrip();
        break;
      case 'pa':
        this.playAmbientMallIntercom();
        break;
    }
  }

  // 1. Distant supermarket checkout conveyor buzz & barcode scanner beep
  private playAmbientCheckoutBuzzAndBeep() {
    if (!this.ctx || !this.mallBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const pan = Math.random() < 0.5 ? -0.55 - Math.random() * 0.2 : 0.45 + Math.random() * 0.25;

    // Muffled belt buzz
    const buzz = ctx.createOscillator();
    const buzzLP = ctx.createBiquadFilter();
    const buzzGain = ctx.createGain();
    buzz.type = 'sawtooth';
    buzz.frequency.setValueAtTime(106 + Math.random() * 14, now);
    buzzLP.type = 'lowpass';
    buzzLP.frequency.setValueAtTime(390, now);
    buzzGain.gain.setValueAtTime(0.0001, now);
    buzzGain.gain.linearRampToValueAtTime(0.055, now + 0.08);
    buzzGain.gain.setValueAtTime(0.05, now + 0.48);
    buzzGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);
    buzz.connect(buzzLP);
    buzzLP.connect(buzzGain);
    this.connectWithPan(ctx, buzzGain, this.mallBus, pan);
    buzz.start(now);
    buzz.stop(now + 0.76);

    // Distant double barcode beep muffled through the mall wall
    const beepFreq = Math.random() < 0.5 ? 2080 : 2390;
    [0.14, 0.29].forEach((offset, idx) => {
      if (idx === 1 && Math.random() < 0.35) return;
      const t = now + offset;
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(beepFreq, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1350, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.055);
      osc.connect(lp);
      lp.connect(g);
      this.connectWithPan(ctx, g, this.mallBus!, pan);
      osc.start(t);
      osc.stop(t + 0.065);
    });
  }

  // 2. Distant rolling supermarket trolley rattle & faint squeaky wheel
  private playAmbientSupermarketTrolley() {
    if (!this.ctx || !this.mallBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.2;
    const ticks = 6 + Math.floor(Math.random() * 5);
    const step = 0.085 + Math.random() * 0.035;

    for (let i = 0; i < ticks; i++) {
      const t = now + i * step;
      const dur = 0.026;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let j = 0; j < data.length; j++) {
        data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (data.length * 0.35));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1050 + (i % 2) * 320, t);
      bp.Q.setValueAtTime(2.6, t);

      const envAmp = Math.sin(((i + 0.5) / ticks) * Math.PI) * 0.085;
      const g = ctx.createGain();
      g.gain.setValueAtTime(envAmp, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);

      src.connect(bp);
      bp.connect(g);
      this.connectWithPan(ctx, g, this.mallBus, pan);
      src.start(t);
      src.stop(t + dur + 0.01);
    }

    // Occasional faint squeaky trolley wheel caster
    if (Math.random() < 0.55) {
      const squeakTime = now + 0.16;
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2350, squeakTime);
      osc.frequency.linearRampToValueAtTime(2720, squeakTime + 0.09);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1750, squeakTime);
      g.gain.setValueAtTime(0.0001, squeakTime);
      g.gain.linearRampToValueAtTime(0.024, squeakTime + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0006, squeakTime + 0.12);
      osc.connect(lp);
      lp.connect(g);
      this.connectWithPan(ctx, g, this.mallBus, pan);
      osc.start(squeakTime);
      osc.stop(squeakTime + 0.14);
    }
  }

  // 3. Soft muffled food court / shopping centre crowd chatter murmur
  private playAmbientCrowdChatter() {
    if (!this.ctx || !this.mallBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.1;
    const syllables = 3 + Math.floor(Math.random() * 3);

    let cursor = now;
    for (let s = 0; s < syllables; s++) {
      const dur = 0.16 + Math.random() * 0.14;
      const pitch = 135 + Math.random() * 85;
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(pitch, cursor);
      osc.frequency.linearRampToValueAtTime(pitch * (0.88 + Math.random() * 0.25), cursor + dur);

      // Muffled formant filter so it reads as distant conversational murmur
      const formant = ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.setValueAtTime(420 + Math.random() * 440, cursor);
      formant.Q.setValueAtTime(2.8, cursor);

      const muffle = ctx.createBiquadFilter();
      muffle.type = 'lowpass';
      muffle.frequency.setValueAtTime(980, cursor);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, cursor);
      g.gain.linearRampToValueAtTime(0.068, cursor + dur * 0.3);
      g.gain.exponentialRampToValueAtTime(0.0008, cursor + dur);

      osc.connect(formant);
      formant.connect(muffle);
      muffle.connect(g);
      this.connectWithPan(ctx, g, this.mallBus, pan);
      osc.start(cursor);
      osc.stop(cursor + dur + 0.02);

      cursor += dur * 0.82 + Math.random() * 0.09;
    }
  }

  // 4. Distant public toilet stall flush (muffled swirling porcelain vortex)
  private playAmbientDistantFlush() {
    if (!this.ctx || !this.toiletBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const duration = 2.1;
    const pan = Math.random() < 0.5 ? -0.45 - Math.random() * 0.25 : 0.45 + Math.random() * 0.25;

    const buf = this.createSoftNoiseBuffer(ctx, duration, 0.82);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(620, now);
    lp.frequency.linearRampToValueAtTime(880, now + 0.45);
    lp.frequency.exponentialRampToValueAtTime(175, now + duration);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.25);
    g.gain.linearRampToValueAtTime(0.11, now + 0.9);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(lp);
    lp.connect(g);
    this.connectWithPan(ctx, g, this.toiletBus, pan);
    noise.start(now);
    noise.stop(now + duration + 0.03);

    // Subtle adjacent-stall pipe resonance
    const pipe = ctx.createOscillator();
    const pipeG = ctx.createGain();
    pipe.type = 'sine';
    pipe.frequency.setValueAtTime(124, now);
    pipe.frequency.exponentialRampToValueAtTime(52, now + 1.6);
    pipeG.gain.setValueAtTime(0.0001, now);
    pipeG.gain.linearRampToValueAtTime(0.055, now + 0.22);
    pipeG.gain.exponentialRampToValueAtTime(0.0008, now + 1.7);
    pipe.connect(pipeG);
    this.connectWithPan(ctx, pipeG, this.toiletBus, pan);
    pipe.start(now);
    pipe.stop(now + 1.75);
  }

  // 5. Public toilet tiled sink water drip with short ceramic slap echo
  private playAmbientToiletDrip() {
    if (!this.ctx || !this.toiletBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 0.9;
    const baseF = 760 + Math.random() * 240;

    [0, 0.085].forEach((offset, idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseF, t);
      osc.frequency.exponentialRampToValueAtTime(baseF * 1.55, t + 0.045);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.065 : 0.025, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 0.065);
      osc.connect(g);
      this.connectWithPan(ctx, g, this.toiletBus!, pan);
      osc.start(t);
      osc.stop(t + 0.075);
    });
  }

  // 6. Very quiet distant shopping centre PA two-tone chime
  private playAmbientMallIntercom() {
    if (!this.ctx || !this.mallBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [587.33, 440.0];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.22;
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(920, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.042, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 0.42);
      osc.connect(lp);
      lp.connect(g);
      this.connectWithPan(ctx, g, this.mallBus!, 0.15);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  // Zero-allocation live Web Audio telemetry for straining & farting effects
  getVisualizerSnapshot(): AudioEffectVisualizerSnapshot {
    const strainIntensity = this.sampleAnalyser(
      this.strainAnalyser,
      this.strainTimeData,
      this.strainFreqData,
      this.strainBandsOut,
      5.2
    );
    const fartIntensity = this.sampleAnalyser(
      this.fartAnalyser,
      this.fartTimeData,
      this.fartFreqData,
      this.fartBandsOut,
      3.1
    );

    this.snapshot.strainIntensity = strainIntensity;
    this.snapshot.fartIntensity = fartIntensity;
    this.snapshot.combinedIntensity = Math.min(1, strainIntensity * 0.85 + fartIntensity);
    return this.snapshot;
  }

  // Olympic Judges: brief attentive murmur/chirp before lifting scorecards
  playJudgeReact() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [330, 415].forEach((freq, idx) => {
      const t = now + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, t + 0.07);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  // Olympic Judges: snappy placard snap + ascending bell per judge (0, 1, 2)
  playJudgeCardLift(judgeIndex: number, score: number) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    const pitchBoost = score >= 9 ? 1.122 : score <= 4 ? 0.89 : 1.0;
    const freq = (notes[judgeIndex] || 587.33) * pitchBoost;

    // Crisp card flip thwack
    const thwack = ctx.createOscillator();
    const thwackGain = ctx.createGain();
    thwack.type = 'triangle';
    thwack.frequency.setValueAtTime(210, now);
    thwack.frequency.exponentialRampToValueAtTime(95, now + 0.055);
    thwackGain.gain.setValueAtTime(0.14, now);
    thwackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    thwack.connect(thwackGain);
    thwackGain.connect(ctx.destination);
    thwack.start(now);
    thwack.stop(now + 0.065);

    // Bright placard chime
    const bell = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(freq, now + 0.015);
    bellGain.gain.setValueAtTime(0.001, now + 0.015);
    bellGain.gain.linearRampToValueAtTime(0.15, now + 0.035);
    bellGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    bell.connect(bellGain);
    bellGain.connect(ctx.destination);
    bell.start(now + 0.015);
    bell.stop(now + 0.36);
  }

  // Olympic Judges: cumulative /30 slam + crowd chord (win) or comic brass drop (loss)
  playJudgeVerdict(won: boolean, isPerfect: boolean = false) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (won) {
      const chord = isPerfect
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, idx) => {
        const t = now + idx * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    } else {
      const sadNotes = [311.13, 277.18, 233.08];
      sadNotes.forEach((freq, idx) => {
        const t = now + idx * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(750, t);
        osc.frequency.setValueAtTime(freq, t);
        if (idx === 2) {
          osc.frequency.linearRampToValueAtTime(freq * 0.88, t + 0.28);
        }
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.075, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + (idx === 2 ? 0.34 : 0.16));
        osc.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    }
  }
}

// Haptic feedback trigger for tactile devices
export function triggerHaptic(pattern: number[] = [70, 40, 140, 50, 220, 60, 350]) {
  try {
    if (typeof window !== 'undefined' && 'navigator' in window && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  } catch {
    // Graceful fallback for environments without Vibration API
  }
}

export const sounds = new SoundEngine();
