/** Central game constants. All tunable numbers live here. */
export const VIEW = {
  WIDTH: 320,
  HEIGHT: 180,
  MIN_SCALE: 1,
} as const;

export const COLORS = {
  BG: '#0b0618',
  TEXT: '#2bf0ff',
  ACCENT: '#ff2bd6',
  PLAYER: '#2bf0ff',
  DEBUG: '#7dff6a',
} as const;

export const LOOP = {
  /** Fixed simulation step in seconds. */
  STEP: 1 / 60,
  /** Max frame delta accepted (prevents spiral of death after tab switch). */
  MAX_FRAME_DT: 0.25,
  /** Max fixed updates per frame. */
  MAX_STEPS_PER_FRAME: 5,
} as const;

export const PLAYER = {
  SIZE: 10,
  /** Pixels per second. */
  SPEED: 90,
} as const;

export const DEBUG = {
  ENABLED_AT_START: false,
  FPS_SAMPLE_SEC: 0.5,
} as const;
