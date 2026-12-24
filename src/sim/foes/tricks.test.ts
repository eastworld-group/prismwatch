import { describe, expect, it } from 'vitest';
import { FIELD_W, TICKS_PER_SECOND, type EnemyId } from '../../contracts';
import { ELITE, ENEMIES, FOES, restingBoss, restingTrait, TUNING } from '../../data';
import { damage } from '../combat/damage';
import { resolveDeaths } from '../combat/deaths';
import { freeze, setAlight } from '../combat/statuses';
import { definitions, radiusOf, seekers, target } from '../combat/targeting';
import { createBattle, type Battle } from '../core/battle';
import { addEnemy, arena, config, stub } from '../core/fixtures';
import { hash } from '../core/hash';
import { kinds, spawnEnemy } from '../core/spawning';
import { step } from '../core/step';
import { shelter, unload } from './tricks';

/** Nothing shoots here. */
function quiet() {
  const run = arena('shield-pylon');
  run.state.weapons[0]!.cooldown = 1e6;
  run.state.hp = run.state.maxHp = 1e6;
  return run;
}
const put = (run: Battle, id: EnemyId, x: number, y: number, hp = 100, elite = false) => spawnEnemy(run, kinds.get(id)!, hp, x, 1, elite, y);
const foes = (run: Battle, foe: EnemyId) => run.events.flatMap(e => e.kind === 'foe' && e.foe === foe ? [e] : []);
const boss = (id: number): NonNullable<Battle['state']['boss']> =>
  ({ boss: 'rivetmaw', id, second: false, stunned: 0, attack: null, mini: false, ...restingBoss(), trait: restingTrait() });

describe('keg', () => {
  it('hurts everything around it by a share of its own health, never a boss or what stands further away', () => {
    const run = quiet(), { enemies: e } = run.state, { radius, share } = FOES.keg;
    put(run, 'keg', 200, 300);
    put(run, 'hulk', 200 + radius - 1, 300, 1000);
    put(run, 'hulk', 200 + radius + 1, 300, 1000);
    put(run, 'rivetmaw', 200, 250, 1000);
    run.state.boss = boss(e.id[3]!);
    run.grid.rebuild();
    damage(run, 0, 0, 1e6, false);
    resolveDeaths(run);
    const hp = Object.fromEntries(Array.from({ length: e.count }, (_, i) => [e.id[i]!, e.hp[i]!]));
    expect(hp).toEqual({ 2: 1000 - (100 * share - ENEMIES[kinds.get('hulk')!]!.armour), 3: 1000, 4: 1000 });
    expect(foes(run, 'keg')).toMatchObject([{ x: 200, y: 300, radius }]);
  });

  it('sets off the next one in a row, whatever strengthens or weakens the weapon, and pays for each', () => {
    const run = quiet(), { enemies: e } = run.state;
    run.build.stats.damage = 1e-3;
    for (let k = 0; k < 5; k++) put(run, 'keg', 40 + k * (FOES.keg.radius - 5), 300);
    run.grid.rebuild();
    e.hp[0] = 1e-9;
    damage(run, 0, 0, 1, true);
    resolveDeaths(run);
    expect(e.count).toBe(0);
    expect(run.state.kills).toBe(5);
    expect(foes(run, 'keg')).toHaveLength(5);
    expect(run.events.filter(event => event.kind === 'death')).toHaveLength(5);
  });

  it('bursts only so often in one go, and the field stays sound when hundreds stand in a heap', () => {
    const run = quiet(), { enemies: e } = run.state;
    for (let k = 0; k < 400; k++) put(run, 'keg', 100 + k % 20, 300 + k % 7);
    step(run);
    damage(run, 0, 0, 1e6, false);
    resolveDeaths(run);
    expect(foes(run, 'keg')).toHaveLength(FOES.keg.most);
    expect(run.state.kills).toBe(400);
    expect(e.count).toBe(0);
    expect(run.deaths.count).toBe(0);
  });

  it('counts a kill of a wall gun, which has no weapon slot, and hits the city like the others', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'keg', 200, 300);
    put(run, 'scout', 220, 300);
    run.grid.rebuild();
    damage(run, 0, 0, 1e6, true);
    run.deaths.source.fill(0x8000, 0, 1);
    resolveDeaths(run);
    expect(e.count).toBe(0);
    put(run, 'keg', 200, TUNING.baseLine);
    put(run, 'scout', 220, 300);
    step(run);
    expect(run.hurtBy.keg).toBe(ENEMIES[kinds.get('keg')!]!.contactDamage);
    expect(e.count).toBe(1);
    expect(foes(run, 'keg')).toHaveLength(1);
  });
});

