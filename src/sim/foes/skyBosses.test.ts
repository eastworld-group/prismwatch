import { expect, it } from 'vitest';
import type { BossId } from '../../contracts';
import { BOSS, BOSSES, bossFor, movesOf, NEVER_SMALL, STAGES, TUNING } from '../../data';
import { SKY_BOSSES } from '../../data/skyBosses';
import { createBattle, type Battle } from '../core/battle';
import { config, FIGHTS, stub } from '../core/fixtures';
import { hash } from '../core/hash';
import { send, step } from '../core/step';
import { startBoss } from './boss';

const sky = FIGHTS.filter(f => f.def.finale);
const placeOf = (id: BossId) => sky.find(f => f.def.id === id)!;

/** At the end of the arrival, with a city that lasts and a gun that stays silent. */
function meet({ stage, endless, wave }: (typeof FIGHTS)[number], share = 1, more = {}) {
  const run = createBattle({ ...config, stage, endless, loadout: ['popgun'], ...more }, stub), s = run.state;
  run.empty = run.quiet = true;
  s.wave = wave;
  s.hp = s.maxHp = 1e9;
  s.weapons[0]!.cooldown = 1e9;
  s.aim.x = 0;
  s.aim.y = TUNING.gun.y - 60;
  startBoss(run);
  s.enemies.hp[0]! *= share;
  s.tick = s.waveTick = BOSS.arrival - 1;
  return run;
}
/** The attacks announced within so many ticks. Nothing stops them. */
function announced(run: Battle, count: number) {
  const names = () => run.events.flatMap(e => e.kind === 'boss-warning' ? [e.attack] : []);
  for (let n = 0; names().length < count && n < 6000; n++) step(run);
  return names();
}

it('gives every new boss its opening, one move from half health and its own last moves', () => {
  expect(SKY_BOSSES).toHaveLength(20);
  for (const place of sky) {
    const { attacks, second, finale } = place.def, last = finale!.map(a => a.id);
    expect(announced(meet(place), 4), place.name).toEqual([...attacks.map(a => a.id), attacks[0]!.id]);
    expect(announced(meet(place, 0.4), 4), place.name).toEqual([...attacks, ...second.attacks].map(a => a.id));
    // Its last moves come once, and the very last one repeats until the end.
    expect(announced(meet(place, 0.24), 4), place.name).toEqual([0, 1, 2, 3].map(i => last[Math.min(i, last.length - 1)]));
  }
});

it('lets a warning end before the last moves begin, and starts them at once on a scarred boss', () => {
  const place = placeOf('night-ferry'), run = meet(place), s = run.state;
  step(run);
  s.enemies.hp[0]! *= 0.2;
  step(run);
  expect(s.boss).toMatchObject({ second: true, attack: { id: 'swinging-lure' } });
  expect(s.boss!.finale).toBeFalsy();
  expect(announced(run, 2)).toEqual(['swinging-lure', 'mooring-lines']);
  expect(s.boss!.finale).toBe(true);
  expect(announced(meet(place, 1, { bossScar: 0.8 }), 1)).toEqual(['mooring-lines']);
});

it('keeps to the last moves once they are due, even if the boss mends itself in the warning before them', () => {
  const run = meet(FIGHTS.find(f => f.stage === 50 && !f.endless)!, 0.4), s = run.state, e = s.enemies;
  const now = () => s.boss!.attack?.id;
  while (now() !== 'snooze') step(run);
  e.hp[0] = 0.24 * e.maxHp[0]!;
  while (now()) step(run);
  expect(e.hp[0]! / e.maxHp[0]!).toBeCloseTo(0.29);
  const before = run.events.length;
  while (!now()) step(run);
  expect(s.boss).toMatchObject({ finale: true, attack: { id: 'the-hands-cross' } });
  expect(run.events.slice(before).some(event => event.kind === 'boss-trait')).toBe(false);
});

