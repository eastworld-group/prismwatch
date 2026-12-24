import { describe, expect, it } from 'vitest';
import { FIELD_W, TICKS_PER_SECOND, type EnemyId } from '../../contracts';
import { ELITE, ENEMIES, FOES, restingBoss, restingTrait, TUNING } from '../../data';
import { damage } from '../combat/damage';
import { resolveDeaths } from '../combat/deaths';
import { freeze, setAlight } from '../combat/statuses';
import { updateAim } from '../combat/aim';
import { definitions, radiusOf, seekers, shut, target } from '../combat/targeting';
import { createBattle, type Battle } from '../core/battle';
import { addEnemy, arena, config, stub } from '../core/fixtures';
import { hash } from '../core/hash';
import { kinds, spawnDue, spawnEnemy, type Spawn } from '../core/spawning';
import { step } from '../core/step';
import { fallSpeed, gripOn } from './fall';
import { hatch, lather, line, shelter, trio, unload, wire } from './tricks';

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

describe('sandbag', () => {
  it('drops its ballast once, half broken, and falls twice as fast from then on', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'sandbag', 270, 100, 1000);
    const fall = () => { const y = e.y[0]!; step(run); return e.y[0]! - y; }, slow = fall();
    e.hp[0] = 501;
    fall();
    expect(foes(run, 'sandbag')).toHaveLength(0);
    e.hp[0] = 1000 * FOES.sandbag.below;
    step(run);
    expect(fall()).toBeCloseTo(slow * FOES.sandbag.faster);
    e.hp[0] = 1000;
    expect(fall()).toBeCloseTo(slow * FOES.sandbag.faster);
    expect(foes(run, 'sandbag')).toHaveLength(1);
  });
});

describe('jumper plug', () => {
  const { reach, share } = FOES.jumperPlug;
  it('wires the nearest machine once, and its shield goes with the plug', () => {
    const run = quiet(), { enemies: e } = run.state;
    const plug = put(run, 'jumper-plug', 200, 300), far = put(run, 'hulk', 200 + reach + 20, 300, 1000), near = put(run, 'hulk', 260, 300, 1000);
    step(run);
    expect(e.link[plug]).toBe(e.id[near]);
    expect([e.shield[far], e.shield[near]]).toEqual([0, 1000 * share]);
    expect(foes(run, 'jumper-plug')).toHaveLength(1);
    e.shield[near] = 10;
    step(run);
    expect(e.shield[near]).toBe(10);
    damage(run, 0, plug, 1e6, false);
    resolveDeaths(run);
    expect(Array.from(e.shield.subarray(0, e.count))).toEqual([0, 0]);
    expect(foes(run, 'jumper-plug')).toHaveLength(2);
  });

  it('never wires a boss, a warhead, another plug or a machine that has a wire, and holds nothing after its machine is gone', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'jumper-plug', 200, 300);
    put(run, 'jumper-plug', 220, 300);
    put(run, 'warhead', 210, 310);
    run.state.boss = boss(e.id[put(run, 'rivetmaw', 200, 280)]!);
    run.bossClock.rest = 1e6;
    wire(run, 0);
    expect(e.link[0]).toBe(0);
    const only = put(run, 'hulk', 210, 330, 1000);
    wire(run, 0);
    wire(run, 1);
    expect([e.link[0], e.link[1]]).toEqual([e.id[only], 0]);
    run.removeEnemy(only);
    expect(e.link[0]).toBe(0);
    // It has used its wire.
    put(run, 'hulk', 210, 330, 1000);
    wire(run, 0);
    expect(e.link[0]).toBe(0);
  });
});

describe('brake star', () => {
  it('opens its sail at the first hit that it survives and falls at half speed', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'brake-star', 270, 100, 1000);
    const fall = () => { const y = e.y[0]!; step(run); return e.y[0]! - y; }, fast = fall();
    damage(run, 0, 0, 10, false);
    damage(run, 0, 0, 10, false);
    expect(fall()).toBeCloseTo(fast * FOES.brakeStar.slower);
    expect(foes(run, 'brake-star')).toHaveLength(1);
    put(run, 'brake-star', 100, 100, 1);
    damage(run, 0, 1, 1e6, false);
    expect(foes(run, 'brake-star')).toHaveLength(1);
  });
});

