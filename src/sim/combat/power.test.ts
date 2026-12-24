import { expect, it } from 'vitest';
import type { RobotId } from '../../contracts';
import { POWER, THREATS, TUNING, restingBoss, restingTrait } from '../../data';
import { applyEffect } from '../build';
import { createBattle, type Battle } from '../core/battle';
import { addEnemy, config, hook } from '../core/fixtures';
import { step } from '../core/step';
import { draft } from '../draft';
import { addThreat } from '../foes/threats';
import { damage } from './damage';

/** A battle without weapons or waves, so only the Power Shot acts. */
function field(robot: RobotId = 'rusty', auto = true) {
  const run = createBattle({ ...config, robot, loadout: ['popgun'] }, draft);
  run.empty = true;
  run.quiet = !auto;
  run.state.weapons[0]!.cooldown = 1e9;
  run.state.aim.auto = auto;
  if (run.state.skill) run.state.skill.uses = 0;
  return run;
}
const steps = (run: Battle, n: number) => { for (let i = 0; i < n; i++) step(run); };
const count = (run: Battle, kind: string) => run.events.filter(e => e.kind === kind).length;
/** Enough of a crowd to be worth a shot, close together at the first place. */
function crowd(run: Battle, x = 302, y = 300, kind: 'warhead' | 'hulk' = 'warhead') {
  for (const dx of [0, 26, -26, 12]) addEnemy(run, x + dx, y, 1e6, kind);
}

it('fires by itself at a crowd, spends the charge and fills again', () => {
  const run = field(), { power } = run.state;
  crowd(run);
  steps(run, 3);
  expect(power.windup).toBeGreaterThan(0);
  expect(power.to).not.toBeNull();
  expect(count(run, 'power-fire')).toBe(0);
  steps(run, POWER.windup);
  expect(count(run, 'power-fire')).toBe(1);
  expect(power).toMatchObject({ windup: 0, to: null, shots: 1 });
  expect(power.charge).toBeLessThan(0.1);
  steps(run, POWER.charge);
  expect(count(run, 'power-ready')).toBe(1);
});

it('fires for a player who aims by hand too, and never at an empty sky', () => {
  const hand = field('rook', false), empty = field();
  hand.quiet = false;
  crowd(hand);
  hand.state.skill = { id: 'barrage', cooldown: 0, cooldownMax: 600, active: 0, uses: 1, usesMax: 1 };
  hand.skill = { id: 'barrage', cooldown: 600, params: { missiles: 1, damage: 1, salvos: 1 } } as unknown as Battle['skill'];
  for (let n = 0; n < 3; n++) addEnemy(hand, 100 + 20 * n, 500, 1e6);
  steps(hand, 200); steps(empty, 200);
  expect(count(hand, 'power-fire')).toBeGreaterThan(0);
  expect(count(hand, 'skill')).toBeGreaterThan(0);
  expect(hand.state.aim).toMatchObject({ x: TUNING.gun.x, y: 0, auto: false });
  expect(count(empty, 'power-fire')).toBe(0);
});

it('makes every third shot golden', () => {
  const run = field();
  for (let n = 0; n < 6; n++) {
    crowd(run);
    run.state.power.charge = 1;
    steps(run, 60);
    run.state.enemies.count = 0;
  }
  const golden = run.events.flatMap(e => e.kind === 'power-fire' ? [e.perfect] : []);
  expect(golden).toEqual([false, false, true, false, false, true]);
  expect(run.perfects).toBe(2);
});

it('does not wait forever for a crowd', () => {
  const run = field();
  addEnemy(run, 270, 60, 1e6);
  steps(run, POWER.patience - 10);
  expect(count(run, 'power-fire')).toBe(0);
  steps(run, POWER.windup + 20);
  expect(count(run, 'power-fire')).toBe(1);
});

it('hurts the crowd it lands in, not one far away, and is not a weapon', () => {
  const run = field(), e = run.state.enemies;
  crowd(run);
  addEnemy(run, 40, 300, 1e6);
  steps(run, 70);
  expect([0, 1, 2, 3, 4].map(i => e.hp[i]! < 1e6)).toEqual([true, true, true, true, false]);
  expect(run.powerDamage).toBeGreaterThan(0);
  expect(run.damage).toEqual({});
});

it.each([['rusty', 4], ['rook', 4], ['juno', 6], ['bram', 6]] as const)('%s shoots in its own way through a column', (robot, reached) => {
  const run = field(robot), e = run.state.enemies;
  crowd(run, 302, 500, 'hulk');
  addEnemy(run, 302, 250, 1e6, 'hulk'); addEnemy(run, 302, 110, 1e6, 'hulk');
  steps(run, 120);
  expect(Array.from({ length: 6 }, (_, i) => i).filter(i => e.hp[i]! < 1e6)).toHaveLength(reached);
  expect(run.state.power.flights).toHaveLength(0);
});

it('keeps the shot for a bomb, and the bomb takes the crowd around it along', () => {
  const run = field(), e = run.state.enemies;
  const bomb = addThreat(run, 'bomb', 200);
  crowd(run, 420, 300);
  steps(run, 60);
  expect(count(run, 'power-fire')).toBe(0);
  steps(run, 70);
  const near = addEnemy(run, bomb.x + 80, bomb.y, 1e6);
  steps(run, 60);
  expect(run.state.threats).toHaveLength(0);
  expect(run.bombs).toEqual({ popped: 1, landed: 0 });
  expect(e.hp[near]).toBeLessThan(1e6);
});

