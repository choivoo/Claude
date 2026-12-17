import { AUDIO } from '../config';
import { settings } from '../core/settings';

type Wave = OscillatorType;

/**
 * Synthesized SFX via Web Audio. The AudioContext is created/resumed on the
 * first user gesture (autoplay policy); before that every call is a no-op.
 */
export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private last = new Map<string, number>();

  /** Call from a user gesture handler. Safe to call repeatedly. */
  unlock(): void {
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        this.applyVolume();
        const len = this.ctx.sampleRate;
        this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noise.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  get ready(): boolean { return this.ctx !== null && this.ctx.state === 'running'; }

  applyVolume(): void {
    if (this.master) this.master.gain.value = settings.muted ? 0 : AUDIO.MASTER_VOLUME;
  }

  private gate(name: string): boolean {
    if (!this.ctx || !this.master || settings.muted) return false;
    const now = this.ctx.currentTime;
    if (now - (this.last.get(name) ?? -1) < AUDIO.MIN_RETRIGGER) return false;
    this.last.set(name, now);
    return true;
  }

  private jitter(): number {
    return 1 + (Math.random() * 2 - 1) * AUDIO.PITCH_JITTER;
  }

  /** Oscillator with exponential pitch sweep and AD envelope. */
  private tone(wave: Wave, f0: number, f1: number, dur: number, vol: number, delay = 0, j = 1): void {
    const c = this.ctx!, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(f0 * j, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1 * j), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  /** Filtered noise burst with optional filter sweep. */
  private hiss(type: BiquadFilterType, f0: number, f1: number, dur: number, vol: number, delay = 0, j = 1): void {
    const c = this.ctx!, t = c.currentTime + delay;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise;
    f.type = type;
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(f0 * j, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(40, f1 * j), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.master!);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
  }

  swing(): void {
    if (!this.gate('swing')) return;
    const j = this.jitter();
    this.hiss('bandpass', 900, 3800, 0.13, 0.5, 0, j);
  }

  hit(): void {
    if (!this.gate('hit')) return;
    const j = this.jitter();
    this.tone('square', 300, 70, 0.09, 0.28, 0, j);
    this.hiss('lowpass', 3000, 400, 0.07, 0.45, 0, j);
  }

  kill(): void {
    if (!this.gate('kill')) return;
    const j = this.jitter();
    this.tone('sawtooth', 220, 40, 0.28, 0.25, 0, j);
    this.hiss('lowpass', 2500, 120, 0.3, 0.55, 0, j);
    this.tone('square', 880, 1320, 0.06, 0.08, 0.02, j);
  }

  dodge(): void {
    if (!this.gate('dodge')) return;
    const j = this.jitter();
    this.hiss('highpass', 1200, 5000, 0.12, 0.3, 0, j);
    this.tone('sine', 280, 700, 0.1, 0.12, 0, j);
  }

  hurt(): void {
    if (!this.gate('hurt')) return;
    this.tone('sawtooth', 260, 55, 0.3, 0.32);
    this.tone('square', 130, 50, 0.3, 0.18, 0.02);
    this.hiss('lowpass', 1800, 200, 0.25, 0.5);
  }

  combo(mult: number): void {
    if (!this.gate('combo')) return;
    const base = 440 * Math.pow(2, (Math.min(mult, 4) - 1) / 3);
    [1, 1.25, 1.5, 2].forEach((r, i) => this.tone('square', base * r, base * r, 0.07, 0.12, i * 0.045));
  }

  pickup(): void {
    if (!this.gate('pickup')) return;
    [660, 880, 1320].forEach((f, i) => this.tone('triangle', f, f, 0.09, 0.22, i * 0.06));
  }

  fireball(): void {
    if (!this.gate('fireball')) return;
    const j = this.jitter();
    this.hiss('bandpass', 300, 900, 0.22, 0.3, 0, j);
    this.tone('sine', 160, 90, 0.2, 0.12, 0, j);
  }

  gameOver(): void {
    if (!this.gate('gameover')) return;
    [392, 330, 262, 196].forEach((f, i) => this.tone('sawtooth', f, f * 0.98, 0.32, 0.18, i * 0.22));
  }

  ui(): void {
    if (!this.gate('ui')) return;
    this.tone('square', 990, 990, 0.04, 0.1);
  }
}