describe('flashbulb', () => {
  it('freezes what is near when it breaks, less if it is used to the cold, and never the boss', () => {
    const run = quiet(), { enemies: e } = run.state, { radius, ticks } = FOES.flashbulb;
    const bulb = put(run, 'flashbulb', 200, 300);
    const near = put(run, 'hulk', 230, 300, 1000), far = put(run, 'hulk', 200 + radius + 30, 300, 1000), used = put(run, 'hulk', 200, 330, 1000);
    const big = put(run, 'rivetmaw', 200, 260, 1000);
    run.state.boss = boss(e.id[big]!);
    e.held[used] = FOES.held[1];
    const ids = [near, far, used, big].map(i => e.id[i]!);
    damage(run, 0, bulb, 1e6, false);
    resolveDeaths(run);
    expect(ids.map(id => e.frozenUntil[e.id.indexOf(id)]!)).toEqual([run.state.tick + ticks, 0, 0, 0]);
    expect(foes(run, 'flashbulb')).toHaveLength(1);
  });
});

describe('pip', () => {
  it('hops aside when it is hit, one hop at a time, three in all, and stays on the field', () => {
    for (const x of [15, 270, 525]) {
      const run = quiet(), { enemies: e } = run.state, { hop, most, speed } = FOES.pip;
      put(run, 'pip', x, 50, 1e6);
      for (let n = 1; n <= most + 2; n++) {
        const from = e.x[0]!;
        damage(run, 0, 0, 1, false);
        damage(run, 0, 0, 1, false);
        for (let t = 0; t <= Math.ceil(hop / speed); t++) step(run);
        expect(Math.abs(e.x[0]! - from)).toBeCloseTo(n <= most ? hop : 0);
        expect(e.x[0]).toBeGreaterThanOrEqual(radiusOf(e, 0));
        expect(e.x[0]).toBeLessThanOrEqual(FIELD_W - radiusOf(e, 0));
      }
      expect(foes(run, 'pip')).toHaveLength(most);
    }
  });
});

describe('hatch pod', () => {
  const { line, share, count } = FOES.hatchPod;
  it('opens at the line into small ones with their share of its health', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'hatch-pod', 5, line - 1, 1000);
    for (let n = 0; n < 5; n++) step(run);
    expect(Array.from({ length: e.count }, (_, i) => ENEMIES[e.kind[i]!]!.id)).toEqual(Array(count).fill('swarmer'));
    for (let i = 0; i < count; i++) {
      expect(e.hp[i]).toBeCloseTo(1000 * share);
      expect(e.x[i]).toBeGreaterThan(0);
    }
    expect(run.state.kills).toBe(0);
    expect(foes(run, 'hatch-pod')).toHaveLength(1);
  });

  it('hatches nothing when it is shot before, and waits while the field is full', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'hatch-pod', 200, line - 50);
    damage(run, 0, 0, 1e6, false);
    resolveDeaths(run);
    expect(e.count).toBe(0);
    put(run, 'hatch-pod', 200, line);
    while (e.count < e.capacity) addEnemy(run, 200, -20);
    hatch(run);
    expect(foes(run, 'hatch-pod')).toHaveLength(0);
    for (let n = 0; n < count; n++) run.removeEnemy(e.count - 1);
    hatch(run);
    expect(foes(run, 'hatch-pod')).toHaveLength(1);
    expect(e.count).toBe(e.capacity - 1);
  });
});

describe('triplets', () => {
  const three = (points = 5, elite = false) => {
    const run = quiet();
    trio(run, { tick: 0, kind: kinds.get('triplets')!, hp: 3000, x: 270, y: 300, points, elite });
    return run;
  };
  it('are three with the health and the points of one, on a wire that runs round', () => {
    const { enemies: e } = three(12, true).state, all = [0, 1, 2];
    expect(all.reduce((sum, i) => sum + e.points[i]!, 0)).toBe(12);
    expect(all.map(i => e.maxHp[i])).toEqual([1000, 1000, 1000]);
    expect(all.map(i => e.elite[i])).toEqual([1, 0, 0]);
    expect(all.map(i => e.link[i])).toEqual([e.id[1], e.id[2], e.id[0]]);
  });

  it('pass part of each hit to the other two, but never further, and close the wire when one falls', () => {
    const run = three(), { enemies: e } = run.state, passed = 100 * FOES.triplets.share;
    damage(run, 0, 1, 100, false);
    expect([0, 1, 2].map(i => 1000 - e.hp[i]!)).toEqual([passed, 100, passed]);
    damage(run, 0, 0, 1e4, false);
    resolveDeaths(run);
    expect(e.count).toBe(2);
    expect([e.link[0], e.link[1]]).toEqual([e.id[1], e.id[0]]);
    run.removeEnemy(1);
    expect(e.link[0]).toBe(0);
    const hp = e.hp[0]!;
    damage(run, 0, 0, 1, false);
    expect(e.hp[0]).toBe(hp - 1);
  });

  it('leave no plug on another of the three, so a plug never takes a shield it did not give', () => {
    const run = three(), { enemies: e } = run.state;
    const plug = put(run, 'jumper-plug', 270, 330);
    wire(run, plug);
    const held = Array.from({ length: 3 }, (_, i) => i).find(i => e.id[i] === e.link[plug])!;
    damage(run, 0, held, 1e6, false);
    resolveDeaths(run);
    const at = kinds.get('jumper-plug')!, i = e.kind.indexOf(at);
    expect(e.link[i]).toBe(0);
    for (let k = 0; k < e.count; k++) if (k !== i) e.shield[k] = 50;
    damage(run, 0, i, 1e6, false);
    resolveDeaths(run);
    expect(Array.from(e.shield.subarray(0, e.count))).toEqual([50, 50]);
  });

  it('can all fall to one hit, and each counts once', () => {
    const run = three(), { enemies: e } = run.state;
    e.hp[1] = e.hp[2] = 1000 * FOES.triplets.share;
    damage(run, 0, 0, 1e6, false);
    resolveDeaths(run);
    expect(e.count).toBe(0);
    expect(run.state.kills).toBe(3);
  });
});