describe('skipper', () => {
  it.each([false, true])('crosses the field at a steady speed, turns at both edges and lands (elite %s)', elite => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'skipper', 270, 0, 100, elite);
    const radius = radiusOf(e, 0), speeds = new Set<string>(), turns: number[] = [];
    let way = 0, ticks = 0;
    for (; e.count && ticks < 3000; ticks++) {
      step(run);
      if (!e.count) break;
      expect(e.x[0]).toBeGreaterThanOrEqual(radius);
      expect(e.x[0]).toBeLessThanOrEqual(FIELD_W - radius);
      speeds.add(Math.abs(e.vx[0]!).toFixed(6));
      if (way && Math.sign(e.vx[0]!) !== way) turns.push(e.x[0]!);
      way = Math.sign(e.vx[0]!);
    }
    expect(speeds.size).toBe(1);
    expect(turns.length).toBeGreaterThanOrEqual(3);
    expect(new Set(turns)).toEqual(new Set([radius, FIELD_W - radius]));
    expect(run.events.some(event => event.kind === 'base-hit' && event.enemy === 'skipper')).toBe(true);
  });

  it('stands still while frozen, goes half as far while slowed, and keeps its way', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'skipper', 270, 100);
    step(run);
    const vx = e.vx[0]!, x = e.x[0]!;
    freeze(run, 0, 0, 5);
    step(run);
    expect(e.x[0]).toBe(x);
    e.frozenUntil[0] = 0;
    e.slow[0] = 0.5;
    step(run);
    expect(e.x[0]! - x).toBeCloseTo(vx / 2);
  });
});

describe('blinker', () => {
  const { ticks, down, side, clear } = FOES.blinker;
  it.each([20, 270, 520])('comes back lower and to one side of %i, on the field, and never too close to the city', x => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'blinker', x, 0);
    const radius = radiusOf(e, 0);
    for (let n = 0; e.count && n < 3000; n++) {
      const before = foes(run, 'blinker').length;
      step(run);
      if (foes(run, 'blinker').length === before) continue;
      // Drawn at once where it is now.
      expect([e.prevX[0], e.prevY[0]]).toEqual([e.x[0], e.y[0]]);
      expect(foes(run, 'blinker').at(-1)).toMatchObject({ toX: e.x[0], toY: e.y[0] });
    }
    const jumps = foes(run, 'blinker');
    expect(jumps.length).toBeGreaterThanOrEqual(3);
    for (const jump of jumps) {
      expect(jump.toY - jump.y).toBeGreaterThanOrEqual(down[0]);
      expect(jump.toY - jump.y).toBeLessThanOrEqual(down[1]);
      expect(jump.toY).toBeLessThanOrEqual(TUNING.baseLine - clear);
      expect(jump.toX).toBeGreaterThanOrEqual(radius);
      expect(jump.toX).toBeLessThanOrEqual(FIELD_W - radius);
      expect(Math.abs(jump.toX - jump.x)).toBeGreaterThanOrEqual(side[0]);
      expect(Math.abs(jump.toX - jump.x)).toBeLessThanOrEqual(side[1]);
    }
    expect(e.count).toBe(0);
  });

  it('waits longer when slowed and does not jump when frozen', () => {
    const wait = (slow: number) => {
      const run = quiet(), { enemies: e } = run.state;
      put(run, 'blinker', 270, 10);
      e.cryoSlow[0] = e.slow[0] = slow;
      e.cryoUntil[0] = 1e6;
      for (let n = 1; n <= 3 * ticks; n++) { step(run); if (foes(run, 'blinker').length) return n; }
      return Infinity;
    };
    expect([wait(1), wait(0.5), wait(0)]).toEqual([ticks, 2 * ticks, Infinity]);
  });
});

