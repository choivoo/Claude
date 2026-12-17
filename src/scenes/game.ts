import { ARENA, ENEMY_COMMON, PICKUP, PROJECTILE, VIEW, COMBO } from '../config';
import { chance } from '../core/math';
import { Player } from '../entities/player';
import { Enemy } from '../entities/enemy';
import { ProjectilePool } from '../entities/projectile';
import { Pickup } from '../entities/pickup';
import { Arena } from '../systems/arena';
import { circlesOverlap, SpatialGrid } from '../systems/collision';
import { Combo, scoreFor } from '../systems/combat';
import { Spawner } from '../systems/spawner';
import { renderHud } from '../ui/hud';
import { drawText } from '../ui/text';
import type { App, Scene } from './scene';

const MAX_ENEMY_R = 6;

export class GameScene implements Scene {
  readonly arena = new Arena();
  readonly player = new Player();
  readonly enemies: Enemy[] = [];
  readonly projectiles = new ProjectilePool(PROJECTILE.POOL);
  readonly pickups: Pickup[] = [];
  readonly combo = new Combo();
  private readonly spawner = new Spawner();
  private readonly grid = new SpatialGrid<Enemy>(ARENA.GRID_CELL);
  private readonly near: Enemy[] = [];

  score = 0;
  kills = 0;
  elapsed = 0;
  paused = false;
  /** Sim time incl. pauses-excluded; drives animations. */
  time = 0;

  constructor(private readonly app: App) {
    const b = this.arena.bounds;
    this.player.place(b.x + b.w / 2, b.y + b.h / 2);
  }

  onBlur(): void {
    this.paused = true;
  }

  entityCount(): number {
    return 1 + this.enemies.length + this.projectiles.count + this.pickups.length;
  }

  aliveEnemies(): number {
    return this.enemies.length;
  }

  addEnemy(e: Enemy): void {
    this.enemies.push(e);
  }

  update(dt: number): void {
    const input = this.app.input;
    if (input.pressed('KeyP') || input.pressed('Escape')) this.paused = !this.paused;
    if (this.paused) {
      if (input.pressed('KeyQ')) this.app.toTitle();
      return;
    }
    this.step(dt);
  }

  /** One simulation tick. */
  private step(dt: number): void {
    this.time += dt;
    this.elapsed += dt;
    const p = this.player;
    p.update(dt, this.app.input, this.arena);
    this.combo.update(dt);
    this.spawner.update(dt, this);

    const fire = (x: number, y: number, dx: number, dy: number): void => {
      this.projectiles.spawn(x, y, dx, dy);
    };
    for (const e of this.enemies) e.update(dt, p, this.arena, fire);
    this.projectiles.update(dt, this.arena);

    this.grid.clear();
    for (const e of this.enemies) if (!e.spawning) this.grid.insert(e);
    this.separate(dt);
    this.resolveCombat();

    for (const pk of this.pickups) {
      pk.update(dt);
      if (pk.active && circlesOverlap(p.x, p.y, p.hurtR, pk.x, pk.y, pk.r)) {
        pk.active = false;
        p.heal(1);
      }
    }
    compact(this.pickups, (x) => x.active);
    compact(this.enemies, (x) => x.active);

    if (!p.alive) this.app.gameOver(this);
  }