it('lets no countdown strike between the last ordinary warning and the first of the last moves', () => {
  const run = meet(FIGHTS.find(f => f.stage === 43 && !f.endless)!), s = run.state, e = s.enemies;
  const { ticks } = placeOf('high-tea').def.traits!.find(t => t.kind === 'countdown')!;
  while (!s.boss!.attack) step(run);
  e.hp[0] = 0.2 * e.maxHp[0]!;
  // The bell would ring just after this warning.
  run.bossClock.traits!.charge!.start = run.bossClock.traits!.elapsed + s.boss!.attack!.warnTicks + 20 - ticks;
  const now = () => s.boss!.attack?.id;
  while (now()) step(run);
  const hurt = run.hurtBy.boss;
  while (!now()) step(run);
  expect(now()).toBe('three-cups');
  expect(run.hurtBy.boss).toBe(hurt);
});

it('fills numbered marks one after the other when one ray crosses them all', () => {
  const run = meet(placeOf('the-visitors'), 0.24), s = run.state;
  announced(run, 1);
  const { marks } = s.boss!.attack!;
  for (let n = 0; n < 12; n++) {
    send(run, { kind: 'aim', tick: s.tick, seq: n, x: Math.round(marks[0]!.x), y: Math.round(marks[0]!.y) });
    step(run);
  }
  expect(marks[0]!.lit).toBeGreaterThan(5);
  expect([marks[1]!.lit, marks[2]!.lit]).toEqual([0, 0]);
});

it('gives hands-free time for all three marks of every relay, wherever the gun points before', () => {
  for (const place of sky) for (const [k, { id, marks }] of place.def.finale!.entries()) {
    if (marks.length < 3) continue;
    for (const x of [0, 270, 540]) {
      const run = meet(place, 0.24), s = run.state;
      announced(run, k + 1);
      expect(s.boss!.attack!.id).toBe(id);
      s.aim.auto = true;
      s.aim.x = x;
      while (s.boss!.attack) step(run);
      expect(run.events.filter(event => event.kind === 'boss-attack').at(-1), `${id} from ${x}`).toMatchObject({ stopped: true });
    }
  }
});

it('keeps the last moves away from a small boss', () => {
  const stage = STAGES.find(d => d.waves[7]!.mini === 'night-ferry')!;
  const run = createBattle({ ...config, stage: stage.id, loadout: ['popgun'] }, stub), s = run.state;
  run.empty = run.quiet = true;
  s.wave = 8;
  s.hp = s.maxHp = 1e9;
  s.weapons[0]!.cooldown = 1e9;
  startBoss(run);
  s.enemies.hp[0]! *= 0.1;
  for (let n = 0; n < 900; n++) step(run);
  expect(s.boss!.finale).toBeFalsy();
  expect(new Set(run.events.flatMap(e => e.kind === 'boss-warning' ? [e.attack] : []))).toEqual(new Set(['swinging-lure']));
});

it.each(['limelight', 'lady-lumen'] as const)('puts out two lights of %s with each stopped attack, and every pair weakens its hits', id => {
  const place = placeOf(id), run = meet(place), s = run.state, { attacks, traits } = place.def;
  const { pairs, dim } = traits!.find(t => t.kind === 'burners')!;
  const next = () => { while (!s.boss!.attack) step(run); return s.boss!.attack; };
  const stop = () => { for (const m of next().marks) m.lit = m.need; step(run); };
  /** What the first attack does now. */
  const blow = () => {
    while (next().id !== attacks[0]!.id) stop();
    const before = run.hurtBy.boss ?? 0;
    s.boss!.attack!.marks.forEach(m => { m.lit = 0; });
    while (s.boss!.attack) step(run);
    return (run.hurtBy.boss ?? 0) - before;
  };
  const full = blow();
  stop();
  expect(s.boss!.trait.out).toBe(1);
  for (let n = 0; n < pairs + 2; n++) stop();
  expect(s.boss!.trait.out).toBe(pairs);
  expect(run.events.filter(e => e.kind === 'boss-trait' && e.trait === 'burners')).toHaveLength(pairs);
  expect(blow() / full).toBeCloseTo(1 - pairs * dim);
});