it('lets a bomb through to the city when the shot is not ready', () => {
  const run = field('rusty', false), hp = run.state.hp;
  addThreat(run, 'bomb', 200);
  steps(run, Math.ceil((TUNING.baseLine + 30) / THREATS.bombFall) + 2);
  expect(run.bombs.landed).toBe(1);
  expect(run.state.hp).toBeCloseTo(hp - run.state.maxHp * THREATS.bombHit);
});

it('takes the same share of the city on every stage', () => {
  const lost = (stage: number) => {
    const run = field('rusty', false);
    (run.state.config as { stage: number }).stage = stage;
    run.state.hp = run.state.maxHp = 1000;
    addThreat(run, 'bomb', 200);
    steps(run, Math.ceil((TUNING.baseLine + 30) / THREATS.bombFall) + 2);
    expect(run.bombs.landed).toBe(1);
    return 1000 - run.state.hp;
  };
  expect(lost(30)).toBeCloseTo(1000 * THREATS.bombHit);
  expect(lost(30)).toBeCloseTo(lost(1));
});

it('pays for a courier, and a beacon weakens what weapons do until it is gone', () => {
  const run = field(), s = run.state;
  addEnemy(run, 100, 700, 1000);
  damage(run, 0, 0, 100, false);
  const plain = 1000 - s.enemies.hp[0]!;
  addThreat(run, 'beacon', 420);
  damage(run, 0, 0, 100, false);
  expect(1000 - plain - s.enemies.hp[0]!).toBeCloseTo(plain * THREATS.beaconShield);
  steps(run, 70);
  expect(s.threats).toHaveLength(0);
  addThreat(run, 'courier');
  s.power.charge = 1;
  steps(run, 120);
  expect(s.coins).toBe(THREATS.courierCoins);
  expect(s.threats).toHaveLength(0);
});

it('fills a boss mark at once', () => {
  const run = field('juno'), s = run.state;
  const i = addEnemy(run, 270, 200, 1e6, 'rivetmaw');
  s.boss = { id: s.enemies.id[i]!, boss: 'rivetmaw', attack: { id: 'x', tick: 0, warnTicks: 999, rule: 'all', real: 0, marks: [{ x: 120, y: 200, radius: 30, need: 3000, lit: 0, gesture: 'tap', path: null, open: true }] }, stunned: 0, second: false, mini: true, ...restingBoss(), trait: restingTrait() };
  run.bossClock.start = -200;
  steps(run, POWER.windup + 4);
  expect(run.blocked).toBe(1);
});

it('gives cards that change the shot', () => {
  const shoot = (id?: Parameters<typeof hook>[1]) => {
    const run = field();
    if (id) hook(run, id);
    crowd(run);
    addEnemy(run, 430, 300, 1e6);
    run.state.power.shots = 2;
    while (!count(run, 'power-fire')) step(run);
    const { charge, rush, flights: { length: flights } } = run.state.power;
    steps(run, 100);
    return { run, charge, rush, flights, hurt: 1e6 - run.state.enemies.hp[0]! };
  };
  const plain = shoot();
  expect(shoot('power-fan').flights).toBe(3);
  expect(shoot('power-freeze').run.state.enemies.y[0]).toBeLessThan(plain.run.state.enemies.y[0]!);
  expect(shoot('power-pull').run.state.enemies.x[4]).toBeLessThan(430);
  for (const id of ['power-burn', 'power-echo'] as const) expect(shoot(id).hurt, id).toBeGreaterThan(plain.hurt * 1.2);
  expect(shoot('power-rush').rush).toBeGreaterThan(plain.rush);
  expect(shoot('power-chain').charge).toBeGreaterThan(plain.charge + 0.3);
});

it('pulls as far as the Magnet helmet says, and with the Black Hole card the farther reach counts', () => {
  const card = { reach: 1.9, pull: 90 }, helmet = (n: number) => ({ radius: n, distance: n });
  let blast = 0;
  /** How far a machine to the right of the crowd has come closer. The crowd itself is one spot. */
  const drawn = (away: number, ...worn: Record<string, number>[]) => {
    const run = field();
    for (const params of worn) applyEffect(run.build, { kind: 'behaviour', hook: 'power-pull', params });
    crowd(run);
    const i = addEnemy(run, 302 + away, 300, 1e6, 'hulk');
    for (let t = 0; t < 200 && !count(run, 'power-hit'); t++) step(run);
    const hit = run.events.find(e => e.kind === 'power-hit');
    blast = hit?.kind === 'power-hit' ? hit.radius : 0;
    expect(Number.isFinite(run.state.enemies.x[i]!)).toBe(true);
    return 302 + away - run.state.enemies.x[i]!;
  };
  expect(drawn(110)).toBe(0);
  expect(drawn(110, helmet(155))).toBeGreaterThan(50);
  expect(drawn(110, helmet(40))).toBe(0);
  // Either order gives the same, and neither takes anything from the other.
  // Outside the blast itself. The shot goes off a little below the crowd.
  const far = blast * 1.5;
  expect(drawn(far, card)).toBeGreaterThan(50);
  expect(drawn(far, helmet(40))).toBe(0);
  expect(drawn(far, helmet(40), card)).toBeCloseTo(drawn(far, card));
  expect(drawn(far, card, helmet(40))).toBeCloseTo(drawn(far, card));
});
