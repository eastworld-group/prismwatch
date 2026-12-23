import { expect, it } from 'vitest';
import type { PathId } from '../../contracts';
import { PATHS, TUNING, restingTrait } from '../../data';
import { createBattle } from '../core/battle';
import { addEnemy, config, hook, stub } from '../core/fixtures';
import { draft } from '../draft';
import { damage } from './damage';
import { aftermath } from './ground';
import { flyProjectiles } from './projectiles';
import { fireWeapons } from './weapons';

const { gun } = TUNING;

function fight(id: PathId, fork: 1 | 2, option?: 0 | 1) {
  const path = PATHS.find(p => p.id === id)!;
  const effects = option === undefined ? [] : [path.forks[fork].options[option].effect];
  const run = createBattle({ ...config, loadout: [path.weapons[0]], effects }, stub);
  addEnemy(run, gun.x, 500);
  addEnemy(run, gun.x, 300);
  addEnemy(run, gun.x + 45, 500);
  run.grid.rebuild();
  return run;
}

it.each(PATHS)('$name first fork changes the passive and skill together', path => {
  const [a, b] = path.robots.map(robot => createBattle({ ...config, robot, robotLevel: 11, loadout: [path.weapons[0]] }, draft));
  expect(a!.skill!.id).not.toBe(b!.skill!.id);
  if (path.id === 'missile') {
    fireWeapons(a!);
    fireWeapons(b!);
    expect(b!.state.projectiles.count).toBe(a!.state.projectiles.count + 2);
    expect(a!.build.stats['splash-radius']).toBeGreaterThan(b!.build.stats['splash-radius']);
    expect(b!.build.hooks.has('hunter')).toBe(true);
  } else if (path.id === 'laser') {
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
  function volley(option?: 0 | 1) {
    const run = fight('missile', 1, option);
    hook(run, 'extra-missiles');
    fireWeapons(run);
    const { projectiles: p, weapons, enemies } = run.state;
    const shots = p.count, hit = p.damage[0]!;
    for (let i = 0; i < 70; i++) flyProjectiles(run);
    return { shots, hit, time: weapons[0]!.cooldown, behind: 100 - enemies.hp[1]! };
  }
  const base = volley(), flock = volley(0), harpoon = volley(1);
  expect(flock.shots).toBe(2 * base.shots);
  expect(flock.hit).toBeCloseTo(0.58 * base.hit);
  expect(harpoon.hit).toBeCloseTo(1.6 * base.hit);
  expect(harpoon.time).toBeCloseTo(base.time * 1.25);
  expect(base.behind).toBe(0);
  expect(harpoon.behind).toBeGreaterThan(0);
});

it('Needle doubles heat gain and Fan adds a weaker beam', () => {
  function laser(option?: 0 | 1) {
    const run = fight('laser', 1, option);
    fireWeapons(run);
    return { beam: run.state.weapons[0]!, hit: 100 - run.state.enemies.hp[0]! };
  }
  const base = laser(), needle = laser(0), fan = laser(1);
  expect(needle.beam.ramp).toBeCloseTo(2 * base.beam.ramp);
  expect(needle.hit).toBeGreaterThan(base.hit);
  expect(fan.beam.targets.length).toBe(base.beam.targets.length + 1);
  expect(fan.hit).toBeCloseTo(base.hit * 0.65);
});

it('Pair adds another blade and Guillotine cuts a wider path with a heavier, slower throw', () => {
  function cut(option?: 0 | 1) {
    const run = fight('blade', 1, option);
    fireWeapons(run);
    const { projectiles: p, weapons, enemies } = run.state;
    const shots = p.count, hit = p.damage[0]!;
    for (let i = 0; i < 20; i++) flyProjectiles(run);
    return { shots, hit, time: weapons[0]!.cooldown, side: 100 - enemies.hp[2]! };
  }
  const base = cut(), pair = cut(0), wide = cut(1);
  expect(pair.shots).toBe(base.shots + 1);
  expect(pair.hit).toBeCloseTo(base.hit * 0.8);
  expect(wide.hit).toBeCloseTo(base.hit * 1.3);
  expect(wide.time).toBeCloseTo(base.time * 1.2);
  expect(base.side).toBe(0);
  expect(wide.side).toBeGreaterThan(0);
});

it('Crowd breaker reaches farther and Giant breaker boosts boss hits and missile impacts', () => {
  function blast(option?: 0 | 1) {
    const run = fight('missile', 2, option);
    run.state.boss = { id: run.state.enemies.id[1]!, boss: 'rivetmaw', mini: false, second: false, stunned: 0, attack: null, trait: restingTrait() };
    aftermath(run, 0, gun.x, 500, 0, 10, { splash: 40 });
    damage(run, 0, 1, 10, false);
    return [...run.state.enemies.hp.slice(1, 3)];
  }
  expect(blast()).toEqual([90, 100]);
  expect(blast(0)).toEqual([90, 90]);
  expect(blast(1)).toEqual([85, 100]);
  const base = fight('missile', 2), giant = fight('missile', 2, 1);
  fireWeapons(base);
  fireWeapons(giant);
  expect(giant.state.projectiles.damage[0]).toBeCloseTo(base.state.projectiles.damage[0]! * 1.25);
});

it('Burner boosts red hits and Ice breaker boosts only hits against slowed foes', () => {
  function burn(option?: 0 | 1) {
    const run = fight('laser', 2, option);
    run.state.enemies.slow[1] = 0.5;
    for (const i of [0, 1]) damage(run, 0, i, 20, false);
    return [...run.state.enemies.hp.slice(0, 2)];
  }
  expect(burn()).toEqual([80, 80]);
  expect(burn(0)).toEqual([73, 73]);
  expect(burn(1)).toEqual([80, 75]);
});

it('Finisher executes below 12% while Foreman strengthens the city and wall guns', () => {
  function finish(option?: 0 | 1) {
    const run = fight('blade', 2, option);
    damage(run, 0, 0, 88, false);
    damage(run, 0, 1, 89, false);
    return { left: [...run.state.enemies.hp.slice(0, 2)], city: run.state.hp, wall: run.build.stats['turret-power'] };
  }
  const base = finish();
  expect(base.left).toEqual([12, 11]);
  expect(finish(0).left).toEqual([12, 0]);
  expect(finish(1)).toEqual({ ...base, city: base.city + 60, wall: base.wall + 0.5 });
});
