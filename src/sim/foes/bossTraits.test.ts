import { expect, it } from 'vitest';
import { FIELD_W, TICKS_PER_SECOND, type BossTrait, type BossTraitKind } from '../../contracts';
import { BOSS, BOSSES, TUNING } from '../../data';
import { damage } from '../combat/damage';
import { createBattle, type Battle } from '../core/battle';
import { config, stub } from '../core/fixtures';
import { step } from '../core/step';
import { hitGrowth } from '../combat/skills';
import { hitScale, startBoss } from './boss';

function advance(run: Battle, ticks: number) {
  for (let n = 0; n < ticks; n++) step(run);
}

// Start at arrival with the gun idle. Hold off warnings unless the test needs them.
function encounter<K extends BossTraitKind>(kind: K, warnings = false) {
  const def = BOSSES.find(b => b.traits?.length === 1 && b.traits[0]!.kind === kind)!;
  const trait = def.traits![0] as Extract<BossTrait, { kind: K }>;
  const run = createBattle({ ...config, stage: BOSSES.indexOf(def) + 1, loadout: ['popgun'] }, stub);
  run.quiet = true;
  const s = run.state;
  s.wave = TUNING.waves;
  s.hp = s.maxHp = 1000;
  s.weapons[0]!.cooldown = 1e6;
  s.aim.x = 0;
  s.aim.y = TUNING.gun.y - 60;
  startBoss(run);
  if (!warnings) run.bossClock.rest = 1e6;
  s.tick = s.waveTick = BOSS.arrival - 2;
  step(run);
  expect(run.events.some(e => e.kind === 'boss-trait')).toBe(false);
  step(run);
  const events = () => run.events.filter(e => e.kind === 'boss-trait');
  return { run, def, trait, boss: s.boss!, e: s.enemies, events };
}

it('grows plates on arrival, waits from the break and sheds them in overtime', () => {
  const { run, e, trait, events } = encounter('plates');
  const shield = e.maxHp[0]! * trait.share;
  expect(e.shield[0]).toBe(shield);
  advance(run, 50);
  damage(run, 0, 0, shield, false);
  const broken = run.state.tick;
  advance(run, trait.every);
  expect(e.shield[0]).toBe(0);
  step(run);
  expect(e.shield[0]).toBe(shield);
  expect(events().map(e => e.tick)).toEqual([BOSS.arrival - 1, broken + trait.every]);
  advance(run, run.rules.overtime - run.state.tick);
  expect(e.shield[0]).toBe(0);
});

it('drops one brood per threshold crossed by one hit, even across a stun', () => {
  const { run, e, boss, trait, events } = encounter('brood');
  boss.stunned = 1;
  damage(run, 0, 0, e.maxHp[0]! * trait.step * 3 / BOSS.exposed, false);
  step(run);
  expect(e.count).toBe(1);
  advance(run, 2);
  expect(e.count).toBe(1 + 3 * trait.count);
  expect(events()).toHaveLength(3);
  e.hp[0] = e.maxHp[0]!;
  step(run);
  e.hp[0]! *= 1 - 3 * trait.step;
  step(run);
  expect(events()).toHaveLength(3);
});

it('defers a blink until the warning ends and drifts from the new side without a slide', () => {
  const { run, e, boss, trait, def, events } = encounter('blink', true);
  advance(run, trait.every);
  expect(boss.attack).toBeTruthy();
  expect(events()).toHaveLength(0);
  advance(run, boss.attack!.warnTicks - boss.attack!.tick);
  const side = Math.sign(e.x[0]! - FIELD_W / 2);
  step(run);
  expect(boss.trait.blinked).toBe(run.state.tick - 1);
  expect(e.x[0]).toBe(e.prevX[0]);
  const x = e.x[0]!;
  expect((x - FIELD_W / 2) * side).toBeLessThan(0);
  expect(Math.abs(x - FIELD_W / 2)).toBeLessThanOrEqual(trait.reach);
  step(run);
  expect(Math.abs(e.x[0]! - x)).toBeCloseTo(4 * def.sway / BOSS.swayTicks);
  advance(run, run.bossClock.rest);
  expect(boss.attack!.marks[0]!.x - e.x[0]!).toBeCloseTo(def.attacks[2]!.marks[0]!.x);
});

