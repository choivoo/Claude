import { COLORS, VIEW } from '../config';
import { drawText } from '../ui/text';
import { fmtScore, fmtTime, plaque } from '../ui/hud';
import type { GameScene } from './game';
import type { App, Scene } from './scene';

const INPUT_DELAY = 0.8;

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
    this.game.updateFxOnly(dt);
    const input = this.app.input;
    if (this.t < INPUT_DELAY) return; // avoid accidental instant retry
    if (input.pressed('Enter') || input.pressed('KeyR') || input.pressed('Space')) this.app.startGame();
    else if (input.pressed('Escape')) this.app.toTitle();
  }

  render(ctx: CanvasRenderingContext2D, alpha: number): void {
    this.game.render(ctx, alpha);
    const k = Math.min(1, this.t / 0.5);
    ctx.fillStyle = `rgba(14,6,10,${0.78 * k})`;
    ctx.fillRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);
    if (k < 1) return;
    const cx = VIEW.WIDTH / 2, g = this.game;
    drawText(ctx, '쓰러졌다…', cx, 22, { align: 'center', size: 24, color: COLORS.BLOOD, outline: '#2a0808', shadow: '#000' });
    plaque(ctx, cx - 80, 56, 160, 58);
    drawText(ctx, `점수  ${fmtScore(g.score)}`, cx, 62, { align: 'center', color: COLORS.GOLD });
    drawText(ctx, `최고  ${fmtScore(this.app.highscore)}`, cx, 74, { align: 'center', color: COLORS.PARCHMENT });
    drawText(ctx, `시간 ${fmtTime(g.elapsed)}  처치 ${g.kills}  최대콤보 ${g.combo.best}`, cx, 90, {
      align: 'center', color: COLORS.MUTED,
    });
    if (this.newRecord && Math.floor(this.t * 4) % 2 === 0) {
      drawText(ctx, '★ 신기록! ★', cx, 101, { align: 'center', color: COLORS.FIRE });
    }
    if (this.t >= INPUT_DELAY) {
      drawText(ctx, 'ENTER / R  다시 도전', cx, 128, { align: 'center', color: COLORS.PARCHMENT, outline: '#1a1020', shadow: null });
      drawText(ctx, 'ESC  타이틀로', cx, 142, { align: 'center', color: COLORS.MUTED });
    }
  }
}
