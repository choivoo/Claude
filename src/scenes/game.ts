import { ARENA, COLORS, COMBO, ENEMY_COMMON, FX, LIGHT, PICKUP, PLAYER, PROJECTILE, VIEW } from '../config';
import { chance } from '../core/math';
import { settings } from '../core/settings';
import { Player } from '../entities/player';
import { Enemy } from '../entities/enemy';
import { ProjectilePool } from '../entities/projectile';
import { Pickup } from '../entities/pickup';
import { Arena } from '../systems/arena';
import { circlesOverlap, SpatialGrid } from '../systems/collision';
import { Combo, scoreFor } from '../systems/combat';
import { Spawner } from '../systems/spawner';
import { HitStop } from '../fx/hitstop';
import { Shake } from '../fx/shake';
import { Trail } from '../fx/trail';
import { Particles } from '../fx/particles';
import { Popups } from '../fx/popups';
import { Lighting, type LightSource } from '../gfx/lighting';
import { sprites } from '../gfx/sprites';
import { renderHud, plaque } from '../ui/hud';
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

  // FX
  readonly hitstop = new HitStop();
  readonly shake = new Shake();
  readonly trail = new Trail();
  readonly particles = new Particles();
  readonly popups = new Popups();
  private readonly lighting = new Lighting();
  private readonly lights: LightSource[] = [];
  private screenFlash = 0;
  private screenFlashColor = '#ffffff';
  displayScore = 0;

  score = 0;
  kills = 0;
  elapsed = 0;
  paused = false;
  /** Simulation time (stops when paused); drives animations. */
  time = 0;

  constructor(private readonly app: App) {
    const b = this.arena.bounds;
    this.player.place(b.x + b.w / 2, b.y + b.h / 2);
    this.projectiles.onExpire = (p) => this.particles.emit('spark', p.x, p.y);
  }

  onBlur(): void {
    this.paused = true;
  }

  entityCount(): number {
    return 1 + this.enemies.length + this.projectiles.count + this.pickups.length + this.particles.alive;
  }

  aliveEnemies(): number {
    return this.enemies.length;
  }

  addEnemy(e: Enemy): void {
    this.enemies.push(e);
    this.particles.emit('spawn', e.x, e.y + 4);
  }

  update(dt: number): void {
    const input = this.app.input;
    if (input.pressed('KeyP') || input.pressed('Escape')) {
      this.paused = !this.paused;
      this.app.sfx.ui();
    }
    if (this.paused) {
      if (input.pressed('KeyQ')) this.app.toTitle();
      if (input.pressed('KeyV')) this.app.toggleReduceMotion();
      return;
    }
    this.shake.update(dt);
    if (this.hitstop.consume(dt)) return; // freeze-frame on impact
    this.step(dt);
  }

  /** Keep particles/popups alive behind the game-over screen. */
  updateFxOnly(dt: number): void {
    this.shake.update(dt);
    this.particles.update(dt);
    this.popups.update(dt);
    this.trail.update(dt);
    this.screenFlash = Math.max(0, this.screenFlash - dt);
  }

  /** One simulation tick. */
  private step(dt: number): void {
    this.time += dt;
    this.elapsed += dt;
    const p = this.player;
    const sfx = this.app.sfx;
    p.update(dt, this.app.input, this.arena);
    if (p.justAttacked) sfx.swing();
    if (p.justDodged) {
      sfx.dodge();
      this.particles.emit('dash', p.x, p.y + 5, -p.dodgeDirX, -p.dodgeDirY, undefined, 2);
    }
    if (p.dodging) this.trail.emit(dt, p.x, p.y - 1, p.faceX < 0);

    this.combo.update(dt);
    this.spawner.update(dt, this);

    const fire = (x: number, y: number, dx: number, dy: number): void => {
      if (this.projectiles.spawn(x, y, dx, dy)) sfx.fireball();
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
        sfx.pickup();
        this.particles.emit('pickup', pk.x, pk.y);
        this.popups.add(pk.x, pk.y - 8, '+1 HP', COLORS.BLOOD);
      }
    }
    compact(this.pickups, (x) => x.active);
    compact(this.enemies, (x) => x.active);

    this.trail.update(dt);
    this.particles.update(dt);
    this.popups.update(dt);
    this.screenFlash = Math.max(0, this.screenFlash - dt);
    // Score counter tween.
    const diff = this.score - this.displayScore;
    this.displayScore = Math.abs(diff) < 1 ? this.score : this.displayScore + diff * Math.min(1, FX.SCORE_TWEEN_RATE * dt);

    if (!p.alive) {
      sfx.gameOver();
      this.app.gameOver(this);
    }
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
      this.grid.query(p.slashX, p.slashY, PLAYER.ATTACK_RADIUS + MAX_ENEMY_R, this.near);
      for (const e of this.near) {
        if (!e.active || e.lastSwing === p.swingId) continue;
        if (!circlesOverlap(p.slashX, p.slashY, PLAYER.ATTACK_RADIUS, e.x, e.y, e.hurtR)) continue;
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
    const nx = dx / d, ny = dy / d;
    const tierUp = this.combo.hit();
    const mult = this.combo.multiplier;
    this.score += scoreFor(COMBO.HIT_SCORE, mult);
    const killed = e.damage(nx, ny, FX.FLASH.ENABLED ? FX.FLASH.ENEMY_SEC : 0);
    this.particles.emit('hit', e.x, e.y, nx, ny);
    if (killed) {
      this.kills++;
      const gained = scoreFor(e.def.score, mult);
      this.score += gained;
      this.hitstop.trigger(FX.HITSTOP.KILL_MS);
      this.shake.add(FX.SHAKE.KILL);
      this.particles.emit('death', e.x, e.y, nx, ny, e.def.color);
      this.popups.add(e.x, e.y - 8, `+${gained}`, COLORS.GOLD);
      this.app.sfx.kill();
      if (chance(PICKUP.HEART_CHANCE)) this.pickups.push(new Pickup(e.x, e.y));
    } else {
      this.hitstop.trigger(FX.HITSTOP.HIT_MS);
      this.shake.add(FX.SHAKE.HIT);
      this.app.sfx.hit();
    }
    if (tierUp) {
      this.popups.add(p.x, p.y - 14, `x${mult.toFixed(1)}!`, COLORS.FIRE, 10);
      this.app.sfx.combo(mult);
    }
  }

  private hurtPlayer(fromX: number, fromY: number): void {
    const p = this.player;
    p.hurt(fromX, fromY);
    this.combo.reset();
    this.hitstop.trigger(FX.HITSTOP.HURT_MS);
    this.shake.add(FX.SHAKE.HURT);
    this.particles.emit('hurt', p.x, p.y);
    this.app.sfx.hurt();
    if (FX.FLASH.ENABLED) {
      this.screenFlash = FX.FLASH.SCREEN_SEC;
      this.screenFlashColor = COLORS.BLOOD;
    }
  }

  private collectLights(alpha: number): LightSource[] {
    const L = this.lights;
    L.length = 0;
    const t = this.time + this.app.time;
    for (const tp of LIGHT.TORCHES) {
      const fl = 1 + (Math.sin(t * 11 + tp.x) * 0.5 + Math.sin(t * 23 + tp.x * 3) * 0.5) * LIGHT.TORCH_FLICKER;
      L.push({ x: tp.x, y: tp.y + 8, r: LIGHT.TORCH_RADIUS * fl });
    }
    const p = this.player;
    L.push({ x: p.rx(alpha), y: p.ry(alpha), r: LIGHT.PLAYER_RADIUS * (p.attacking ? 1.12 : 1) });
    for (const pr of this.projectiles.items) {
      if (pr.active) L.push({ x: pr.x, y: pr.y, r: LIGHT.PROJECTILE_RADIUS, intensity: 0.9 });
    }
    for (const e of this.enemies) {
      if (e.charging) L.push({ x: e.x, y: e.y, r: 20, intensity: 0.7 });
    }
    return L;
  }

  render(ctx: CanvasRenderingContext2D, alpha: number): void {
    const a = this.paused || this.hitstop.active ? 1 : alpha;
    const dbg = this.app.debug;

    ctx.save();
    ctx.translate(Math.round(this.shake.x), Math.round(this.shake.y));
    this.arena.render(ctx, this.time);
    for (const pk of this.pickups) pk.render(ctx, this.time);
    // Y-sort characters for depth.
    const drawables: { y: number; draw: () => void }[] = this.enemies.map((e) => ({
      y: e.y, draw: () => e.render(ctx, a, this.time),
    }));
    drawables.push({ y: this.player.y, draw: () => {
      this.trail.render(ctx, sprites().knight0);
      this.player.render(ctx, a, this.time);
    } });
    drawables.sort((p, q) => p.y - q.y);
    for (const d of drawables) d.draw();
    this.projectiles.render(ctx, a, this.time);
    this.particles.render(ctx);
    this.lighting.render(ctx, this.collectLights(a));
    this.popups.render(ctx);

    if (dbg.visible) {
      for (const pl of this.arena.pillars) dbg.rect(ctx, pl.x, pl.y, pl.w, pl.h);
      for (const e of this.enemies) {
        if (e.spawning) continue;
        dbg.circle(ctx, e.x, e.y, e.hurtR, 'hurt');
        dbg.circle(ctx, e.x, e.y, e.hitR, 'hit');
      }
      dbg.circle(ctx, this.player.x, this.player.y, this.player.hurtR, 'hurt');
      if (this.player.attacking) dbg.circle(ctx, this.player.slashX, this.player.slashY, PLAYER.ATTACK_RADIUS, 'hit');
      for (const pr of this.projectiles.items) if (pr.active) dbg.circle(ctx, pr.x, pr.y, pr.r, 'hit');
    }
    ctx.restore();

    if (this.screenFlash > 0) {
      const maxA = settings.reduceMotion ? FX.FLASH.REDUCED_ALPHA : FX.FLASH.SCREEN_ALPHA;
      ctx.globalAlpha = maxA * (this.screenFlash / FX.FLASH.SCREEN_SEC);
      ctx.fillStyle = this.screenFlashColor;
      ctx.fillRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);
      ctx.globalAlpha = 1;
    }
    // Low-HP vignette pulse.
    if (this.player.hp === 1 && this.player.alive) {
      ctx.globalAlpha = 0.18 + Math.sin(this.time * 6) * 0.08;
      ctx.strokeStyle = COLORS.BLOOD;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, VIEW.WIDTH - 6, VIEW.HEIGHT - 6);
      ctx.globalAlpha = 1;
    }

    renderHud(ctx, {
      hp: this.player.hp, score: this.displayScore, combo: this.combo.count, comboTimer: this.combo.timer,
      multiplier: this.combo.multiplier, elapsed: this.elapsed,
      dodgeReady: 1 - this.player.dodgeCd / PLAYER.DODGE_COOLDOWN,
    });

    if (this.paused) {
      ctx.fillStyle = 'rgba(14,6,10,0.7)';
      ctx.fillRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);
      const cx = VIEW.WIDTH / 2;
      plaque(ctx, cx - 70, 52, 140, 78);
      drawText(ctx, '일시정지', cx, 58, { align: 'center', size: 16, color: COLORS.GOLD, outline: '#3a1e0c' });
      drawText(ctx, 'P / ESC  계속하기', cx, 84, { align: 'center', color: COLORS.PARCHMENT });
      drawText(ctx, `V  흔들림 줄이기 ${settings.reduceMotion ? 'ON' : 'OFF'}`, cx, 96, { align: 'center', color: COLORS.PARCHMENT });
      drawText(ctx, `M  소리 ${settings.muted ? 'OFF' : 'ON'}`, cx, 108, { align: 'center', color: COLORS.PARCHMENT });
      drawText(ctx, 'Q  타이틀로', cx, 120, { align: 'center', color: COLORS.MUTED });
    }
  }
}

/** In-place filter (no new array). */
function compact<T>(arr: T[], keep: (t: T) => boolean): void {
  let j = 0;
  for (let i = 0; i < arr.length; i++) if (keep(arr[i])) arr[j++] = arr[i];
  arr.length = j;
}
