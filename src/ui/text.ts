export interface TextOpts {
  color?: string;
  size?: number;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  shadow?: string | null;
}

/** Pixel-snapped text with a 1px drop shadow. */
export function drawText(ctx: CanvasRenderingContext2D, str: string, x: number, y: number, o: TextOpts = {}): void {
  ctx.font = `bold ${o.size ?? 8}px monospace`;
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = o.baseline ?? 'top';
  const shadow = o.shadow === undefined ? '#000000' : o.shadow;
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(str, Math.round(x) + 1, Math.round(y) + 1);
  }
  ctx.fillStyle = o.color ?? '#ffffff';
  ctx.fillText(str, Math.round(x), Math.round(y));
}