describe('echo', () => {
  it('comes back once as a shadow that pays nothing, but not after it landed', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'echo', 200, 300, 900);
    damage(run, 0, 0, 1e6, false);
    resolveDeaths(run);
    expect(e.count).toBe(1);
    expect(e.hp[0]).toBeCloseTo(900 * FOES.echo.share);
    expect([e.x[0], e.y[0], e.points[0]]).toEqual([200, 300, 0]);
    damage(run, 0, 0, 1e6, false);
    resolveDeaths(run);
    expect(e.count).toBe(0);
    expect(foes(run, 'echo')).toHaveLength(1);
    put(run, 'echo', 200, TUNING.baseLine, 900);
    step(run);
    expect(e.count).toBe(0);
  });
});

describe('drummer', () => {
  const { radius, faster } = FOES.drummer;
  it('drives on what is near, once however many drum, but no other drummer and no boss, and only while it is there', () => {
    const run = quiet(), { enemies: e } = run.state;
    const near = put(run, 'scout', 200, 300, 1000), far = put(run, 'scout', 200 + radius + 20, 300, 1000), first = put(run, 'drummer', 200, 320, 1000), second = put(run, 'drummer', 210, 320, 1000), big = put(run, 'rivetmaw', 200, 260, 1000);
    run.state.boss = boss(e.id[big]!);
    shelter(run);
    expect([near, far, first, second, big].map(i => e.drummed[i])).toEqual([1, 0, 0, 0, 0]);
    expect(fallSpeed(run, near) / fallSpeed(run, far)).toBeCloseTo(faster);
    for (const i of [first, second]) damage(run, 0, i, 1e6, false);
    resolveDeaths(run);
    shelter(run);
    expect(Array.from(e.drummed.subarray(0, e.count))).toEqual([0, 0, 0]);
  });

  it('lets a warhead land where it would land without it', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'warhead', 200, 100);
    put(run, 'drummer', 200, 120, 1000);
    const to = e.landingX[0]!;
    for (let n = 0; n < 2000 && !run.hurtBy.warhead; n++) step(run);
    expect(run.events.find(event => event.kind === 'base-hit')).toMatchObject({ enemy: 'warhead', x: to });
  });
});

