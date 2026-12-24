import { expect, it } from 'vitest';
import { FIELD_W } from '../../contracts';
import { ASCENSION, BOSS, BOSSES, movesOf, POWER, TUNING } from '../../data';
import { damage } from '../combat/damage';
import { drivePower } from '../combat/power';
import { createBattle, type Battle } from '../core/battle';
import { config, FIGHTS, stub } from '../core/fixtures';
import { step } from '../core/step';
import { addThreat } from './threats';
import { startBoss } from './boss';

/** The last boss of a stage, one tick before it arrives. */
function meet(where: number | (typeof FIGHTS)[number], share = 1, ascension = 0) {
  const { stage, endless, wave } = typeof where === 'number' ? { stage: where, endless: false, wave: TUNING.waves } : where;
  const run = createBattle({ ...config, stage, endless, ascension, loadout: ['popgun'] }, stub), s = run.state;
  run.empty = run.quiet = true;
  s.wave = wave;
  s.hp = s.maxHp = 1e9;
  s.weapons[0]!.cooldown = 1e6;
  s.aim.x = 0;
  s.aim.y = TUNING.gun.y - 60;
  startBoss(run);
  s.enemies.hp[0]! *= share;
  s.tick = s.waveTick = BOSS.arrival - 1;
  return run;
}
const kinds = (run: Battle, kind: string) => run.events.filter(e => e.kind === kind);

it.each(FIGHTS)('$name keeps its whole body on the field, above the crowd, and never jumps', place => {
  const run = meet(place), { def } = place, { enemies: e, boss } = run.state;
  const sinks = def.traits?.some(t => t.kind === 'descend'), blinks = def.traits?.some(t => t.kind === 'blink');
  run.bossClock.rest = 1e6;
  step(run);
  expect([e.x[0], e.y[0]]).toEqual([blinks || sinks || def.traits?.some(t => t.kind === 'orbit') ? expect.any(Number) : FIELD_W / 2, def.y]);
  let left = Infinity, right = 0, high = Infinity, low = 0;
  for (let n = 0; n < 1000; n++) {
    const x = e.x[0]!, y = e.y[0]!;
    step(run);
    left = Math.min(left, e.x[0]!); right = Math.max(right, e.x[0]!);
    high = Math.min(high, e.y[0]!); low = Math.max(low, e.y[0]!);
    if (boss!.trait.blinked !== run.state.tick - 1) expect(Math.max(Math.abs(e.x[0]! - x), Math.abs(e.y[0]! - y))).toBeLessThan(12);
  }
  expect(left - def.radius).toBeGreaterThanOrEqual(0);
  expect(right + def.radius).toBeLessThanOrEqual(FIELD_W);
  expect(high - def.radius).toBeGreaterThanOrEqual(0);
  if (!sinks) expect(low).toBeLessThanOrEqual(330);
  if (def.move && def.move !== 'dash') expect(low - high).toBeGreaterThan(40);
});

it('gives neighbours different ways to get about, and none on top of a trait that moves the boss', () => {
  const way = BOSSES.map(({ move, traits }) => {
    const own = traits?.find(t => t.kind === 'orbit' || t.kind === 'blink' || t.kind === 'descend')?.kind;
    if (own) expect(move).toBeUndefined();
    return own ?? move ?? 'sway';
  });
  expect(way[0]).toBe('sway');
  way.slice(1).forEach((w, i) => expect(w, BOSSES[i + 1]!.name).not.toBe(way[i]));
  expect(new Set(way).size).toBe(8);
});

