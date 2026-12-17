/** Keys whose default browser action (scroll) we suppress. */
const BLOCKED = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'F1',
]);

/**
 * Frame-based keyboard state. Raw events are queued and applied
 * once per fixed update via `beginStep()`, so `pressed`/`released`
 * are true for exactly one simulation step.
 */
export class Input {
  private held = new Set<string>();
  private justPressed = new Set<string>();
  private justReleased = new Set<string>();
  private queuedDown = new Set<string>();
  private queuedUp = new Set<string>();

  constructor(target: Window = window) {
    target.addEventListener('keydown', (e) => {
      if (BLOCKED.has(e.code)) e.preventDefault();
      if (!e.repeat) this.queuedDown.add(e.code);
    });
    target.addEventListener('keyup', (e) => {
      if (BLOCKED.has(e.code)) e.preventDefault();
      this.queuedUp.add(e.code);
    });
    target.addEventListener('blur', () => this.clear());
  }

  /** Call at the start of each fixed update. */
  beginStep(): void {
    this.justPressed.clear();
    this.justReleased.clear();
    for (const k of this.queuedDown) {
      if (!this.held.has(k)) this.justPressed.add(k);
      this.held.add(k);
    }
    for (const k of this.queuedUp) {
      // Key tapped within one step: still counts as pressed this step.
      if (this.held.has(k)) this.justReleased.add(k);
      if (!this.queuedDown.has(k) || this.justPressed.has(k)) this.held.delete(k);
    }
    this.queuedDown.clear();
    this.queuedUp.clear();
  }

  down(code: string): boolean { return this.held.has(code); }
  pressed(code: string): boolean { return this.justPressed.has(code); }
  released(code: string): boolean { return this.justReleased.has(code); }

  /** Normalized movement vector from arrow keys (and WASD). */
  axis(): { x: number; y: number } {
    let x = 0, y = 0;
    if (this.down('ArrowLeft') || this.down('KeyA')) x -= 1;
    if (this.down('ArrowRight') || this.down('KeyD')) x += 1;
    if (this.down('ArrowUp') || this.down('KeyW')) y -= 1;
    if (this.down('ArrowDown') || this.down('KeyS')) y += 1;
    if (x !== 0 && y !== 0) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    return { x, y };
  }

  clear(): void {
    this.held.clear();
    this.queuedDown.clear();
    this.queuedUp.clear();
  }
}
