export type BgmMood = 'lobby' | 'play' | 'party';

// Musical frequencies (Hz)
const NOTE: Record<string, number> = {
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

// Upbeat romantic-pop progression: Fmaj7 -> G6 -> Em7 -> Am7 (4 bars, 8 eighth-notes per bar)
const CHORDS: string[][] = [
  ['F3', 'A3', 'C4', 'E4'], // Bar 0: Fmaj7
  ['G3', 'B3', 'D4', 'E4'], // Bar 1: G6
  ['E3', 'G3', 'B3', 'D4'], // Bar 2: Em7
  ['A3', 'C4', 'E4', 'G4'], // Bar 3: Am7
];

const BASS_ROOTS: [string, string][] = [
  ['F2', 'C3'],
  ['G2', 'D3'],
  ['E2', 'B2'],
  ['A2', 'E3'],
];

// 64 eighth-note steps (8 bars: Phrase A + Phrase B)
const MELODY_PLAY: (string | null)[] = [
  // Phrase A (bars 0-3)
  'C5', null, 'E5', 'G5', null, 'E5', 'D5', 'C5',
  'D5', null, 'E5', 'G5', null, 'A5', 'G5', null,
  'E5', null, 'D5', 'C5', 'B4', null, 'D5', 'E5',
  'C5', null, 'A4', 'C5', 'E5', null, 'D5', null,
  // Phrase B (bars 4-7)
  'A5', null, 'G5', 'E5', null, 'C5', 'D5', 'E5',
  'G5', null, 'E5', 'D5', null, 'B4', 'D5', 'E5',
  'G5', null, 'E5', 'D5', 'C5', null, 'E5', 'G5',
  'A5', 'G5', 'E5', null, 'C5', null, null, null,
];

const MELODY_LOBBY: (string | null)[] = [
  'E5', null, null, 'C5', null, null, 'A4', null,
  'D5', null, null, 'B4', null, null, 'G4', null,
  'D5', null, null, 'B4', null, null, 'G4', null,
  'E5', null, null, 'C5', null, 'D5', null, null,
  'C5', null, null, 'E5', null, null, 'G5', null,
  'D5', null, null, 'G5', null, null, 'E5', null,
  'B4', null, null, 'D5', null, null, 'G5', null,
  'E5', null, null, 'C5', null, null, null, null,
];

class SoundManager {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private bgmEnabled = true;
  private bgmVolume = 0.45;
  private bgmMood: BgmMood = 'lobby';

  private schedulerId: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;
  private isTabHidden = false;
  private duckTimeoutId: number | null = null;
  private isDucked = false;

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this.isTabHidden = document.hidden;
        if (this.isTabHidden) {
          this.stopScheduler();
        } else {
          this.syncBgmState();
        }
      });
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master BGM bus with warm low-pass filter
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 3800;
      filter.Q.value = 0.7;

      const gain = this.ctx.createGain();
      gain.gain.value = this.getEffectiveBgmGain();

      gain.connect(filter);
      filter.connect(this.ctx.destination);
      this.bgmGain = gain;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private getEffectiveBgmGain(): number {
    if (this.muted || !this.bgmEnabled) return 0;
    const base = this.bgmVolume * 0.24;
    return this.isDucked ? base * 0.22 : base;
  }

  private updateBgmGainSmooth(rampSeconds = 0.15) {
    if (!this.ctx || !this.bgmGain) return;
    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(this.getEffectiveBgmGain(), now, rampSeconds);
  }

  private duckBgm(durationMs: number) {
    if (!this.ctx || !this.bgmGain || this.muted || !this.bgmEnabled) return;
    this.isDucked = true;
    this.updateBgmGainSmooth(0.06);

    if (this.duckTimeoutId !== null) {
      window.clearTimeout(this.duckTimeoutId);
    }
    this.duckTimeoutId = window.setTimeout(() => {
      this.isDucked = false;
      this.updateBgmGainSmooth(0.28);
      this.duckTimeoutId = null;
    }, durationMs);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.updateBgmGainSmooth(0.08);
    this.syncBgmState();
  }

  isMuted(): boolean {
    return this.muted;
  }

  setBgmEnabled(enabled: boolean) {
    this.bgmEnabled = enabled;
    this.updateBgmGainSmooth(0.1);
    this.syncBgmState();
  }

  setBgmVolume(volume: number) {
    this.bgmVolume = Math.max(0.1, Math.min(1, volume));
    this.updateBgmGainSmooth(0.08);
  }

  setBgmMood(mood: BgmMood) {
    this.bgmMood = mood;
  }

  /**
   * Call on any user gesture (pointerdown/keydown/click) to unlock Web Audio and start BGM.
   */
  unlockAndSyncBgm() {
    if (this.muted || !this.bgmEnabled || this.isTabHidden) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.updateBgmGainSmooth(0.18);
    this.startScheduler();
  }

  private syncBgmState() {
    if (this.muted || !this.bgmEnabled || this.isTabHidden) {
      this.stopScheduler();
    } else if (this.ctx && this.ctx.state === 'running') {
      this.startScheduler();
    }
  }

  private startScheduler() {
    if (this.schedulerId !== null || !this.ctx) return;
    this.nextStepTime = this.ctx.currentTime + 0.06;
    this.schedulerId = window.setInterval(() => this.scheduleAhead(), 40);
  }

  private stopScheduler() {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  private getStepDurationSeconds(): number {
    const bpm = this.bgmMood === 'party' ? 122 : this.bgmMood === 'play' ? 116 : 104;
    // 1 step = 1 eighth-note (half a beat)
    return 60 / bpm / 2;
  }

  private scheduleAhead() {
    if (!this.ctx || !this.bgmGain || this.muted || !this.bgmEnabled || this.isTabHidden) {
      return;
    }
    if (this.ctx.state !== 'running') return;

    const lookahead = 0.14;
    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(this.currentStep, this.nextStepTime);
      this.nextStepTime += this.getStepDurationSeconds();
      this.currentStep = (this.currentStep + 1) % 64;
    }
  }

  private scheduleStep(step: number, time: number) {
    if (!this.ctx || !this.bgmGain) return;
    const barIndex = Math.floor(step / 8) % 4;
    const stepInBar = step % 8;
    const stepDur = this.getStepDurationSeconds();

    // 1. Warm electric piano chords (bouncy syncopated comping)
    const isChordHit = stepInBar === 0 || stepInBar === 3 || stepInBar === 6;
    if (isChordHit) {
      const chord = CHORDS[barIndex];
      const chordDur = stepInBar === 0 ? stepDur * 2.4 : stepDur * 1.4;
      const chordGain = stepInBar === 0 ? 0.13 : 0.085;
      chord.forEach((n) => {
        const freq = NOTE[n];
        if (freq) this.scheduleBgmVoice(freq, time, chordDur, 'sine', chordGain);
      });
    }

    // 2. Bouncy warm bassline
    const [root, fifth] = BASS_ROOTS[barIndex];
    if (stepInBar === 0 || stepInBar === 4) {
      this.scheduleBgmVoice(NOTE[root], time, stepDur * 1.5, 'triangle', 0.24);
    } else if (stepInBar === 6) {
      this.scheduleBgmVoice(NOTE[fifth], time, stepDur * 0.9, 'triangle', 0.19);
    } else if (stepInBar === 7 && this.bgmMood !== 'lobby') {
      this.scheduleBgmVoice(NOTE[root] * 2, time, stepDur * 0.7, 'triangle', 0.14);
    }

    // 3. Cute plucked marimba / kalimba melody
    const melodyPattern = this.bgmMood === 'lobby' ? MELODY_LOBBY : MELODY_PLAY;
    const melodyNote = melodyPattern[step];
    if (melodyNote && NOTE[melodyNote]) {
      const freq = NOTE[melodyNote];
      const gain = this.bgmMood === 'lobby' ? 0.14 : 0.2;
      this.schedulePluck(freq, time, stepDur * 1.35, gain);

      // Extra octave sparkle in 'party' mood
      if (this.bgmMood === 'party' && stepInBar % 2 === 0) {
        this.schedulePluck(freq * 2, time + 0.015, stepDur * 0.7, 0.055);
      }
    }

    // 4. Soft Party Percussion
    // Kick on beat 1 & 3 (steps 0 and 4), plus syncopated bounce on step 6 in play/party
    if (stepInBar === 0 || stepInBar === 4 || (stepInBar === 6 && this.bgmMood !== 'lobby')) {
      this.scheduleKick(time, stepInBar === 6 ? 0.16 : 0.26);
    }

    // Soft rim/clap on beats 2 & 4 (steps 2 and 6)
    if ((stepInBar === 2 || stepInBar === 6) && this.bgmMood !== 'lobby') {
      this.scheduleClap(time, 0.11);
    }

    // Light shaker on offbeats
    if (stepInBar % 2 === 1) {
      this.scheduleShaker(time, this.bgmMood === 'lobby' ? 0.035 : 0.055);
    }
  }

  private scheduleBgmVoice(
    freq: number,
    time: number,
    duration: number,
    type: OscillatorType,
    volume: number,
  ) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(this.bgmGain);

    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  private schedulePluck(freq: number, time: number, duration: number, volume: number) {
    if (!this.ctx || !this.bgmGain) return;
    // Fundamental sine + subtle 2nd harmonic for warm kalimba/marimba tone
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    const gain2 = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, time);

    gain1.gain.setValueAtTime(0.0001, time);
    gain1.gain.linearRampToValueAtTime(volume, time + 0.008);
    gain1.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    gain2.gain.setValueAtTime(0.0001, time);
    gain2.gain.linearRampToValueAtTime(volume * 0.25, time + 0.005);
    gain2.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(duration * 0.4, 0.12));

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(this.bgmGain);
    gain2.connect(this.bgmGain);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.02);
    osc2.stop(time + duration + 0.02);
  }

  private scheduleKick(time: number, volume: number) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(132, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.11);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

    osc.connect(gain);
    gain.connect(this.bgmGain);

    osc.start(time);
    osc.stop(time + 0.16);
  }

  private scheduleShaker(time: number, volume: number) {
    if (!this.ctx || !this.bgmGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(this.ctx);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(5200, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);

    src.start(time);
    src.stop(time + 0.055);
  }

  private scheduleClap(time: number, volume: number) {
    if (!this.ctx || !this.bgmGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(this.ctx);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1750, time);
    filter.Q.setValueAtTime(1.5, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.085);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);

    src.start(time);
    src.stop(time + 0.1);
  }

  // =====================
  // Sound Effects (SFX)
  // =====================
  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTap() {
    this.playTone(540, 0.075, 'triangle', 0.1);
  }

  playSelect() {
    this.playTone(523.25, 0.09, 'sine', 0.12, 0);
    this.playTone(659.25, 0.12, 'sine', 0.12, 0.06);
  }

  playPassPhone() {
    this.playTone(440, 0.09, 'sine', 0.1, 0);
    this.playTone(587.33, 0.13, 'triangle', 0.11, 0.07);
  }

  playSuspenseDrumroll() {
    this.duckBgm(1600);
    const freqs = [240, 260, 290, 320, 360, 410];
    freqs.forEach((f, idx) => {
      this.playTone(f, 0.11, 'triangle', 0.1, idx * 0.24);
    });
  }

  playCorrectReveal() {
    this.duckBgm(900);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.18, 'triangle', 0.14, i * 0.075);
    });
  }

  playMysteriousReveal() {
    this.duckBgm(750);
    this.playTone(392.0, 0.15, 'sine', 0.11, 0);
    this.playTone(466.16, 0.15, 'sine', 0.11, 0.09);
    this.playTone(587.33, 0.22, 'triangle', 0.12, 0.18);
  }

  playWinnerFanfare() {
    this.duckBgm(1400);
    const melody = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.11 },
      { f: 783.99, d: 0.12, t: 0.22 },
      { f: 1046.5, d: 0.25, t: 0.34 },
      { f: 783.99, d: 0.12, t: 0.56 },
      { f: 1046.5, d: 0.42, t: 0.68 },
    ];
    melody.forEach((m) => this.playTone(m.f, m.d, 'triangle', 0.15, m.t));
  }

  playTimerTick(urgent = false) {
    if (urgent) {
      // Heartbeat double-thump in final 5 seconds
      this.playTone(150, 0.08, 'sine', 0.14, 0);
      this.playTone(120, 0.1, 'sine', 0.12, 0.13);
      this.playTone(880, 0.05, 'triangle', 0.07, 0);
    } else {
      this.playTone(680, 0.04, 'sine', 0.05, 0);
    }
  }

  playTimeUp() {
    this.playTone(380, 0.12, 'sawtooth', 0.09, 0);
    this.playTone(260, 0.22, 'sawtooth', 0.09, 0.12);
  }

  playStreakBonus() {
    const notes = [659.25, 783.99, 987.77, 1318.51];
    notes.forEach((n, i) => {
      this.playTone(n, 0.14, 'sine', 0.11, i * 0.06);
    });
  }

  playWheelTick(stepIndex = 0) {
    const freq = 520 + (stepIndex % 6) * 55;
    this.playTone(freq, 0.045, 'triangle', 0.09, 0);
  }

  playWheelWin() {
    this.duckBgm(800);
    this.playTone(587.33, 0.12, 'triangle', 0.14, 0);
    this.playTone(783.99, 0.12, 'triangle', 0.14, 0.09);
    this.playTone(1174.66, 0.3, 'triangle', 0.15, 0.18);
  }
}

export const sound = new SoundManager();
