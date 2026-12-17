import { VIEW, DEBUG, STORAGE_KEYS } from './config';
import { GameLoop } from './core/loop';
import { Input } from './core/input';
import { FpsCounter } from './core/time';
import { loadNumber, saveNumber } from './core/storage';
import { DebugOverlay } from './ui/debug';
import type { App, Scene } from './scenes/scene';
import { TitleScene } from './scenes/title';
import { GameScene } from './scenes/game';
import { GameOverScene } from './scenes/gameover';

const canvas = document.getElementById('game') as HTMLCanvasElement | null;
if (!canvas) throw new Error('Canvas #game not found');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('2D context unavailable');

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

const fps = new FpsCounter(DEBUG.FPS_SAMPLE_SEC);
let scene: Scene;

const app: App = {
  input: new Input(),
  debug: new DebugOverlay(),
  highscore: loadNumber(STORAGE_KEYS.HIGHSCORE),
  time: 0,
  toTitle() { scene = new TitleScene(app); },
  startGame() { scene = new GameScene(app); },
  gameOver(game) {
    const newRecord = game.score > app.highscore;
    if (newRecord) {
      app.highscore = game.score;
      saveNumber(STORAGE_KEYS.HIGHSCORE, game.score);
    }
    scene = new GameOverScene(app, game, newRecord);
  },
};
app.toTitle();

const loop = new GameLoop({
  update(dt) {
    (app as { time: number }).time += dt;
    app.input.beginStep();
    if (app.input.pressed('F1')) app.debug.toggle();
    scene.update(dt);
  },
  render(alpha, frameDt) {
    fps.tick(frameDt);
    scene.render(ctx, alpha);
    app.debug.render(ctx, { fps: fps.fps, entities: scene.entityCount?.() ?? 0, dt: frameDt });
  },
});
loop.start();

if (import.meta.env.DEV) {
  (window as unknown as { __game: unknown }).__game = { app, get scene() { return scene; } };
}