describe('nest egg', () => {
  const { share, size } = FOES.nestEgg;
  const crackAll = (elite = false) => {
    const run = quiet(), { enemies: e } = run.state, seen: { hp: number; radius: number; points: number; speed: number }[] = [];
    put(run, 'nest-egg', 200, 300, 1000, elite);
    while (e.count) {
      expect(e.count).toBe(1);
      seen.push({ hp: e.hp[0]!, radius: radiusOf(e, 0), points: e.points[0]!, speed: fallSpeed(run, 0) });
      damage(run, 0, 0, 1e6, false);
      resolveDeaths(run);
    }
    return { run, seen };
  };
  it('is three in one, with the health and the points of one, each smaller and faster', () => {
    const { run, seen } = crackAll();
    expect(share.reduce((a: number, b) => a + b, 0)).toBeCloseTo(1);
    expect(seen.map(s => s.hp / 1000)).toEqual(share.map(n => expect.closeTo(n)));
    expect(seen.map(s => s.points)).toEqual([1, 0, 0]);
    expect(seen.map(s => s.radius / seen[0]!.radius)).toEqual(size.map(n => expect.closeTo(n)));
    expect(seen[1]!.speed).toBeGreaterThan(seen[0]!.speed);
    expect(seen[2]!.speed).toBeGreaterThan(seen[1]!.speed);
    expect(run.state.kills).toBe(3);
    expect(foes(run, 'nest-egg')).toHaveLength(2);
  });

  it('gives one prize as an elite, and leaves nothing in the field when it lands', () => {
    const { run } = crackAll(true);
    expect([run.elites, run.state.cores]).toEqual([1, 1]);
    const other = quiet(), { enemies: e } = other.state;
    put(other, 'nest-egg', 200, TUNING.baseLine, 1000);
    put(other, 'nest-egg', 200, TUNING.baseLine, 1000);
    e.timer[1] = 2;
    step(other);
    expect(e.count).toBe(0);
    expect(other.hurtBy['nest-egg']).toBeCloseTo(ENEMIES[kinds.get('nest-egg')!]!.contactDamage * (1 + FOES.nestEgg.bite[2]));
  });

  it('counts what a place does to children once, and finds room in a full field', () => {
    const run = quiet(), { enemies: e } = run.state;
    run.rules.childHp = 2;
    put(run, 'nest-egg', 200, 300, 1000);
    while (e.count < e.capacity) addEnemy(run, 300, -20);
    const inside: number[] = [];
    for (let n = 0; n < 2; n++) {
      damage(run, 0, Array.from(e.kind).indexOf(kinds.get('nest-egg')!), 1e6, false);
      resolveDeaths(run);
      expect(e.count).toBe(e.capacity);
      inside.push(e.hp[Array.from(e.kind).indexOf(kinds.get('nest-egg')!)]!);
    }
    expect(inside).toEqual([expect.closeTo(2000 * share[1]), expect.closeTo(2000 * share[2])]);
  });
});

describe('shutter', () => {
  const { open, closed, share } = FOES.shutter;
  it('is open, then closed, by the ticks alone, and lets little through while closed', () => {
    const run = quiet(), { enemies: e } = run.state, states: boolean[] = [];
    put(run, 'shutter', 200, 0, 1e6);
    freeze(run, 0, 0, 30);
    for (let n = 0; n < open + closed + 1; n++) { states.push(shut(e, 0)); step(run); }
    expect(states.filter(Boolean)).toHaveLength(closed);
    expect([states[0], states[open - 1], states[open], states[open + closed - 1], states[open + closed]]).toEqual([false, false, true, true, false]);
    const lost = (timer: number, plain = false) => { const before = e.hp[0]!; e.timer[0] = timer; damage(run, 0, 0, 100, true, undefined, plain); return before - e.hp[0]!; };
    expect([lost(0), lost(open), lost(open, true)]).toEqual([100, expect.closeTo(100 * share), expect.closeTo(100 * share)]);
  });

  it('is left alone while closed if there is anything else, but not when it is all there is', () => {
    const run = quiet(), { enemies: e } = run.state;
    const low = put(run, 'shutter', 260, 600, 1e6), high = put(run, 'scout', 290, 200, 1e6);
    e.lit[low] = 1;
    const popgun = definitions.get('popgun')!, picks = () => [seekers, popgun].map(def => target(run, def));
    expect(picks()).toEqual([low, low]);
    e.timer[low] = open;
    expect(picks()).toEqual([high, high]);
    run.state.aim.auto = true;
    const aimedAt = () => { run.grid.rebuild(); updateAim(run); return run.combat.progress.tracking.target; };
    expect(aimedAt()).toBe(e.id[high]);
    e.timer[low] = 0;
    expect(aimedAt()).toBe(e.id[low]);
    e.timer[low] = open;
    run.removeEnemy(high);
    expect(picks()).toEqual([low, low]);
    expect(aimedAt()).toBe(e.id[low]);
  });
});

describe('spring box', () => {
  const { up, aside, ticks } = FOES.springBox;
  it.each([[100, 500], [500, 500], [270, 120]])('jumps up and aside once at half health, on an arc, from %i,%i, and never above the field', (x, y) => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'spring-box', x, y, 1000);
    e.hp[0] = 501;
    step(run);
    expect(foes(run, 'spring-box')).toHaveLength(0);
    e.hp[0] = 500;
    step(run);
    const from = e.y[0]!, radius = radiusOf(e, 0);
    let last = Infinity;
    for (let n = 0; n < ticks; n++) {
      const before = e.y[0]!;
      step(run);
      // A step the drawing follows, each shorter than the one before.
      expect(before - e.y[0]!).toBeLessThan(20);
      expect(before - e.y[0]!).toBeLessThanOrEqual(last + 1e-9);
      expect(e.y[0]).toBeGreaterThanOrEqual(radius);
      last = before - e.y[0]!;
    }
    expect(e.y[0]).toBeCloseTo(Math.max(radius, from - up));
    expect(Math.abs(e.x[0]! - x)).toBeCloseTo(aside);
    const top = e.y[0]!;
    e.hp[0] = 1000;
    step(run);
    e.hp[0] = 100;
    for (let n = 0; n < 60; n++) step(run);
    expect(e.y[0]).toBeGreaterThan(top);
    expect(foes(run, 'spring-box')).toHaveLength(1);
  });

  it('stops in the air while frozen, but not for good', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'spring-box', 200, 600, 1000);
    e.hp[0] = 400;
    for (let n = 0; n < 5; n++) step(run);
    let landed = 0;
    for (let n = 0; n < 6000 && !landed; n++) { if (e.count) freeze(run, 0, 0, 30); step(run); landed = run.hurtBy['spring-box'] ?? 0; }
    expect(landed).toBeGreaterThan(0);
  });
});

