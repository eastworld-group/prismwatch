import { expect, it } from 'vitest';
import { PROJECTILE_KINDS, type CardEffect, type HookId } from '../../contracts';
import { TRAITS, TUNING } from '../../data';
import { applyEffect } from '../build';
import { periodicEffects } from '../combat/aim';
import { hitScale, startBoss } from '../foes/boss';
import { restoreBolts, shootBolt } from '../foes/bolts';
import { support } from '../foes/enemies';
import { createBattle } from './battle';
import { addEnemy, arena, config, stub } from './fixtures';
import { send, step } from './step';

// Each of these was a real bug, found and reproduced by an independent review.
const bolt = PROJECTILE_KINDS.indexOf('bolt');
const behaviour = (hook: HookId, params: Record<string, number>): CardEffect => ({ kind: 'behaviour', hook, params });

it('keeps enemy bolts flying when a second Barrage salvo launches', () => {
  const run = createBattle({ ...config, stage: 4, gunTier: 3, loadout: ['shield-pylon'] }, stub);
  run.empty = true;
  run.state.weapons[0]!.cooldown = 1e9;
  addEnemy(run, 100, 260, 1e6);
  shootBolt(run, 300, 100); restoreBolts(run);
  send(run, { kind: 'skill', tick: 0, seq: 0 });
  const p = run.state.projectiles;
  let last = 100, seen = 0;
  for (let t = 0; t < 90; t++) {
    step(run);
    const at = p.kind.subarray(0, p.count).indexOf(bolt);
    if (at < 0) break;
    expect(p.y[at]).toBeGreaterThan(last);
    last = p.y[at]!; seen++;
  }
  expect(seen).toBeGreaterThan(40);
});

it('wins when a burst kills the boss after the main round of deaths', () => {
  const run = arena('shield-pylon');
  run.state.weapons[0]!.cooldown = 1e9;
  run.state.wave = TUNING.waves;
  run.state.barrier = { hp: 1, maxHp: 1 };
  applyEffect(run.build, { kind: 'weapon', weapon: 'shield-pylon', add: { splash: 900 } });
  for (let i = 0; i < 95; i++) step(run);
  const e = run.state.enemies;
  e.hp[e.id.indexOf(run.state.boss!.id)] = 0.01;
  shootBolt(run, 300, 848); restoreBolts(run);
  step(run);
  expect(run.events.filter((x) => x.kind === 'boss-start')).toHaveLength(1);
  expect(run.state.phase).toBe('won');
});

it('settles deaths from a broken barrier before anything touches the base', () => {
  const run = arena('shield-pylon');
  run.state.weapons[0]!.cooldown = 1e9;
  run.state.barrier = { hp: 3, maxHp: 15 };
  addEnemy(run, TUNING.gun.x, 849.9, 5);
  const hulk = run.state.enemies.id[addEnemy(run, 100, 300, 1e5, 'hulk')];
  shootBolt(run, 300, 848); restoreBolts(run);
  step(run);
  expect(run.events.filter((x) => x.kind === 'death').map((x) => x.enemy)).toEqual(['scout']);
  expect([...run.state.enemies.id.subarray(0, run.state.enemies.count)]).toEqual([hulk]);
});

it('never makes an upgrade worse by owning it twice', () => {
  const { build } = arena();
  for (const e of [behaviour('execute', { share: 0.15 }), behaviour('execute', { share: 0.06 }),
    behaviour('last-stand', { below: 0.3, multiplier: 2 }), behaviour('last-stand', { below: 0.35, multiplier: 1.6 }),
    behaviour('repulse', { distance: 110, cooldown: 720 }), behaviour('repulse', { distance: 150, cooldown: 480 })]) applyEffect(build, e);
  expect(build.hooks.get('execute')!.params).toEqual({ share: 0.15 });
  expect(build.hooks.get('last-stand')!.params).toEqual({ below: 0.35, multiplier: 2 });
  expect(build.hooks.get('repulse')!.params).toEqual({ distance: 150, cooldown: 480 });
});

it('saves the base once for every spare heart', () => {
  const run = arena('shield-pylon');
  run.state.weapons[0]!.cooldown = 1e9;
  for (let i = 0; i < 2; i++) applyEffect(run.build, behaviour('spare-heart', { hp: 20 }));
  for (let i = 0; i < 3; i++) {
    expect(run.state.phase).toBe('combat');
    run.state.hp = 1;
    addEnemy(run, 300, 849.9, 1e6);
    step(run);
  }
  expect(run.state.phase).toBe('lost');
});

