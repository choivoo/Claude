let nextId = 1;

/** Base for anything that moves and can be hit. Position is the circle center. */
export abstract class Entity {
  readonly id = nextId++;
  x = 0;
  y = 0;
  prevX = 0;
  prevY = 0;
  vx = 0;
  vy = 0;
  active = true;

  /** Body circle that receives damage. */
  constructor(public hurtR: number) {}

  place(x: number, y: number): void {
    this.x = this.prevX = x;
    this.y = this.prevY = y;
  }

  savePrev(): void {
    this.prevX = this.x;
    this.prevY = this.y;
  }

  rx(alpha: number): number { return this.prevX + (this.x - this.prevX) * alpha; }
  ry(alpha: number): number { return this.prevY + (this.y - this.prevY) * alpha; }
}
