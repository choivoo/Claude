import { ARENA, LIGHT } from '../config';
import { clampCircleInRect, resolveCircleRect, type Point, type Rect } from './collision';
import { buildDungeon, drawTorch } from '../gfx/tiles';

let dungeon: HTMLCanvasElement | null = null;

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
    return clampCircleInRect(o, r, this.bounds) || hit;
  }

  render(ctx: CanvasRenderingContext2D, time = 0): void {
    dungeon ??= buildDungeon();
    ctx.drawImage(dungeon, 0, 0);
    for (const t of LIGHT.TORCHES) drawTorch(ctx, t.x, t.y, time);
  }
}
