import { expect, it } from 'vitest';
import { createMeta } from '../../src/meta';
import { createSim } from '../../src/sim';
import { career } from './career';
import { simulate } from './play';

const fresh = () => createMeta({ getItem: () => null, setItem() {} }).runConfig({ stage: 1, endless: false, seed: 7 });

it('plays the same run twice with the same end', () => {
  expect(simulate(createSim, 'human', fresh())).toEqual(simulate(createSim, 'human', fresh()));
});
it('a new player loses the first runs but always comes home with something to buy', () => {
  const { runs, error } = career(createSim, 1, 4, 'human');
  expect(error).toBeUndefined();
  expect(runs[0]!.won).toBe(false);
  for (const run of runs) expect(run.bought).toBeGreaterThan(0);
  expect(runs[3]!.power).toBeGreaterThan(runs[0]!.power);
});

it.each([1, 2, 4] as const)('delays the human turn by 0.2 real seconds at x%i', speed => {
  const turns: number[] = [];
  simulate(config => {
    const sim = createSim(config);
    return {
      ...sim,
      send(c) {
        if (c.kind === 'aim') turns.push(c.tick);
        sim.send(c);
      },
    };
  }, 'human', fresh(), speed);
  expect(turns.length).toBeGreaterThan(2);
  const interval = 30 * speed;
  expect(turns.every(tick => tick % interval === 12 * speed)).toBe(true);
  expect(turns.some((tick, i) => i && tick - turns[i - 1]! === interval)).toBe(true);
});