it.each(FIGHTS)('$name keeps every mark and every line on the field, in all phases', place => {
  const { def } = place, second = def.attacks.length + def.second.attacks.length, all = movesOf(def).length;
  for (const share of [1, 0.4, 0.15]) for (let next = share === 0.15 && def.finale ? second : 0; next < (share === 1 ? def.attacks.length : share === 0.4 ? second : all); next++) for (const sway of [0, 100, 230, 350]) {
    const run = meet(place, share);
    run.bossClock.next = next;
    run.bossClock.sway = sway;
    step(run);
    const { boss } = run.state;
    expect(boss!.attack!.id).toBe(movesOf(def)[next]!.id);
    while (boss!.attack) {
      const [a, ...rest] = boss!.attack.marks;
      // From the Moon on a finger never has to choose between two marks.
      if (def.finale) rest.forEach((m, i) => [a!, ...rest].slice(0, i + 1).forEach(o => expect((m.x - o.x) * (m.x - o.x) + (m.y - o.y) * (m.y - o.y), boss!.attack!.id).toBeGreaterThanOrEqual(8100 - 1e-6)));
      for (const m of boss!.attack.marks) {
        // A closed mark may still wait outside.
        if (m.open) expect(Math.min(m.x, FIELD_W - m.x), boss!.attack.id).toBeGreaterThanOrEqual(m.radius - 1e-9);
        for (const p of m.path ?? [m]) {
          if (m.open) expect(Math.min(p.x, FIELD_W - p.x), boss!.attack.id).toBeGreaterThanOrEqual(12);
          expect(p.y, boss!.attack.id).toBeGreaterThan(40);
          expect(p.y, boss!.attack.id).toBeLessThan(TUNING.baseLine - 40);
        }
      }
      step(run);
    }
  }
});

it('overheats once below a fifth of its health: shorter rests and marks that drift, also in Endless', () => {
  const run = meet(1, 0.15), { boss, enemies: e } = run.state, [first] = BOSSES[0]!.attacks;
  step(run);
  expect(boss).toMatchObject({ second: true, last: true });
  let drift = 0;
  while (boss!.attack) {
    drift = Math.max(drift, Math.abs(boss!.attack.marks[0]!.x - e.x[0]! + first!.marks[0]!.x));
    step(run);
  }
  expect(drift).toBeGreaterThan(8);
  expect(drift).toBeLessThanOrEqual(BOSS.wander.x);
  expect(run.bossClock.rest).toBe(Math.round(first!.restTicks * BOSSES[0]!.second.rest * BOSS.lastRest));
  e.hp[0] = e.maxHp[0]!;
  for (let n = 0; n < 300; n++) step(run);
  expect(boss!.last).toBe(true);
  expect(kinds(run, 'boss-last')).toHaveLength(1);
  const endless = createBattle({ ...config, endless: true }, stub);
  endless.state.wave = TUNING.waves;
  step(endless);
  endless.state.enemies.hp[0]! *= 0.1;
  step(endless);
  expect(endless.state.boss!.last).toBe(true);
});

it.each(['dive', 'stamp'])('leaps for %s in the last phase, on a spot marked long before, and is gone for at most a second and a half', id => {
  const stage = BOSSES.findIndex(b => b.attacks.some(a => a.id === id)) + 1, def = BOSSES[stage - 1]!;
  const leap = (auto: boolean, ascension = 0) => {
    const run = meet(stage, 0.15, ascension), { enemies: e, aim } = run.state;
    run.bossClock.next = def.attacks.findIndex(a => a.id === id);
    step(run);
    aim.auto = auto;
    const boss = run.state.boss!, attack = boss.attack!, [mark] = attack.marks, spot = { x: mark!.x, y: mark!.y };
    let gone = 0, shown = 0;
    while (boss.attack) {
      expect(mark).toMatchObject(spot);
      expect(boss.trait.shut).toBe(0);
      if (e.y[0]! < 0) gone++;
      shown++;
      step(run);
    }
    expect(gone).toBeGreaterThan(20);
    expect(gone).toBeLessThanOrEqual(90);
    // It lies exactly where the mark was, whether it was stopped or not.
    expect(e.x[0]).toBeCloseTo(spot.x);
    expect(e.y[0]).toBeCloseTo(spot.y);
    const y = e.y[0]!;
    if (!boss.stunned) { step(run); expect(Math.abs(e.y[0]! - y)).toBeLessThan(8); }
    return { run, shown };
  };
  const missed = leap(false, ASCENSION.length);
  expect(missed.shown).toBeGreaterThan(60);
  expect(missed.run.blocked).toBe(0);
  expect(missed.run.hurtBy.boss).toBeGreaterThan(0);
  const { run } = leap(true, ASCENSION.length);
  expect(run.blocked).toBe(1);
  expect(run.hurtBy.boss).toBeUndefined();
  expect(run.state.boss!.stunned).toBeGreaterThan(0);
});

