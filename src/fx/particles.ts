import { FX } from '../config';
import { rand } from '../core/math';

export interface ParticlePreset {
  count: number;
  speed: [number, number];
  life: [number, number];
  size: [number, number];
  colors: readonly string[];
  /** Spread in radians around the direction (2π = all around). */
  spread: number;
  drag?: number;
}

export const PRESETS = {
  hit: { count: 7, speed: [60, 140], life: [0.12, 0.3], size: [1, 2], colors: ['#fff6d0', '#f2c14e', '#ffffff'], spread: 1.4 },
  death: { count: 18, speed: [30, 120], life: [0.25, 0.6], size: [1, 3], colors: ['#ffffff'], spread: Math.PI * 2 },
  hurt: { count: 14, speed: [50, 130], life: [0.2, 0.45], size: [1, 2], colors: ['#e0413a', '#7a1622', '#ffffff'], spread: Math.PI * 2 },
  dash: { count: 3, speed: [10, 35], life: [0.15, 0.3], size: [1, 2], colors: ['#9c8a74', '#6a5a50'], spread: 1.2 },
  pickup: { count: 12, speed: [20, 60], life: [0.3, 0.6], size: [1, 2], colors: ['#e0413a', '#ff9a9a', '#ffffff'], spread: Math.PI * 2, drag: 2 },
  spark: { count: 4, speed: [20, 60], life: [0.1, 0.25], size: [1, 1], colors: ['#ff6a1e', '#ffe36b'], spread: Math.PI * 2 },
  spawn: { count: 6, speed: [10, 30], life: [0.2, 0.4], size: [1, 1], colors: ['#a35cd6', '#f2c14e'], spread: Math.PI * 2 },
} as const satisfies Record<string, ParticlePreset>;
export type PresetName = keyof typeof PRESETS;

/**
 * Struct-of-arrays particle pool: zero allocation after construction.
 * When full, the oldest slot is overwritten (ring buffer).
 */
export class Particles {
  private readonly n = FX.PARTICLES.MAX;
  private x = new Float32Array(this.n);
  private y = new Float32Array(this.n);
  private vx = new Float32Array(this.n);
  private vy = new Float32Array(this.n);
  private life = new Float32Array(this.n);
  private maxLife = new Float32Array(this.n);
  private size = new Uint8Array(this.n);
  private drag = new Float32Array(this.n);
  private color: string[] = new Array(this.n).fill('#fff');
  private head = 0;

  emit(name: PresetName, x: number, y: number, dirX = 1, dirY = 0, colorOverride?: string, countScale = 1): void {
    if (!FX.PARTICLES.ENABLED) return;
    const p: ParticlePreset = PRESETS[name];
    const base = Math.atan2(dirY, dirX);
    const count = Math.round(p.count * countScale);
    for (let k = 0; k < count; k++) {
      const i = this.head;
      this.head = (this.head + 1) % this.n;
      const a = base + (Math.random() - 0.5) * p.spread;
      const s = rand(p.speed[0], p.speed[1]);
      this.x[i] = x; this.y[i] = y;
      this.vx[i] = Math.cos(a) * s; this.vy[i] = Math.sin(a) * s;
      this.life[i] = this.maxLife[i] = rand(p.life[0], p.life[1]);
      this.size[i] = Math.round(rand(p.size[0], p.size[1]));
      this.drag[i] = p.drag ?? FX.PARTICLES.DRAG;
      this.color[i] = colorOverride && Math.random() < 0.6 ? colorOverride : p.colors[(Math.random() * p.colors.length) | 0];
    }
  }

  update(dt: number): void {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      const f = Math.exp(-this.drag[i] * dt);
      this.vx[i] *= f;
      this.vy[i] = this.vy[i] * f + FX.PARTICLES.GRAVITY * dt;
      this.x[i] += this.vx[i] * dt;
      this.y[i] += this.vy[i] * dt;
    }
  }

  get alive(): number {
    let c = 0;
    for (let i = 0; i < this.n; i++) if (this.life[i] > 0) c++;
    return c;
  }

  render(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue;
      const t = this.life[i] / this.maxLife[i];
      const s = Math.max(1, Math.round(this.size[i] * (0.5 + t * 0.5)));
      ctx.globalAlpha = Math.min(1, t * 1.5);
      ctx.fillStyle = this.color[i];
      ctx.fillRect(Math.round(this.x[i]), Math.round(this.y[i]), s, s);
    }
    ctx.globalAlpha = 1;
  }

  clear(): void {
    this.life.fill(0);
  }
}
