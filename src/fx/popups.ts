import { FX } from '../config';
import { drawText } from '../ui/text';

interface Popup { x: number; y: number; text: string; color: string; life: number; size: number }

/** Floating text (score, combo). Ring-buffer pool. */
export class Popups {
  private items: Popup[] = Array.from({ length: FX.POPUPS.MAX }, () => ({ x: 0, y: 0, text: '', color: '', life: 0, size: 8 }));
  private next = 0;

  add(x: number, y: number, text: string, color = '#ffffff', size = 8): void {
    if (!FX.POPUPS.ENABLED) return;
    const p = this.items[this.next];
    this.next = (this.next + 1) % this.items.length;
    Object.assign(p, { x, y, text, color, size, life: FX.POPUPS.LIFE });
  }

  update(dt: number): void {
    for (const p of this.items) {
      if (p.life <= 0) continue;
      p.life -= dt;
      p.y -= (FX.POPUPS.RISE * dt * p.life) / FX.POPUPS.LIFE * 2;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    for (const p of this.items) {
      if (p.life <= 0) continue;
      const t = p.life / FX.POPUPS.LIFE;
      // Pop in: slightly larger for the first frames.
      const size = t > 0.85 ? p.size + 2 : p.size;
      ctx.globalAlpha = Math.min(1, t * 2);
      drawText(ctx, p.text, p.x, p.y, { align: 'center', baseline: 'middle', color: p.color, size });
    }
    ctx.globalAlpha = 1;
  }
}
