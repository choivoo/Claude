/** Code-drawn crest: shield with a sword, for the title screen. */
export function drawEmblem(c: CanvasRenderingContext2D, cx: number, top: number, t: number): void {
  const x = Math.round(cx);
  // Sword behind shield.
  c.fillStyle = '#1a1020';
  c.fillRect(x - 2, top - 2, 5, 44);
  c.fillStyle = '#d6dde4';
  c.fillRect(x - 1, top, 3, 40);
  c.fillStyle = '#ffffff';
  c.fillRect(x - 1, top, 1, 38);
  c.fillStyle = '#7d8896';
  c.fillRect(x + 1, top, 1, 40);
  // Shield.
  const w = 30, h = 32, sx = x - w / 2, sy = top + 6;
  c.fillStyle = '#1a1020';
  c.beginPath();
  c.moveTo(sx - 2, sy - 2); c.lineTo(sx + w + 2, sy - 2); c.lineTo(sx + w + 2, sy + h * 0.55);
  c.lineTo(x, sy + h + 3); c.lineTo(sx - 2, sy + h * 0.55); c.closePath(); c.fill();
  c.fillStyle = '#a8741a';
  c.beginPath();
  c.moveTo(sx, sy); c.lineTo(sx + w, sy); c.lineTo(sx + w, sy + h * 0.55);
  c.lineTo(x, sy + h); c.lineTo(sx, sy + h * 0.55); c.closePath(); c.fill();
  c.fillStyle = '#1f3880';
  c.beginPath();
  c.moveTo(sx + 3, sy + 3); c.lineTo(sx + w - 3, sy + 3); c.lineTo(sx + w - 3, sy + h * 0.53);
  c.lineTo(x, sy + h - 4); c.lineTo(sx + 3, sy + h * 0.53); c.closePath(); c.fill();
  c.fillStyle = '#3d6ad6';
  c.fillRect(sx + 3, sy + 3, w / 2 - 3, 12);
  // Gold chevron + gem.
  c.fillStyle = '#f2c14e';
  c.fillRect(x - 1, sy + 3, 3, h - 8);
  c.fillRect(sx + 3, sy + 13, w - 6, 3);
  c.fillStyle = Math.floor(t * 3) % 2 ? '#e0413a' : '#ff9a9a';
  c.fillRect(x - 2, sy + 12, 5, 5);
  // Cross-guard + pommel over shield top.
  c.fillStyle = '#1a1020';
  c.fillRect(x - 12, top + 2, 25, 5);
  c.fillStyle = '#f2c14e';
  c.fillRect(x - 11, top + 3, 23, 3);
  c.fillStyle = '#a8741a';
  c.fillRect(x - 11, top + 5, 23, 1);
  c.fillStyle = '#f2c14e';
  c.fillRect(x - 2, top - 6, 5, 5);
  c.fillStyle = '#4a2a16';
  c.fillRect(x - 1, top - 2, 3, 4);
}