it('counts to nothing on stage 48 and to the alarm on stage 50, and to neither in the last moves', () => {
  const place = (stage: number) => FIGHTS.find(f => f.stage === stage && !f.endless)!;
  const rung = (stage: number, share: number) => {
    const run = meet(place(stage), share), trait = place(stage).def.traits!.find(t => t.kind === 'countdown')!;
    run.bossClock.rest = 1e9;
    for (let n = 0; n <= trait.ticks + 5; n++) step(run);
    return { hurt: run.hurtBy.boss ?? 0, bells: run.events.filter(e => e.kind === 'boss-trait').map(e => e.on) };
  };
  expect(place(48).def.id).toBe(place(50).def.id);
  expect(rung(48, 1)).toEqual({ hurt: 0, bells: [true, true] });
  expect(rung(50, 1).hurt).toBeGreaterThan(0);
  const end = meet(place(50), 0.24);
  for (let n = 0; n < 1500; n++) step(end);
  // One blow for each missed move, and no alarm on top.
  expect(end.state.boss!.trait).toMatchObject({ count: 0, stopped: 0 });
  expect(end.events.filter(e => e.kind === 'boss-trait' && e.tick > BOSS.arrival)).toHaveLength(0);
});

it('brings the dragon back in armour, with its glasses the other way round', () => {
  const spots = (stage: number) => {
    const run = meet(FIGHTS.find(f => f.stage === stage && !f.endless)!, 0.24);
    announced(run, 1);
    const { marks } = run.state.boss!.attack!, x = run.state.enemies.x[0]!;
    return { shield: run.state.enemies.shield[0]!, glasses: marks.map(m => Math.round(m.x - x)) };
  };
  const first = spots(40), again = spots(49);
  expect(first.shield).toBe(0);
  expect(again.shield).toBeGreaterThan(0);
  expect(new Set(first.glasses).size).toBe(3);
  expect(again.glasses).toEqual([...first.glasses].reverse());
  expect(bossFor(40, 'roaring-forty')).toBe(BOSSES.find(b => b.id === 'roaring-forty'));
});

it('hides only bosses in a nest that were seen before, never a giant nor the boss of this stage', () => {
  for (const stage of [0, 2, 30, 36, 42, 50]) {
    const endless = !stage;
    const last = endless ? null : STAGES[stage - 1]!.waves.at(-1)!.boss!, before = new Set(STAGES.slice(0, endless ? STAGES.length : stage - 1).flatMap(d => d.waves.flatMap(w => [w.boss, w.mini])));
    const met = new Set<BossId>();
    for (let seed = 1; seed <= 150; seed++) {
      const run = createBattle({ ...config, stage: stage || 50, endless, seed }, stub);
      run.empty = true;
      run.state.wave = 9;
      run.state.road = { id: 'nest', from: 9, until: 10 };
      startBoss(run);
      if (seed === 1) {
        expect(run.nested).toBe(true);
        const nested = hash(run);
        run.nested = false;
        expect(hash(run)).not.toBe(nested);
      }
      met.add(run.state.boss!.boss);
    }
    for (const id of met) {
      expect(before.has(id), `${id} on ${stage}`).toBe(true);
      expect(id).not.toBe(last);
      expect(NEVER_SMALL).not.toContain(id);
    }
    expect(met.size).toBeGreaterThan(stage === 2 ? 0 : 15);
  }
});

it('announces each of its order and hold marks with the gesture that the data asks for', () => {
  const kinds = new Set(SKY_BOSSES.flatMap(b => movesOf(b)).flatMap(a => a.marks.map(m => m.gesture ?? 'tap')));
  expect([...kinds].sort()).toEqual(['hold', 'order', 'slide', 'tap']);
  for (const { def } of sky) for (const a of def.finale!) {
    const gestures = a.marks.map(m => m.gesture);
    expect(gestures.length === 3 ? gestures.every(g => g === 'order') : gestures.length === 1, a.id).toBe(true);
    if (gestures.length === 3) expect(a.warnTicks).toBe(210);
  }
});
