import { expect, it } from 'vitest';
import { SWARM, TUNING, WEAPONS } from '../../data';
import { addEnemy, arena, hook } from '../core/fixtures';
import { step } from '../core/step';
import { flyProjectiles } from './projectiles';
import { launch } from './launch';
import { fireWeapons } from './weapons';
import { burn } from './ground';

it('empties the launcher one by one, stacks extra launchers and empowers every tenth shot', () => {
  const run = arena('seeker-missiles', 2);
  hook(run, 'extra-missiles', 3);
  hook(run, 'tenth-shot');
  addEnemy(run, 200, 180, 1e6);
  const p = run.state.projectiles, damage: number[] = [];
  fireWeapons(run);
  expect(p.count).toBe(1);
  for (let i = 0; i < 40; i++) {
    for (let j = damage.length; j < p.count; j++) damage.push(p.damage[j]!);
    fireWeapons(run);
  }
  expect(p.count).toBe(10);
  // The tenth is also the giant at the end.
  expect(damage.slice(7)).toEqual([3.5, 3.5, 3.5 * 8 * SWARM.queen.damage]);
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

it('seekers of every rank reacquire after swap removal', () => {
  const run = arena('seeker-missiles');
  addEnemy(run, 150, 120);
  addEnemy(run, 240, 130);
  launch(run, 0, 'missile', 0, 5, 1, 170, 710);
  launch(run, 0, 'missile', 0, 5, 2, 170, 710);
  launch(run, 0, 'missile', 1, 5, 1, 170, 710);
  run.removeEnemy(0);
  flyProjectiles(run);
  const p = run.state.projectiles;
  expect(p.count).toBe(3);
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
  const p = run.state.projectiles;
  p.age[0] = SWARM.coast;
  flyProjectiles(run);
  expect([...run.state.enemies.hp.slice(0, 3)]).toEqual([90, 94, 100]);
  expect(p.count).toBe(2);
  expect([...p.kind.slice(0, 2)]).toEqual([1, 1]);
  flyProjectiles(run);
  expect(p.count).toBe(0);
  expect([...run.state.enemies.hp.slice(0, 3)]).toEqual([86.6, 94, 100]);
});

it('aims the first rocket at the densest group, the second at who is left, and leaves damaging ground for the stated duration', () => {
  const run = arena('siege-rocket', 4), { damage, burnDps } = WEAPONS.find(w => w.id === 'siege-rocket')!.ranks[3]!.stats as { damage: number; burnDps: number };
  const left = 500 - 2 * damage;
  for (const x of [40, 200, 290, 380]) addEnemy(run, x, 350, 500);
  run.grid.rebuild();
  fireWeapons(run);
  const p = run.state.projectiles;
  expect(p.count).toBe(2);
  expect([...p.target.slice(0, 2)]).toEqual([3, 1]);
  p.target.fill(3);
  p.targetSlot.fill(2);
  p.aimX.fill(290);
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
