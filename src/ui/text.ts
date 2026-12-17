export interface TextOpts {
  color?: string;
  size?: number;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  /** Drop shadow color (1px down-right). null disables. */
  shadow?: string | null;
  /** 1px outline color drawn in 8 directions. */
  outline?: string;
}

const FONT = '"Galmuri11", "DungGeunMo", "Malgun Gothic", "Apple SD Gothic Neo", monospace';

/** Pixel-snapped text with outline / drop shadow. */
export function drawText(ctx: CanvasRenderingContext2D, str: string, x: number, y: number, o: TextOpts = {}): void {
  ctx.font = `bold ${o.size ?? 8}px ${FONT}`;
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = o.baseline ?? 'top';
  const rx = Math.round(x), ry = Math.round(y);
  if (o.outline) {
    ctx.fillStyle = o.outline;
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++) if (dx || dy) ctx.fillText(str, rx + dx, ry + dy);
  }
  const shadow = o.shadow === undefined ? '#000000' : o.shadow;
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(str, rx + 1, ry + (o.outline ? 2 : 1));
  }
  ctx.fillStyle = o.color ?? '#ffffff';
  ctx.fillText(str, rx, ry);
}
