import { LIGHT, VIEW } from '../config';

export interface LightSource { x: number; y: number; r: number; intensity?: number }

/**
 * Darkness layer with light holes punched out (destination-out), then a
 * warm additive glow. One offscreen canvas reused every frame.
 */
export class Lighting {
  private cv = document.createElement('canvas');
  private c = this.cv.getContext('2d')!;

  constructor() {
    this.cv.width = VIEW.WIDTH;
    this.cv.height = VIEW.HEIGHT;
  }

  render(ctx: CanvasRenderingContext2D, lights: readonly LightSource[], darkness: number = LIGHT.DARKNESS): void {
    if (!LIGHT.ENABLED) return;
    const c = this.c;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);
    c.fillStyle = `rgba(8,4,16,${darkness})`;
    c.fillRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);
    c.globalCompositeOperation = 'destination-out';
    for (const l of lights) {
      const g = c.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
      g.addColorStop(0, `rgba(0,0,0,${l.intensity ?? 1})`);
      g.addColorStop(0.55, `rgba(0,0,0,${(l.intensity ?? 1) * 0.6})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    }
    ctx.drawImage(this.cv, 0, 0);

    // Warm bloom.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of lights) {
      const r = l.r * 0.5;
      const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
      g.addColorStop(0, `rgba(255,140,40,${0.16 * (l.intensity ?? 1)})`);
      g.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = g;
      ctx.fillRect(l.x - r, l.y - r, r * 2, r * 2);
    }
    ctx.restore();
  }
}