describe('rag picker', () => {
  const { reach, share, grow, most } = FOES.ragpicker;
  it('grows a little with everything shot down near it, a limited number of times', () => {
    const run = quiet(), { enemies: e } = run.state, id = e.id[put(run, 'ragpicker', 200, 300, 1000)]!;
    const at = () => e.id.indexOf(id), size = radiusOf(e, 0);
    const kill = (x: number) => { damage(run, 0, put(run, 'scout', x, 300, 10), 1e6, false); resolveDeaths(run); };
    kill(200 + reach + 5);
    expect(e.maxHp[at()]).toBe(1000);
    e.hp[at()] = 400;
    kill(200 + reach - 5);
    expect([e.hp[at()], e.maxHp[at()]]).toEqual([expect.closeTo(400 + 1000 * share), expect.closeTo(1000 + 1000 * share)]);
    for (let n = 0; n < most + 3; n++) kill(210);
    expect(e.maxHp[at()]).toBeCloseTo(1000 * (1 + share * most));
    expect(radiusOf(e, at())).toBeCloseTo(size * (1 + grow * most));
    expect(foes(run, 'ragpicker')).toHaveLength(most);
    expect(foes(run, 'ragpicker')[0]).toMatchObject({ toX: 200, toY: 300 });
  });

  it('does not eat when it falls to the same Keg, and gets nothing from what lands', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'keg', 200, 300, 1000);
    put(run, 'ragpicker', 230, 300, 10);
    run.grid.rebuild();
    damage(run, 0, 0, 1e6, false);
    resolveDeaths(run);
    expect(e.count).toBe(0);
    expect(run.state.kills).toBe(2);
    put(run, 'ragpicker', 200, 800, 1000);
    put(run, 'scout', 200, TUNING.baseLine, 10);
    step(run);
    expect([e.count, e.timer[0]]).toEqual([1, 0]);
  });
});

describe('pinwheel', () => {
  const { count, share, up, ticks } = FOES.pinwheel, darts = kinds.get('dart')!;
  it('throws three darts up and apart when it is shot down, and they fall and pay nothing', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'pinwheel', 270, 400, 1000);
    damage(run, 0, 0, 1e6, false);
    resolveDeaths(run);
    expect(Array.from(e.kind.subarray(0, e.count))).toEqual(Array(count).fill(darts));
    expect(Array.from(e.points.subarray(0, e.count))).toEqual(Array(count).fill(0));
    expect(e.hp[0]).toBeCloseTo(1000 * share);
    for (let n = 0; n < ticks; n++) step(run);
    for (let i = 0; i < count; i++) expect(e.y[i]).toBeCloseTo(400 - up);
    expect(e.x[0]).toBeLessThan(e.x[1]!);
    expect(e.x[1]).toBeLessThan(e.x[2]!);
    for (let n = 0; n < 2000 && e.count; n++) step(run);
    const hits = run.events.flatMap(event => event.kind === 'base-hit' ? [event.x] : []);
    expect(hits.sort((a, b) => a - b)).toEqual([-1, 0, 1].map(n => expect.closeTo(270 + n * FOES.pinwheel.side)));
    expect(run.state.light).toBe(1);
  });

  it('throws nothing when it lands, stays on the field at an edge and near the top, and takes only the room there is', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'pinwheel', 270, TUNING.baseLine, 1000);
    step(run);
    expect(e.count).toBe(0);
    put(run, 'pinwheel', 10, 20, 1000);
    while (e.count < e.capacity - 1) addEnemy(run, 200, -20);
    damage(run, 0, 0, 1e6, false);
    resolveDeaths(run);
    const thrown = Array.from({ length: e.count }, (_, i) => i).filter(i => e.kind[i] === darts);
    expect(thrown).toHaveLength(2);
    for (let n = 0; n < ticks; n++) { step(run); for (const i of thrown) { expect(e.y[i]).toBeGreaterThanOrEqual(radiusOf(e, i)); expect(e.x[i]).toBeGreaterThanOrEqual(0); } }
  });
});

