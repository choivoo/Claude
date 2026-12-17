import { COLORS, DEBUG } from '../config';

export interface DebugStats {
  fps: number;
  entities: number;
  dt: number;
}

/** F1-toggled overlay: stats + hitbox/hurtbox outlines. */
export class DebugOverlay {
  visible: boolean = DEBUG.ENABLED_AT_START;

  toggle(): void { this.visible = !this.visible; }

  /** Green = hurtbox (takes damage), red = hitbox (deals damage). */
  circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, kind: 'hurt' | 'hit'): void {
    if (!this.visible) return;
    ctx.strokeStyle = kind === 'hurt' ? '#7dff6a' : '#ff3355';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(Math.round(x) + 0.5, Math.round(y) + 0.5, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    if (!this.visible) return;
    ctx.strokeStyle = '#2b8cff';
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }

  render(ctx: CanvasRenderingContext2D, s: DebugStats): void {
    if (!this.visible) return;
    const lines = [`FPS ${s.fps.toFixed(0)}`, `ENT ${s.entities}`, `DT  ${(s.dt * 1000).toFixed(1)}ms`];
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(2, 2, 62, lines.length * 9 + 4);
    ctx.fillStyle = COLORS.DEBUG;
    ctx.font = '8px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, 5, 5 + i * 9));
  }
}
