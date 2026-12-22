import { describe, expect, it } from 'vitest';
import type { Speed } from '../contracts/ids';
import { FixedClock, MAX_TICKS_PER_FRAME } from './clock';

function ticksIn(seconds: number, hz: number, speed: Speed): number {
  const clock = new FixedClock();
  clock.speed = speed;
  let ticks = 0;
  for (let i = 0; i < seconds * hz; i++) ticks += clock.advance(1 / hz, () => true);
  return ticks;
}

describe('FixedClock', () => {
  for (const hz of [60, 90, 120]) {
    for (const speed of [1, 2, 4] as const) {
      it(`runs ${60 * speed} ticks a second at x${speed} on a ${hz} Hz screen`, () => {
        expect(Math.abs(ticksIn(10, hz, speed) - 600 * speed)).toBeLessThanOrEqual(1);
      });
    }
  }
  it('drops time after a long stall instead of spiralling', () => {
    const clock = new FixedClock();
    clock.speed = 4;
    expect(clock.advance(0.5, () => true)).toBe(MAX_TICKS_PER_FRAME);
    expect(clock.dropped).toBeGreaterThan(1.8);
    expect(clock.advance(1 / 60, () => true)).toBeLessThanOrEqual(5);
  });
  it('freezes in the middle of an x4 batch', () => {
    const clock = new FixedClock();
    clock.speed = 4;
    let n = 0;
    expect(clock.advance(1 / 60, () => ++n < 2)).toBe(2);
    expect(clock.alpha).toBe(0);
  });
});
