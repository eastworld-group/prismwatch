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
