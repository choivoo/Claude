import { PLAYER, COLORS } from '../config';
import type { Input } from '../core/input';
import { Entity } from './entity';
import type { Arena } from '../systems/arena';

export class Player extends Entity {
  constructor() {
    super(PLAYER.RADIUS);
  }

  update(dt: number, input: Input, arena: Arena): void {
    this.savePrev();
    const a = input.axis();
    this.x += a.x * PLAYER.SPEED * dt;
    this.y += a.y * PLAYER.SPEED * dt;
    arena.collide(this, this.hurtR);
  }

  render(ctx: CanvasRenderingContext2D, alpha: number): void {
    const x = Math.round(this.rx(alpha)), y = Math.round(this.ry(alpha));
    const r = this.hurtR;
    ctx.fillStyle = COLORS.PLAYER;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
