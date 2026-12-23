import { describe, expect, it } from 'vitest';
import { clearRun, loadRun, RUN_BUILD, storeRun, type StoredRun } from './run';

const run: StoredRun = {
  build: RUN_BUILD, tick: 36000, wave: 30, hash: 0xffffffff,
  config: { seed: 3, stage: 1, endless: true, robot: 'rusty', robotLevel: 1, loadout: ['popgun'], effects: [], ascension: 0, turrets: [] },
  commands: Array.from({ length: 18000 }, (_, seq) => ({ kind: 'aim', tick: seq * 2, seq, x: 321, y: 455 })),
};

function storage() {
  let text = '';
  return { getItem: () => text, setItem: (_key: string, value: string) => { text = value; } };
}

describe('stored runs', () => {
  it('fits ten minutes of aiming every other tick in 600 kB of UTF-16', () => {
    const box = storage();
    expect(storeRun(box, run)).toBe(true);
    expect(box.getItem().length * 2).toBeLessThan(600000);
    expect(loadRun(box)).toEqual(run);
    clearRun(box);
    expect(loadRun(box)).toBeNull();
  });

  it('rejects corruption, invalid metadata and other builds', () => {
    const box = storage();
    storeRun(box, run);
    box.setItem('', box.getItem().replace('321', '322'));
    expect(loadRun(box)).toBeNull();
    for (const change of [{ build: 'old' }, { tick: -1 }, { wave: 0 }, { hash: NaN }]) {
      storeRun(box, { ...run, commands: [], ...change });
      expect(loadRun(box)).toBeNull();
    }
  });

  it('tolerates inaccessible storage', () => {
    const fail = () => { throw new Error('denied'); };
    const box = { getItem: fail, setItem: fail };
    expect(storeRun(box, run)).toBe(false);
    expect(loadRun(box)).toBeNull();
    expect(() => clearRun(box)).not.toThrow();
  });
});