describe('parasol', () => {
  const { radius, share } = FOES.parasol;
  it('halves every kind of damage to others in reach, but not to itself, another Parasol or a boss, and only while it lives', () => {
    const run = quiet(), { enemies: e } = run.state;
    const near = put(run, 'scout', 270 + radius - 5, 300, 1000), far = put(run, 'scout', 270 + radius + 5, 300, 1000);
    const top = put(run, 'parasol', 270, 300, 1000), other = put(run, 'parasol', 270, 320, 1000), big = put(run, 'rivetmaw', 270, 280, 1000);
    run.state.boss = boss(e.id[big]!);
    shelter(run);
    const lost = (i: number, plain = false) => { const before = e.hp[i]!; damage(run, 0, i, 100, true, undefined, plain); return before - e.hp[i]!; };
    expect([near, far, top, other, big].map(i => lost(i))).toEqual([100 * share, 100, 100, 100, 100]);
    expect(lost(near, true)).toBe(100 * share);
    run.piercing = true;
    expect(lost(near)).toBe(100 * share);
    run.piercing = false;
    run.build.hooks.set('ambush', { copies: 1, params: { share: 0.3 }, each: [{ share: 0.3 }] });
    const first = e.hp[near]!;
    damage(run, 0, near, 0, true);
    expect(first - e.hp[near]!).toBeCloseTo(0.3 * 1000 * share);
    run.build.hooks.clear();
    e.hp[top] = e.hp[other] = 1e-9;
    damage(run, 0, top, 1, true);
    damage(run, 0, other, 1, true);
    resolveDeaths(run);
    expect(foes(run, 'parasol')).toHaveLength(2);
    shelter(run);
    expect(Array.from(e.sheltered.subarray(0, e.count))).toEqual(Array(e.count).fill(0));
  });

  it('shelters nothing before it is on the field, and never leaves its mark on a slot', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'parasol', 270, -10);
    put(run, 'scout', 270, 10);
    step(run);
    expect(e.sheltered[1]).toBe(0);
    for (let n = 0; n < TICKS_PER_SECOND; n++) step(run);
    expect(e.sheltered[1]).toBe(1);
    run.removeEnemy(1);
    put(run, 'scout', 270, 700);
    expect(e.sheltered[1]).toBe(0);
  });
});

describe('lodestone', () => {
  it('draws homing shots past lower and locked machines, but only on the field, in reach, alive and not taken yet', () => {
    const run = quiet(), { enemies: e } = run.state;
    const low = put(run, 'scout', 270, 700), stone = put(run, 'lodestone', 100, 200), second = put(run, 'lodestone', 100, 260);
    e.lit[low] = 1;
    expect(target(run, seekers)).toBe(second);
    // The gun in the hand too, whatever it points at.
    expect(kinds.get('lodestone')).toBe(e.kind[target(run, seekers, undefined, 0, true)]);
    for (const weapon of ['popgun', 'lance-laser', 'arc-coil'] as const) expect(target(run, definitions.get(weapon)!)).toBe(low);
    const used = new Uint8Array(e.capacity);
    used[second] = 1;
    expect(target(run, seekers, used)).toBe(stone);
    used[stone] = 1;
    expect(target(run, seekers, used)).toBe(low);
    expect(target(run, seekers, undefined, 0, false, 200)).toBe(low);
    e.hp[second] = 0;
    e.y[stone] = -1;
    expect(target(run, seekers)).toBe(low);
  });

  it('is tougher than its points', () => {
    const run = quiet();
    expect(run.state.enemies.hp[put(run, 'lodestone', 100, 200)]).toBe(100 * FOES.lodestoneHp);
  });
});

