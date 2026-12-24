import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EnemyId } from '../../contracts/ids';
import { BOSSES } from '../../data/bosses';
import { ENEMIES, FOES } from '../../data/enemies';
import { STAGES } from '../../data/stages';
import { enemyPool } from '../../sim/core/pools';
import { loadBosses, loadEnemies, makeAtlas, type Atlas } from './atlas';
import type { Ctx } from './canvas';
import { bossSpecs } from './drawBosses';
import { enemySpecs, SHAPES } from './drawEnemies';
import { MACHINES } from './drawMachines';
import { Effects } from './effects';
import { Enemies } from './enemies';
import { ORIGINALS, WORLDS } from './enemyWorlds';
import { foeEffect } from './foeEffects';
import type { Layers, Painter } from './paint';
import { isLate, latePics } from './rigs';

afterEach(() => vi.unstubAllGlobals());

describe('machine atlas', () => {
  it('changes all ten outlines and keeps every rim inside its frame', () => {
    const worlds = new Set(STAGES.map(s => WORLDS[s.look]));
    expect(worlds.size).toBe(4);
    const sets = [...worlds].map(w => enemySpecs(w));
    for (const kind of SHAPES) {
      const outlines = sets.map(list => {
        const rim = list.find(s => s.name === `rim-${kind}`)!;
        const path: number[] = [];
        const point = (x: number, y: number) => {
          if (Math.abs(x) + 1.5 > rim.w / 2 || Math.abs(y) + 1.5 > rim.h / 2) throw new Error(kind);
          path.push(x, y);
        };
        rim.draw({ beginPath() {}, moveTo: point, lineTo: point, closePath() {}, stroke() {} } as unknown as Ctx, 1);
        return path.join(',');
      });
      expect(new Set(outlines).size, kind).toBe(ORIGINALS.some(id => id === kind) ? 4 : 1);
    }
  });

  it.each([1, 1.5, 2])('fits all stages at pixel ratio %s and uploads only changed art', ratio => {
    const update = vi.fn(), clear = vi.fn();
    const ctx: Ctx = new Proxy({
      measureText: () => ({ width: 48 }), clearRect: clear,
      createImageData: (w: number, h: number) => ({ data: new Uint8Array(w * h * 4) }),
    } as unknown as Ctx, { get: (target, name) => Reflect.get(target, name) ?? (() => ctx) });
    const canvas = { getContext: () => ctx, width: 0, height: 0 };
    vi.stubGlobal('document', { createElement: () => canvas });
    const scene = { textures: { create: () => ({ add() {}, source: [{ update }] }) } };
    const a = makeAtlas(scene as unknown as Parameters<typeof makeAtlas>[0], 'test', ratio);
    expect(Math.max(canvas.width, canvas.height)).toBeLessThanOrEqual(2048);
    const first = a.scout0;
    loadEnemies('ice'); loadEnemies('mirror'); loadEnemies('toxic'); loadEnemies('void'); loadEnemies('night');
    expect(a.scout0).toBe(first);
    expect(update).toHaveBeenCalledTimes(4);
    expect(clear).toHaveBeenCalledTimes(4 * ORIGINALS.length * 5);
    for (const stage of STAGES) {
      const wanted = stage.waves.flatMap(w => [w.boss, w.mini].filter(id => id !== undefined));
      loadBosses(wanted);
      const count = update.mock.calls.length;
      loadBosses(wanted);
      expect(update).toHaveBeenCalledTimes(count);
      for (const id of wanted) if (isLate(id)) expect(latePics.has(id)).toBe(true);
    }
    for (const { id } of BOSSES) loadBosses([id]);
    for (const s of bossSpecs(ratio)) expect(a[s.name], s.name).toBeDefined();
    for (const { uv } of Object.values(a)) {
      expect(Math.min(uv.u0, uv.v1)).toBeGreaterThanOrEqual(0);
      expect(Math.max(uv.u1, uv.v0)).toBeLessThanOrEqual(1);
    }
  });
});

function board(kinds: readonly EnemyId[]) {
  const atlas = new Proxy({}, { get: (_, name) => name }) as Atlas;
  const sprites = vi.fn<Painter['sprite']>();
  const painter: Painter = { sprite: sprites, line() {}, quad() {} };
  const layers = new Proxy({}, { get: () => painter }) as Layers;
  const pool = enemyPool(), enemies = new Enemies(atlas, layers), fx = new Effects(atlas, painter, painter);
  pool.count = kinds.length;
  kinds.forEach((kind, i) => {
    pool.id[i] = i + 1; pool.kind[i] = ENEMIES.findIndex(e => e.id === kind);
    pool.x[i] = pool.prevX[i] = 100 + i * 40; pool.y[i] = pool.prevY[i] = 240;
    pool.hp[i] = pool.maxHp[i] = 100;
  });
  const draw = (time: number) => {
    sprites.mockClear(); enemies.draw(pool, 1, time, 0.1, 0.3); fx.draw(0.1);
  };
  const seen = (name: string) => sprites.mock.calls.filter(([pic]) => String(pic) === name);
  const event = (foe: EnemyId, tick = 60, toX = 200, toY = 340) => foeEffect({ kind: 'foe', foe, tick, x: 100, y: 240, toX, toY, radius: 90 }, enemies, fx, atlas);
  return { draw, seen, pool, enemies, fx, event };
}

