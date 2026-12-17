import { describe, it, expect } from 'vitest';
import {
  circlesOverlap, rectsOverlap, circleRectOverlap, resolveCircleRect, clampCircleInRect, SpatialGrid,
} from './collision';

describe('collision', () => {
  it('circles', () => {
    expect(circlesOverlap(0, 0, 5, 9, 0, 5)).toBe(true);
    expect(circlesOverlap(0, 0, 5, 10, 0, 5)).toBe(false); // touching is not overlap
    expect(circlesOverlap(0, 0, 1, 3, 3, 1)).toBe(false);
  });
  it('rects', () => {
    const a = { x: 0, y: 0, w: 10, h: 10 };
    expect(rectsOverlap(a, { x: 9, y: 9, w: 5, h: 5 })).toBe(true);
    expect(rectsOverlap(a, { x: 10, y: 0, w: 5, h: 5 })).toBe(false);
  });
  it('circle vs rect', () => {
    const r = { x: 10, y: 10, w: 10, h: 10 };
    expect(circleRectOverlap(5, 15, 6, r)).toBe(true);
    expect(circleRectOverlap(5, 15, 5, r)).toBe(false);
    expect(circleRectOverlap(7, 7, 4, r)).toBe(false); // corner gap: dist ~4.24
    expect(circleRectOverlap(15, 15, 1, r)).toBe(true); // inside
  });
  it('resolve pushes circle out of rect', () => {
    const r = { x: 10, y: 10, w: 10, h: 10 };
    const o = { x: 8, y: 15 };
    expect(resolveCircleRect(o, 4, r)).toBe(true);
    expect(o.x).toBeCloseTo(6);
    expect(circleRectOverlap(o.x, o.y, 4, r)).toBe(false);
    const inside = { x: 11, y: 15 };
    resolveCircleRect(inside, 2, r);
    expect(inside.x).toBe(8);
    const far = { x: 0, y: 0 };
    expect(resolveCircleRect(far, 2, r)).toBe(false);
  });
  it('clamp inside bounds', () => {
    const o = { x: -5, y: 50 };
    expect(clampCircleInRect(o, 3, { x: 0, y: 0, w: 100, h: 40 })).toBe(true);
    expect(o).toEqual({ x: 3, y: 37 });
  });
  it('spatial grid finds neighbours only', () => {
    const g = new SpatialGrid<{ x: number; y: number }>(32);
    const a = { x: 10, y: 10 }, b = { x: 40, y: 10 }, c = { x: 300, y: 150 };
    [a, b, c].forEach((p) => g.insert(p));
    const out = g.query(20, 10, 25, []);
    expect(out).toContain(a);
    expect(out).toContain(b);
    expect(out).not.toContain(c);
    g.clear();
    expect(g.query(20, 10, 25, [])).toHaveLength(0);
  });
});
