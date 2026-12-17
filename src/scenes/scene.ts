import type { Input } from '../core/input';
import type { DebugOverlay } from '../ui/debug';
import type { GameScene } from './game';
import type { Sfx } from '../audio/sfx';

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
  readonly sfx: Sfx;
  highscore: number;
  /** Wall-clock seconds since boot (for blinking UI). */
  readonly time: number;
  toTitle(): void;
  startGame(): void;
  gameOver(game: GameScene): void;
  toggleReduceMotion(): void;
}

export const CONFIRM_KEYS = ['Enter', 'Space', 'KeyJ', 'KeyZ'];
