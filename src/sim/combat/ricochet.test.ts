import { expect, it } from 'vitest';
import { BOOST_IDS, FIELD_W, PROJECTILE_KINDS } from '../../contracts';
import { BOOST, BOOST_TEXT, RICOCHET, SWARM, TUNING, WEAPONS } from '../../data';
import { applyEffect } from '../build';
import { addEnemy, arena, hook } from '../core/fixtures';
import { step } from '../core/step';
import { startBoss } from '../foes/boss';
import { dropBoost, tickBoost } from './boosts';
import { damage } from './damage';
import { directHit } from './fusions';
import { launch } from './launch';
import { flyProjectiles } from './projectiles';
import { ricochet } from './ricochet';

const kinds = (run: ReturnType<typeof arena>) => {
  const { projectiles: p } = run.state;
  return [...p.kind.slice(0, p.count)].map(k => PROJECTILE_KINDS[k]!);
};
const bossOf = (run: ReturnType<typeof arena>): NonNullable<ReturnType<typeof arena>['state']['boss']> => {
  const other = arena('popgun');
  other.state.wave = TUNING.waves;
  startBoss(other);
  return { ...other.state.boss!, id: run.state.enemies.id[0]! };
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

it('forgets what a power-up saved up when it ends', () => {
  const run = arena('popgun'), s = run.state;
  addEnemy(run, 270, 300, 1e6);
  s.boost = { boost: 'ricochet', x: 0, y: 0, flight: 1, wait: 0, left: 5, total: 480 };
  directHit(run, 0, 0, 100);
  directHit(run, 0, 0, 100);
  expect(run.combat.progress.carom[0]!.saved).toBeGreaterThan(0);
  for (let i = 0; i < 6; i++) step(run);
  expect(s.boost).toBeNull();
  expect(run.combat.progress.carom[0]!.saved).toBe(0);
});

it('stops machines that come in during a freeze as well', () => {
  const run = arena('popgun'), s = run.state, e = s.enemies;
  s.weapons[0]!.cooldown = 1e9;
  s.boost = { boost: 'freeze', x: 0, y: 0, flight: 1, wait: 1, left: 0, total: 300 };
  addEnemy(run, 100, 300, 1e6);
  for (let i = 0; i < 20; i++) step(run);
  addEnemy(run, 300, 300, 1e6);
  step(run); step(run);
  const at = [e.y[0]!, e.y[1]!];
  for (let i = 0; i < 80; i++) step(run);
  expect([e.y[0]!, e.y[1]!]).toEqual(at);
  for (let i = 0; i < 60; i++) step(run);
  expect(e.y[0]!).toBeGreaterThan(at[0]!);
  expect(e.y[1]!).toBeGreaterThan(at[1]!);
});

it('drops a power-up when a small boss falls', () => {
  const run = arena('popgun'), s = run.state;
  addEnemy(run, 270, 250, 1, 'rivetmaw');
  s.boss = { ...bossOf(run), mini: true };
  damage(run, 0, 0, 100, true);
  step(run);
  expect(s.boss).toBeNull();
  expect(s.boost).not.toBeNull();
});

it('lets no bounce carry the damage of a shot that found no room', () => {
  const run = arena('popgun'), p = run.state.projectiles;
  addEnemy(run, 270, 300, 1e6);
  while (p.count < p.capacity - 1) launch(run, 0, 'missile', 0, 1, 1, 270, 700);
  launch(run, 0, 'bounce', 0, 5, 1, 270, 700, true, 2);
  const bounce = p.count - 1;
  launch(run, 0, 'missile', 0, 100, 1, 270, 700);
  expect(p.damage[bounce]).toBe(5);
  expect(p.damage[bounce - 1]).toBe(101);
});

it('freezes what comes out of a frozen Splitter as well', () => {
  const run = arena('popgun'), s = run.state, e = s.enemies;
  s.weapons[0]!.cooldown = 1e9;
  s.boost = { boost: 'freeze', x: 0, y: 0, flight: 1, wait: 0, left: 280, total: 300 };
  const i = addEnemy(run, 270, TUNING.baseLine - 1, 1, 'splitter'), hp = s.hp;
  damage(run, 0, i, 100, true);
  for (let n = 0; n < 40; n++) step(run);
  expect(e.count).toBe(2);
  expect(s.hp).toBe(hp);
});

it('keeps what a card has saved up when the power-up ends', () => {
  const run = arena('popgun'), s = run.state;
  hook(run, 'ricochet');
  addEnemy(run, 270, 300, 1e6);
  directHit(run, 0, 0, 100);
  directHit(run, 0, 0, 100);
  const { saved } = run.combat.progress.carom[0]!;
  expect(saved).toBeGreaterThan(0);
  s.boost = { boost: 'ricochet', x: 0, y: 0, flight: 1, wait: 0, left: 1, total: 480 };
  tickBoost(run);
  expect(s.boost).toBeNull();
  expect(run.combat.progress.carom[0]!.saved).toBe(saved);
});

it('adds up the bounces of glove and card, each at its own strength, whichever came first', () => {
  const glove = { bounces: 1, share: 0.1 }, card = { bounces: 2, share: 0.5 };
  for (const worn of [[glove, card], [card, glove]]) {
    const run = arena('popgun'), e = run.state.enemies;
    for (const params of worn) applyEffect(run.build, { kind: 'behaviour', hook: 'ricochet', params });
    addEnemy(run, 100, 300, 1e6);
    ricochet(run, 0, -1, 100, 300, 100);
    // It hits one after the other. Four machines, so nobody is hit twice in a row.
    for (const x of [180, 260, 340]) addEnemy(run, x, 300, 1e6);
    const hits: number[] = [];
    let before = e.hp.slice(0, 4).reduce((a, b) => a + b);
    for (let i = 0; i < 400 && run.state.projectiles.count; i++) {
      flyProjectiles(run);
      const now = e.hp.slice(0, 4).reduce((a, b) => a + b);
      if (now < before) hits.push(before - now);
      before = now;
    }
    expect(hits).toHaveLength(3);
    expect(hits[1]! / hits[0]!).toBeCloseTo(RICOCHET.keeps);
    expect(hits[2]! / hits[1]!).toBeCloseTo(RICOCHET.keeps * 0.1 / 0.5);
  }
});
