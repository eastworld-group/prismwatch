import { expect, it } from 'vitest';
import { type ItemTier, PROJECTILE_KINDS, type TurretId } from '../../contracts';
import { TURRET, TURRETS, restingBoss, restingTrait } from '../../data';
import { createBattle, type Battle } from '../core/battle';
import { createSimWith } from '../core/create';
import { addEnemy, config, stub } from '../core/fixtures';
import { hash } from '../core/hash';
import { step } from '../core/step';
import { advanceEnemies } from '../foes/fall';
import { resolveDeaths } from './deaths';
import { flyProjectiles } from './projectiles';
import { absorb, tickSkill, useSkill } from './skills';
import { fireTurrets, turretStats } from './turrets';

function arena(turret: TurretId, level = 1, pad = 0) {
  const run = createBattle({ ...config, loadout: ['popgun'], turrets: [{ turret, level, pad }] }, stub);
  run.empty = true;
  run.state.weapons[0]!.cooldown = 10000;
  return run;
}

function fire(run: Battle) {
  run.grid.rebuild();
  fireTurrets(run);
}

function ticks(run: Battle, n: number) {
  for (let i = 0; i < n; i++) step(run);
}

for (const def of TURRETS) {
  it(def.name + ' applies each upgrade at its level and keeps earlier ones', () => {
    const expected = { ...def.stats };
    for (const { level, stats } of def.steps) {
      expect(turretStats({ turret: def.id, level: level - 1, pad: 0 })).toEqual(expected);
      Object.assign(expected, stats);
      expect(turretStats({ turret: def.id, level, pad: 0 })).toEqual(expected);
    }
  });
}

it.each([[1, 1, 150], [5, 2, 150], [15, 4, 150], [20, 4, 75]])('rack level %i sends one missile per low target from pad 3', (level, count, cooldown) => {
  const run = arena('missile-rack', level, 3);
  const { enemies: e, projectiles: p } = run.state;
  for (const y of [200, 500, 600, 400, 300, -1, 700]) addEnemy(run, 480, y, 1000);
  e.hp[6] = 0;
  e.lit[0] = 1;
  fire(run);
  expect(p.count).toBe(count);
  expect([...p.target.slice(0, count)]).toEqual([3, 2, 4, 5].slice(0, count));
  expect({ x: p.x[0], y: p.y[0] }).toEqual(TURRET.pads[3]);
  expect(run.state.turrets[0]!.cooldown).toBe(cooldown);
  e.x[2] = 400;
  flyProjectiles(run);
  expect(p.aimX[0]).toBe(400);
});

it('rack explosions hit neighbours only from level ten', () => {
  for (const level of [9, 10]) {
    const run = arena('missile-rack', level);
    for (const x of [48, 60, 70]) addEnemy(run, x, 700);
    ticks(run, 20);
    expect(run.state.enemies.hp[2]! < 100).toBe(level === 10);
    expect(run.damage).toEqual({});
  }
});

it.each([[1, 1, 24], [5, 2, 24], [10, 2, 24], [15, 2, 16], [20, 4, 16]])('chatter level %i leads the nearest enemy and pierces from ten', (level, count, cooldown) => {
  const run = arena('chatter-gun', level);
  const { enemies: e, turrets: [t], projectiles: p } = run.state;
  const { x } = t!;
  addEnemy(run, x, 600);
  addEnemy(run, x, 540);
  addEnemy(run, 510, 740);
  e.vx[0] = e.vx[1] = 1;
  fire(run);
  expect(p.count).toBe(count);
  expect(PROJECTILE_KINDS[p.kind[0]!]).toBe('slug');
  expect(t!.cooldown).toBe(cooldown);
  expect(t!.aimX).toBeGreaterThan(x);
  expect(t!.aimY).toBeGreaterThan(600);
  for (let i = 0; i < 28; i++) { flyProjectiles(run); advanceEnemies(run); }
  expect(e.hp[0]).toBeLessThan(100);
  expect(e.hp[1]! < 100).toBe(level >= 10);
  expect(e.hp[2]).toBe(100);
});

