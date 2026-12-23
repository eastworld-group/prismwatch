import { expect, it } from 'vitest';
import type { RobotId } from '../../contracts';
import { POWER, THREATS, TUNING } from '../../data';
import { createBattle, type Battle } from '../core/battle';
import { addEnemy, config, hook } from '../core/fixtures';
import { send, step } from '../core/step';
import { draft } from '../draft';
import { addThreat } from '../foes/threats';
import { damage } from './damage';

function field(robot: RobotId = 'rusty') {
  const run = createBattle({ ...config, robot, loadout: ['popgun'] }, draft);
  run.cursor = run.plan.length;
  run.state.weapons[0]!.cooldown = 1e9;
  return run;
}
let seq = 0;
const cmd = (run: Battle, kind: 'draw' | 'fire' | 'lower') => send(run, { tick: run.state.tick, seq: seq++, kind });
const point = (run: Battle, x: number, y: number) => send(run, { tick: run.state.tick, seq: seq++, kind: 'aim', x, y });
const steps = (run: Battle, n: number) => { for (let i = 0; i < n; i++) step(run); };
const count = (run: Battle, kind: string) => run.events.filter(e => e.kind === kind).length;

it('fires only when full, spends the charge and fills again by itself', () => {
  const run = field(), { power } = run.state;
  cmd(run, 'draw'); cmd(run, 'fire');
  step(run);
  expect(count(run, 'power-fire')).toBe(1);
  expect(power.charge).toBeCloseTo(1 / POWER.charge);
  cmd(run, 'draw'); cmd(run, 'fire');
  step(run);
  expect(count(run, 'power-fire')).toBe(1);
  steps(run, POWER.charge - 2);
  expect(power.charge).toBe(1);
  expect(count(run, 'power-ready')).toBe(1);
});

it('is perfect in the gold of every beat, a little late too, and never on a tap', () => {
  for (const [held, gold] of [[0, false], [2, false], [POWER.beat - POWER.gold - 1, false], [POWER.beat - POWER.gold, true], [POWER.beat - 1, true],
    [POWER.beat + POWER.late - 1, true], [POWER.beat + POWER.late, false], [2 * POWER.beat - 1, true]] as const) {
    const run = field();
    cmd(run, 'draw');
    steps(run, held);
    expect(run.state.power.held).toBe(held);
    cmd(run, 'fire');
    step(run);
    expect(run.perfects, `held ${held}`).toBe(Number(gold));
  }
  const run = field();
  cmd(run, 'draw'); steps(run, 40); cmd(run, 'lower'); step(run);
  expect(run.state.power).toMatchObject({ drawing: false, held: 0, charge: 1 });
  expect(count(run, 'power-fire')).toBe(0);
});

it('bursts on the first machine and hurts the crowd around it, not one far away', () => {
  const run = field(), e = run.state.enemies;
  for (const x of [302, 340, 270]) addEnemy(run, x, 300, 1e6);
  addEnemy(run, 60, 300, 1e6);
  point(run, 302, 0); cmd(run, 'draw'); cmd(run, 'fire');
  steps(run, 40);
  expect([0, 1, 2, 3].map(i => e.hp[i]! < 1e6)).toEqual([true, true, true, false]);
  expect(run.powerDamage).toBeGreaterThan(0);
  expect(run.damage).toEqual({});
});

it.each([['rusty', 1], ['rook', 1], ['juno', 3], ['bram', 3]] as const)('%s shoots in its own way through a column', (robot, reached) => {
  const run = field(robot), e = run.state.enemies;
  for (const y of [560, 330, 120]) addEnemy(run, 302, y, 1e6, 'hulk');
  point(run, 302, 0); cmd(run, 'draw'); cmd(run, 'fire');
  steps(run, 100);
  expect([0, 1, 2].filter(i => e.hp[i]! < 1e6)).toHaveLength(reached);
  expect(run.state.power.flights).toHaveLength(0);
});

it('shoots down a bomb no weapon can touch, which takes the crowd with it', () => {
  const run = field(), e = run.state.enemies;
  const bomb = addThreat(run, 'bomb', 200);
  steps(run, 150);
  addEnemy(run, bomb.x + 80, bomb.y, 1e6);
  // A little off the line still counts.
  point(run, bomb.x + 25, bomb.y); cmd(run, 'draw'); cmd(run, 'fire');
  steps(run, 40);
  expect(run.state.threats).toHaveLength(0);
  expect(run.bombs).toEqual({ popped: 1, landed: 0 });
  expect(e.hp[0]).toBeLessThan(1e6);
});

