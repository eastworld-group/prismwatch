import { describe, expect, it } from 'vitest';
import { PROJECTILE_KINDS, type SetId } from '../../contracts';
import { restingBoss, restingTrait, SET_DEFS, TUNING } from '../../data';
import { createBattle } from '../core/battle';
import { addEnemy, config, stub } from '../core/fixtures';
import { flyProjectiles } from './projectiles';
import { fireWeapons } from './weapons';

const { gun } = TUNING;
function type(id: SetId, build: 0 | 1) {
  const { weapons, builds } = SET_DEFS.find(s => s.id === id)!, { steps, swap } = builds[build], { effect } = steps[3];
  const run = createBattle({ ...config, loadout: [weapons[swap ? 1 : 0]], effects: [effect] }, stub);
  run.empty = true;
  return run;
}
const kinds = (run: ReturnType<typeof type>) => Array.from(run.state.projectiles.kind.slice(0, run.state.projectiles.count), k => PROJECTILE_KINDS[k]);

describe('the fourteen types and seven special ones', () => {
  it('fight with ten different main weapons, and no build shares its weapon and its effect', () => {
    const all = SET_DEFS.flatMap(s => s.builds.map(b => ({ name: b.name, main: s.weapons[b.swap ? 1 : 0], effect: JSON.stringify(b.steps) })));
    expect(new Set(all.map(t => t.name)).size).toBe(21);
    expect(new Set(all.map(t => t.main + t.effect)).size).toBe(21);
    expect(new Set(all.map(t => t.main))).toEqual(new Set(['siege-rocket', 'seeker-missiles', 'arc-coil', 'lance-laser', 'scorch-jet', 'cryo-beam', 'buzz-blade', 'gravity-charge', 'ray-gun', 'sonic-horn']));
  });

  it('BOULDER rolls through a crowd, hits each machine once, throws it back and leaves at the top', () => {
    const run = type('rook', 1), e = run.state.enemies;
    for (const y of [620, 460, 300]) addEnemy(run, gun.x, y, 10_000);
    run.grid.rebuild();
    fireWeapons(run);
    expect(kinds(run)).toEqual(['boulder']);
    for (let i = 0; i < 400 && run.state.projectiles.count; i++) flyProjectiles(run);
    expect(run.state.projectiles.count).toBe(0);
    expect(run.combat.progress.blades).toEqual({});
    const { damage } = run.build.cache.values().next().value!;
    for (let i = 0; i < 3; i++) {
      expect(e.hp[i]).toBeLessThanOrEqual(10_000 - damage!);
      expect(e.hp[i]).toBeGreaterThan(10_000 - 2.5 * damage!);
      expect(e.y[i]).toBeLessThan([620, 460, 300][i]!);
    }
  });

  it('BOULDER breaks on a boss, which stays where it is', () => {
    const run = type('rook', 1), boss = addEnemy(run, gun.x, 400, 10_000, 'rivetmaw');
    run.state.boss = { id: run.state.enemies.id[boss]!, boss: 'rivetmaw', mini: false, second: false, stunned: 0, attack: null, ...restingBoss(), trait: restingTrait() };
    const behind = addEnemy(run, gun.x, 120, 10_000);
    run.grid.rebuild();
    fireWeapons(run);
    for (let i = 0; i < 400 && run.state.projectiles.count; i++) flyProjectiles(run);
    expect(run.state.enemies.hp[boss]).toBeLessThan(10_000);
    expect(run.state.enemies.y[boss]).toBe(400);
    expect(run.state.enemies.hp[behind]).toBe(10_000);
  });

  it('BOULDER bounces off the side of the field', () => {
    const run = type('rook', 1), p = run.state.projectiles;
    addEnemy(run, 12, 500, 10_000);
    run.grid.rebuild();
    fireWeapons(run);
    let turned = false;
    for (let i = 0; i < 400 && p.count; i++) {
      flyProjectiles(run);
      if (p.count) {
        expect(p.x[0]).toBeGreaterThanOrEqual(0);
        turned ||= p.vx[0]! > 0;
      }
    }
    expect(turned).toBe(true);
  });

  it('FIRE reaches twice as far as the same flame on his back', () => {
    const run = type('juno', 1), far = addEnemy(run, gun.x, gun.y - 600), out = addEnemy(run, gun.x, gun.y - 700);
    run.grid.rebuild();
    fireWeapons(run);
    expect(run.state.enemies.hp[far]).toBeLessThan(100);
    expect(run.state.enemies.hp[out]).toBe(100);
  });

  it('PRISM splits the beam three ways', () => {
    const run = type('isla', 0);
    for (const x of [60, 270, 480]) addEnemy(run, x, 400);
    run.state.aim.x = 270;
    run.state.aim.y = 400;
    run.grid.rebuild();
    fireWeapons(run);
    expect(run.state.weapons[0]!.targets).toHaveLength(3);
  });
});

it('BOULDER always climbs and ends, whatever stands beside him', () => {
  for (const [x, y] of [[gun.x + 100, gun.y], [gun.x + 100, gun.y - 30], [gun.x - 200, gun.y + 20]] as const) {
    const run = type('rook', 1);
    run.build.weapons.get('siege-rocket')!.add.count = 2;
    addEnemy(run, x, y, 1e6);
    run.grid.rebuild();
    fireWeapons(run);
    expect(run.state.projectiles.count).toBe(3);
    for (let i = 0; i < 600; i++) flyProjectiles(run);
    expect(run.state.projectiles.count).toBe(0);
  }
});

it('BOULDER leaves what it destroys where it was', () => {
  const run = type('rook', 1), i = addEnemy(run, gun.x, 600, 1);
  run.grid.rebuild();
  fireWeapons(run);
  for (let k = 0; k < 200; k++) flyProjectiles(run);
  expect(run.state.enemies.hp[i]).toBeLessThanOrEqual(0);
  expect(run.state.enemies.y[i]).toBe(600);
});

it('several giant rockets leave the gun side by side', () => {
  const run = type('rook', 0), p = run.state.projectiles;
  run.build.weapons.get('siege-rocket')!.add.count = 2;
  addEnemy(run, gun.x, 300, 1e6);
  run.grid.rebuild();
  fireWeapons(run);
  expect(new Set(p.vx.slice(0, p.count)).size).toBe(3);
});