it.each([[1, 1], [5, 1], [10, 2], [15, 2], [20, 4]])('lamp level %i holds its light between hits and ignores fire rate', (level, count) => {
  const run = arena('cold-lamp', level);
  const { enemies: e, turrets: [t] } = run.state;
  expect(run.build.stats['turret-power']).toBe(1);
  run.build.stats['fire-rate'] = 5;
  run.build.stats.damage = 3;
  run.build.stats['turret-power'] = 2;
  for (const y of [100, 200, 300, 400, 500]) addEnemy(run, 80, y);
  ticks(run, 12);
  expect(t!.targets).toEqual([5, 4, 3, 2].slice(0, count));
  expect(e.slow[4]).toBe(level >= 5 ? 0.5 : 0.65);
  const amount = (level >= 15 ? 0.45 : 0.15) * (1 + TURRET.power * (level - 1)) * (1 + TURRET.robotShare * 2) * 2;
  expect(100 - e.hp[4]!).toBeCloseTo(amount);
  step(run);
  expect(100 - e.hp[4]!).toBeCloseTo(2 * amount);
});

it.each([[1, 2], [5, 4], [10, 4], [15, 7], [20, 7]])('pole level %i draws each arc and stuns from ten', (level, count) => {
  const run = arena('spark-pole', level);
  for (let j = 0; j < 8; j++) addEnemy(run, 80, 700 - j * 60);
  fire(run);
  const arcs = run.events.filter(ev => ev.kind === 'arc');
  expect(arcs).toHaveLength(count);
  expect(arcs[0]!.from).toEqual(TURRET.pads[0]);
  expect(arcs[1]!.from).toEqual(arcs[0]!.to);
  expect(run.state.turrets[0]!.cooldown).toBe(level < 20 ? 130 : 65);
  expect(run.state.enemies.frozenUntil[count - 1]).toBe(level >= 10 ? 30 : 0);
  expect(run.state.enemies.hp[count]).toBe(100);
});

it.each([1, 5, 10, 15, 20])('crane level %i repairs on schedule and caps health and wave shields', level => {
  const run = arena('repair-crane', level);
  const s = run.state;
  s.hp -= 60;
  const before = s.hp, cooldown = level < 5 ? 480 : 360;
  ticks(run, cooldown - 1);
  expect(s.hp).toBe(before);
  expect(s.barrier?.hp ?? 0).toBe(level >= 20 ? 24 : level >= 10 ? 12 : 0);
  step(run);
  expect(s.hp - before).toBeCloseTo(Math.min(s.maxHp * TURRET.mostRepair, (level >= 15 ? 1.2 : 0.6) * (1 + TURRET.power * (level - 1))));
  s.hp = s.maxHp - 0.01;
  ticks(run, cooldown);
  expect(s.hp).toBe(s.maxHp);
});

it('a crane on a dry stage repairs a fifth, once', () => {
  const run = arena('repair-crane'), dry = createBattle({ ...config, stage: 18, loadout: ['popgun'], turrets: [{ turret: 'repair-crane', level: 1, pad: 0 }] }, stub);
  dry.empty = true;
  const healed = [run, dry].map(r => { const s = r.state; s.hp -= 60; const before = s.hp; ticks(r, 480); return s.hp - before; });
  expect(healed[1]! / healed[0]!).toBeCloseTo(0.2);
});

it('shares the pylon cap and preserves permanent health when Bulwark expires', () => {
  const run = createBattle({ ...config, robot: 'bram', gunTier: 2, loadout: ['shield-pylon'],
    turrets: [{ turret: 'repair-crane', level: 10, pad: 0 }] }, stub);
  useSkill(run);
  step(run);
  expect(run.state.barrier!.hp).toBe(15 + run.skill!.params.hp!);
  absorb(run, 5, 100);
  run.state.skill!.active = 1;
  tickSkill(run);
  expect(run.state.barrier).toEqual({ hp: 15, maxHp: 15 });
  absorb(run, 15, 100);
  run.state.wave++;
  run.state.waveTick = 0;
  step(run);
  expect(run.state.barrier!.hp).toBe(12);
});

it.each([1, 5, 10, 15, 20])('mortar level %i seeks a crowd and leaves fire from ten', level => {
  const run = arena('scrap-mortar', level);
  const { enemies: e, ground, turrets: [t] } = run.state;
  for (const x of [470, 120, 150, 170]) addEnemy(run, x, 690, 1000);
  step(run);
  expect(t!.aimX).toBe(120);
  expect(t!.cooldown).toBe(level >= 20 ? 130 : 260);
  ticks(run, 36);
  expect(e.hp[0]).toBe(1000);
  const event = run.events.find(ev => ev.kind === 'splash')!;
  expect(event.radius).toBe(level >= 5 ? 104 : 78);
  expect(ground.count).toBe(Number(level >= 10));
  const hp = e.hp[1]!;
  expect(1000 - hp).toBeGreaterThanOrEqual((level >= 15 ? 3 : 1.5) * (1 + TURRET.power * (level - 1)) - 0.0001);
  ticks(run, 12);
  expect(e.hp[1]! < hp).toBe(level >= 10);
  expect(run.damage).toEqual({});
  expect(run.turretDamage['scrap-mortar']).toBeCloseTo((1000 - e.hp[1]!) * 3);
});