describe('crawler', () => {
  const { links, wide } = FOES.crawler;
  const crawl = (points = 6, elite = false, y?: number) => {
    const run = quiet();
    line(run, { tick: 0, kind: kinds.get('crawler')!, hp: 4000, x: 30, points, elite, ...(y === undefined ? {} : { y }) });
    return run;
  };
  it('is a line of links with the health and the points of one, and the elite is its head', () => {
    const { enemies: e } = crawl(12, true).state, all = Array.from({ length: links }, (_, i) => i);
    expect(e.count).toBe(links);
    expect(all.reduce((sum, i) => sum + e.points[i]!, 0)).toBe(12);
    expect(all.reduce((sum, i) => sum + e.maxHp[i]!, 0)).toBe(4000);
    expect(all.map(i => e.elite[i])).toEqual([1, 0, 0, 0]);
    expect(all.map(i => e.link[i])).toEqual([0, e.id[0], e.id[1], e.id[2]]);
  });

  it('winds down one path, every link through the same places, on the field, and lands', () => {
    const run = crawl(), { enemies: e } = run.state, places = Array.from({ length: links }, () => new Map<number, number>()), first = e.id[0]!;
    let least = Infinity, most = -Infinity;
    for (let n = 0; n < 3000 && e.count; n++) {
      step(run);
      for (let i = 0; i < e.count; i++) {
        least = Math.min(least, e.x[i]!);
        most = Math.max(most, e.x[i]!);
        const at = Math.round(e.y[i]!);
        if (at > 0 && at % 50 === 0) places[e.id[i]! - first]!.set(at, e.x[i]!);
      }
    }
    expect(e.count).toBe(0);
    expect(least).toBeGreaterThanOrEqual(ENEMIES[kinds.get('crawler')!]!.radius - 1e-6);
    expect(most - least).toBeGreaterThan(1.8 * wide);
    for (const [y, x] of places[0]!) for (const other of places) if (other.has(y)) expect(Math.abs(other.get(y)! - x)).toBeLessThan(3);
  });

  it('closes up when a link falls, and the next one is the head when the head does', () => {
    const run = crawl(6, false, 200), { enemies: e } = run.state, ids = Array.from(e.id.subarray(0, links)), at = (id: number) => e.id.indexOf(id);
    const kill = (id: number) => { damage(run, 0, at(id), 1e6, false); resolveDeaths(run); };
    kill(ids[1]!);
    expect(e.link[at(ids[2]!)]).toBe(ids[0]);
    const gap = () => e.y[at(ids[0]!)]! - e.y[at(ids[2]!)]!, wideGap = gap(), size = 2 * radiusOf(e, 0);
    for (let n = 0; n < 200; n++) step(run);
    expect(wideGap).toBeCloseTo(2 * size);
    expect(gap()).toBeLessThan(size * 1.1);
    kill(ids[0]!);
    expect([e.link[at(ids[2]!)], e.link[at(ids[3]!)]]).toEqual([0, ids[2]]);
    kill(ids[2]!);
    expect(e.link[at(ids[3]!)]).toBe(0);
    expect(run.state.light).toBeCloseTo(5);
  });

  it('goes on when the head is held back, and waits whole in the plan while the field is full', () => {
    const run = crawl(6, false, 300), { enemies: e } = run.state;
    e.y[0]! -= 250;
    const y = e.y[1]!;
    for (let n = 0; n < 60; n++) step(run);
    expect(e.y[1]).toBeGreaterThan(y);
    const full = quiet(), { enemies } = full.state;
    while (enemies.count < enemies.capacity - links + 1) addEnemy(full, 200, -20);
    full.plan.push({ tick: 0, kind: kinds.get('crawler')!, hp: 40, x: 200, points: 6, elite: false });
    spawnDue(full);
    expect([full.cursor, enemies.count]).toEqual([0, enemies.capacity - links + 1]);
    full.removeEnemy(0);
    spawnDue(full);
    expect([full.cursor, enemies.count]).toEqual([1, enemies.capacity]);
  });
});

