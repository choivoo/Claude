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
  RADIUS: 5,
  /** Pixels per second. */
  SPEED: 90,
} as const;

export const DEBUG = {
  ENABLED_AT_START: false,
  FPS_SAMPLE_SEC: 0.5,
} as const;

/** Playfield. HUD occupies the strip above ARENA.TOP. */
export const ARENA = {
  LEFT: 8,
  TOP: 18,
  RIGHT: 312,
  BOTTOM: 172,
  PILLARS: [
    { x: 72, y: 54, w: 14, h: 14 },
    { x: 234, y: 54, w: 14, h: 14 },
    { x: 72, y: 122, w: 14, h: 14 },
    { x: 234, y: 122, w: 14, h: 14 },
  ],
  WALL_COLOR: '#3a1f6b',
  WALL_EDGE: '#ff2bd6',
  FLOOR_DOT: '#1a1033',
  GRID_CELL: 32,
} as const;