it('gives every spare heart its own health, the strongest first', () => {
  const run = arena('shield-pylon');
  run.state.weapons[0]!.cooldown = 1e9;
  for (const hp of [20, 80]) applyEffect(run.build, behaviour('spare-heart', { hp }));
  const left = [0, 0].map(() => {
    run.state.hp = 1;
    addEnemy(run, 300, 849.9, 1e6);
    step(run);
    return run.state.hp;
  });
  expect(left).toEqual([80, 20]);
});

it('gives a second life that came later its own health', () => {
  const run = arena('shield-pylon');
  run.state.weapons[0]!.cooldown = 1e9;
  const left = [10, 20].map(hp => {
    applyEffect(run.build, behaviour('spare-heart', { hp }));
    run.state.hp = 1;
    addEnemy(run, 300, 849.9, 1e6);
    step(run);
    return run.state.hp;
  });
  expect(left).toEqual([10, 20]);
});

it('launches every hunter drone that one direct kill earns', () => {
  const run = arena('shield-pylon');
  for (const damage of [5, 9]) applyEffect(run.build, behaviour('hunter', { every: 1, damage }));
  run.state.weapons[0]!.cooldown = 1e9;
  addEnemy(run, 100, 300, 1e6);
  const i = addEnemy(run, 200, 300, 1);
  run.state.enemies.hp[i] = 0;
  Object.assign(run.deaths, { count: 1 });
  run.deaths.enemy[0] = i; run.deaths.source[0] = 0; run.deaths.secondary[0] = 0;
  step(run);
  expect(run.combat.progress.drones).toEqual([]);
  expect(run.state.projectiles.count).toBe(2);
});

it('lets two clocks of the same kind run side by side', () => {
  const run = arena('shield-pylon');
  run.state.weapons[0]!.cooldown = 1e9;
  for (const [every, damage] of [[100, 7], [250, 30]] as const) applyEffect(run.build, behaviour('pressure-valve', { every, damage }));
  const i = addEnemy(run, 300, 100, 1e6);
  for (let t = 0; t < 500; t++) periodicEffects(run);
  expect(run.state.enemies.hp[i]).toBeCloseTo(1e6 - 5 * 7 - 2 * 30, 0);
});

it('does not let menders heal a boss', () => {
  const run = arena();
  run.state.wave = TUNING.waves;
  startBoss(run);
  const e = run.state.enemies;
  e.y[0] = 200; e.hp[0]! /= 2;
  const hp = e.hp[0];
  addEnemy(run, e.x[0]!, 210, 100, 'mender');
  e.slow[1] = 1;
  run.grid.rebuild();
  for (let i = 0; i < 400; i++) support(run);
  expect(e.hp[0]).toBe(hp);
  expect(hitScale(run, 0)).toBe(1);
});

it('owes a hunter drone until the next direct kill', () => {
  const run = arena('shield-pylon');
  applyEffect(run.build, behaviour('hunter', { every: 2, damage: 5 }));
  run.state.weapons[0]!.cooldown = 1e9;
  run.combat.progress.drones = [5];
  addEnemy(run, 100, 300, 1e6);
  const i = addEnemy(run, 200, 300, 1);
  run.state.enemies.hp[i] = 0;
  Object.assign(run.deaths, { count: 1 });
  run.deaths.enemy[0] = i; run.deaths.source[0] = 0; run.deaths.secondary[0] = 0;
  step(run);
  expect(run.combat.progress.drones).toEqual([]);
  expect(run.state.projectiles.count).toBe(1);
});

it('stays quick when one shot goes through a packed crowd', () => {
  const run = arena('rail-driver', 4);
  applyEffect(run.build, TRAITS['rail-driver'][3]!.options[1].effect);
  const place = (i: number) => [316 + (i % 20 - 10) * 4, 620 + (Math.floor(i / 20) - 10) * 4] as const;
  for (let i = 0; i < 400; i++) addEnemy(run, ...place(i), 1e12);
  let most = 0;
  for (let t = 0; t < 120; t++) {
    for (let i = 0; i < 400; i++) [run.state.enemies.x[i], run.state.enemies.y[i]] = place(i);
    step(run);
    most = Math.max(most, run.events.length);
    run.events.length = 0;
  }
  // It used to reach 258,000 in one tick.
  expect(most).toBeLessThan(1500);
});
