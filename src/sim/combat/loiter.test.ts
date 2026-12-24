import { expect, it } from 'vitest';
import { FIELD_H, FIELD_W, PROJECTILE_KINDS } from '../../contracts';
import { COMBAT } from '../../data';
import { createBattle } from '../core/battle';
import { addEnemy, config, stub } from '../core/fixtures';
import { familyClocks } from './families';
import { salvo } from './launch';
import { flyProjectiles } from './projectiles';

const fresh = () => {
  const run = createBattle({ ...config, loadout: ['seeker-missiles'] }, stub);
  run.empty = true;
  return run;
};

it.each([false, true])('helper shots never hang still in the air when nothing is left to hunt (drone: %s)', drone => {
  for (const launchedAt of ['nothing', 'a machine that falls'] as const) {
    const run = fresh(), { projectiles: p, enemies: e } = run.state;
    if (launchedAt !== 'nothing') addEnemy(run, 300, 300, 1e6);
    run.grid.rebuild();
    salvo(run, 3, 5, drone);
    for (let t = 0; t < 20; t++) flyProjectiles(run);
    if (e.count) run.removeEnemy(0);
    for (let t = 0; t < COMBAT.waiting.ticks - 30; t++) {
      flyProjectiles(run);
      for (let i = 0; i < p.count; i++) {
        const dx = p.x[i]! - p.prevX[i]!, dy = p.y[i]! - p.prevY[i]!;
        expect(dx * dx + dy * dy, `${PROJECTILE_KINDS[p.kind[i]!]} at tick ${t}`).toBeGreaterThan(9);
        expect(p.x[i]).toBeGreaterThan(-60); expect(p.x[i]).toBeLessThan(FIELD_W + 60);
        expect(p.y[i]).toBeGreaterThan(-60); expect(p.y[i]).toBeLessThan(FIELD_H);
      }
    }
    expect(p.count).toBe(3);
    // They still hunt as soon as something comes.
    addEnemy(run, 200, 200, 1e6);
    run.grid.rebuild();
    for (let t = 0; t < 200; t++) flyProjectiles(run);
    expect(p.count).toBe(0);
    expect(e.hp[0]).toBeLessThan(1e6);
  }
});

it('spare helper shots leave after a while instead of gathering', () => {
  const run = fresh(), { projectiles: p } = run.state;
  run.grid.rebuild();
  salvo(run, 6, 5);
  for (let t = 0; t < COMBAT.waiting.ticks + 240; t++) flyProjectiles(run);
  expect(p.count).toBe(0);
});

it('wingmen hold their fire until a machine can be seen, then shoot at once', () => {
  const run = createBattle({ ...config, loadout: ['seeker-missiles'], effects: [{ kind: 'behaviour', hook: 'wingmen', params: { every: 10, count: 2, seconds: 1 } }] }, stub);
  run.empty = true;
  addEnemy(run, 270, -40, 1e6);
  run.grid.rebuild();
  for (let t = 0; t < 50; t++) familyClocks(run);
  expect(run.state.projectiles.count).toBe(0);
  run.state.enemies.y[0] = 40;
  run.grid.rebuild();
  familyClocks(run);
  expect(run.state.projectiles.count).toBe(2);
});
