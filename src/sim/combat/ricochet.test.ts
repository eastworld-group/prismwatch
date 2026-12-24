import { expect, it } from 'vitest';
import { BOOST_IDS, FIELD_W, PROJECTILE_KINDS } from '../../contracts';
import { BOOST, BOOST_TEXT, RICOCHET, SWARM, TUNING, WEAPONS } from '../../data';
import { addEnemy, arena, hook } from '../core/fixtures';
import { step } from '../core/step';
import { dropBoost } from './boosts';
import { directHit } from './fusions';
import { flyProjectiles } from './projectiles';
import { ricochet } from './ricochet';

const kinds = (run: ReturnType<typeof arena>) => {
  const { projectiles: p } = run.state;
  return [...p.kind.slice(0, p.count)].map(k => PROJECTILE_KINDS[k]!);
};
const settle = (run: ReturnType<typeof arena>, ticks = 400) => { for (let i = 0; i < ticks && run.state.projectiles.count; i++) flyProjectiles(run); };

it('bounces on to two other machines, weaker each time, and never back to the one it just left', () => {
  const run = arena('popgun'), e = run.state.enemies;
  hook(run, 'ricochet');
  for (const x of [100, 180, 260, 340]) addEnemy(run, x, 300, 1000);
  directHit(run, 0, 0, 100);
  const first = 1000 - e.hp[0]!;
  expect(kinds(run)).toEqual(['bounce']);
  settle(run);
  expect(run.state.projectiles.count).toBe(0);
  expect((1000 - e.hp[1]!) / first).toBeCloseTo(0.5);
  // The nearest other one after the second machine is the first again.
  expect(1000 - e.hp[0]! - first).toBeCloseTo(first * 0.5 * RICOCHET.keeps);
  expect(e.hp[3]).toBe(1000);
});

it('comes back off the side of the field for a boss that stands alone, and always ends', () => {
  const run = arena('popgun'), e = run.state.enemies;
  hook(run, 'pinball');
  addEnemy(run, 270, 250, 1e6, 'rivetmaw');
  ricochet(run, 0, 0, 270, 250, 100);
  let widest = 0;
  for (let i = 0; i < 400 && run.state.projectiles.count; i++) {
    flyProjectiles(run);
    const { x, count } = run.state.projectiles;
    if (count) { expect(x[0]).toBeGreaterThanOrEqual(0); expect(x[0]).toBeLessThanOrEqual(FIELD_W); widest = Math.max(widest, Math.abs(x[0]! - 270)); }
  }
  expect(run.state.projectiles.count).toBe(0);
  expect(widest).toBeGreaterThan(200);
  expect(e.hp[0]).toBeLessThan(1e6);
});

it('saves up what fast weapons hit and never fills the sky', () => {
  const run = arena('popgun');
  hook(run, 'ricochet', 2);
  for (let i = 0; i < 60; i++) addEnemy(run, 20 + i * 8, 200, 1e6);
  for (let i = 0; i < 1000; i++) ricochet(run, 0, i % 60, 200, 200, 1);
  expect(kinds(run)).toHaveLength(1);
  run.state.tick += RICOCHET.gap;
  ricochet(run, 0, 0, 200, 200, 1);
  expect(run.state.projectiles.damage[1]).toBeCloseTo(1000 * 0.5);
  for (let i = 0; i < 1000; i++) { run.state.tick += RICOCHET.gap; ricochet(run, 0, 0, 200, 200, 1); }
  expect(kinds(run).length).toBeLessThanOrEqual(RICOCHET.most);
});

it.each(WEAPONS.map(w => w.id).filter(w => w !== 'shield-pylon'))('works with %s', weapon => {
  const run = arena(weapon);
  hook(run, 'ricochet');
  for (const [x, y] of [[TUNING.gun.x, 300], [200, 300], [340, 300]] as const) addEnemy(run, x, y, 1e6);
  let bounced = false;
  for (let i = 0; i < 240 && !bounced; i++) { step(run); bounced = run.events.some(e => e.kind === 'bounce'); }
  expect(bounced).toBe(true);
});

it('a swarm shares its prey out and turns round when it is gone', () => {
  const run = arena('seeker-missiles'), { projectiles: p, enemies: e } = run.state;
  for (const x of [60, 270, 480]) addEnemy(run, x, 260, 1);
  for (let i = 0; i < SWARM.every * 3; i++) step(run);
  expect(p.count).toBe(3);
  expect(new Set(p.target.slice(0, 3)).size).toBe(3);
  while (e.count) run.removeEnemy(0);
  addEnemy(run, 270, 150, 1e6);
  for (let i = 0; i < 90; i++) flyProjectiles(run);
  expect(e.hp[0]).toBeLessThan(1e6);
});

it.each(BOOST_IDS)('catches and uses up %s, one at a time', boost => {
  const run = arena('popgun'), s = run.state;
  addEnemy(run, TUNING.gun.x, 200, 1e6);
  run.threatRng.int = () => BOOST_IDS.indexOf(boost);
  dropBoost(run, 300, 300);
  dropBoost(run, 100, 100);
  expect(s.boost).toMatchObject({ boost, x: 300, left: 0 });
  for (let i = 0; i < BOOST.flight; i++) step(run);
  expect(s.boost!.left).toBe(BOOST.ticks[boost]);
  const shots = run.events.filter(e => e.kind === 'fire').length;
  if (boost === 'freeze') expect(s.enemies.slow[0]).toBe(0);
  for (let i = 0; i < BOOST.ticks[boost]; i++) step(run);
  expect(s.boost).toBeNull();
  if (boost === 'rain') expect(run.events.some(e => e.kind === 'hit')).toBe(true);
  if (boost === 'ricochet') expect(run.events.some(e => e.kind === 'bounce')).toBe(true);
  if (boost === 'overdrive') {
    const plain = arena('popgun');
    addEnemy(plain, TUNING.gun.x, 200, 1e6);
    for (let i = 0; i < BOOST.ticks[boost]; i++) step(plain);
    expect(run.events.filter(e => e.kind === 'fire').length - shots).toBeGreaterThan(1.5 * plain.events.filter(e => e.kind === 'fire').length);
  }
  expect(run.events.filter(e => e.kind === 'boost').map(e => e.on)).toEqual([false, true]);
  expect(BOOST_TEXT[boost].name.length).toBeLessThan(15);
  expect(TUNING.baseLine).toBeGreaterThan(0);
});
