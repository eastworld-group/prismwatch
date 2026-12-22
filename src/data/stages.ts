import type { StageDef } from '../contracts/content';

/** Each wave spends 10 + 4 x wave points. src/data/data.test.ts checks the sums. */
export const STAGES: readonly StageDef[] = [
  {
    id: 1, name: 'Last City', look: 'night',
    waves: [
      { enemies: { scout: 7 } },
      { enemies: { scout: 5, swarmer: 8 } },
      { enemies: { scout: 8, hulk: 1 } },
      { enemies: { scout: 4, swarmer: 12, hulk: 1 } },
      { enemies: { scout: 9 }, elite: { enemy: 'hulk', points: 12 } },
      { enemies: { scout: 8, swarmer: 6, hulk: 2 } },
      { enemies: { swarmer: 26, hulk: 2 } },
      { enemies: { scout: 9, hulk: 4 } },
      { enemies: { scout: 8, swarmer: 12, hulk: 3 } },
      { enemies: { scout: 10, swarmer: 6, hulk: 2 }, elite: { enemy: 'hulk', points: 12 } },
      { enemies: { scout: 12, swarmer: 12, hulk: 3 } },
      { enemies: { swarmer: 34, hulk: 4 } },
      { enemies: { scout: 13, hulk: 6 } },
      { enemies: { scout: 12, swarmer: 18, hulk: 4 } },
      { enemies: { scout: 11, swarmer: 12, hulk: 2 }, elite: { enemy: 'hulk', points: 24 } },
    ],
  },
];
