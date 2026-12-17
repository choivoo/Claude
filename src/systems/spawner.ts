import { SPAWNER, type EnemyKind } from '../config';
import { clamp, lerp, rand } from '../core/math';
import { Enemy } from '../entities/enemy';
import type { Arena } from './arena';
import { circleRectOverlap, type Point } from './collision';

export interface SpawnWorld {
  elapsed: number;
  arena: Arena;
  player: Point;
  aliveEnemies(): number;
  addEnemy(e: Enemy): void;
}

/** Time-based difficulty: spawn faster, more at once, faster enemies, new types unlock. */
export class Spawner {
  private timer: number = SPAWNER.FIRST_DELAY;

  static difficulty(elapsed: number): number {
    return clamp(elapsed / SPAWNER.RAMP_TIME, 0, 1);
  }

  static interval(elapsed: number): number {
    return lerp(SPAWNER.START_INTERVAL, SPAWNER.MIN_INTERVAL, Spawner.difficulty(elapsed));
  }

  static maxAlive(elapsed: number): number {
    return Math.round(lerp(SPAWNER.START_MAX_ALIVE, SPAWNER.END_MAX_ALIVE, Spawner.difficulty(elapsed)));
  }

  static pickKind(elapsed: number, r = Math.random()): EnemyKind {
    const opts: [EnemyKind, number][] = [['slime', SPAWNER.WEIGHT_SLIME]];
    if (elapsed >= SPAWNER.WOLF_UNLOCK) opts.push(['wolf', SPAWNER.WEIGHT_BAT]);
    if (elapsed >= SPAWNER.SHAMAN_UNLOCK) opts.push(['shaman', SPAWNER.WEIGHT_MAGE]);
    const total = opts.reduce((s, o) => s + o[1], 0);
    let acc = r * total;
    for (const [k, w] of opts) {
      if ((acc -= w) < 0) return k;
    }
    return opts[opts.length - 1][0];
  }

  update(dt: number, w: SpawnWorld): void {
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = Spawner.interval(w.elapsed);
    if (w.aliveEnemies() >= Spawner.maxAlive(w.elapsed)) return;
    const pos = this.findSpot(w);
    if (!pos) return;
    const speedScale = lerp(1, SPAWNER.SPEED_SCALE_MAX, Spawner.difficulty(w.elapsed));
    w.addEnemy(new Enemy(Spawner.pickKind(w.elapsed), pos.x, pos.y, speedScale));
  }

  private findSpot(w: SpawnWorld): Point | null {
    const b = w.arena.bounds, m = 10;
    for (let i = 0; i < 24; i++) {
      const x = rand(b.x + m, b.x + b.w - m), y = rand(b.y + m, b.y + b.h - m);
      if (Math.hypot(x - w.player.x, y - w.player.y) < SPAWNER.MIN_PLAYER_DIST) continue;
      if (w.arena.pillars.some((r) => circleRectOverlap(x, y, 8, r))) continue;
      return { x, y };
    }
    return null;
  }
}
