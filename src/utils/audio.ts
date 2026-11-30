// Custom Web Audio API Cartoon Sound Synthesizer for "My Second Asshole"
// Zero external asset dependencies - 100% reliable and instantaneous!

export interface AudioEffectVisualizerSnapshot {
  strainIntensity: number;
  fartIntensity: number;
  combinedIntensity: number;
  strainBands: Float32Array;
  fartBands: Float32Array;
}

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
      this.ctx.resume();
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
    return this.ctx;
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
