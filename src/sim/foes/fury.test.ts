import { expect, it } from 'vitest';
import { BOSS, TUNING } from '../../data';
import { arena } from '../core/fixtures';
import { applyEffect, weaponStats } from '../build';
import { restoreBolts, shootBolt } from './bolts';
import { startBoss, tickBoss } from './boss';
import { hasNest, takeRoad } from '../core/roads';
import { step } from '../core/step';

function fight() {
  const run = arena(), s = run.state;
  run.empty = true;
  s.wave = TUNING.waves;
  startBoss(run);
  const hits: number[] = [];
  const pass = (ticks: number, stunned = 0) => {
    for (let n = 0; n < ticks; n++) {
      s.boss!.stunned = stunned;
      s.boss!.attack = null;
      run.bossClock.rest = 9;
      tickBoss(run, (_, amount) => { hits.push(amount); });
      s.tick++;
    }
  };
  return { run, s, hits, pass };
}

it('says when the boss will hit the wall itself, and how hard', () => {
  const { s, hits, pass } = fight();
  expect(s.boss!.fury).toBeUndefined();
  pass(BOSS.arrival + 60);
  const { in: left, hit } = s.boss!.fury!;
  expect(hit).toBe(BOSS.rageDamage);
  pass(left - 1);
  expect(hits).toEqual([]);
  pass(1);
  expect(hits).toEqual([hit]);
  expect(s.boss!.fury).toEqual({ in: BOSS.escortInterval, hit: 2 * hit });
});

it('stops that clock while the boss lies stunned, and for small bosses there is none', () => {
  const { run, s, hits, pass } = fight();
  pass(BOSS.arrival);
  const before = s.boss!.fury!.in;
  pass(4000, 5);
  expect(hits).toEqual([]);
  expect(s.boss!.fury!.in).toBe(before);
  s.boss = { ...s.boss!, mini: true, fury: undefined };
  run.bossClock.start = s.tick - BOSS.arrival - 5;
  pass(5);
  expect(s.boss!.fury).toBeUndefined();
});

it('clears shots of machines that leave when the last boss comes', () => {
  const run = arena(), s = run.state;
  run.empty = true;
  s.wave = TUNING.waves;
  shootBolt(run, 100, 300);
  restoreBolts(run);
  expect(run.bolts).toBe(1);
  step(run);
  expect([run.bolts, s.projectiles.count, s.projectiles.capacity]).toEqual([0, 0, TUNING.maxProjectiles]);
});

it('keeps the nest of a road until there is room for its boss, and sends it once', () => {
  const run = arena();
  run.state.wave = 7;
  takeRoad(run, 'nest');
  expect([8, 9, 10].map(wave => hasNest(run, wave))).toEqual([false, true, true]);
  run.nested = true;
  expect(hasNest(run, 10)).toBe(false);
});

it('never makes freezing rarer by adding a second way to freeze', () => {
  const run = arena('cryo-beam');
  applyEffect(run.build, { kind: 'weapon', weapon: 'cryo-beam', add: { freezeEvery: 120, freezeTicks: 40 } });
  expect(weaponStats(run.build, 'cryo-beam', 3)).toMatchObject({ freezeEvery: 120, freezeTicks: 40 });
  expect(weaponStats(run.build, 'cryo-beam', 4)).toMatchObject({ freezeEvery: 120, freezeTicks: 45 });
});
