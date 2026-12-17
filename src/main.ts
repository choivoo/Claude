import { VIEW, COLORS } from './config';

const canvas = document.getElementById('game') as HTMLCanvasElement | null;
if (!canvas) throw new Error('Canvas #game not found');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('2D context unavailable');

// Fixed internal resolution; CSS scales it by an integer factor.
canvas.width = VIEW.WIDTH;
canvas.height = VIEW.HEIGHT;
ctx.imageSmoothingEnabled = false;

function resize(): void {
  const scale = Math.max(
    VIEW.MIN_SCALE,
    Math.floor(Math.min(window.innerWidth / VIEW.WIDTH, window.innerHeight / VIEW.HEIGHT)),
  );
  canvas!.style.width = `${VIEW.WIDTH * scale}px`;
  canvas!.style.height = `${VIEW.HEIGHT * scale}px`;
}
window.addEventListener('resize', resize);
resize();

function draw(c: CanvasRenderingContext2D): void {
  c.fillStyle = COLORS.BG;
  c.fillRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);
  c.fillStyle = COLORS.ACCENT;
  c.fillRect(0, VIEW.HEIGHT - 2, VIEW.WIDTH, 2);
  c.fillStyle = COLORS.TEXT;
  c.font = '16px monospace';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('Hello Game', VIEW.WIDTH / 2, VIEW.HEIGHT / 2);
}
draw(ctx);
