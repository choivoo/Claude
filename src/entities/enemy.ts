import { ENEMIES, ENEMY_COMMON, type EnemyKind } from '../config';
import { Entity } from './entity';
import type { Arena } from '../systems/arena';
import type { Point } from '../systems/collision';
import { drawSprite, sprites } from '../gfx/sprites';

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
  fireTimer: number = ENEMY_COMMON.MAGE_FIRE_INTERVAL * (0.5 + Math.random() * 0.5);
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
    return this.kind === 'mage' && !this.spawning && this.fireTimer < ENEMY_COMMON.MAGE_CHARGE_TIME;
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
      case 'bat': {
        const w = Math.sin(this.age * ENEMY_COMMON.BAT_WOBBLE_FREQ) * ENEMY_COMMON.BAT_WOBBLE_AMP;
        vx = (nx - ny * w) * speed;
        vy = (ny + nx * w) * speed;
        break;
      }
      case 'mage': {
        const keep = ENEMY_COMMON.MAGE_KEEP_DIST;
        const radial = dist < keep - 10 ? -1 : dist > keep + 10 ? 1 : 0;
        // Strafe around the player.
        vx = (nx * radial - ny * 0.6) * speed;
        vy = (ny * radial + nx * 0.6) * speed;
        this.fireTimer -= dt;
        if (this.fireTimer <= 0) {
          this.fireTimer = ENEMY_COMMON.MAGE_FIRE_INTERVAL / this.speedScale;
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
      // Telegraph: shrinking blinking ring.
      if (Math.floor(time * 16) % 2 === 0) return;
      const t = this.spawnTimer / ENEMY_COMMON.SPAWN_TELEGRAPH;
      ctx.strokeStyle = this.def.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(Math.round(x) + 0.5, Math.round(y) + 0.5, 2 + t * 8, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }
    if (this.charging) {
      ctx.fillStyle = 'rgba(255,243,107,0.5)';
      const r = 2 + (1 - this.fireTimer / ENEMY_COMMON.MAGE_CHARGE_TIME) * 5;
      ctx.beginPath();
      ctx.arc(x, y, r + this.hurtR, 0, Math.PI * 2);
      ctx.fill();
    }
    const bob = this.kind === 'bat' ? Math.round(Math.sin(this.age * 12)) : 0;
    drawSprite(ctx, sprites()[this.kind], x, y + bob, this.facingLeft, this.flash > 0);
  }
}