it('descends with the marks, resets on a stop, then lands once and rises', () => {
  const { run, e, boss, def, trait, events } = encounter('descend', true);
  advance(run, 60);
  const mark = boss.attack!.marks[0]!;
  expect(mark.y).toBeCloseTo(def.y + trait.depth * 60 / trait.ticks + def.attacks[0]!.marks[0]!.y);
  mark.lit = mark.need;
  step(run);
  expect(boss.trait.sunk).toBe(0);
  expect(e.y[0]).toBe(def.y);
  run.bossClock.rest = 1e6;
  advance(run, boss.stunned + trait.ticks);
  expect(boss.trait.sunk).toBe(1);
  expect(e.y[0]! + def.radius).toBeLessThan(TUNING.baseLine);
  expect(run.hurtBy.boss).toBeCloseTo(trait.damage * hitGrowth(run));
  advance(run, trait.rise);
  expect(boss.trait.sunk).toBe(0);
  expect(events()).toHaveLength(1);
});

it('keeps the shell open during a warning and blocks only for its shut interval', () => {
  const { run, boss, trait, events } = encounter('shell', true);
  advance(run, trait.open);
  expect(boss.attack).toBeTruthy();
  expect(hitScale(run, 0)).toBe(1);
  advance(run, boss.attack!.warnTicks - boss.attack!.tick + 1);
  expect(hitScale(run, 0)).toBeCloseTo(1 - trait.block);
  advance(run, trait.shut - 1);
  expect(boss.attack).toBeNull();
  expect(boss.trait.shut).toBe(1);
  step(run);
  expect(hitScale(run, 0)).toBe(1);
  expect(events().map(e => e.on)).toEqual([true, false]);
});

it('forces the shell open at overtime even in a stun', () => {
  const { run, boss, trait } = encounter('shell');
  advance(run, trait.open);
  expect(boss.trait.shut).toBe(1);
  boss.stunned = 1;
  run.state.tick = run.rules.overtime - 1;
  step(run);
  expect(boss.trait.shut).toBe(0);
});

it('scales engine rests with remaining health on top of the second phase', () => {
  const { run, def, trait, e, boss } = encounter('engine', true);
  e.hp[0]! *= 0.25;
  advance(run, boss.attack!.warnTicks);
  const rest = def.attacks[0]!.restTicks * def.second.rest;
  expect(run.bossClock.rest).toBe(Math.round(rest * (trait.rest + (1 - trait.rest) / 4)));
});

it('mends only with living helpers and stops at overtime', () => {
  const { run, e, trait, events } = encounter('helpers');
  const hp = e.hp[0] = e.maxHp[0]! / 2;
  advance(run, trait.every - 1);
  expect(e.hp[0]).toBe(hp);
  advance(run, TICKS_PER_SECOND);
  expect(e.count).toBe(1 + trait.count);
  expect(events()).toHaveLength(1);
  expect(e.hp[0]).toBeCloseTo(hp + e.maxHp[0]! * trait.heal);
  const healed = e.hp[0];
  run.state.tick = run.rules.overtime - 1;
  advance(run, TICKS_PER_SECOND);
  expect(e.hp[0]).toBe(healed);
});

it('orbits a full loop, carrying the warning on both axes and pausing in stun', () => {
  const { run, e, trait, boss, def } = encounter('orbit', true);
  advance(run, trait.ticks / 4);
  expect(e.x[0]).toBe(FIELD_W / 2 + def.sway);
  expect(e.y[0]).toBe(def.y + trait.depth / 2);
  expect(boss.attack!.marks[0]!.y - e.y[0]!).toBe(def.attacks[0]!.marks[0]!.y);
  boss.attack!.marks[0]!.lit = boss.attack!.marks[0]!.need;
  step(run);
  const y = e.y[0];
  advance(run, boss.stunned);
  expect(e.y[0]).toBe(y);
  advance(run, 3 * trait.ticks / 4 - 1);
  expect([e.x[0], e.y[0]]).toEqual([FIELD_W / 2, def.y]);
});

