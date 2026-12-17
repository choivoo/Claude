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
  RADIUS: 4,
  /** Pixels per second. */
  SPEED: 90,
  MAX_HP: 5,
  ATTACK_COOLDOWN: 0.26,
  /** Seconds the slash hitbox stays live. */
  ATTACK_ACTIVE: 0.1,
  /** Slash hitbox center distance from player. */
  ATTACK_REACH: 10,
  ATTACK_RADIUS: 11,
  DODGE_SPEED: 250,
  DODGE_TIME: 0.14,
  /** Invulnerability window starting at dodge start (i-frames). */
  DODGE_IFRAMES: 0.24,
  DODGE_COOLDOWN: 0.5,
  HURT_IFRAMES: 1.0,
  HURT_KNOCKBACK: 150,
  KNOCKBACK_FRICTION: 10,
} as const;

export const ENEMIES = {
  slime: { hp: 2, radius: 5, speed: 30, score: 100, color: '#7dff6a' },
  bat: { hp: 1, radius: 4, speed: 52, score: 150, color: '#ffb02b' },
  mage: { hp: 3, radius: 5, speed: 24, score: 250, color: '#b56bff' },
} as const;
export type EnemyKind = keyof typeof ENEMIES;

export const ENEMY_COMMON = {
  /** Contact hitbox radius as a fraction of hurtbox radius (forgiving). */
  HITBOX_SCALE: 0.75,
  KNOCKBACK: 130,
  FRICTION: 9,
  SPAWN_TELEGRAPH: 0.7,
  SEPARATION: 40,
  BAT_WOBBLE_FREQ: 6,
  BAT_WOBBLE_AMP: 0.9,
  MAGE_KEEP_DIST: 70,
  MAGE_FIRE_INTERVAL: 2.4,
  MAGE_CHARGE_TIME: 0.45,
} as const;

export const PROJECTILE = {
  SPEED: 72,
  RADIUS: 2.5,
  LIFE: 4,
  POOL: 128,
} as const;

export const PICKUP = {
  HEART_CHANCE: 0.07,
  RADIUS: 4,
  LIFE: 8,
  BLINK_AT: 2,
} as const;

export const SPAWNER = {
  FIRST_DELAY: 1.0,
  START_INTERVAL: 1.7,
  MIN_INTERVAL: 0.5,
  /** Seconds until difficulty reaches 1.0. */
  RAMP_TIME: 150,
  START_MAX_ALIVE: 5,
  END_MAX_ALIVE: 26,
  MIN_PLAYER_DIST: 64,
  BAT_UNLOCK: 15,
  MAGE_UNLOCK: 40,
  WEIGHT_SLIME: 1,
  WEIGHT_BAT: 0.7,
  WEIGHT_MAGE: 0.35,
  SPEED_SCALE_MAX: 1.5,
} as const;

export const COMBO = {
  /** Seconds to land the next hit before the combo drops. */
  WINDOW: 2.0,
  /** Hits per multiplier tier. */
  STEP: 5,
  MULT_STEP: 0.5,
  MAX_MULT: 4,
  HIT_SCORE: 10,
} as const;

export const STORAGE_KEYS = {
  HIGHSCORE: 'neon-dungeon:highscore',
  SETTINGS: 'neon-dungeon:settings',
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
