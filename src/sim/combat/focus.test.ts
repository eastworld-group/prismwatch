import { expect, it } from 'vitest';
import { TUNING, WEAPONS } from '../../data';
import { addEnemy, arena, config, stub } from '../core/fixtures';
import { createBattle } from '../core/battle';
import { send, step } from '../core/step';
import { updateFocus } from './focus';
import { damage } from './damage';

for (const def of WEAPONS.filter(w => w.role !== 'defence')) {
  it(`${def.id} prioritizes lit enemies over its normal target`, () => {
    const run = arena(def.id);
    addEnemy(run, 160, 620, 500);
    addEnemy(run, 165, 630, 1);
    addEnemy(run, 346, 510, 100);
    addEnemy(run, 346, -10, 1000);
    send(run, { tick: 0, seq: 0, kind: 'focus-start', x: 346, y: 120 });
    step(run);
    expect(run.events.find(e => e.kind === 'fire')).toMatchObject({ target: 3 });
    expect([...run.state.enemies.lit.slice(0, 4)]).toEqual([0, 0, 1, 0]);
  });
}

it('uses the strongest visible target automatically, then hands aiming and the full bonus to a finger', () => {
  const run = arena('seeker-missiles');
  const { focus, enemies: e } = run.state;
  addEnemy(run, 90, 450, 200);
  addEnemy(run, 346, 200);
  addEnemy(run, 80, -10, 300);
  run.build.stats['focus-bonus'] = 1.3;
  focus.auto = true;
  updateFocus(run);
  expect(focus).toMatchObject({ active: true, byAuto: true, x: 90, y: 450 });
  damage(run, 0, 0, 10, false);
  expect(e.hp[0]).toBeCloseTo(200 - 10 * (1 + 0.6 * 1.3 * 0.7));
  send(run, { tick: 0, seq: 1, kind: 'focus-start', x: 346, y: 275 });
  step(run);
  expect(focus).toMatchObject({ active: true, byAuto: false, x: 346, y: 275 });
  expect(e.lit[0]).toBe(0);
  expect(e.lit[1]).toBe(1);
  damage(run, 0, 1, 10, false);
  expect(e.hp[1]).toBeCloseTo(100 - 10 * (1 + 0.6 * 1.3));
});

it('ends manual focus at the draft and requires a fresh press on resume', () => {
  const run = arena();
  const s = run.state;
  s.waveTick = TUNING.waveTicks - 1;
  s.picksOwed = 1;
  addEnemy(run, TUNING.gun.x, 400);
  send(run, { tick: 0, seq: 0, kind: 'focus-start', x: TUNING.gun.x, y: 400 });
  step(run);
  expect(run.events.find(e => e.kind === 'hit')).toMatchObject({ focused: true });
  expect(s.phase).toBe('draft');
  expect(s.enemies.lit[0]).toBe(0);
  send(run, { tick: 1, seq: 1, kind: 'skip' });
  step(run);
  send(run, { tick: 1, seq: 2, kind: 'focus-aim', x: TUNING.gun.x, y: 400 });
  step(run);
  expect(s.focus.active).toBe(false);
});

it('scales capacity, spends partial charge, and enforces the empty-meter restart threshold', () => {
  const run = createBattle({ ...config, effects: [{ kind: 'stat', stat: 'focus-capacity', amount: 0.35 }] }, stub);
  const f = run.state.focus;
  expect(f.capacity).toBe(TUNING.focus.capacity * 1.35);
  f.light = 3;
  send(run, { tick: 0, seq: 0, kind: 'focus-start', x: 250, y: 30 });
  send(run, { tick: 1, seq: 1, kind: 'focus-end' });
  step(run);
  step(run);
  expect(f.light).toBe(2.5);
  send(run, { tick: 2, seq: 2, kind: 'focus-start', x: 250, y: 30 });
  step(run);
  step(run);
  step(run);
  expect(f.light).toBe(0);
  expect(f.active).toBe(false);
  for (let i = 0; i < f.capacity * TUNING.focus.restartShare / TUNING.focus.refillPerTick; i++) step(run);
  expect(f.active).toBe(false);
  step(run);
  expect(f.active).toBe(true);
});

it('waits for a full battery before starting Auto-Lock', () => {
  const run = arena();
  const f = run.state.focus;
  f.auto = true;
  f.light--;
  addEnemy(run, 300, 400);
  step(run);
  step(run);
  expect(f.active).toBe(false);
  expect(run.events).toContainEqual({ tick: 1, kind: 'focus', state: 'ready' });
  step(run);
  expect(f.byAuto).toBe(true);
});
