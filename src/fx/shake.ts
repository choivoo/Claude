import { FX } from '../config';
import { settings } from '../core/settings';

/** Trauma-based screen shake: offset = max * trauma^2 * noise. */
export class Shake {
  trauma = 0;
  private t = 0;
  x = 0;
  y = 0;

  add(amount: number): void {
    if (!FX.SHAKE.ENABLED) return;
    this.trauma = Math.min(FX.SHAKE.MAX_TRAUMA, this.trauma + amount);
  }

  update(dt: number): void {
    this.t += dt;
    this.trauma = Math.max(0, this.trauma - FX.SHAKE.DECAY * dt);
    const scale = settings.reduceMotion ? FX.SHAKE.REDUCED_SCALE : 1;
    const amt = FX.SHAKE.MAX_OFFSET * this.trauma * this.trauma * scale;
    const f = this.t * FX.SHAKE.FREQ;
    // Cheap smooth noise from summed sines.
    this.x = amt * (Math.sin(f * 1.0) * 0.6 + Math.sin(f * 2.3 + 1.7) * 0.4);
    this.y = amt * (Math.sin(f * 1.3 + 4.1) * 0.6 + Math.sin(f * 2.9 + 0.3) * 0.4);
  }
}
