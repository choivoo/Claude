import { COMBO, PLAYER, VIEW } from '../config';
import { drawSprite, sprites } from '../gfx/sprites';
import { drawText } from './text';

export interface HudState {
  hp: number;
  score: number;
  combo: number;
  comboTimer: number;
  multiplier: number;
  elapsed: number;
}

export function fmtScore(n: number): string {
  return String(Math.floor(n)).padStart(7, '0');
}

export function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function renderHud(ctx: CanvasRenderingContext2D, s: HudState): void {
  const sp = sprites();
  for (let i = 0; i < PLAYER.MAX_HP; i++) {
    drawSprite(ctx, i < s.hp ? sp.heart : sp.heartEmpty, 12 + i * 9, 9);
  }
  drawText(ctx, fmtScore(s.score), VIEW.WIDTH / 2, 4, { align: 'center', color: '#2bf0ff' });
  drawText(ctx, fmtTime(s.elapsed), VIEW.WIDTH / 2 + 40, 4, { color: '#8a7bb5' });

  if (s.combo > 1) {
    const x = VIEW.WIDTH - 10;
    drawText(ctx, `${s.combo} HIT x${s.multiplier.toFixed(1)}`, x, 3, { align: 'right', color: '#ffb02b' });
    const w = 50 * Math.max(0, s.comboTimer / COMBO.WINDOW);
    ctx.fillStyle = '#ffb02b';
    ctx.fillRect(x - w, 13, w, 1);
  }
}
