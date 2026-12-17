import { describe, it, expect } from 'vitest';
import { Spawner } from './spawner';
import { SPAWNER } from '../config';

describe('spawner difficulty', () => {
  it('ramps interval and cap monotonically', () => {
    expect(Spawner.interval(0)).toBeCloseTo(SPAWNER.START_INTERVAL);
    expect(Spawner.interval(SPAWNER.RAMP_TIME * 10)).toBeCloseTo(SPAWNER.MIN_INTERVAL);
    expect(Spawner.maxAlive(60)).toBeGreaterThan(Spawner.maxAlive(0));
  });
  it('unlocks enemy types over time', () => {
    for (let r = 0; r < 1; r += 0.05) expect(Spawner.pickKind(0, r)).toBe('slime');
    const late = new Set<string>();
    for (let r = 0; r < 1; r += 0.02) late.add(Spawner.pickKind(SPAWNER.SHAMAN_UNLOCK, r));
    expect(late).toEqual(new Set(['slime', 'wolf', 'shaman']));
  });
});
