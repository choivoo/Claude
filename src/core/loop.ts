import { LOOP } from '../config';

export interface LoopHooks {
  /** Fixed-step simulation update. */
  update(dt: number): void;
  /** Render with interpolation factor alpha in [0,1). frameDt is real elapsed time. */
  render(alpha: number, frameDt: number): void;
}

/** requestAnimationFrame loop with fixed timestep + accumulator. */
export class GameLoop {
  private acc = 0;
  private last = 0;
  private rafId = 0;
  private running = false;

  constructor(private readonly hooks: LoopHooks) {}

  start(): void {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.acc = 0;
    this.rafId = requestAnimationFrame(this.frame);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  private frame = (now: number): void => {
    if (!this.running) return;
    const frameDt = Math.min((now - this.last) / 1000, LOOP.MAX_FRAME_DT);
    this.last = now;
    this.acc += frameDt;

    let steps = 0;
    while (this.acc >= LOOP.STEP && steps < LOOP.MAX_STEPS_PER_FRAME) {
      this.hooks.update(LOOP.STEP);
      this.acc -= LOOP.STEP;
      steps++;
    }
    // Drop leftover time if we hit the step cap (avoid catch-up spiral).
    if (steps >= LOOP.MAX_STEPS_PER_FRAME) this.acc = 0;

    this.hooks.render(this.acc / LOOP.STEP, frameDt);
    this.rafId = requestAnimationFrame(this.frame);
  };
}
