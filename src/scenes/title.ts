import { VIEW } from '../config';
import { Arena } from '../systems/arena';
import { drawText } from '../ui/text';
import { fmtScore } from '../ui/hud';
import { CONFIRM_KEYS, type App, type Scene } from './scene';

export class TitleScene implements Scene {
  private arena = new Arena();
  constructor(private readonly app: App) {}

  update(): void {
    if (CONFIRM_KEYS.some((k) => this.app.input.pressed(k))) this.app.startGame();
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.arena.render(ctx);
    ctx.fillStyle = 'rgba(11,6,24,0.75)';
    ctx.fillRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);
    const cx = VIEW.WIDTH / 2;
    drawText(ctx, 'NEON DUNGEON', cx + 1, 30, { align: 'center', size: 20, color: '#ff2bd6', shadow: '#2bf0ff' });
    drawText(ctx, `BEST ${fmtScore(this.app.highscore)}`, cx, 56, { align: 'center', color: '#fff36b' });
    const lines = [
      'MOVE    ARROWS / WASD',
      'ATTACK  SPACE / J / Z',
      'DODGE   SHIFT / K / X',
      'PAUSE P/ESC   MUTE M',
    ];
    lines.forEach((l, i) => drawText(ctx, l, cx - 58, 78 + i * 11, { color: '#b9a9ff' }));
    if (Math.floor(this.app.time * 2) % 2 === 0) {
      drawText(ctx, 'PRESS ENTER / SPACE', cx, 140, { align: 'center', color: '#2bf0ff' });
    }
  }
}
