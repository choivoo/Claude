/** Central game constants. All tunable numbers live here. */
export const VIEW = {
  WIDTH: 320,
  HEIGHT: 180,
  MIN_SCALE: 1,
} as const;

/** Warm medieval-fantasy palette. */
export const COLORS = {
  BG: '#0e0a12',
  GOLD: '#f2c14e',
  GOLD_DARK: '#a8741a',
  PARCHMENT: '#f3e2c0',
  MUTED: '#9c8a74',
  BLOOD: '#e0413a',
  STEEL: '#c9d1d9',
  CAPE: '#3d6ad6',
  FIRE: '#ff9a2e',
  DEBUG: '#7dff6a',
} as const;

/** Darkness + light sources. */
export const LIGHT = {
  ENABLED: true,
  DARKNESS: 0.74,
  PLAYER_RADIUS: 78,
  TORCH_RADIUS: 58,
  TORCH_FLICKER: 0.12,
  PROJECTILE_RADIUS: 16,
  TORCHES: [
    { x: 70, y: 12 }, { x: 108, y: 12 }, { x: 236, y: 12 },
    { x: 4, y: 92 }, { x: 316, y: 92 },
  ],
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
  slime: { hp: 2, radius: 5, speed: 30, score: 100, color: '#6bd04a' },
  wolf: { hp: 2, radius: 5, speed: 56, score: 150, color: '#c9ced6' },
  shaman: { hp: 3, radius: 5, speed: 24, score: 250, color: '#a35cd6' },
} as const;
export type EnemyKind = keyof typeof ENEMIES;

export const ENEMY_COMMON = {
  /** Contact hitbox radius as a fraction of hurtbox radius (forgiving). */
  HITBOX_SCALE: 0.75,
  KNOCKBACK: 130,
  FRICTION: 9,
  SPAWN_TELEGRAPH: 0.7,
  SEPARATION: 40,
  WOLF_WOBBLE_FREQ: 6,
  WOLF_WOBBLE_AMP: 0.9,
  SHAMAN_KEEP_DIST: 70,
  SHAMAN_FIRE_INTERVAL: 2.4,
  SHAMAN_CHARGE_TIME: 0.45,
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
  WOLF_UNLOCK: 15,
  SHAMAN_UNLOCK: 40,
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
  HIGHSCORE: 'dungeon-hero:highscore',
  SETTINGS: 'dungeon-hero:settings',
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
  GRID_CELL: 32,
} as const;

/** Game-feel effects. Each has an on/off switch and strength values. */
export const FX = {
  HITSTOP: { ENABLED: true, HIT_MS: 45, KILL_MS: 75, HURT_MS: 110 },
  SHAKE: {
    ENABLED: true,
    MAX_OFFSET: 5,
    /** Trauma lost per second. */
    DECAY: 1.8,
    FREQ: 38,
    HIT: 0.22, KILL: 0.35, HURT: 0.65, MAX_TRAUMA: 1,
    /** Multiplier when "reduce motion" is on. */
    REDUCED_SCALE: 0.15,
  },
  TRAIL: { ENABLED: true, INTERVAL: 0.02, LIFE: 0.2, MAX: 24, ALPHA: 0.5 },
  PARTICLES: { ENABLED: true, MAX: 800, GRAVITY: 0, DRAG: 4 },
  FLASH: { ENABLED: true, ENEMY_SEC: 0.08, SCREEN_SEC: 0.12, SCREEN_ALPHA: 0.35, REDUCED_ALPHA: 0.08 },
  POPUPS: { ENABLED: true, MAX: 32, LIFE: 0.8, RISE: 18 },
  /** Displayed score catches up at this rate (1/s). */
  SCORE_TWEEN_RATE: 10,
} as const;

export const AUDIO = {
  MASTER_VOLUME: 0.45,
  /** ± fraction of random pitch variation per play. */
  PITCH_JITTER: 0.07,
  /** Same sound can't retrigger faster than this (seconds). */
  MIN_RETRIGGER: 0.03,
} as const;
