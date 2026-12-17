import { COLORS, LIGHT, VIEW } from '../config';
import { Arena } from '../systems/arena';
import { Lighting } from '../gfx/lighting';
import { drawEmblem } from '../gfx/emblem';
import { drawText } from '../ui/text';
import { fmtScore, plaque } from '../ui/hud';
import { settings } from '../core/settings';
import { CONFIRM_KEYS, type App, type Scene } from './scene';

export class TitleScene implements Scene {
  private arena = new Arena();
  private light = new Lighting();
  constructor(private readonly app: App) {}

  update(): void {
    const input = this.app.input;
    if (input.pressed('KeyV')) this.app.toggleReduceMotion();
    else if (CONFIRM_KEYS.some((k) => input.pressed(k))) this.app.startGame();
  }

  render(ctx: CanvasRenderingContext2D): void {
    const t = this.app.time;
    this.arena.render(ctx, t);
    const cx = VIEW.WIDTH / 2;
    this.light.render(ctx, [
      ...LIGHT.TORCHES.map((p) => ({ x: p.x, y: p.y, r: LIGHT.TORCH_RADIUS * (1 + Math.sin(t * 9 + p.x) * 0.06) })),
      { x: cx, y: 56, r: 90, intensity: 0.8 },
    ], 0.72);

    drawEmblem(ctx, cx, 14, t);
    drawText(ctx, '던전 용사', cx, 62, { align: 'center', size: 24, color: COLORS.GOLD, outline: '#3a1e0c', shadow: '#1a1020' });
    drawText(ctx, '— DUNGEON HERO —', cx, 88, { align: 'center', color: COLORS.PARCHMENT, shadow: '#1a1020' });

    plaque(ctx, cx - 74, 102, 148, 46);
    const rows: [string, string][] = [
      ['이동', '방향키 / WASD'],
      ['공격', 'SPACE / J / Z'],
      ['회피', 'SHIFT / K / X'],
      ['기타', 'P 일시정지  M 소리  F1'],
    ];
    rows.forEach(([k, v], i) => {
      drawText(ctx, k, cx - 66, 106 + i * 10, { color: COLORS.GOLD });
      drawText(ctx, v, cx - 38, 106 + i * 10, { color: COLORS.PARCHMENT });
    });

    if (Math.floor(t * 2) % 2 === 0) {
      drawText(ctx, '◆ ENTER 를 눌러 시작 ◆', cx, 154, { align: 'center', color: COLORS.GOLD, outline: '#1a1020', shadow: null });
    }
    drawText(ctx, `BEST ${fmtScore(this.app.highscore)}`, 6, 168, { color: COLORS.MUTED });
    drawText(ctx, `V 흔들림 줄이기: ${settings.reduceMotion ? 'ON' : 'OFF'}`, VIEW.WIDTH - 6, 168, { align: 'right', color: COLORS.MUTED });
  }
}