  /** Soft push between overlapping enemies so they don't stack. */
  private separate(dt: number): void {
    for (const a of this.enemies) {
      if (a.spawning) continue;
      this.near.length = 0;
      this.grid.query(a.x, a.y, a.hurtR + MAX_ENEMY_R, this.near);
      for (const b of this.near) {
        if (b === a || b.id < a.id) continue;
        const dx = b.x - a.x, dy = b.y - a.y, rr = a.hurtR + b.hurtR;
        const d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr || d2 < 1e-6) continue;
        const d = Math.sqrt(d2), push = ((rr - d) / d) * ENEMY_COMMON.SEPARATION * dt * 0.5;
        a.x -= dx * push; a.y -= dy * push;
        b.x += dx * push; b.y += dy * push;
      }
    }
  }

  private resolveCombat(): void {
    const p = this.player;
    // Player slash (hitbox) vs enemy hurtboxes.
    if (p.attacking) {
      this.near.length = 0;
      this.grid.query(p.slashX, p.slashY, 11 + MAX_ENEMY_R, this.near);
      for (const e of this.near) {
        if (!e.active || e.lastSwing === p.swingId) continue;
        if (!circlesOverlap(p.slashX, p.slashY, 11, e.x, e.y, e.hurtR)) continue;
        e.lastSwing = p.swingId;
        this.hitEnemy(e);
      }
    }
    if (p.invulnerable) return;
    // Enemy contact hitboxes vs player hurtbox.
    this.near.length = 0;
    this.grid.query(p.x, p.y, p.hurtR + MAX_ENEMY_R, this.near);
    for (const e of this.near) {
      if (e.active && circlesOverlap(p.x, p.y, p.hurtR, e.x, e.y, e.hitR)) {
        this.hurtPlayer(e.x, e.y);
        return;
      }
    }
    for (const pr of this.projectiles.items) {
      if (pr.active && circlesOverlap(p.x, p.y, p.hurtR, pr.x, pr.y, pr.r)) {
        pr.active = false;
        this.hurtPlayer(pr.x - pr.vx, pr.y - pr.vy);
        return;
      }
    }
  }

  private hitEnemy(e: Enemy): void {
    const p = this.player;
    const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1;
    this.combo.hit();
    this.score += scoreFor(COMBO.HIT_SCORE, this.combo.multiplier);
    const killed = e.damage(dx / d, dy / d, 0.08);
    if (killed) {
      this.kills++;
      this.score += scoreFor(e.def.score, this.combo.multiplier);
      if (chance(PICKUP.HEART_CHANCE)) this.pickups.push(new Pickup(e.x, e.y));
    }
  }

  private hurtPlayer(fromX: number, fromY: number): void {
    this.player.hurt(fromX, fromY);
    this.combo.reset();
  }

  render(ctx: CanvasRenderingContext2D, alpha: number): void {
    const a = this.paused ? 1 : alpha;
    const dbg = this.app.debug;
    this.arena.render(ctx);
    for (const pk of this.pickups) pk.render(ctx, this.time);
    for (const e of this.enemies) e.render(ctx, a, this.time);
    this.player.render(ctx, a, this.time);
    this.projectiles.render(ctx, a, this.time);

    if (dbg.visible) {
      for (const pl of this.arena.pillars) dbg.rect(ctx, pl.x, pl.y, pl.w, pl.h);
      for (const e of this.enemies) {
        if (e.spawning) continue;
        dbg.circle(ctx, e.x, e.y, e.hurtR, 'hurt');
        dbg.circle(ctx, e.x, e.y, e.hitR, 'hit');
      }
      dbg.circle(ctx, this.player.x, this.player.y, this.player.hurtR, 'hurt');
      if (this.player.attacking) dbg.circle(ctx, this.player.slashX, this.player.slashY, 11, 'hit');
      for (const pr of this.projectiles.items) if (pr.active) dbg.circle(ctx, pr.x, pr.y, pr.r, 'hit');
    }

    renderHud(ctx, {
      hp: this.player.hp, score: this.score, combo: this.combo.count, comboTimer: this.combo.timer,
      multiplier: this.combo.multiplier, elapsed: this.elapsed,
    });

    if (this.paused) {
      ctx.fillStyle = 'rgba(11,6,24,0.7)';
      ctx.fillRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);
      drawText(ctx, 'PAUSED', VIEW.WIDTH / 2, 66, { align: 'center', size: 16, color: '#2bf0ff' });
      drawText(ctx, 'P / ESC  RESUME', VIEW.WIDTH / 2, 96, { align: 'center' });
      drawText(ctx, 'Q  QUIT TO TITLE', VIEW.WIDTH / 2, 108, { align: 'center', color: '#8a7bb5' });
    }
  }
}

/** In-place filter (no new array). */
function compact<T>(arr: T[], keep: (t: T) => boolean): void {
  let j = 0;
  for (let i = 0; i < arr.length; i++) if (keep(arr[i])) arr[j++] = arr[i];
  arr.length = j;
}