it('comes down before he breaks, and no Power Shot is wasted while he is up', () => {
  const stage = BOSSES.findIndex(b => b.attacks.some(a => a.id === 'dive')) + 1, def = BOSSES[stage - 1]!;
  const run = meet(stage, 0.15), { enemies: e, power } = run.state;
  run.bossClock.next = def.attacks.findIndex(a => a.id === 'dive');
  step(run);
  while (e.y[0]! >= 0) step(run);
  const mark = run.state.boss!.attack!.marks[0]!;
  mark.lit = mark.need;
  power.charge = 1;
  power.windup = POWER.windup - 1;
  power.to = { x: 270, y: 200 };
  const { shots } = power;
  drivePower(run);
  expect(power).toMatchObject({ shots, charge: 1 });
  damage(run, 0, 0, 1e12, true);
  expect(e.hp[0]).toBe(1);
  let up = 0;
  while (e.y[0]! <= 0) { step(run); expect(++up).toBeLessThan(90); }
  damage(run, 0, 0, 1e12, true);
  step(run);
  expect(kinds(run, 'boss-death')[0]!).toMatchObject({ kind: 'boss-death' });
  expect((kinds(run, 'boss-death')[0] as { y: number }).y).toBeGreaterThan(0);
});

function small(age: number) {
  const run = createBattle({ ...config, loadout: ['popgun'] }, stub), s = run.state;
  run.empty = run.quiet = true;
  s.hp = s.maxHp = 1000;
  s.weapons[0]!.cooldown = 1e6;
  s.wave = 8;
  step(run);
  s.wave = 9;
  s.tick = age - 2;
  s.waveTick = 100;
  step(run);
  return run;
}

it('says where a small boss leaves', () => {
  const run = small(BOSS.miniTicks), { enemies: e, boss } = run.state;
  run.bossClock.jamSlot = 0;
  step(run);
  // Nobody is left who could jam a gun.
  expect(run.bossClock.jamSlot).toBe(-1);
  expect(run.state.boss).toBeNull();
  expect(kinds(run, 'boss-leave')).toMatchObject([{ boss: boss!.boss, x: e.x[0], y: e.y[0] }]);
  expect(e.count).toBe(0);
});

it('kills a small boss instead of letting it leave when both fall on one tick', () => {
  const run = small(BOSS.miniTicks), s = run.state, e = s.enemies;
  s.weapons.push({ weapon: 'shield-pylon', rank: 4, cooldown: 1e6, targets: [], ramp: 0, end: null });
  run.build.stats['splash-radius'] = 9;
  e.hp[0] = 1e-3;
  s.barrier = { hp: 1, maxHp: 1 };
  addThreat(run, 'bomb', 200).y = TUNING.baseLine - 1;
  step(run);
  expect(kinds(run, 'boss-leave')).toHaveLength(0);
  expect(kinds(run, 'death')).toHaveLength(1);
  expect(run.elites).toBe(1);
  expect(s.cores).toBe(1);
  expect(s.boss).toBeNull();
});

it('sends a small boss away when the last wave begins: its end never wins the run', () => {
  const run = small(500), s = run.state;
  s.wave = TUNING.waves;
  s.waveTick = 0;
  step(run);
  expect(kinds(run, 'boss-leave')).toHaveLength(1);
  expect(s).toMatchObject({ phase: 'combat', boss: { mini: false, boss: BOSSES[0]!.id } });
});

it('lets a boss that dies while it strikes strike no more', () => {
  const run = meet(1), s = run.state, e = s.enemies;
  step(run);
  s.weapons.push({ weapon: 'shield-pylon', rank: 4, cooldown: 1e6, targets: [], ramp: 0, end: null });
  run.build.stats['splash-radius'] = 9;
  s.barrier = { hp: 1, maxHp: 1 };
  e.hp[0] = 1e-3;
  s.boss!.fury = { in: 1, hit: 1 };
  s.boss!.attack!.tick = s.boss!.attack!.warnTicks - 1;
  step(run);
  expect(kinds(run, 'boss-death')).toHaveLength(1);
  expect(kinds(run, 'boss-attack')).toHaveLength(0);
  expect(s.phase).toBe('won');
});
