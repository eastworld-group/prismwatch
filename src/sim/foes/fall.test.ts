import { expect, it } from 'vitest';
import { FOES, TUNING } from '../../data';
import { drawIn } from '../combat/ground';
import { baseHits } from '../combat/deaths';
import { freeze } from '../combat/statuses';
import { hitGrowth } from '../combat/skills';
import { addEnemy, arena } from '../core/fixtures';
import { advanceEnemies, fallSpeed, gripOn } from './fall';

it('lets nothing hang in the air for good, however often it is frozen', () => {
  const run = arena(), { state: s } = run, i = addEnemy(run, 200, 0), e = s.enemies;
  e.slow[i] = e.cryoSlow[i] = 1;
  const free = Math.ceil(TUNING.baseLine / fallSpeed(run, i, true));
  let ticks = 0;
  for (; e.y[i]! < TUNING.baseLine && ticks < 20000; ticks++) {
    s.tick = ticks;
    freeze(run, 0, i, 60);
    advanceEnemies(run);
  }
  expect(gripOn(run, i)).toBeLessThan(0.1);
  // Held for a good while, but not for ever.
  expect(ticks).toBeGreaterThan(1.8 * free);
  expect(ticks).toBeLessThan(3.5 * free);
});

it('a black hole cannot hold machines in the air for good either', () => {
  const run = arena(), i = addEnemy(run, 200, 300), e = run.state.enemies;
  const free = Math.ceil((TUNING.baseLine - 300) / fallSpeed(run, i, true));
  let ticks = 0;
  for (; e.y[i]! < TUNING.baseLine && ticks < 20000; ticks++) {
    run.grid.rebuild();
    drawIn(run, 0, 200, 300, 2000, 3, {});
    advanceEnemies(run);
  }
  expect(ticks).toBeGreaterThan(1.3 * free);
  expect(ticks).toBeLessThan(4 * free);
});

it('freezes a new machine completely', () => {
  const run = arena(), i = addEnemy(run, 200, 100);
  run.state.enemies.slow[i] = run.state.enemies.cryoSlow[i] = 1;
  freeze(run, 0, i, 60);
  advanceEnemies(run);
  expect(run.state.enemies.y[i]).toBe(100);
  expect(FOES.held[0]).toBeLessThan(FOES.held[1]);
});

it('hits harder on later stages, and the barrier feels it too', () => {
  const lost = (stage: number, barrier: number) => {
    const run = arena();
    (run.state.config as { stage: number }).stage = stage;
    run.state.hp = run.state.maxHp = 1000;
    if (barrier) run.state.barrier = { hp: barrier, maxHp: barrier };
    addEnemy(run, 200, TUNING.baseLine);
    baseHits(run);
    return [1000 - run.state.hp, hitGrowth(run)] as const;
  };
  const [first] = lost(TUNING.hitGrowth.from, 0), [late, growth] = lost(30, 0);
  expect(growth).toBeCloseTo(1 + 25 * TUNING.hitGrowth.step);
  expect(late).toBeCloseTo(first * growth);
  expect(lost(30, late)[0]).toBeCloseTo(0);
  expect(lost(30, first)[0]).toBeCloseTo(late - first);
});