describe('new machines', () => {
  it('draws the six bodies, their damage, crests and rims at elite size', () => {
    const { draw, seen } = board(MACHINES);
    draw(0);
    for (const id of MACHINES) expect(seen(id + '0')).toHaveLength(1);
    const elite = board(MACHINES);
    elite.pool.elite.fill(1); elite.pool.hp.fill(25); elite.draw(0);
    expect(elite.seen('crest')).toHaveLength(6);
    for (const id of MACHINES) {
      expect(elite.seen('rim-' + id)).toHaveLength(1);
      expect(elite.seen(id + '2')[0]![3]).toBeGreaterThan(seen(id + '0')[0]![3]);
    }
    expect(seen('canopy')).toHaveLength(1);
    expect(seen('poleArc')).toHaveLength(1);
  });

  it('rolls with travel and stops tumbling when frozen', () => {
    const { draw, pool, enemies } = board(['skipper']);
    draw(0); pool.x[0] = 109; draw(0.1);
    const angle = enemies.find(1)!.turn;
    expect(angle).toBeGreaterThan(0);
    pool.slow[0] = 0; draw(0.2);
    expect(enemies.find(1)!.turn).toBe(angle);
  });

  it('flashes at both ends of a jump and flickers before the next one', () => {
    const { draw, seen, event, pool } = board(['blinker']);
    draw(0); event('blinker'); draw(1);
    expect(seen('ring').map(q => q.slice(1, 3))).toEqual([[100, 240], [200, 340]]);
    expect(seen('blinker0')[0]![7]).toBe(1);
    pool.timer[0] = FOES.blinker.ticks - 14; draw(1.5);
    expect(seen('blinker0')[0]![7]).toBeLessThan(1);
  });

  it('opens only the dropping carrier and shuts its doors again', () => {
    const { draw, seen, event } = board(['carrier', 'carrier']);
    const span = (i: number) => seen('bayDoor')[i + 1]![1] - seen('bayDoor')[i]![1];
    draw(0); event('carrier'); draw(1.2);
    expect(span(0)).toBeGreaterThan(span(2) * 1.9);
    draw(2.3); expect(Math.abs(span(0) - span(2))).toBeLessThan(0.1);
  });

  it('bursts a keg, collapses the dome and drops a folded umbrella', () => {
    const { draw, seen, pool, enemies, fx, event } = board(['parasol', 'keg']);
    draw(0); event('keg'); event('parasol');
    enemies.die(enemies.find(1)!, fx); pool.count = 0; draw(1);
    expect(seen('disc')).toHaveLength(1);
    expect(seen('canopy')).toHaveLength(1);
    const first = seen('parasol1')[0]!;
    draw(1.1);
    const later = seen('parasol1')[0]!;
    expect(later[2]).toBeGreaterThan(first[2]);
    expect(later[3]).toBeLessThan(first[3]);
    enemies.clear(); draw(1.2); expect(seen('parasol1')).toHaveLength(0);
  });

  it('rings a drum as far as it reaches, and marks whoever it drives on', () => {
    const { draw, seen, pool } = board(['drummer', 'scout']);
    pool.drummed[1] = 1;
    draw(0);
    const at = seen('ring').map(q => q[3] * 80);
    pool.timer[0] = FOES.drummer.beat - 1;
    draw(0.1);
    const later = seen('ring').map(q => q[3] * 80);
    expect([at.length, later.length]).toEqual([1, 1]);
    expect(later[0]).toBeGreaterThan(at[0]!);
    expect(later[0]).toBeLessThanOrEqual(FOES.drummer.radius);
  });

  it('puts a ring round a wrapped machine, and one that opens when the bubble bursts', () => {
    const { draw, seen, pool, event } = board(['scout']);
    draw(0);
    expect(seen('ring')).toHaveLength(0);
    pool.wrap[0] = 9;
    draw(0.1);
    expect(seen('ring')).toHaveLength(1);
    pool.wrap[0] = 0;
    event('soap-blower', 60, 100, 240);
    draw(0.2);
    expect(seen('ring').map(q => q.slice(1, 3))).toEqual([[100, 240]]);
    for (let n = 0; n < 6; n++) draw(0.3);
    event('soap-blower');
    draw(0.7);
    expect(seen('ring').map(q => q.slice(1, 3))).toEqual([[200, 340]]);
  });

  it('gives an egg and a rag picker the size they have now', () => {
    const { draw, pool, enemies } = board(['nest-egg', 'ragpicker']);
    draw(0);
    const [egg, picker] = [1, 2].map(id => enemies.find(id)!.size);
    pool.timer[0] = 2; pool.timer[1] = FOES.ragpicker.most;
    draw(0.1);
    expect(enemies.find(1)!.size).toBeCloseTo(egg! * FOES.nestEgg.size[2]);
    expect(enemies.find(2)!.size).toBeCloseTo(picker! * (1 + FOES.ragpicker.grow * FOES.ragpicker.most));
  });

  it('gives every machine a body and every effect of the newest eight something to show, and none too much', () => {
    for (const { id, points } of ENEMIES) {
      if (!points) continue;
      const { draw, enemies } = board([id]);
      draw(0);
      expect(enemies.find(1), id).toBeDefined();
    }
    for (const id of ['nest-egg', 'spring-box', 'ragpicker', 'pinwheel', 'soap-blower'] as const) {
      const { draw, seen, event, enemies } = board([]);
      enemies.clear(); event(id); draw(0.02); if (id === 'ragpicker') { draw(0.1); draw(0.2); }
      expect(seen('ring').length + seen('swirl').length, id).toBeGreaterThan(0);
      expect(seen('ring').length + seen('swirl').length, id).toBeLessThan(3);
    }
  });
});