describe('soap blower', () => {
  const { ticks, most, soak } = FOES.soapBlower;
  const blow = (run: Battle, i: number) => { run.state.enemies.timer[i] = Math.floor(run.state.enemies.timer[i]! / ticks) * ticks + ticks - 1; lather(run, i); };
  it('wraps the nearest machine without a bubble, never a boss or another blower, a fixed number of times', () => {
    const run = quiet(), { enemies: e } = run.state, blower = put(run, 'soap-blower', 200, 300);
    put(run, 'soap-blower', 205, 300);
    run.state.boss = boss(e.id[put(run, 'rivetmaw', 200, 280)]!);
    blow(run, blower);
    // Nobody there: it keeps the bubble.
    expect(foes(run, 'soap-blower')).toHaveLength(0);
    const row = Array.from({ length: most + 2 }, (_, n) => put(run, 'scout', 220 + n * 20, 300));
    for (let n = 0; n < most; n++) {
      if (n) blow(run, blower); else lather(run, blower);
      expect(row.map(i => !!e.wrap[i])).toEqual(row.map((_, k) => k <= n));
    }
    for (let n = 0; n < 3 * ticks; n++) lather(run, blower);
    expect(foes(run, 'soap-blower')).toHaveLength(most);
    expect([e.wrap[1], e.wrap[2]]).toEqual([0, 0]);
  });

  const wrapped = (hp = 1000) => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'soap-blower', 200, 300);
    put(run, 'scout', 240, 300, hp);
    blow(run, 0);
    expect(e.wrap[1]).toBe(e.id[0]);
    return run;
  };
  it('swallows one hit, however big and whatever makes it, and the next one counts', () => {
    const run = wrapped(), { enemies: e } = run.state;
    run.build.hooks.set('ambush', { copies: 1, params: { share: 0.3 }, each: [{ share: 0.3 }] });
    run.build.hooks.set('execute', { copies: 1, params: { share: 2 }, each: [{ share: 2 }] });
    damage(run, 0, 1, 1e9, false);
    expect([e.hp[1], e.wrap[1], run.deaths.count]).toEqual([1000, 0, 0]);
    run.build.hooks.clear();
    damage(run, 0, 1, 10, false);
    expect(e.hp[1]).toBe(990);
    blow(run, 0);
    damage(run, 0, 1, 500, true, undefined, true);
    expect(e.hp[1]).toBe(990);
    expect(foes(run, 'soap-blower').filter(event => event.x === event.toX)).toHaveLength(2);
  });

  it('lets flames eat through it in a while, and a flame before that does no harm', () => {
    const run = wrapped(), { enemies: e } = run.state;
    setAlight(run, 0, 1, { burnDps: 60, burnTicks: 600 });
    let n = 0;
    for (; e.wrap[1] && n < 600; n++) { expect(e.hp[1]).toBe(1000); step(run); }
    expect(n).toBeGreaterThanOrEqual(soak);
    expect(n).toBeLessThan(soak + 15);
    for (let k = 0; k < 12; k++) step(run);
    expect(e.hp[1]).toBeLessThan(1000);
    // A new bubble has its full time again.
    blow(run, 0);
    const hp = e.hp[1];
    for (let k = 0; k < soak - 7; k++) step(run);
    expect([!!e.wrap[1], e.hp[1]]).toEqual([true, hp]);
  });

  it('takes its bubbles with it, shot down or landed, and leaves those of another', () => {
    for (const lands of [true, false]) {
      const run = wrapped(), { enemies: e } = run.state, other = put(run, 'soap-blower', 400, 300), far = put(run, 'scout', 420, 300);
      blow(run, other);
      const ids = [1, far].map(i => e.id[i]!);
      if (lands) run.removeEnemy(0); else { damage(run, 0, 0, 1e6, false); resolveDeaths(run); }
      expect(ids.map(id => !!e.wrap[e.id.indexOf(id)])).toEqual([false, true]);
    }
  });

  it('holds back a Keg and what goes over the wire of Triplets', () => {
    const run = quiet(), { enemies: e } = run.state;
    trio(run, { tick: 0, kind: kinds.get('triplets')!, hp: 3000, x: 270, y: 300, points: 5, elite: false });
    e.wrap[0] = 99;
    damage(run, 0, 0, 100, false);
    expect([0, 1, 2].map(i => e.hp[i])).toEqual([1000, 1000, 1000]);
    e.wrap[1] = 99;
    damage(run, 0, 0, 100, false);
    expect([0, 1, 2].map(i => e.hp[i])).toEqual([900, 1000, 975]);
    expect(e.wrap[1]).toBe(0);
  });
});

