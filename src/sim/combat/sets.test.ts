import { expect, it } from 'vitest';
import type { CardEffect, SetId } from '../../contracts';
import { ITEMS, SET_DEFS, TUNING } from '../../data';
import { createBattle } from '../core/battle';
import { addEnemy, config, hook, stub } from '../core/fixtures';
import { draft } from '../draft';
import { flyProjectiles } from './projectiles';
import { fireWeapons } from './weapons';

const { gun } = TUNING;

const set = (id: SetId) => SET_DEFS.find(s => s.id === id)!;
/** What the weapon of a set becomes at tier A. */
const rebuilt = (id: SetId): CardEffect => ITEMS.find(i => i.set === id && i.slot === 'gun')!.perks.find(p => p.tier === 4 && p.effect)!.effect!;

function fight(id: SetId, change = false) {
  const run = createBattle({ ...config, loadout: [set(id).weapons[0]], effects: change ? [rebuilt(id)] : [] }, stub);
  addEnemy(run, gun.x, 500);
  addEnemy(run, gun.x, 300);
  addEnemy(run, gun.x + 45, 500);
  run.grid.rebuild();
  return run;
}

it.each([['rook', 'hive'], ['juno', 'isla'], ['nix', 'bram']] as const)('%s and %s share a gun, but not a passive or a skill', (one, two) => {
  const [a, b] = [one, two].map(robot => createBattle({ ...config, robot, gunTier: 1, loadout: [set(robot).weapons[0]] }, draft));
  expect(set(one).weapons[0]).toBe(set(two).weapons[0]);
  expect(a!.skill!.id).not.toBe(b!.skill!.id);
  if (one === 'rook') {
    fireWeapons(a!);
    fireWeapons(b!);
    expect(b!.state.projectiles.count).toBe(a!.state.projectiles.count + 2);
    expect(a!.build.stats['splash-radius']).toBeGreaterThan(b!.build.stats['splash-radius']);
    expect(b!.build.hooks.has('hunter')).toBe(true);
  } else if (one === 'juno') {
    expect(a!.build.stats['fire-rate']).toBeGreaterThan(b!.build.stats['fire-rate']);
    expect(a!.build.stats['damage-red']).toBeGreaterThan(b!.build.stats['damage-red']);
    expect(b!.build.stats['slow-time']).toBeGreaterThan(a!.build.stats['slow-time']);
    expect(b!.build.hooks.has('shatter')).toBe(true);
  } else {
    expect(a!.build.flats.offers).toBe(b!.build.flats.offers + 1);
    expect(b!.state.hp).toBe(a!.state.hp + 50);
    expect(b!.build.stats['turret-power']).toBeCloseTo(1.4);
  }
});

it('Flock doubles even extra launchers and Harpoon carries damage through a target on a longer reload', () => {
  function volley(id: SetId, change = false) {
    const run = fight(id, change);
    hook(run, 'extra-missiles');
    fireWeapons(run);
    const { projectiles: p, weapons, enemies } = run.state;
    const shots = p.count, hit = p.damage[0]!;
    for (let i = 0; i < 70; i++) flyProjectiles(run);
    return { shots, hit, time: weapons[0]!.cooldown, behind: 100 - enemies.hp[1]! };
  }
  const base = volley('hive'), flock = volley('hive', true), harpoon = volley('rook', true);
  expect(flock.shots).toBe(2 * base.shots);
  expect(flock.hit).toBeCloseTo(0.58 * base.hit);
  expect(harpoon.hit).toBeCloseTo(1.6 * base.hit);
  expect(harpoon.time).toBeCloseTo(base.time * 1.25);
  expect(base.behind).toBe(0);
  expect(harpoon.behind).toBeGreaterThan(0);
});

it('Needle doubles heat gain and Fan adds a weaker beam', () => {
  function laser(id: SetId, change = false) {
    const run = fight(id, change);
    fireWeapons(run);
    return { beam: run.state.weapons[0]!, hit: 100 - run.state.enemies.hp[0]! };
  }
  const base = laser('juno'), needle = laser('juno', true), fan = laser('isla', true);
  expect(needle.beam.ramp).toBeCloseTo(2 * base.beam.ramp);
  expect(needle.hit).toBeGreaterThan(base.hit);
  expect(fan.beam.targets.length).toBe(base.beam.targets.length + 1);
  expect(fan.hit).toBeCloseTo(base.hit * 0.65);
});

it('Pair adds another blade and Guillotine cuts a wider path with a heavier, slower throw', () => {
  function cut(id: SetId, change = false) {
    const run = fight(id, change);
    fireWeapons(run);
    const { projectiles: p, weapons, enemies } = run.state;
    const shots = p.count, hit = p.damage[0]!;
    for (let i = 0; i < 20; i++) flyProjectiles(run);
    return { shots, hit, time: weapons[0]!.cooldown, side: 100 - enemies.hp[2]! };
  }
  const base = cut('nix'), pair = cut('nix', true), wide = cut('bram', true);
  expect(pair.shots).toBe(base.shots + 1);
  expect(pair.hit).toBeCloseTo(base.hit * 0.8);
  expect(wide.hit).toBeCloseTo(base.hit * 1.3);
  expect(wide.time).toBeCloseTo(base.time * 1.2);
  expect(base.side).toBe(0);
  expect(wide.side).toBeGreaterThan(0);
});
