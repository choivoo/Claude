import { COLORS, DEBUG } from '../config';

export interface DebugStats {
  fps: number;
  entities: number;
  dt: number;
}

/** F1-toggled overlay showing FPS, entity count and frame dt. */
export class DebugOverlay {
  visible: boolean = DEBUG.ENABLED_AT_START;

  toggle(): void { this.visible = !this.visible; }

  render(ctx: CanvasRenderingContext2D, s: DebugStats): void {
    if (!this.visible) return;
    const lines = [
      `FPS ${s.fps.toFixed(0)}`,
      `ENT ${s.entities}`,
      `DT  ${(s.dt * 1000).toFixed(1)}ms`,
    ];
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(2, 2, 62, lines.length * 9 + 4);
    ctx.fillStyle = COLORS.DEBUG;
    ctx.font = '8px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, 5, 5 + i * 9));
  }
}