describe('meteor', () => {
  const { from, to, grip, clear, share, side } = FOES.meteor, darts = kinds.get('dart')!, of = (id: EnemyId) => ENEMIES[kinds.get(id)!]!;
  /** Ticks until it lands. `each` is done before every one of them. */
  const falls = (id: EnemyId, each?: (run: Battle) => void) => {
    const run = quiet();
    put(run, id, 270, 0, 1e6);
    let n = 0;
    for (; n < 5000 && run.state.enemies.count; n++) { each?.(run); step(run); }
    return n;
  };

  it('starts slower than a warhead, ends faster, and is a little longer on its way', () => {
    const run = quiet(), { enemies: e } = run.state, speed = (id: EnemyId, y: number) => { const i = put(run, id, 270, y), v = fallSpeed(run, i) * TICKS_PER_SECOND; e.count--; return v; };
    expect(speed('meteor', 0)).toBeCloseTo(of('meteor').speed * from);
    expect(speed('meteor', TUNING.baseLine)).toBeCloseTo(of('meteor').speed * to);
    expect(speed('meteor', 0)).toBeLessThan(speed('warhead', 0));
    expect(speed('meteor', TUNING.baseLine)).toBeGreaterThan(speed('warhead', TUNING.baseLine));
    const ratio = falls('meteor') / falls('warhead');
    expect(ratio).toBeGreaterThan(1);
    expect(ratio).toBeLessThan(1.3);
  });

  it('is hardly held by cold: frozen all the time it still comes down, a warhead much later', () => {
    const cold = (run: Battle) => { if (run.state.enemies.count) freeze(run, 0, 0, 60); };
    expect(falls('meteor', cold)).toBeLessThan(falls('meteor') / (1 - grip) + 5);
    expect(falls('warhead', cold)).toBeGreaterThan(1.8 * falls('warhead'));
    const run = quiet();
    expect(gripOn(run, put(run, 'meteor', 270, 100))).toBeCloseTo(grip);
    expect(gripOn(run, put(run, 'warhead', 270, 100))).toBe(1);
  });

  it('breaks into two pieces that fall apart and pay nothing, but not close to the city and not when it lands', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'meteor', 270, 300, 1000);
    damage(run, 0, 0, 1e6, false);
    resolveDeaths(run);
    expect(Array.from(e.kind.subarray(0, e.count))).toEqual([darts, darts]);
    expect(Array.from(e.points.subarray(0, e.count))).toEqual([0, 0]);
    expect(Array.from(e.timer.subarray(0, e.count))).toEqual([-1, -1]);
    expect(e.hp[0]).toBeCloseTo(1000 * share);
    step(run);
    for (const i of [0, 1]) expect(e.y[i]).toBeGreaterThan(300);
    expect(run.state.light).toBe(1);
    for (let n = 0; n < 2000 && e.count; n++) step(run);
    expect(run.events.flatMap(event => event.kind === 'base-hit' ? [event.x] : []).sort((a, b) => a - b)).toEqual([expect.closeTo(270 - side), expect.closeTo(270 + side)]);
    put(run, 'meteor', 270, clear + 1, 1000);
    damage(run, 0, 0, 1e6, false);
    resolveDeaths(run);
    expect(e.count).toBe(0);
    put(run, 'meteor', 270, TUNING.baseLine, 1000);
    step(run);
    expect(e.count).toBe(0);
  });

  it('leaves as many pieces as there is room for, and both stay on the field at an edge', () => {
    const run = quiet(), { enemies: e } = run.state;
    put(run, 'meteor', 5, 200, 1000);
    while (e.count < e.capacity) addEnemy(run, 200, -20);
    damage(run, 0, 0, 1e6, false);
    resolveDeaths(run);
    const pieces = Array.from({ length: e.count }, (_, i) => i).filter(i => e.kind[i] === darts);
    expect(e.count).toBeLessThanOrEqual(e.capacity);
    expect(pieces).toHaveLength(1);
    for (const i of pieces) { expect(e.x[i]).toBeGreaterThanOrEqual(of('dart').radius); expect(e.landingX[i]).toBeGreaterThanOrEqual(FOES.margin); }
  });
});

it('plays all of them the same way twice, elites too, with every number finite and everybody landing', () => {
  const play = () => {
    const run = createBattle({ ...config, loadout: ['seeker-missiles', 'lance-laser'] }, stub), { enemies: e } = run.state;
    run.empty = true;
    run.state.hp = run.state.maxHp = 1e9;
    for (const id of ['keg', 'skipper', 'blinker', 'parasol', 'lodestone', 'carrier', 'sandbag', 'jumper-plug', 'brake-star', 'flashbulb', 'pip', 'hatch-pod', 'triplets', 'echo',
      'drummer', 'nest-egg', 'shutter', 'spring-box', 'ragpicker', 'pinwheel', 'crawler', 'soap-blower', 'meteor'] as const)
      for (let k = 0; k < 8; k++) (id === 'triplets' ? trio : id === 'crawler' ? line : (r: Battle, s: Spawn) => spawnEnemy(r, s.kind, s.hp, s.x, s.points, s.elite, s.y))(run, { tick: 0, kind: kinds.get(id)!, hp: 400, x: FOES.margin + k * 60, y: -20 - 10 * k, points: 1, elite: k === 0 });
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
