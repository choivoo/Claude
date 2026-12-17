import { COMBO } from '../config';

/** Consecutive-hit counter. Taking damage or idling past WINDOW resets it. */
export class Combo {
  count = 0;
  timer = 0;
  best = 0;

  get multiplier(): number {
    return Math.min(COMBO.MAX_MULT, 1 + Math.floor(this.count / COMBO.STEP) * COMBO.MULT_STEP);
  }

  /** Register a hit. Returns true if the multiplier tier went up. */
  hit(): boolean {
    const before = this.multiplier;
    this.count++;
    this.timer = COMBO.WINDOW;
    if (this.count > this.best) this.best = this.count;
    return this.multiplier > before;
  }

  update(dt: number): void {
    if (this.timer <= 0) return;
    this.timer -= dt;
    if (this.timer <= 0) this.reset();
  }

  reset(): void {
    this.count = 0;
    this.timer = 0;
  }
}

export const scoreFor = (base: number, mult: number): number => Math.round(base * mult);
