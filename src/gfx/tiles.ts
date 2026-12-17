import { ARENA, VIEW } from '../config';

/** Seeded RNG so the dungeon looks identical every boot. */
function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const shade = (base: [number, number, number], d: number): string =>
  `rgb(${base.map((c) => Math.max(0, Math.min(255, Math.round(c + d)))).join(',')})`;

/** Pre-renders the static dungeon (floor, walls, pillars) once. */
export function buildDungeon(): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = VIEW.WIDTH;
  cv.height = VIEW.HEIGHT;
  const c = cv.getContext('2d')!;
  const rnd = mulberry32(7);
  const L = ARENA.LEFT, T = ARENA.TOP, R = ARENA.RIGHT, B = ARENA.BOTTOM;

  // Outer wall mass.
  c.fillStyle = '#1b1218';
  c.fillRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);

  // Floor: 16x16 flagstones with mortar, per-stone tint, cracks, moss.
  for (let y = T; y < B; y += 16) {
    const off = ((y - T) / 16) % 2 ? 8 : 0;
    for (let x = L - off; x < R; x += 16) {
      const d = (rnd() - 0.5) * 22;
      c.fillStyle = shade([58, 48, 54], d);
      c.fillRect(x + 1, y + 1, 15, 15);
      c.fillStyle = shade([72, 60, 64], d); // top-left bevel
      c.fillRect(x + 1, y + 1, 15, 1);
      c.fillRect(x + 1, y + 1, 1, 15);
      c.fillStyle = shade([44, 36, 40], d);
      c.fillRect(x + 1, y + 15, 15, 1);
      for (let i = 0; i < 4; i++) {
        c.fillStyle = shade([60, 50, 54], (rnd() - 0.5) * 30);
        c.fillRect(x + 2 + Math.floor(rnd() * 12), y + 2 + Math.floor(rnd() * 12), 1, 1);
      }
      if (rnd() < 0.12) {
        c.fillStyle = '#2a2026';
        let cx = x + 4 + Math.floor(rnd() * 8), cy = y + 3;
        for (let i = 0; i < 6; i++) { c.fillRect(cx, cy, 1, 1); cx += rnd() < 0.5 ? 1 : 0; cy += 1; }
      }
      if (rnd() < 0.08) {
        c.fillStyle = '#3f5a2c';
        c.fillRect(x + 1, y + 13, 4, 2);
        c.fillRect(x + 2, y + 12, 2, 1);
      }
    }
  }
  c.fillStyle = '#1b1218';
  c.fillRect(0, 0, L, VIEW.HEIGHT);
  c.fillRect(R, 0, VIEW.WIDTH - R, VIEW.HEIGHT);
  c.fillRect(0, B, VIEW.WIDTH, VIEW.HEIGHT - B);

  // Back wall: bricks + wooden beams (under the HUD strip).
  for (let y = 0; y < T; y += 4) {
    const off = (y / 4) % 2 ? 4 : 0;
    for (let x = -off; x < VIEW.WIDTH; x += 8) {
      c.fillStyle = shade([86, 62, 58], (rnd() - 0.5) * 24);
      c.fillRect(x + 1, y + 1, 7, 3);
    }
  }
  c.fillStyle = '#4a2a16';
  c.fillRect(0, T - 3, VIEW.WIDTH, 3);
  c.fillStyle = '#7a4a2a';
  c.fillRect(0, T - 3, VIEW.WIDTH, 1);
  for (let x = 0; x < VIEW.WIDTH; x += 80) {
    c.fillStyle = '#4a2a16';
    c.fillRect(x, 0, 4, T);
    c.fillStyle = '#7a4a2a';
    c.fillRect(x, 0, 1, T);
  }
  // Side/bottom wall trim.
  c.fillStyle = '#2c1f22';
  c.fillRect(L - 2, T, 2, B - T);
  c.fillRect(R, T, 2, B - T);
  c.fillRect(L - 2, B, R - L + 4, 2);
  // Wall shadow cast onto floor.
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.fillRect(L, T, R - L, 4);

  // Pillars: stone blocks with a gold banner band.
  for (const p of ARENA.PILLARS) {
    c.fillStyle = 'rgba(0,0,0,0.4)';
    c.fillRect(p.x + 2, p.y + p.h, p.w, 3);
    c.fillStyle = '#5a4c52';
    c.fillRect(p.x, p.y, p.w, p.h);
    c.fillStyle = '#7a6a70';
    c.fillRect(p.x, p.y, p.w, 2);
    c.fillStyle = '#3a2f34';
    c.fillRect(p.x, p.y + p.h - 2, p.w, 2);
    c.fillRect(p.x + p.w / 2, p.y + 2, 1, p.h - 4);
    c.fillStyle = '#a8741a';
    c.fillRect(p.x, p.y + 6, p.w, 2);
    c.fillStyle = '#f2c14e';
    c.fillRect(p.x, p.y + 6, p.w, 1);
    c.strokeStyle = '#1a1020';
    c.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
  }
  return cv;
}

/** Animated torch flame on the back wall. */
export function drawTorch(c: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  c.fillStyle = '#4a2a16';
  c.fillRect(x - 1, y, 3, 5);
  c.fillStyle = '#a8741a';
  c.fillRect(x - 2, y - 1, 5, 2);
  const f = Math.floor(t * 10 + x) % 3;
  c.fillStyle = '#ff6a1e';
  c.fillRect(x - 2, y - 5 + (f === 1 ? 1 : 0), 5, 4);
  c.fillStyle = '#ffb63a';
  c.fillRect(x - 1, y - 6 + f % 2, 3, 4);
  c.fillStyle = '#fff1a8';
  c.fillRect(x, y - 4, 1, 2);
}
