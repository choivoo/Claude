import { describe, it, expect } from 'vitest';
import { Combo, scoreFor } from './combat';
import { COMBO } from '../config';

describe('combo', () => {
  it('multiplier rises every STEP hits and caps', () => {
    const c = new Combo();
    expect(c.multiplier).toBe(1);
    let tierUps = 0;
    for (let i = 0; i < COMBO.STEP; i++) if (c.hit()) tierUps++;
    expect(tierUps).toBe(1);
    expect(c.multiplier).toBe(1 + COMBO.MULT_STEP);
    for (let i = 0; i < 1000; i++) c.hit();
    expect(c.multiplier).toBe(COMBO.MAX_MULT);
  });
  it('expires after window and tracks best', () => {
    const c = new Combo();
    c.hit(); c.hit(); c.hit();
    c.update(COMBO.WINDOW - 0.01);
    expect(c.count).toBe(3);
    c.update(0.02);
    expect(c.count).toBe(0);
    expect(c.best).toBe(3);
  });
  it('reset on damage', () => {
    const c = new Combo();
    for (let i = 0; i < 7; i++) c.hit();
    c.reset();
    expect(c.multiplier).toBe(1);
  });
  it('score rounding', () => {
    expect(scoreFor(150, 1.5)).toBe(225);
    expect(scoreFor(100, 1)).toBe(100);
  });
});
