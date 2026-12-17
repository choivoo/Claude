import { PICKUP } from '../config';
import { drawSprite, sprites } from '../gfx/sprites';

export class Pickup {
  life: number = PICKUP.LIFE;
  readonly r = PICKUP.RADIUS;
  active = true;
  constructor(public x: number, public y: number) {}

  update(dt: number): void {
    this.life -= dt;
    if (this.life <= 0) this.active = false;
  }

  render(ctx: CanvasRenderingContext2D, time: number): void {
    if (this.life < PICKUP.BLINK_AT && Math.floor(time * 12) % 2 === 0) return;
    const bob = Math.round(Math.sin(time * 4) * 1.5);
    drawSprite(ctx, sprites().heart, this.x, this.y + bob);
  }
}
