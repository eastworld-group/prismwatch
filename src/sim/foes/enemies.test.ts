import { expect, it } from 'vitest';
import { FIELD_W, PROJECTILE_KINDS } from '../../contracts';
import { FOES, TUNING, restingBoss, restingTrait } from '../../data';
import { damage } from '../combat/damage';
import { resolveDeaths } from '../combat/deaths';
import { launchFromRack } from '../combat/launch';
import { addEnemy, arena } from '../core/fixtures';
import { kinds, spawnEnemy } from '../core/spawning';
import { step } from '../core/step';
import { moveFoes } from './enemies';

it('regrows only the Warden shield after three continuous seconds without a hit', () => {
  const run = arena();
  run.build.stats.damage = 0;
  run.state.aim.x = 0;
  const e = run.state.enemies;
  spawnEnemy(run, kinds.get('warden')!, 100, 240, 5, false, 90);
  expect([e.hp[0], e.shield[0]]).toEqual([50, 50]);
  function hit(amount: number) {
    run.build.stats.damage = 1;
    damage(run, 0, 0, amount, false);
    run.build.stats.damage = 0;
  }
  hit(12);
  for (let i = 0; i < 170; i++) step(run);
  hit(40);
  // Healing on the same tick cannot hide a hit.
  e.hp[0]! += 60;
  damage(run, 0, 0, 60 / (run.build.stats.damage = 1), false);
  run.build.stats.damage = 0;
  for (let i = 0; i < 179; i++) step(run);
  expect(e.shield[0]).toBe(0);
  step(run);
  expect([e.hp[0], e.shield[0]]).toEqual([48, 50]);
});

it('splits secondary kills once, without paying for the children or duplicating elite rewards', () => {
  const run = arena();
  const s = run.state;
  spawnEnemy(run, kinds.get('splitter')!, 30, 100, 4, true, 300);
  damage(run, 0, 0, 60, true);
  resolveDeaths(run);
  expect(s.enemies.count).toBe(2);
  expect(s.cores).toBe(1);
  expect(s.picksOwed).toBe(1);
  for (let i = 0; i < 2; i++) damage(run, 0, i, 10, false);
  resolveDeaths(run);
  expect(s.enemies.count).toBe(0);
  expect(s.light).toBe(4);
  expect(run.elites).toBe(1);
  expect(run.events.filter(e => e.kind === 'core')).toHaveLength(1);
});

it('mends the most damaged neighbour in range and leaves a more distant casualty alone', () => {
  const run = arena();
  run.build.stats.damage = 0;
  const e = run.state.enemies;
  addEnemy(run, 100, 100, 100, 'mender');
  for (const x of [120, 220, 260]) addEnemy(run, x, 100);
  e.hp.set([100, 80, 40, 10]);
  for (let i = 0; i < FOES.healTicks; i++) step(run);
  expect(e.hp[2]).toBeGreaterThan(40);
  expect([e.hp[1], e.hp[3]]).toEqual([80, 10]);
});

it('reverses a Weaver twice and preserves hostile bolts through friendly missile flight', () => {
  const run = arena('seeker-missiles', 4);
  const { enemies: e, projectiles: p } = run.state;
  addEnemy(run, 270, 0, 10000, 'weaver');
  addEnemy(run, 180, 260, 10000, 'bomber');
  const turns = [];
  for (let n = 1; n <= 180; n++) {
    step(run);
    if (n % 45 === 0) turns.push(Math.round(e.x[0]!));
  }
  expect(turns).toEqual([342, 270, 198, 270]);
  expect(e.y[1]).toBe(260);
  expect(p.kind[p.count - 1]).toBe(PROJECTILE_KINDS.indexOf('bolt'));
  for (let n = 0; n < 180; n++) step(run);
  expect(run.state.hp).toBe(TUNING.baseHp - 5);
  expect(run.bolts).toBe(1);
  expect(p.capacity).toBe(TUNING.maxProjectiles);
});

it('merges excess bolts with each other while the last player projectile slot stays intact', () => {
  const run = arena('seeker-missiles');
  const { enemies: e, projectiles: p } = run.state;
  for (let i = 0; i < 2; i++) {
    addEnemy(run, 220, 260, 1000, 'bomber');
    e.timer[i] = FOES.boltTicks - 1;
  }
  for (let n = 0; n < p.capacity - 1; n++) launchFromRack(run, 0, 0, 1, n);
  run.state.weapons[0]!.cooldown = 10;
  step(run);
  expect(p.count).toBe(p.capacity);
  expect(run.bolts).toBe(1);
  expect(p.damage[p.count - 1]).toBe(10);
  expect(p.damage[p.count - 2]).toBe(1);
  step(run);
  expect(p.y[p.count - 1]).toBe(FOES.bomberY + FOES.boltSpeed);
});

it('keeps bombers below a boss, so its marks stay clear', () => {
  const run = arena('lance-laser');
  addEnemy(run, 60, 250, 1e6, 'bomber');
  const { enemies: e } = run.state;
  const fall = (ticks: number) => { for (let n = 0; n < ticks; n++) { e.prevY[0] = e.y[0]!; e.y[0]!++; moveFoes(run); } };
  fall(100);
  expect(e.y[0]).toBe(FOES.bomberY);
  run.state.boss = { boss: 'siege-parliament', id: 999, second: false, stunned: 0, attack: null, mini: false, ...restingBoss(), trait: restingTrait() };
  fall(300);
  expect(e.y[0]).toBe(FOES.bomberYUnderBoss);
  // It must not jump back up when the boss falls.
  run.state.boss = null;
  fall(60);
  expect(e.y[0]).toBe(FOES.bomberYUnderBoss);
});

it.each(['warhead', 'dart', 'meteor'] as const)('%s accelerates on a fixed slant and reaches the chosen x even after a slow', enemy => {
  const run = arena('shield-pylon');
  const { enemies: e, weapons } = run.state;
  weapons[0]!.cooldown = 1e6;
  const start = 400;
  spawnEnemy(run, kinds.get(enemy)!, 100, start);
  const landing = e.landingX[0]!;
  expect(e.vx[0]).not.toBe(0);
  expect(Math.abs(landing - start)).toBeLessThanOrEqual(FOES.slant);
  expect(landing).toBeGreaterThanOrEqual(FOES.margin);
  expect(landing).toBeLessThanOrEqual(FIELD_W - FOES.margin);
  step(run);
  const dx = e.vx[0]!, dy = e.y[0]! - e.prevY[0]!, left = enemy === 'meteor' ? 1 - FOES.meteor.grip / 2 : 0.5;
  expect(dx).not.toBe(0);
  e.slow[0] = 0.5;
  step(run);
  expect(e.vx[0]).toBeCloseTo(dx * left, 2);
  expect(e.y[0]! - e.prevY[0]!).toBeCloseTo(dy * left, 2);
  e.slow[0] = 1;
  for (let t = 0; t < TUNING.waveTicks && e.y[0]! < TUNING.baseLine / 2; t++) step(run);
  expect(e.y[0]! - e.prevY[0]!).toBeGreaterThan(dy);
  for (let t = 0; t < TUNING.waveTicks && e.count; t++) step(run);
  expect(run.events.find(event => event.kind === 'base-hit')).toMatchObject({ enemy, x: landing });
});
