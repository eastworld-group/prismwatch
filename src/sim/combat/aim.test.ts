import { expect, it } from 'vitest';
import { PATH_AT, TUNING } from '../../data';
import { createBattle } from '../core/battle';
import { addEnemy, arena, config, stub } from '../core/fixtures';
import { send, step } from '../core/step';
import { damage } from './damage';
import { updateAim } from './aim';

const { gun, lock } = TUNING;

it('starts straight up, counts the body margin and clamps hand aim until moved again', () => {
  const run = arena('popgun');
  const { aim, enemies: e } = run.state;
  expect(aim).toMatchObject({ x: gun.x, y: 0 });
  const edge = gun.x + lock.halfWidth * 400 + 13;
  for (const x of [edge, edge + 1]) addEnemy(run, x, gun.y - 400);
  addEnemy(run, gun.x, -1);
  updateAim(run);
  expect([...e.lit.slice(0, 3)]).toEqual([1, 0, 0]);
  run.build.stats['lock-width'] = 2;
  updateAim(run);
  expect(e.lit[1]).toBe(1);
  send(run, { kind: 'aim', tick: 0, seq: 0, x: 130, y: gun.y });
  for (let n = 0; n <= lock.handTicks; n++) step(run);
  expect(aim).toMatchObject({ x: 130, y: gun.y - 60, handUntil: lock.handTicks });
});

it('Auto-aim yields to the hand then follows the lowest living enemy at reduced bonus', () => {
  const run = arena('shield-pylon');
  const { aim, enemies: e } = run.state;
  addEnemy(run, 220, 220, 1000);
  addEnemy(run, 380, 360);
  send(run, { kind: 'auto-aim', enabled: true, tick: 0, seq: 0 });
  send(run, { kind: 'aim', tick: 0, seq: 1, x: 220, y: 300 });
  step(run);
  damage(run, 0, 0, 10, true);
  expect(e.hp[0]).toBeCloseTo(1000 - 10 * (1 + lock.bonus));
  for (let n = 1; n < lock.handTicks; n++) step(run);
  expect(aim.x).toBe(220);
  const y = e.y[1]!;
  step(run);
  expect(aim.x).toBeCloseTo(220 + (380 - 220) * lock.autoTurn);
  expect(aim.y).toBeCloseTo(300 + (y - 300) * lock.autoTurn);
  for (let n = 0; n < 60; n++) step(run);
  damage(run, 0, 1, 10, true);
  expect(e.hp[1]).toBeCloseTo(100 - 10 * (1 + lock.bonus * lock.autoShare));
});

it('ignores skill commands for Rusty and for a path below its skill level', () => {
  for (const robot of ['rusty', 'rook'] as const) {
    const run = createBattle({ ...config, robot, robotLevel: robot === 'rusty' ? 5 : PATH_AT.skill - 1 }, stub);
    send(run, { kind: 'skill', tick: 0, seq: 0 });
    step(run);
    expect(run.state.skill).toBeNull();
    expect(run.skill).toBeNull();
    expect(run.events.some(e => e.kind === 'skill')).toBe(false);
  }
  expect(createBattle({ ...config, robotLevel: PATH_AT.skill }, stub).skill?.id).toBe('barrage');
});

it('Auto-aim turns to a low enemy it can reach and leaves one it cannot', () => {
  const run = arena('popgun');
  const { aim, enemies: e } = run.state;
  addEnemy(run, 120, 790, 1000);
  const low = addEnemy(run, 420, 780, 1000);
  aim.auto = true;
  for (let n = 0; n < 60; n++) updateAim(run);
  expect([...e.lit.slice(0, 2)]).toEqual([0, 1]);
  run.removeEnemy(low);
  // Level with the gun and right on it: there is no direction to turn to.
  addEnemy(run, gun.x, gun.y, 1000);
  updateAim(run);
  expect([aim.x, aim.y].every(Number.isFinite)).toBe(true);
  const high = addEnemy(run, 300, 200);
  for (let n = 0; n < 60; n++) updateAim(run);
  expect(e.lit[high]).toBe(1);
});
