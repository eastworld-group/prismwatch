import { expect, it } from 'vitest';
import { TUNING, WEAPONS } from '../../data';
import { addEnemy, arena, hook } from '../core/fixtures';
import { step } from '../core/step';
import { flyProjectiles } from './projectiles';
import { launch } from './launch';
import { fireWeapons } from './weapons';
import { burn } from './ground';

it('aims unlocked seekers at the nearest line target, stacks extra launchers, and empowers every tenth shot', () => {
  const run = arena('seeker-missiles', 2);
  hook(run, 'extra-missiles', 3);
  hook(run, 'tenth-shot');
  addEnemy(run, 150, 110, 200);
  addEnemy(run, 200, 180, 100);
  addEnemy(run, 170, 120, 150);
  addEnemy(run, 210, -10, 1);
  fireWeapons(run);
  const p = run.state.projectiles;
  expect(p.count).toBe(10);
  expect([...p.target.slice(0, 5)]).toEqual([2, 2, 2, 2, 2]);
  expect([...p.damage.slice(7, 10)]).toEqual([3.5, 3.5, 28]);
});

it('carries fractional cooldown between volleys', () => {
  const run = arena('seeker-missiles');
  run.build.stats['fire-rate'] = 1.18;
  addEnemy(run, 260, 200);
  for (let i = 0; i < 600; i++) {
    run.state.tick = i;
    fireWeapons(run);
  }
  const shots = run.events.filter(e => e.kind === 'fire');
  expect(shots[30]!.tick).toBe(Math.ceil(10 * 66 / 1.18));
});

it('laser stops at the first body, retains half ramp on a switch at rank two and ticks every six frames', () => {
  const run = arena('lance-laser', 2);
  addEnemy(run, 300, 300);
  addEnemy(run, TUNING.gun.x, 450, 500);
  const w = run.state.weapons[0]!;
  for (let i = 0; i < 70; i++) step(run);
  expect(w.targets).toEqual([2]);
  expect(w.end!.y).toBeCloseTo(run.state.enemies.prevY[1]! + 13 + 8);
  expect(run.state.enemies.hp[0]).toBe(100);
  expect(w.ramp).toBeCloseTo(0.5);
  expect(run.events.filter(e => e.kind === 'hit').map(e => e.tick)).toEqual(Array.from({ length: 12 }, (_, i) => i * 6));
  run.removeEnemy(1);
  step(run);
  expect(w.ramp).toBeCloseTo(0.25 + 1 / 140);
});

it('adds splitter lenses to the rank-four split, with no duplicate beams', () => {
  const run = arena('lance-laser', 4);
  hook(run, 'laser-split', 2);
  for (let i = 0; i < 5; i++) addEnemy(run, TUNING.gun.x, 100);
  fireWeapons(run);
  expect(run.state.weapons[0]!.targets).toEqual([1, 2, 3, 4]);
});

it('cryo picks targets closest to base, splits, freezes and returns to its normal slow', () => {
  const run = arena('cryo-beam', 2);
  for (const y of [100, 200, 300, 400]) addEnemy(run, 230, y);
  const w = run.state.weapons[0]!;
  fireWeapons(run);
  expect(w.targets).toEqual([4, 3]);
  expect(run.state.enemies.slow[3]).toBe(0.55);
  w.rank = 4;
  step(run);
  expect(w.targets).toEqual([4, 3, 2]);
  for (let i = 1; i < 45; i++) step(run);
  expect(run.state.enemies.y[3]).toBe(400);
  step(run);
  expect(run.state.enemies.slow[3]).toBe(0.4);
  expect(run.state.enemies.y[3]).toBeGreaterThan(400);
});

it('rank-two seekers reacquire after swap removal while rank one expires', () => {
  const run = arena('seeker-missiles');
  addEnemy(run, 150, 120);
  addEnemy(run, 240, 130);
  launch(run, 0, 'missile', 0, 5, 1, 170, 710);
  launch(run, 0, 'missile', 0, 5, 2, 170, 710);
  launch(run, 0, 'missile', 1, 5, 1, 170, 710);
  run.removeEnemy(0);
  flyProjectiles(run);
  const p = run.state.projectiles;
  expect(p.count).toBe(2);
  for (let i = 0; i < p.count; i++) {
    expect(p.target[i]).toBe(2);
    expect(p.prevY[i]).toBe(710);
    expect(p.y[i]).toBeLessThan(710);
  }
});

it('cluster splashes once and a rank-four burst creates two minis for the next tick only', () => {
  const run = arena('seeker-missiles', 4);
  hook(run, 'cluster-warheads');
  addEnemy(run, 300, 300);
  addEnemy(run, 330, 300);
  addEnemy(run, 360, 300);
  run.grid.rebuild();
  launch(run, 0, 'missile', 0, 10, 4, 300, 300);
  flyProjectiles(run);
  const p = run.state.projectiles;
  expect([...run.state.enemies.hp.slice(0, 3)]).toEqual([90, 94, 100]);
  expect(p.count).toBe(2);
  expect([...p.kind.slice(0, 2)]).toEqual([1, 1]);
  flyProjectiles(run);
  expect(p.count).toBe(0);
  expect([...run.state.enemies.hp.slice(0, 3)]).toEqual([86.6, 94, 100]);
});

it('aims twin rockets at the densest group and leaves damaging ground for the stated duration', () => {
  const run = arena('siege-rocket', 4), { damage, burnDps } = WEAPONS.find(w => w.id === 'siege-rocket')!.ranks[3]!.stats as { damage: number; burnDps: number };
  const left = 500 - 2 * damage;
  for (const x of [40, 200, 290, 380]) addEnemy(run, x, 350, 500);
  run.grid.rebuild();
  fireWeapons(run);
  const p = run.state.projectiles;
  expect(p.count).toBe(2);
  expect([...p.target.slice(0, 2)]).toEqual([3, 3]);
  p.x.fill(290);
  p.y.fill(350);
  flyProjectiles(run);
  expect([...run.state.enemies.hp.slice(0, 4)]).toEqual([500, left, left, left]);
  expect(run.fires.count).toBe(2);
  for (let tick = 0; tick < 140; tick++) {
    run.state.tick = tick;
    burn(run);
  }
  expect(run.fires.count).toBe(0);
  expect(run.state.enemies.hp[1]).toBeCloseTo(left - 2 * burnDps * 140 / 60);
});

it('merges overflow into the newest living shot even if that shot moved slots', () => {
  const run = arena('seeker-missiles');
  addEnemy(run, 100, 100);
  const p = run.state.projectiles;
  for (let i = 0; i < TUNING.maxProjectiles; i++) launch(run, 0, 'missile', 0, 5, 1, 150, 710);
  // Keep the highest id at the front to exercise the cap independently of storage order.
  const id = p.id[0]!;
  p.id[0] = p.id[p.count - 1]!;
  p.id[p.count - 1] = id;
  launch(run, 0, 'missile', 0, 7, 1, 150, 710);
  expect(p.count).toBe(TUNING.maxProjectiles);
  expect(p.damage[0]).toBe(12);
});
