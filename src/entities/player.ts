import { PLAYER } from '../config';
import type { Input } from '../core/input';
import { Entity } from './entity';
import type { Arena } from '../systems/arena';
import { drawSprite, sprites } from '../gfx/sprites';

export const ATTACK_KEYS = ['Space', 'KeyJ', 'KeyZ'];
export const DODGE_KEYS = ['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyX'];

export class Player extends Entity {
  hp: number = PLAYER.MAX_HP;
  /** Last non-zero move direction (unit vector). */
  faceX = 1;
  faceY = 0;

  attackTimer = 0;
  attackCd = 0;
  /** Increments every swing so each enemy is hit at most once per swing. */
  swingId = 0;

  dodgeTimer = 0;
  dodgeCd = 0;
  dodgeDirX = 0;
  dodgeDirY = 0;
  /** Remaining invulnerability from dodge (i-frames). */
  dodgeInvuln = 0;
  /** Remaining invulnerability after being hurt. */
  hurtInvuln = 0;

  kbX = 0;
  kbY = 0;

  // One-step event flags for FX/audio.
  justAttacked = false;
  justDodged = false;

  constructor() {
    super(PLAYER.RADIUS);
  }

  get attacking(): boolean { return this.attackTimer > 0; }
  get dodging(): boolean { return this.dodgeTimer > 0; }
  get invulnerable(): boolean { return this.dodgeInvuln > 0 || this.hurtInvuln > 0; }
  get alive(): boolean { return this.hp > 0; }

  /** Slash hitbox center. */
  get slashX(): number { return this.x + this.faceX * PLAYER.ATTACK_REACH; }
  get slashY(): number { return this.y + this.faceY * PLAYER.ATTACK_REACH; }

  update(dt: number, input: Input, arena: Arena): void {
    this.savePrev();
    this.justAttacked = this.justDodged = false;
    this.attackTimer = Math.max(0, this.attackTimer - dt);
    this.attackCd = Math.max(0, this.attackCd - dt);
    this.dodgeTimer = Math.max(0, this.dodgeTimer - dt);
    this.dodgeCd = Math.max(0, this.dodgeCd - dt);
    this.dodgeInvuln = Math.max(0, this.dodgeInvuln - dt);
    this.hurtInvuln = Math.max(0, this.hurtInvuln - dt);

    const a = input.axis();
    if (a.x !== 0 || a.y !== 0) {
      this.faceX = a.x;
      this.faceY = a.y;
    }

    if (this.dodgeCd <= 0 && DODGE_KEYS.some((k) => input.pressed(k))) {
      this.dodgeTimer = PLAYER.DODGE_TIME;
      this.dodgeCd = PLAYER.DODGE_COOLDOWN;
      this.dodgeInvuln = PLAYER.DODGE_IFRAMES;
      this.dodgeDirX = this.faceX;
      this.dodgeDirY = this.faceY;
      this.justDodged = true;
    }
    if (this.attackCd <= 0 && ATTACK_KEYS.some((k) => input.pressed(k))) {
      this.attackTimer = PLAYER.ATTACK_ACTIVE;
      this.attackCd = PLAYER.ATTACK_COOLDOWN;
      this.swingId++;
      this.justAttacked = true;
    }

    let vx: number, vy: number;
    if (this.dodging) {
      vx = this.dodgeDirX * PLAYER.DODGE_SPEED;
      vy = this.dodgeDirY * PLAYER.DODGE_SPEED;
    } else {
      vx = a.x * PLAYER.SPEED;
      vy = a.y * PLAYER.SPEED;
    }
    const f = Math.exp(-PLAYER.KNOCKBACK_FRICTION * dt);
    this.kbX *= f;
    this.kbY *= f;
    this.x += (vx + this.kbX) * dt;
    this.y += (vy + this.kbY) * dt;
    arena.collide(this, this.hurtR);
  }

  hurt(fromX: number, fromY: number): void {
    this.hp--;
    this.hurtInvuln = PLAYER.HURT_IFRAMES;
    const dx = this.x - fromX, dy = this.y - fromY;
    const d = Math.hypot(dx, dy) || 1;
    this.kbX = (dx / d) * PLAYER.HURT_KNOCKBACK;
    this.kbY = (dy / d) * PLAYER.HURT_KNOCKBACK;
  }

  heal(n = 1): void {
    this.hp = Math.min(PLAYER.MAX_HP, this.hp + n);
  }

  render(ctx: CanvasRenderingContext2D, alpha: number, time: number): void {
    // Blink while hurt-invulnerable.
    if (this.hurtInvuln > 0 && Math.floor(time * 20) % 2 === 0) return;
    const x = this.rx(alpha), y = this.ry(alpha);
    ctx.globalAlpha = this.dodgeInvuln > 0 ? 0.55 : 1;
    drawSprite(ctx, sprites().player, x, y, this.faceX < 0);
    ctx.globalAlpha = 1;
    if (this.attacking) this.renderSlash(ctx, x, y);
  }

  private renderSlash(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const ang = Math.atan2(this.faceY, this.faceX);
    const t = 1 - this.attackTimer / PLAYER.ATTACK_ACTIVE;
    const sweep = Math.PI * 0.9;
    const start = ang - sweep / 2 + sweep * t * 0.3;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, PLAYER.ATTACK_REACH + 3, start, start + sweep * (0.6 + t * 0.4));
    ctx.stroke();
    ctx.strokeStyle = '#2bf0ff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, PLAYER.ATTACK_REACH + 6, start, start + sweep * (0.6 + t * 0.4));
    ctx.stroke();
  }
}
