import { ARENA, VIEW } from '../config';
import { clampCircleInRect, resolveCircleRect, type Point, type Rect } from './collision';

/** Static level geometry: outer walls + solid pillars. */
export class Arena {
  readonly bounds: Rect = {
    x: ARENA.LEFT, y: ARENA.TOP, w: ARENA.RIGHT - ARENA.LEFT, h: ARENA.BOTTOM - ARENA.TOP,
  };
  readonly pillars: readonly Rect[] = ARENA.PILLARS;

  /** Resolve a circle against walls and pillars. Returns true if anything was hit. */
  collide(o: Point, r: number): boolean {
    let hit = clampCircleInRect(o, r, this.bounds);
    for (const p of this.pillars) hit = resolveCircleRect(o, r, p) || hit;
    // A pillar push can shove into a wall near corners; clamp again.
    return clampCircleInRect(o, r, this.bounds) || hit;
  }

  render(ctx: CanvasRenderingContext2D): void {
    const b = this.bounds;
    ctx.fillStyle = ARENA.WALL_COLOR;
    ctx.fillRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);
    ctx.fillStyle = '#0b0618';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = ARENA.FLOOR_DOT;
    for (let x = b.x + 8; x < b.x + b.w; x += 16)
      for (let y = b.y + 8; y < b.y + b.h; y += 16) ctx.fillRect(x, y, 1, 1);
    ctx.strokeStyle = ARENA.WALL_EDGE;
    ctx.lineWidth = 1;
    ctx.strokeRect(b.x - 0.5, b.y - 0.5, b.w + 1, b.h + 1);
    for (const p of this.pillars) {
      ctx.fillStyle = ARENA.WALL_COLOR;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
    }
  }
}