describe('carrier', () => {
  const { ticks, most, share, low } = FOES.carrier;
  it('drops a few small ones that pay nothing, and none once it is low', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'carrier', 270, 0, 600);
    for (let n = 0; n < ticks; n++) step(run);
    expect(e.count).toBe(2);
    expect(ENEMIES[e.kind[1]!]!.id).toBe('swarmer');
    expect([e.hp[1], e.points[1]]).toEqual([600 * share, 0]);
    expect(e.y[1]).toBeGreaterThan(e.y[0]!);
    for (let n = 0; n < 3000 && run.events.every(event => event.kind !== 'base-hit' || event.enemy !== 'carrier'); n++) step(run);
    const drops = foes(run, 'carrier');
    expect(drops).toHaveLength(most);
    for (const drop of drops) expect(drop.y).toBeLessThanOrEqual(low);
    const late = quiet();
    put(late, 'carrier', 270, low + 1);
    for (let n = 0; n < 2 * ticks; n++) step(late);
    expect(foes(late, 'carrier')).toHaveLength(0);
  });

  it('holds its drop while the field is full or it is frozen, and stays on the field at an edge', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'carrier', 1, 100);
    e.timer[0] = ticks - 1;
    e.slow[0] = 0;
    unload(run, 0);
    expect(e.count).toBe(1);
    e.slow[0] = 1;
    while (e.count < e.capacity) addEnemy(run, 200, -20);
    unload(run, 0);
    expect(foes(run, 'carrier')).toHaveLength(0);
    run.removeEnemy(e.count - 1);
    unload(run, 0);
    expect(foes(run, 'carrier')).toHaveLength(1);
    expect(e.x[e.count - 1]).toBe(ENEMIES[kinds.get('swarmer')!]!.radius);
  });
});

it('plays all six the same way twice, elites too, with every number finite and everybody landing', () => {
  const play = () => {
    const run = createBattle({ ...config, loadout: ['seeker-missiles', 'lance-laser'] }, stub), { enemies: e } = run.state;
    run.empty = true;
    run.state.hp = run.state.maxHp = 1e9;
    for (const id of ['keg', 'skipper', 'blinker', 'parasol', 'lodestone', 'carrier'] as const)
      for (let k = 0; k < 8; k++) put(run, id, FOES.margin + k * 60, -20 - 10 * k, 400, k === 0);
    const hashes: number[] = [];
    let least = Infinity, most = -Infinity;
    for (let n = 0; n < 900; n++) {
      step(run);
      for (let i = 0; i < e.count; i++) { least = Math.min(least, e.x[i]!); most = Math.max(most, e.x[i]!); expect(Number.isFinite(e.x[i]! + e.y[i]! + e.hp[i]!)).toBe(true); }
      if (n % 60 === 0) hashes.push(hash(run));
    }
    expect(least).toBeGreaterThanOrEqual(0);
    expect(most).toBeLessThanOrEqual(FIELD_W);
    return hashes;
  };
  const once = play();
  expect(play()).toEqual(once);
  expect(new Set(once).size).toBe(once.length);
});

it('keeps an elite Weaver on the field with its whole body', () => {
  const run = quiet(), { enemies: e } = run.state;
  put(run, 'weaver', 40, 0, 100, true);
  let least = Infinity;
  for (let n = 0; n < FOES.weaveTicks; n++) { step(run); least = Math.min(least, e.x[0]!); }
  expect(least).toBeCloseTo(ENEMIES[kinds.get('weaver')!]!.radius * ELITE.radius);
});

it('lets no Mender heal after it burned to death on the same tick', () => {
  const run = quiet(), { enemies: e } = run.state;
  const mender = put(run, 'mender', 200, 200, 1), hurt = put(run, 'hulk', 220, 200, 1000);
  e.hp[hurt] = 500;
  setAlight(run, 0, mender, { burnDps: 1e4, burnTicks: 60 });
  e.timer[mender] = FOES.healTicks - 1;
  step(run);
  expect(e.count).toBe(1);
  expect(e.hp[0]).toBe(500);
});
