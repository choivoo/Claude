import { VIEW, COLORS, DEBUG } from './config';
import { GameLoop } from './core/loop';
import { Input } from './core/input';
import { FpsCounter } from './core/time';
import { Player } from './entities/player';
import { DebugOverlay } from './ui/debug';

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

const input = new Input();
const player = new Player();
const fps = new FpsCounter(DEBUG.FPS_SAMPLE_SEC);
const debug = new DebugOverlay();

const loop = new GameLoop({
  update(dt) {
    input.beginStep();
    if (input.pressed('F1')) debug.toggle();
    player.update(dt, input);
  },
  render(alpha, frameDt) {
    fps.tick(frameDt);
    ctx.fillStyle = COLORS.BG;
    ctx.fillRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);
    player.render(ctx, alpha);
    debug.render(ctx, { fps: fps.fps, entities: 1, dt: frameDt });
  },
});
loop.start();

// Expose for automated checks in dev only.
if (import.meta.env.DEV) (window as unknown as { __game: unknown }).__game = { player, debug };
