import { expect, it } from 'vitest';
import { createMeta } from '../../src/meta';
import { createSim } from '../../src/sim';
import { newSave, toText } from '../../src/meta/save';
import { PATHS } from '../../src/data';
import { career, careerReport, spend } from './career';
import { simulate } from './play';

const fresh = () => createMeta({ getItem: () => null, setItem() {} }).runConfig({ stage: 1, endless: false, seed: 7 });

it('plays the same run twice with the same end', () => {
  expect(simulate(createSim, 'human', fresh())).toEqual(simulate(createSim, 'human', fresh()));
});
it('a new player loses the first runs but always comes home with something to buy', () => {
  const { runs, error } = career(createSim, 1, 4, 'random');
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
  // Before the first card choice, where no boss has changed the clock.
  expect(turns.slice(0, 3).every(tick => tick % interval === 12 * speed)).toBe(true);
  expect(turns.some((tick, i) => i && tick - turns[i - 1]! === interval)).toBe(true);
});

it('rotates all six pilots and both options of every fork', () => {
  const players = Array.from({ length: 24 }, (_, i) => career(createSim, i + 1, 0, 'human'));
  const report = careerReport(players, 'human', 0, 1);
  for (const path of PATHS) {
    const group = players.filter(p => p.path === path.id);
    expect(new Set(group.map(p => p.forks.join(''))).size).toBe(8);
    for (const robot of path.robots) expect(report).toContain(path.name + ' / ' + robot);
  }
});

it('buys the first path immediately, takes the chosen forks and fills open pads', () => {
  const meta = createMeta({ getItem: () => null, setItem() {} });
  meta.importText(toText({ ...newSave(), rusty: 5, runs: 3, coins: 100 }));
  expect(spend(meta, 'blade', [1, 0, 1])).toBeGreaterThan(0);
  expect(meta.save.path).toBe('blade');
  meta.importText(toText({ ...meta.save, stagesWon: [1, 2, 3, 4, 5], coins: 50000 }));
  spend(meta, 'blade', [1, 0, 1]);
  expect(meta.save.forks.blade).toEqual([1, 0, 1]);
  expect(meta.info.robot.id).toBe('bram');
  expect(meta.runConfig({ seed: 1, stage: 1, endless: false }).turrets).toHaveLength(4);
});
