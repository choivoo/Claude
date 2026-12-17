import { PLAYER, VIEW, COLORS } from '../config';
import type { Input } from '../core/input';

export class Player {
  x = VIEW.WIDTH / 2;
  y = VIEW.HEIGHT / 2;
  prevX = this.x;
  prevY = this.y;
  readonly size = PLAYER.SIZE;

  update(dt: number, input: Input): void {
    this.prevX = this.x;
    this.prevY = this.y;
    const a = input.axis();
    this.x += a.x * PLAYER.SPEED * dt;
    this.y += a.y * PLAYER.SPEED * dt;
    const h = this.size / 2;
    this.x = Math.min(VIEW.WIDTH - h, Math.max(h, this.x));
    this.y = Math.min(VIEW.HEIGHT - h, Math.max(h, this.y));
  }

  render(ctx: CanvasRenderingContext2D, alpha: number): void {
    const x = this.prevX + (this.x - this.prevX) * alpha;
    const y = this.prevY + (this.y - this.prevY) * alpha;
    const h = this.size / 2;
    ctx.fillStyle = COLORS.PLAYER;
    ctx.fillRect(Math.round(x - h), Math.round(y - h), this.size, this.size);
  }
}
