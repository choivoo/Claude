/** Measures rendered frames per second over a sampling window. */
export class FpsCounter {
  fps = 0;
  private frames = 0;
  private acc = 0;
  constructor(private readonly window: number) {}

  tick(dt: number): void {
    this.frames++;
    this.acc += dt;
    if (this.acc >= this.window) {
      this.fps = this.frames / this.acc;
      this.frames = 0;
      this.acc = 0;
    }
  }
}
