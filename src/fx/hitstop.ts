import { FX } from '../config';

/** Freezes the simulation briefly on impact. Longest request wins. */
export class HitStop {
  private remaining = 0;

  trigger(ms: number): void {
    if (!FX.HITSTOP.ENABLED) return;
    this.remaining = Math.max(this.remaining, ms / 1000);
  }

  /** Returns true if this step should be frozen. */
  consume(dt: number): boolean {
    if (this.remaining <= 0) return false;
    this.remaining -= dt;
    return true;
  }

  get active(): boolean { return this.remaining > 0; }
}
