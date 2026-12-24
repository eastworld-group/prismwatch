import { expect, it } from 'vitest';
import { STAGES, TUNING } from '../../src/data';
import { createMeta } from '../../src/meta';
import { tierOf } from '../../src/meta/items';
import { createSim } from '../../src/sim';
import { balanceReport, playPart, propose, triesOn, warmUp, wished, type Attempt, type Part } from './balance';

const fresh = () => createMeta({ getItem: () => null, setItem() {} });
/** Players who won a stage after so many tries. */
const parts = (stage: number, ...tries: number[]): Part[] => tries.map((count, i) => ({
  player: i + 1, before: 0, stuck: [],
  attempts: Array.from({ length: count }, (_, n): Attempt => ({ stage, won: n === count - 1, wave: n === count - 1 ? 15 : 9, gun: 'rook-0', boss: false })),
}));
const change = (stage: number, ...tries: number[]) => propose(TUNING.stageHp, parts(stage, ...tries))[stage - 1]! / TUNING.stageHp[stage - 1]!;

it('starts a career in the middle with the wins, the gear and the number of runs of a typical player', () => {
  const meta = fresh(), runs = warmUp(meta, 1, 21);
  expect(meta.save.stagesWon).toEqual(STAGES.slice(0, 20).map(d => d.id));
  expect(meta.save.runs).toBe(runs);
  const [low, high] = STAGES.slice(0, 20).reduce(([a, b], { id }) => [a + wished(id)[0], b + wished(id)[1]], [0, 0]);
  expect(runs).toBeGreaterThanOrEqual(low);
  expect(runs).toBeLessThanOrEqual(high);
  expect(tierOf(meta.save.worn.gun)).toBeGreaterThan(3);
  const again = fresh();
  warmUp(again, 1, 21);
  expect(again.save).toEqual(meta.save);
}, 30_000);

it('plays the runs of a part, the same way twice, and lets nobody stand before a wall for ever', () => {
  const measure = { from: 1, to: 1, bot: 'lazy', most: 1, seed: 0 } as const, part = playPart(createSim, 1, measure);
  expect(part).toMatchObject({ player: 1, before: 0, stuck: [1] });
  expect(part.attempts).toHaveLength(1);
  expect(playPart(createSim, 1, measure)).toEqual(part);
});

it('moves health a little, only outside the wish, and more when one player stands before a wall', () => {
  expect(change(20, 3, 4, 5)).toBe(1);
  expect(change(20, 7, 7, 7)).toBeCloseTo(0.7 + 0.05, 1);
  expect(change(20, 7, 7, 7)).toBeLessThan(1);
  expect(change(20, 1, 1, 1)).toBeGreaterThan(1);
  expect(change(20, 40, 40)).toBeCloseTo(0.75, 1);
  expect(change(20, 1, 1, 1, 13)).toBeLessThan(1);
  // Stopped after two tries without a win: that is a wall, not an easy stage.
  const never = parts(20, 2, 2).map(p => ({ ...p, stuck: [20] }));
  expect(propose(TUNING.stageHp, never)[19]!).toBeLessThan(TUNING.stageHp[19]!);
  // Stages that nobody played stay as they are.
  expect(propose(TUNING.stageHp, parts(20, 9)).filter((hp, i) => hp !== TUNING.stageHp[i])).toHaveLength(1);
});

it('prints the lowest, middle and highest number of tries, the wall and the weapon', () => {
  const list = parts(31, 2, 4, 13), health = TUNING.stageHp;
  expect(triesOn(list, 31)).toEqual([2, 4, 13]);
  const text = balanceReport(list, { players: 3, from: 31, to: 31, bot: 'lazy', most: 20, seed: 0, health }, propose(health, list));
  expect(text).toContain('| 31 | Moon Pier | 2 / 4 / 13 WALL | 6.3 | 3 to 4 |');
  expect(text).toContain('Runs for stages 31 to 31: 2 / 4 / 13.');
  expect(text).toMatch(/\| [^|]+ \| 19 \| 16% \| 3 \|/);
});