it('hits bosses without filling marks and pauses for drafts', () => {
  const run = arena('cold-lamp');
  addEnemy(run, 80, 500);
  const mark = { x: 80, y: 500, radius: 15, need: 10, lit: 0, gesture: 'tap' as const, path: null, open: true };
  run.state.boss = { id: 1, boss: 'rivetmaw', second: false, stunned: 0, mini: false, ...restingBoss(), trait: restingTrait(),
    attack: { id: 'test', tick: 0, warnTicks: 120, marks: [mark], rule: 'all', real: 0 } };
  run.state.phase = 'draft';
  fire(run);
  expect(run.state.enemies.hp[0]).toBe(100);
  run.state.phase = 'combat';
  fire(run);
  expect(run.state.enemies.hp[0]).toBeLessThan(100);
  expect(mark.lit).toBe(0);
});

it('pays energy for a kill and credits only actual health and shield removed', () => {
  const run = arena('spark-pole', 20);
  addEnemy(run, 40, 600, 1);
  run.state.enemies.shield[0] = 2;
  fire(run);
  resolveDeaths(run);
  expect(run.state.kills).toBe(1);
  expect(run.state.light).toBeGreaterThan(0);
  expect(run.damage).toEqual({});
  expect(run.turretDamage).toEqual({ 'spark-pole': 3 });
});

it('replays with identical totals and includes wall state in the hash', () => {
  const replay = () => {
    const sim = createSimWith(stub)({ ...config, loadout: ['shield-pylon'], turrets: [{ turret: 'cold-lamp', level: 1, pad: 1 }] });
    for (let seq = 0; seq < 10000 && !sim.result(); seq++) {
      if (sim.state.phase === 'draft') sim.send({ kind: 'skip', tick: sim.state.tick, seq });
      sim.step();
    }
    return [sim.hash(), sim.result()] as const;
  };
  const a = replay();
  expect(a).toEqual(replay());
  expect(Object.keys(a[1]!.damageByWeapon).every(id => id === 'shield-pylon')).toBe(true);
  expect(a[1]!.damageByTurret['cold-lamp']).toBeGreaterThan(0);
  const run = arena('spark-pole');
  const before = hash(run);
  run.state.turrets[0]!.cooldown++;
  expect(hash(run)).not.toBe(before);
});

it('rack missiles find a new enemy when theirs is gone, and all go for a lone one', () => {
  const run = arena('missile-rack', 15);
  const { enemies: e, projectiles: p } = run.state;
  addEnemy(run, 200, 300, 1000);
  addEnemy(run, 200, 200, 1000);
  fire(run);
  expect([...p.target.slice(0, p.count)]).toEqual([1, 2, 1, 2]);
  e.hp[0] = 0;
  run.grid.rebuild();
  flyProjectiles(run);
  expect(p.count).toBe(4);
  expect([...p.target.slice(0, 4)]).toEqual([2, 2, 2, 2]);
});

it('a crane adds its shield to the one the robot raises', () => {
  const crane = [{ turret: 'repair-crane', level: 10, pad: 0 }] as const;
  const shield = (gunTier: ItemTier, turrets: typeof crane | []) => {
    const run = createBattle({ ...config, robot: 'bram', gunTier, turrets }, stub);
    step(run);
    return run.state.barrier?.hp ?? 0;
  };
  expect(shield(4, crane)).toBe(shield(4, []) + shield(3, crane));
  expect(shield(3, crane)).toBeGreaterThan(0);
});

it('no weapon is credited with the kill of a wall gun', () => {
  const run = arena('spark-pole', 20);
  addEnemy(run, 140, 600, 1);
  fire(run);
  expect(run.deaths.count).toBe(1);
  resolveDeaths(run);
  expect(run.state.kills).toBe(1);
  expect(run.combat.progress.hotUntil).toBe(0);
});
