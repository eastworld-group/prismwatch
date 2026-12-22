import { expect, it } from 'vitest';
import { PROJECTILE_KINDS, type HookId } from '../../contracts';
import { TUNING } from '../../data';
import { applyEffect } from '../build';
import type { Battle } from '../core/battle';
import { addEnemy, arena } from '../core/fixtures';
import { send, step } from '../core/step';
import { damage } from './damage';
import { baseHits, resolveDeaths } from './deaths';
import { directHit } from './fusions';
import { aftermath, burn } from './ground';
import { onWaveStart } from './skills';
import { statsOf } from './state';
import { expireSlows, freeze } from './statuses';
import { fireWeapons } from './weapons';

function equip(run: Battle, hook: HookId, params: Record<string, number>) {
  applyEffect(run.build, { kind: 'behaviour', hook, params });
}

it('lock-echo keeps the cone lit after release, never longer than the hold, and never recharges meanwhile', () => {
  const run = arena();
  equip(run, 'lock-echo', { ticks: 3 });
  addEnemy(run, TUNING.gun.x, 240, 1e6);
  const hold = (from: number, ticks: number) => {
    send(run, { kind: 'focus-start', tick: from, seq: 1, x: TUNING.gun.x, y: 240 });
    send(run, { kind: 'focus-end', tick: from + ticks, seq: 2 });
  };
  hold(0, 5);
  hold(20, 1);
  const lit: number[] = [];
  for (let i = 0; i < 24; i++) {
    const before = run.state.focus.light;
    step(run);
    if (run.state.focus.active) expect(run.state.focus.light).toBeLessThanOrEqual(before);
    if (run.state.enemies.lit[0]) lit.push(i);
  }
  expect(lit).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 20, 21]);
});

it('reserve-rack fires on release and respects its cooldown', () => {
  const run = arena();
  equip(run, 'reserve-rack', { missiles: 6, damage: 5, cooldown: 100 });
  addEnemy(run, TUNING.gun.x, 240, 1e6);
  for (const tick of [0, 4]) {
    send(run, { kind: 'focus-start', tick, seq: 1, x: TUNING.gun.x, y: 240 });
    send(run, { kind: 'focus-end', tick: tick + 1, seq: 2 });
  }
  for (let i = 0; i < 6; i++) step(run);
  expect(run.state.projectiles.count).toBe(6);
});

it('pressure-valve pulses only after consecutive ticks at full charge', () => {
  const run = arena('shield-pylon');
  equip(run, 'pressure-valve', { every: 2, damage: 12 });
  addEnemy(run, 100, 400);
  step(run);
  expect(run.state.enemies.hp[0]).toBe(100);
  step(run);
  expect(run.state.enemies.hp[0]).toBe(88);
  run.state.focus.light = 0;
  step(run);
  step(run);
  expect(run.state.enemies.hp[0]).toBe(88);
});

it('opening-salvo fires each wave, emergency-weld repairs its first breach and counterweight waits', () => {
  const run = arena();
  equip(run, 'opening-salvo', { missiles: 4, damage: 8 });
  equip(run, 'emergency-weld', { heal: 5 });
  equip(run, 'counterweight', { missiles: 3, damage: 6, cooldown: 10 });
  const s = run.state;
  s.hp = 50;
  for (const wave of [1, 2]) {
    s.wave = wave;
    onWaveStart(run);
    for (let i = 0; i < 2; i++) addEnemy(run, 300, TUNING.baseLine);
    baseHits(run);
    expect(s.hp).toBe(50 - wave * 7);
    expect(s.projectiles.count).toBe(wave * 7);
    s.tick += TUNING.waveTicks;
  }
});

it('spare-heart saves the base only once, even over a wave break', () => {
  const run = arena();
  equip(run, 'spare-heart', { hp: 20 });
  for (const expected of [20, 0]) {
    run.state.hp = 1;
    addEnemy(run, 300, TUNING.baseLine);
    baseHits(run);
    expect(run.state.hp).toBe(expected);
    run.state.wave++;
  }
});

it('salvage, blackout and hunter pay on the kill threshold', () => {
  const run = arena();
  equip(run, 'salvage', { every: 2, energy: 3 });
  equip(run, 'blackout', { every: 2, ticks: 20 });
  equip(run, 'hunter', { every: 2, damage: 8 });
  for (const y of [120, 300, 500]) addEnemy(run, 200, y);
  damage(run, 0, 0, 100, false);
  resolveDeaths(run);
  expect(run.state.enemies.slow[0]).toBe(1);
  expect(run.state.projectiles.count).toBe(0);
  damage(run, 0, 0, 100, false);
  resolveDeaths(run);
  expect(run.state.light).toBe(7);
  expect(run.state.enemies.frozenUntil[0]).toBe(20);
  expect(PROJECTILE_KINDS[run.state.projectiles.kind[0]!]).toBe('drone');
});

it('ice-shards fire on frozen death while thermal-debt hits survivors only once on thaw', () => {
  const run = arena();
  equip(run, 'ice-shards', { count: 3, damage: 5 });
  equip(run, 'thermal-debt', { damage: 15 });
  for (const x of [100, 300]) freeze(run, 0, addEnemy(run, x, 200), 10);
  directHit(run, 0, 0, 100);
  resolveDeaths(run);
  expect(run.state.projectiles.count).toBe(3);
  run.state.tick = 10;
  expireSlows(run);
  run.state.tick++;
  expireSlows(run);
  expect(run.state.enemies.hp[0]).toBe(85);
});

it('undertow pulls on impact, conductive jumps and deep-crater repeats once 45 ticks later', () => {
  const run = arena('siege-rocket');
  equip(run, 'undertow', { pull: 35 });
  equip(run, 'conductive', { share: 0.25, targets: 1 });
  equip(run, 'deep-crater', { share: 0.5 });
  for (const x of [200, 260]) addEnemy(run, x, 300);
  run.grid.rebuild();
  aftermath(run, 0, 200, 300, 0, 20, statsOf(run, 0));
  expect(run.state.enemies.x[1]).toBe(225);
  expect(run.state.enemies.hp[1]).toBe(75);
  for (let tick = 0; tick <= 100; tick++) {
    run.state.tick = tick;
    burn(run);
  }
  expect(run.state.enemies.hp[1]).toBe(65);
  expect(run.events.filter(e => e.kind === 'splash').map(e => e.tick)).toEqual([0, 45]);
  expect(run.events.filter(e => e.kind === 'arc')).toHaveLength(1);
});

it('hot-swap preserves laser heat through a kill and a short gap', () => {
  const run = arena();
  equip(run, 'hot-swap', { ticks: 12 });
  addEnemy(run, 300, 300, 1);
  const w = run.state.weapons[0]!;
  w.targets.push(1);
  w.ramp = 0.8;
  step(run);
  step(run);
  addEnemy(run, 320, 300);
  fireWeapons(run);
  expect(w.ramp).toBeGreaterThan(0.8);
});
