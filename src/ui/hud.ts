import { COMBO, COLORS, PLAYER, VIEW } from '../config';
import { drawSprite, sprites } from '../gfx/sprites';
import { drawText } from './text';

export interface HudState {
  hp: number;
  score: number;
  combo: number;
  comboTimer: number;
  multiplier: number;
  elapsed: number;
  /** 0..1 dodge cooldown readiness. */
  dodgeReady: number;
}

export function fmtScore(n: number): string {
  return String(Math.floor(n)).padStart(7, '0');
}

export function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Dark wooden plaque with gold rim. */
export function plaque(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = '#1a1020';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#2e1d16';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#a8741a';
  ctx.fillRect(x, y, w, 1);
  ctx.fillRect(x, y + h - 1, w, 1);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(x, y, 1, 1);
  ctx.fillRect(x + w - 1, y, 1, 1);
}

export function renderHud(ctx: CanvasRenderingContext2D, s: HudState): void {
  const sp = sprites();
  plaque(ctx, 3, 2, PLAYER.MAX_HP * 8 + 4, 11);
  for (let i = 0; i < PLAYER.MAX_HP; i++) {
    drawSprite(ctx, i < s.hp ? sp.heart : sp.heartEmpty, 9 + i * 8, 7);
  }
  // Dodge readiness pip.
  ctx.fillStyle = '#1a1020';
  ctx.fillRect(5 + PLAYER.MAX_HP * 8 + 4, 4, 3, 7);
  ctx.fillStyle = s.dodgeReady >= 1 ? '#3d6ad6' : '#1f3880';
  const hgt = Math.round(7 * s.dodgeReady);
  ctx.fillRect(5 + PLAYER.MAX_HP * 8 + 4, 11 - hgt, 3, hgt);

  plaque(ctx, VIEW.WIDTH / 2 - 34, 2, 68, 11);
  drawText(ctx, fmtScore(s.score), VIEW.WIDTH / 2, 4, { align: 'center', color: COLORS.GOLD });
  drawText(ctx, fmtTime(s.elapsed), VIEW.WIDTH / 2 + 40, 4, { color: COLORS.MUTED });

  if (s.combo > 1) {
    const x = VIEW.WIDTH - 6;
    const tier = s.multiplier >= 2 ? COLORS.BLOOD : s.multiplier > 1 ? COLORS.FIRE : COLORS.PARCHMENT;
    drawText(ctx, `${s.combo} HIT  x${s.multiplier.toFixed(1)}`, x, 3, { align: 'right', color: tier, outline: '#1a1020', shadow: null });
    const w = 52 * Math.max(0, s.comboTimer / COMBO.WINDOW);
    ctx.fillStyle = '#1a1020';
    ctx.fillRect(x - 52, 13, 52, 2);
    ctx.fillStyle = tier;
    ctx.fillRect(x - w, 13, w, 1);
  }
}
