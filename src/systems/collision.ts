import { clamp } from '../core/math';

export interface Circle { x: number; y: number; r: number }
export interface Rect { x: number; y: number; w: number; h: number }
export interface Point { x: number; y: number }

export function circlesOverlap(ax: number, ay: number, ar: number, bx: number, by: number, br: number): boolean {
  const dx = bx - ax, dy = by - ay, rr = ar + br;
  return dx * dx + dy * dy < rr * rr;
}

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function circleRectOverlap(cx: number, cy: number, r: number, rect: Rect): boolean {
  const nx = clamp(cx, rect.x, rect.x + rect.w);
  const ny = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - nx, dy = cy - ny;
  return dx * dx + dy * dy < r * r;
}

/** Push a circle out of a rect along the shortest axis. Returns true if it moved. */
export function resolveCircleRect(o: Point, r: number, rect: Rect): boolean {
  const nx = clamp(o.x, rect.x, rect.x + rect.w);
  const ny = clamp(o.y, rect.y, rect.y + rect.h);
  const dx = o.x - nx, dy = o.y - ny;
  const d2 = dx * dx + dy * dy;
  if (d2 >= r * r) return false;
  if (d2 > 1e-9) {
    const d = Math.sqrt(d2);
    o.x = nx + (dx / d) * r;
    o.y = ny + (dy / d) * r;
    return true;
  }
  // Center is inside the rect: exit via nearest side.
  const left = o.x - rect.x, right = rect.x + rect.w - o.x;
  const top = o.y - rect.y, bottom = rect.y + rect.h - o.y;
  const m = Math.min(left, right, top, bottom);
  if (m === left) o.x = rect.x - r;
  else if (m === right) o.x = rect.x + rect.w + r;
  else if (m === top) o.y = rect.y - r;
  else o.y = rect.y + rect.h + r;
  return true;
}

/** Keep a circle fully inside bounds. Returns true if clamped. */
export function clampCircleInRect(o: Point, r: number, b: Rect): boolean {
  const x = clamp(o.x, b.x + r, b.x + b.w - r);
  const y = clamp(o.y, b.y + r, b.y + b.h - r);
  const hit = x !== o.x || y !== o.y;
  o.x = x;
  o.y = y;
  return hit;
}

/**
 * Uniform grid broad-phase. Items are bucketed by center; queries
 * must pass a radius that already includes the largest item radius.
 * Buckets are recycled to avoid per-frame allocation.
 */
export class SpatialGrid<T extends Point> {
  private cells = new Map<number, T[]>();
  private spare: T[][] = [];

  constructor(private readonly cell: number) {}

  private key(cx: number, cy: number): number {
    return (cx + 512) * 1024 + (cy + 512);
  }

  clear(): void {
    for (const arr of this.cells.values()) {
      arr.length = 0;
      this.spare.push(arr);
    }
    this.cells.clear();
  }

  insert(item: T): void {
    const k = this.key(Math.floor(item.x / this.cell), Math.floor(item.y / this.cell));
    let arr = this.cells.get(k);
    if (!arr) {
      arr = this.spare.pop() ?? [];
      this.cells.set(k, arr);
    }
    arr.push(item);
  }

  /** Appends candidates near (x,y) within radius r to `out` and returns it. */
  query(x: number, y: number, r: number, out: T[]): T[] {
    const x0 = Math.floor((x - r) / this.cell), x1 = Math.floor((x + r) / this.cell);
    const y0 = Math.floor((y - r) / this.cell), y1 = Math.floor((y + r) / this.cell);
    for (let cx = x0; cx <= x1; cx++) {
      for (let cy = y0; cy <= y1; cy++) {
        const arr = this.cells.get(this.key(cx, cy));
        if (arr) for (let i = 0; i < arr.length; i++) out.push(arr[i]);
      }
    }
    return out;
  }
}