it('learns even one weapon, then replaces it using only damage since that lesson', () => {
  const { run, trait, boss, def, e, events } = encounter('adapt');
  boss.stunned = 10;
  damage(run, 0, 0, 1000, false);
  advance(run, trait.every);
  expect(boss.trait.learned).toBeNull();
  advance(run, 10);
  expect(hitScale(run, 0, 'popgun')).toBe(1 - trait.block);
  run.state.weapons.push({ weapon: 'siege-rocket', rank: 1, cooldown: 1e6, targets: [], ramp: 0, end: null });
  damage(run, 1, 0, 100, false);
  const hp = e.hp[0]!;
  damage(run, 0, 0, 10, false);
  expect(hp - e.hp[0]!).toBeCloseTo(10 * (1 - trait.block) - def.armour);
  advance(run, trait.every);
  expect(hitScale(run, 0, 'popgun')).toBe(1);
  expect(hitScale(run, 0, 'siege-rocket')).toBe(1 - trait.block);
  expect(events()).toHaveLength(2);
});

it('breaks a countdown with damage, waits a third, then hits through the barrier', () => {
  const { run, trait, e, boss, def, events } = encounter('countdown');
  const hit = e.maxHp[0]! * trait.share / 2 + def.armour;
  damage(run, 0, 0, hit, false);
  advance(run, trait.ticks / 2);
  expect(boss.trait).toMatchObject({ count: 0.5, stopped: 0.5 });
  damage(run, 0, 0, hit, false);
  step(run);
  expect(events().map(e => e.on)).toEqual([true, false]);
  advance(run, trait.ticks / 3 - 1);
  expect(events()).toHaveLength(2);
  step(run);
  expect(events()).toHaveLength(3);
  run.rules.bossDamage = 1.4;
  advance(run, trait.ticks - 1);
  run.state.barrier = { hp: 5, maxHp: 5 };
  step(run);
  expect(run.hurtBy.boss).toBeCloseTo(trait.damage * run.rules.bossDamage * hitGrowth(run) - 5);
  expect(events().map(e => e.on)).toEqual([true, false, true, true]);
});

const moving = BOSSES.filter(b => b.traits?.some(t => t.kind === 'blink' || t.kind === 'descend' || t.kind === 'orbit'));

it.each(moving)('$name keeps every mark in the field and in reach at full travel', def => {
  const { gun, lock, baseLine } = TUNING;
  const reach = def.traits!.find(t => t.kind === 'blink')?.reach ?? def.sway;
  const depth = def.traits!.find(t => t.kind === 'descend' || t.kind === 'orbit')?.depth ?? 0;
  const bottom = def.y + depth;
  expect(bottom + def.radius).toBeLessThan(baseLine);
  for (const attack of [...def.attacks, ...def.second.attacks]) {
    for (const mark of attack.marks) {
      // Include both mirror orientations and both ends of a moving mark.
      const x = FIELD_W / 2 - reach - Math.max(Math.abs(mark.x), Math.abs(mark.to?.x ?? mark.x));
      const y = bottom + Math.max(mark.y, mark.to?.y ?? mark.y);
      expect(x).toBeGreaterThanOrEqual(mark.radius);
      expect(y).toBeLessThanOrEqual(gun.y - 60);
      expect(gun.x - x).toBeLessThanOrEqual((gun.y - y) * lock.widest);
    }
  }
});

it.each(['brood', 'helpers'] as const)('keeps the scars of a boss with %s: nothing mends them and no old brood comes again', kind => {
  const def = BOSSES.find(b => b.traits?.some(t => t.kind === kind))!;
  const run = createBattle({ ...config, stage: BOSSES.indexOf(def) + 1, loadout: ['popgun'], bossScar: 0.6 }, stub);
  const s = run.state;
  s.wave = TUNING.waves;
  s.hp = s.maxHp = 1e6;
  s.weapons[0]!.cooldown = 1e6;
  startBoss(run);
  run.bossClock.rest = 1e6;
  advance(run, 1000);
  expect(run.events.filter(e => e.kind === 'boss-trait' && e.trait === 'brood')).toHaveLength(0);
  const i = s.enemies.id.indexOf(s.boss!.id);
  expect(s.enemies.hp[i]! / s.enemies.maxHp[i]!).toBeLessThanOrEqual(0.4 + 1e-9);
});
