import { PROJECTILE } from '../config';
import type { Arena } from '../systems/arena';
import { circleRectOverlap } from '../systems/collision';

export class Projectile {
  x = 0; y = 0; prevX = 0; prevY = 0; vx = 0; vy = 0; life = 0;
  readonly r = PROJECTILE.RADIUS;
  active = false;
}

/** Fixed-size pool: no allocation during play. */
export class ProjectilePool {
  readonly items: Projectile[] = [];
  onExpire: ((p: Projectile) => void) | null = null;

  constructor(size: number) {
    for (let i = 0; i < size; i++) this.items.push(new Projectile());
  }

  spawn(x: number, y: number, dirX: number, dirY: number, speed: number = PROJECTILE.SPEED): Projectile | null {
    const p = this.items.find((it) => !it.active);
    if (!p) return null;
    p.x = p.prevX = x;
    p.y = p.prevY = y;
    p.vx = dirX * speed;
    p.vy = dirY * speed;
    p.life = PROJECTILE.LIFE;
    p.active = true;
    return p;
  }

  update(dt: number, arena: Arena): void {
    const b = arena.bounds;
    for (const p of this.items) {
      if (!p.active) continue;
      p.prevX = p.x;
      p.prevY = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      const out = p.x < b.x || p.y < b.y || p.x > b.x + b.w || p.y > b.y + b.h;
      if (p.life <= 0 || out || arena.pillars.some((r) => circleRectOverlap(p.x, p.y, p.r, r))) {
        p.active = false;
        this.onExpire?.(p);
      }
    }
  }

  get count(): number {
    let n = 0;
    for (const p of this.items) if (p.active) n++;
    return n;
  }

  clear(): void {
    for (const p of this.items) p.active = false;
  }

  render(ctx: CanvasRenderingContext2D, alpha: number, time: number): void {
    for (const p of this.items) {
      if (!p.active) continue;
      const x = p.prevX + (p.x - p.prevX) * alpha, y = p.prevY + (p.y - p.prevY) * alpha;
      const sp = Math.hypot(p.vx, p.vy) || 1;
      const tx = -p.vx / sp, ty = -p.vy / sp;
      // Fireball: tail embers + core.
      ctx.fillStyle = '#a8261a';
      ctx.fillRect(Math.round(x + tx * 5) - 1, Math.round(y + ty * 5) - 1, 2, 2);
      ctx.fillStyle = '#ff6a1e';
      ctx.beginPath();
      ctx.arc(x + tx * 2, y + ty * 2, p.r + 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = Math.floor(time * 20) % 2 ? '#ffb63a' : '#ffe36b';
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff6d0';
      ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
    }
  }
}
