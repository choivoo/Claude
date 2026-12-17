import type { Input } from '../core/input';
import type { DebugOverlay } from '../ui/debug';
import type { GameScene } from './game';

export interface Scene {
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D, alpha: number): void;
  /** Called when the window loses focus. */
  onBlur?(): void;
  entityCount?(): number;
}

/** Services + scene transitions shared by all scenes. */
export interface App {
  readonly input: Input;
  readonly debug: DebugOverlay;
  highscore: number;
  /** Wall-clock seconds since boot (for blinking UI). */
  readonly time: number;
  toTitle(): void;
  startGame(): void;
  gameOver(game: GameScene): void;
}

export const CONFIRM_KEYS = ['Enter', 'Space', 'KeyJ', 'KeyZ'];
