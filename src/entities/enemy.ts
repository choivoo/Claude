import { ENEMIES, ENEMY_COMMON, type EnemyKind } from '../config';
import { Entity } from './entity';
import type { Arena } from '../systems/arena';
import type { Point } from '../systems/collision';
import { drawShadow, drawSprite, sprites } from '../gfx/sprites';

export type FireFn = (x: number, y: number, dirX: number, dirY: number) => void;

export class Enemy extends Entity {
  hp: number;
  readonly def: (typeof ENEMIES)[EnemyKind];
  /** >0 while the spawn telegraph plays; not collidable yet. */
  spawnTimer: number = ENEMY_COMMON.SPAWN_TELEGRAPH;
  lastSwing = -1;
  flash = 0;
  kbX = 0;
  kbY = 0;
  age = Math.random() * 10;
  fireTimer: number = ENEMY_COMMON.SHAMAN_FIRE_INTERVAL * (0.5 + Math.random() * 0.5);
  facingLeft = false;

  constructor(readonly kind: EnemyKind, x: number, y: number, private readonly speedScale: number) {
    super(ENEMIES[kind].radius);
    this.def = ENEMIES[kind];
    this.hp = this.def.hp;
    this.place(x, y);
  }

  get spawning(): boolean { return this.spawnTimer > 0; }
  get hitR(): number { return this.hurtR * ENEMY_COMMON.HITBOX_SCALE; }
  get charging(): boolean {
    return this.kind === 'shaman' && !this.spawning && this.fireTimer < ENEMY_COMMON.SHAMAN_CHARGE_TIME;
  }

  update(dt: number, target: Point, arena: Arena, fire: FireFn): void {
    this.savePrev();
    this.flash = Math.max(0, this.flash - dt);
    if (this.spawning) {
      this.spawnTimer -= dt;
      return;
    }
    this.age += dt;
    const dx = target.x - this.x, dy = target.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist, ny = dy / dist;
    const speed = this.def.speed * this.speedScale;
    let vx = 0, vy = 0;

    switch (this.kind) {
      case 'slime': {
        // Hop: speed pulses.
        const hop = 0.4 + 0.9 * Math.max(0, Math.sin(this.age * 5));
        vx = nx * speed * hop;
        vy = ny * speed * hop;
        break;
      }
      case 'wolf': {
        const w = Math.sin(this.age * ENEMY_COMMON.WOLF_WOBBLE_FREQ) * ENEMY_COMMON.WOLF_WOBBLE_AMP;
        vx = (nx - ny * w) * speed;
        vy = (ny + nx * w) * speed;
        break;
      }
      case 'shaman': {
        const keep = ENEMY_COMMON.SHAMAN_KEEP_DIST;
        const radial = dist < keep - 10 ? -1 : dist > keep + 10 ? 1 : 0;
        // Strafe around the player.
        vx = (nx * radial - ny * 0.6) * speed;
        vy = (ny * radial + nx * 0.6) * speed;
        this.fireTimer -= dt;
        if (this.fireTimer <= 0) {
          this.fireTimer = ENEMY_COMMON.SHAMAN_FIRE_INTERVAL / this.speedScale;
          fire(this.x, this.y, nx, ny);
        }
        break;
      }
    }
    if (Math.abs(vx) > 1) this.facingLeft = vx < 0;
    const f = Math.exp(-ENEMY_COMMON.FRICTION * dt);
    this.kbX *= f;
    this.kbY *= f;
    this.x += (vx + this.kbX) * dt;
    this.y += (vy + this.kbY) * dt;
    arena.collide(this, this.hurtR);
  }

  /** Returns true if this hit killed it. */
  damage(dirX: number, dirY: number, flashTime: number): boolean {
    this.hp--;
    this.flash = flashTime;
    this.kbX = dirX * ENEMY_COMMON.KNOCKBACK;
    this.kbY = dirY * ENEMY_COMMON.KNOCKBACK;
    if (this.hp <= 0) this.active = false;
    return !this.active;
  }

  render(ctx: CanvasRenderingContext2D, alpha: number, time: number): void {
    const x = this.rx(alpha), y = this.ry(alpha);
    if (this.spawning) {
      // Telegraph: dark summoning circle closing in.
      const t = this.spawnTimer / ENEMY_COMMON.SPAWN_TELEGRAPH;
      ctx.strokeStyle = Math.floor(time * 14) % 2 ? this.def.color : '#f2c14e';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(Math.round(x) + 0.5, Math.round(y) + 4.5, 3 + t * 9, 1.5 + t * 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }
    drawShadow(ctx, x, y + 5, this.kind === 'wolf' ? 12 : 10);
    if (this.charging) {
      const r = 2 + (1 - this.fireTimer / ENEMY_COMMON.SHAMAN_CHARGE_TIME) * 4;
      ctx.fillStyle = 'rgba(255,154,46,0.55)';
      ctx.beginPath();
      ctx.arc(x + (this.facingLeft ? -6 : 6), y - 4, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const frame = Math.floor(this.age * (this.kind === 'wolf' ? 10 : 5)) % 2;
    const sp = sprites()[`${this.kind}${frame as 0 | 1}` as const];
    // Sprites face right by default.
    drawSprite(ctx, sp, x, y - 1, this.facingLeft, this.flash > 0);
  }
}