it('lets a bomb through to the city when nobody stops it, and one bomb sets off the next', () => {
  const run = field(), hp = run.state.hp;
  addThreat(run, 'bomb', 200);
  steps(run, Math.ceil((TUNING.baseLine + 30) / THREATS.bombFall) + 2);
  expect(run.bombs.landed).toBe(1);
  expect(run.state.hp).toBeCloseTo(hp - run.state.maxHp * THREATS.bombHit);
  const two = field();
  const a = addThreat(two, 'bomb', 250); addThreat(two, 'bomb', 330);
  steps(two, 200);
  point(two, a.x, a.y); cmd(two, 'draw'); cmd(two, 'fire');
  steps(two, 40);
  expect(two.bombs.popped).toBe(2);
});

it('pays for a courier, and a beacon halves what weapons do until it is gone', () => {
  const run = field(), s = run.state;
  addEnemy(run, 100, 700, 1000);
  damage(run, 0, 0, 100, false);
  const plain = 1000 - s.enemies.hp[0]!;
  const beacon = addThreat(run, 'beacon', 420);
  damage(run, 0, 0, 100, false);
  expect(1000 - plain - s.enemies.hp[0]!).toBeCloseTo(plain * THREATS.beaconShield);
  point(run, beacon.x, beacon.y); cmd(run, 'draw'); cmd(run, 'fire');
  steps(run, 40);
  expect(s.threats).toHaveLength(0);
  steps(run, POWER.charge);
  const courier = addThreat(run, 'courier');
  steps(run, 120);
  // Pointed at where it is. The shot leads by itself.
  point(run, courier.x, courier.y); cmd(run, 'draw'); cmd(run, 'fire');
  steps(run, 40);
  expect(s.coins).toBe(THREATS.courierCoins);
  expect(s.threats).toHaveLength(0);
});

it('fills a boss mark at once', () => {
  const run = field('juno'), s = run.state;
  const i = addEnemy(run, 270, 200, 1e6, 'rivetmaw');
  s.boss = { id: s.enemies.id[i]!, boss: 'rivetmaw', attack: { id: 'x', tick: 0, warnTicks: 999, rule: 'all', real: 0, marks: [{ x: 120, y: 200, radius: 30, need: 30, lit: 0, open: true }] }, stunned: 0, second: false, mini: true };
  run.bossClock.start = -200;
  point(run, 120, 200); cmd(run, 'draw'); cmd(run, 'fire');
  step(run);
  expect(run.blocked).toBe(1);
});

it('gives cards that change the shot', () => {
  const shoot = (id?: Parameters<typeof hook>[1]) => {
    const run = field();
    if (id) hook(run, id);
    addEnemy(run, 302, 300, 1e6);
    addEnemy(run, 430, 300, 1e6);
    point(run, 302, 0); cmd(run, 'draw');
    steps(run, POWER.beat - 2);
    cmd(run, 'fire');
    step(run);
    const charge = run.state.power.charge, rush = run.state.power.rush, flights = run.state.power.flights.length;
    steps(run, 100);
    return { run, charge, rush, flights, hurt: 1e6 - run.state.enemies.hp[0]! };
  };
  const plain = shoot();
  expect(shoot('power-fan').flights).toBe(3);
  expect(shoot('power-freeze').run.state.enemies.y[0]).toBeLessThan(plain.run.state.enemies.y[0]!);
  expect(shoot('power-pull').run.state.enemies.x[1]).toBeLessThan(430);
  for (const id of ['power-burn', 'power-echo'] as const) expect(shoot(id).hurt, id).toBeGreaterThan(plain.hurt * 1.2);
  expect(shoot('power-rush').rush).toBeGreaterThan(plain.rush);
  expect(shoot('power-chain').charge).toBeGreaterThan(plain.charge + 0.3);
});

it('replays the same way', () => {
  const play = () => {
    seq = 0;
    const run = createBattle({ ...config, robot: 'bram', seed: 5 }, draft);
    for (let t = 0; t < 1100; t++) {
      if (t % 330 === 10) { point(run, 200 + t % 200, 200); cmd(run, 'draw'); }
      if (t % 330 === 60) cmd(run, 'fire');
      step(run);
    }
    return JSON.stringify([run.state.power, run.state.threats, run.powerDamage, run.state.kills]);
  };
  expect(play()).toBe(play());
});
