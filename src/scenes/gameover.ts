import { VIEW } from '../config';
import { drawText } from '../ui/text';
import { fmtScore, fmtTime } from '../ui/hud';
import type { GameScene } from './game';
import type { App, Scene } from './scene';

/** Shows results over the frozen final frame of the run. */
export class GameOverScene implements Scene {
  private t = 0;
  constructor(
    private readonly app: App,
    private readonly game: GameScene,
    private readonly newRecord: boolean,
  ) {}

  update(dt: number): void {
    this.t += dt;
    const input = this.app.input;
    if (this.t < 0.6) return; // avoid accidental instant retry
    if (input.pressed('Enter') || input.pressed('KeyR') || input.pressed('Space')) this.app.startGame();
    else if (input.pressed('Escape')) this.app.toTitle();
  }

  render(ctx: CanvasRenderingContext2D, alpha: number): void {
    this.game.render(ctx, alpha);
    ctx.fillStyle = 'rgba(11,6,24,0.8)';
    ctx.fillRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);
    const cx = VIEW.WIDTH / 2, g = this.game;
    drawText(ctx, 'GAME OVER', cx, 28, { align: 'center', size: 20, color: '#ff3366' });
    drawText(ctx, `SCORE  ${fmtScore(g.score)}`, cx, 62, { align: 'center', color: '#2bf0ff' });
    drawText(ctx, `BEST   ${fmtScore(this.app.highscore)}`, cx, 74, { align: 'center', color: '#fff36b' });
    drawText(ctx, `TIME ${fmtTime(g.elapsed)}  KILLS ${g.kills}  MAX COMBO ${g.combo.best}`, cx, 90, {
      align: 'center', color: '#b9a9ff',
    });
    if (this.newRecord && Math.floor(this.t * 4) % 2 === 0) {
      drawText(ctx, 'NEW RECORD!', cx, 104, { align: 'center', color: '#ffb02b' });
    }
    if (this.t >= 0.6) {
      drawText(ctx, 'ENTER / R  RETRY', cx, 128, { align: 'center' });
      drawText(ctx, 'ESC  TITLE', cx, 140, { align: 'center', color: '#8a7bb5' });
    }
  }
}
