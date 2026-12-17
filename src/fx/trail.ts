import { FX } from '../config';
import type { Sprite } from '../gfx/sprites';

interface Ghost { x: number; y: number; life: number; flip: boolean }

/** Afterimages: translucent snapshots that fade out. Fixed pool. */
export class Trail {
  private ghosts: Ghost[] = Array.from({ length: FX.TRAIL.MAX }, () => ({ x: 0, y: 0, life: 0, flip: false }));
  private next = 0;
  private cooldown = 0;

  /** Call every step while emitting; spaced by INTERVAL. */
  emit(dt: number, x: number, y: number, flip: boolean): void {
    if (!FX.TRAIL.ENABLED) return;
    this.cooldown -= dt;
    if (this.cooldown > 0) return;
    this.cooldown = FX.TRAIL.INTERVAL;
    const g = this.ghosts[this.next];
    this.next = (this.next + 1) % this.ghosts.length;
    g.x = x; g.y = y; g.life = FX.TRAIL.LIFE; g.flip = flip;
  }

  update(dt: number): void {
    for (const g of this.ghosts) if (g.life > 0) g.life -= dt;
  }

  render(ctx: CanvasRenderingContext2D, sprite: Sprite): void {
    for (const g of this.ghosts) {
      if (g.life <= 0) continue;
      ctx.globalAlpha = (g.life / FX.TRAIL.LIFE) * FX.TRAIL.ALPHA;
      const dx = Math.round(g.x - sprite.w / 2), dy = Math.round(g.y - sprite.h / 2);
      if (g.flip) {
        ctx.save();
        ctx.translate(dx + sprite.w, dy);
        ctx.scale(-1, 1);
        ctx.drawImage(sprite.white, 0, 0);
        ctx.restore();
      } else ctx.drawImage(sprite.white, dx, dy);
    }
    ctx.globalAlpha = 1;
  }

  clear(): void {
    for (const g of this.ghosts) g.life = 0;
  }
}
