import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BossState, EnemyPool, ProjectilePool } from '../../contracts/sim';
import { TUNING } from '../../data/tuning';
import type { Atlas } from './atlas';
import { CHUNKS, Effects, POPS, SPARKS } from './effects';
import { Enemies, type EnemyView } from './enemies';
import { AIM_FLOOR, AimInput, toField } from './input';
import { DamageNumbers, numberCap } from './numbers';
import type { Layers, Painter } from './paint';
import { Shots } from './shots';
import { Lettering } from './text';
import { Warnings } from './warnings';

const atlas = new Proxy({}, { get: (_, name) => ({ name, uv: { u0: 0, v0: 0, u1: 1, v1: 1 }, w: 10, h: 10 }) }) as Atlas;
interface Seen { pic: string; x: number; y: number }
function board() {
  const seen: Record<string, Seen[]> = {};
  const painter = (name: string): Painter => {
    const list: Seen[] = (seen[name] = []);
    const add = (pic: unknown, x: number, y: number) => list.push({ pic: (pic as { name: string }).name, x, y });
    return { sprite: add, line: add, quad: add };
  };
  const names = ['ground', 'under', 'bodies', 'trails', 'shots', 'fx', 'foeLight', 'foes', 'marks', 'screen', 'warn'] as const;
  const layers = Object.fromEntries(names.map((n) => [n, painter(n)])) as unknown as Layers;
  return { layers, seen, wipe: () => { for (const list of Object.values(seen)) list.length = 0; } };
}
const f = () => new Float64Array(8);
const base = () => ({ count: 0, capacity: 8, id: new Uint32Array(8), kind: new Uint16Array(8), x: f(), y: f(), prevX: f(), prevY: f() });
const enemyPool = (): EnemyPool => ({ ...base(), hp: f().fill(10), maxHp: f().fill(10), shield: f(), slow: f().fill(1), lit: new Uint8Array(8), elite: new Uint8Array(8) });
const shotPool = (): ProjectilePool => ({ ...base(), vx: f(), vy: f().fill(-5), target: new Uint32Array(8), damage: f() });

describe('boss warnings', () => {
  const warned = (lit: number): BossState => ({ boss: 'rivetmaw', id: 1, second: false, stunned: 0, attack: { id: 'cannon', warnTicks: 120, tick: 60, marks: [{ x: 120, y: 260, radius: 36, need: 30, lit }, { x: 420, y: 260, radius: 36, need: 30, lit: 30 }] } });

  it('are drawn on the top layer only, and leave their places behind for the blow', () => {
    const { layers, seen } = board(), effects = new Effects(atlas, layers.fx, layers.bodies), warnings = new Warnings(atlas, layers, effects, new Lettering(atlas));
    warnings.draw(warned(10), 270, 210, 92, 5, 0, 1, 0.016);
    expect(seen['warn']!.length).toBeGreaterThan(0);
    for (const [name, list] of Object.entries(seen)) if (name !== 'warn') expect(list, name).toHaveLength(0);
    expect(seen['warn']!.filter((q) => q.pic === 'tick').map((q) => q.x)).toEqual([425]);
    expect(warnings.places().map((m) => m.x)).toEqual([125, 425]);
    warnings.draw(null, 270, 210, 92, 0, 0, 1, 0.016);
    expect(warnings.centre()).toBeNull();
  });
});

describe('entities are followed by id', () => {
  it('leaves the boss to its own painter, but still knows where it is', () => {
    const { layers, seen } = board(), enemies = new Enemies(atlas, layers), pool = enemyPool();
    pool.count = 1; pool.id[0] = 9; pool.x[0] = 270; pool.y[0] = 210;
    enemies.draw(pool, 1, 0, 0.016, vi.fn(), 1, 9);
    expect(seen['bodies']).toHaveLength(0);
    expect(enemies.find(9)).toMatchObject({ boss: true, x: 270, y: 210 });
  });

  it('draws a new enemy where it is, and a known one between its last two ticks', () => {
    const { layers, seen, wipe } = board(), enemies = new Enemies(atlas, layers), pool = enemyPool(), gone = vi.fn();
    pool.count = 1; pool.id[0] = 5; pool.x[0] = 100; pool.y[0] = 50; pool.prevX[0] = 90; pool.prevY[0] = 50;
    enemies.draw(pool, 0.5, 0, 0.016, gone, 1);
    expect(seen['bodies']![0]).toMatchObject({ x: 100, y: 50 });
    wipe();
    enemies.draw(pool, 0.5, 0, 0.016, gone, 1);
    expect(seen['bodies']![0]).toMatchObject({ x: 95, y: 50 });
  });

  it('reports an enemy that left without dying, and not one that died', () => {
    const { layers } = board(), enemies = new Enemies(atlas, layers), pool = enemyPool(), gone = vi.fn<(v: EnemyView) => void>();
    pool.count = 2; pool.id[0] = 1; pool.id[1] = 2; pool.y[0] = 845;
    enemies.draw(pool, 1, 0, 0.016, gone, 1);
    enemies.find(2)!.dead = true;
    pool.count = 0;
    enemies.draw(pool, 1, 0, 0.016, gone, 1);
    expect(gone.mock.calls.map(([v]) => v.id)).toEqual([1]);
    expect(enemies.find(1)).toBeUndefined();
  });

  it('keeps a trail with its missile when the slots are swapped', () => {
    const { layers, seen, wipe } = board(), shots = new Shots(atlas, layers), pool = shotPool(), launched = vi.fn();
    pool.count = 2; pool.id[0] = 11; pool.id[1] = 12; pool.x[0] = 100; pool.x[1] = 400; pool.y[0] = pool.y[1] = 700;
    const fly = () => { for (let i = 0; i < pool.count; i++) { pool.prevX[i] = pool.x[i]!; pool.prevY[i] = pool.y[i]!; pool.y[i]! -= 12; } wipe(); shots.draw(pool, 1, 0.016, launched); };
    for (let i = 0; i < 6; i++) fly();
    // Missile 11 lands. Missile 12 moves into its slot.
    pool.count = 1; pool.id[0] = 12; pool.x[0] = pool.x[1]!; pool.y[0] = pool.y[1]!;
    fly();
    const trail = seen['trails']!.filter((q) => q.pic === 'soft');
    // The old trail glows on where it was, and no piece crosses from one missile to the other.
    expect(trail.every((q) => Math.abs(q.x - 100) < 10 || Math.abs(q.x - 400) < 10)).toBe(true);
    expect(trail.some((q) => Math.abs(q.x - 100) < 10)).toBe(true);
    for (let i = 0; i < 20; i++) fly();
    expect(seen['trails']!.some((q) => Math.abs(q.x - 100) < 10)).toBe(false);
    expect(launched).toHaveBeenCalledTimes(2);
    expect(shots.tracked).toBe(1);
  });
});

describe('damage numbers', () => {
  const live = (n: DamageNumbers) => n.slots.filter((s) => s.live);

  it('adds up hits on one enemy for a moment, then starts a new number', () => {
    const n = new DamageNumbers(atlas, board().layers.marks);
    n.hit(1, 0, 0, 5, false, false, 1); n.hit(1, 0, 0, 6, true, false, 1); n.hit(2, 0, 0, 1, false, false, 1);
    expect(live(n).map((s) => s.amount)).toEqual([11, 1]);
    expect(live(n)[0]!.focused).toBe(true);
    n.draw(0.2);
    n.hit(1, 0, 0, 7, false, false, 1);
    expect(live(n).map((s) => s.amount)).toEqual([11, 1, 7]);
  });

  it('never shows more than the cap, and fewer at x4', () => {
    const n = new DamageNumbers(atlas, board().layers.marks);
    for (let i = 0; i < 300; i++) n.hit(i, 0, 0, 5, false, false, 4);
    expect(live(n).length).toBe(numberCap(4));
    expect(numberCap(4)).toBeLessThan(numberCap(1));
    n.draw(1);
    expect(live(n).length).toBe(0);
  });
});

describe('effects', () => {
  it('stay within their fixed pools however much explodes', () => {
    const { layers, seen } = board(), effects = new Effects(atlas, layers.fx, layers.bodies);
    effects.beginFrame(1);
    for (let i = 0; i < 500; i++) { effects.death(100, 100, 40, true, atlas.hulk0, 1, 0, 1); effects.splash(1, 1, 50, 1); effects.hit(1, 1, 1, true); }
    effects.draw(0.016);
    expect(seen['fx']!.length + seen['bodies']!.length).toBeLessThanOrEqual(SPARKS + CHUNKS + POPS);
  });
});

describe('aiming', () => {
  const box = { left: 10, top: 20, width: 270, height: 480 };
  // Just enough of a page to run the listeners.
  class Stub extends EventTarget { style = {}; hidden = false; getBoundingClientRect() { return box; } setPointerCapture() {} }
  const fire = (to: EventTarget, type: string, x = 0, y = 0, pointerId = 1) => to.dispatchEvent(Object.assign(new Event(type), { clientX: x, clientY: y, pointerId, button: 0 }));
  let canvas: Stub, page: Stub, sent: [string, number, number][], input: AimInput;
  beforeEach(() => {
    canvas = new Stub(); page = new Stub(); sent = [];
    vi.stubGlobal('document', page); vi.stubGlobal('window', new Stub());
    input = new AimInput(canvas as unknown as HTMLElement, (...a) => sent.push(a));
  });
  afterEach(() => { input.destroy(); vi.unstubAllGlobals(); });

  it('gives whole field units, never closer than 60 above the gun', () => {
    expect(toField(145.3, 260.2, box)).toEqual({ x: 271, y: 480 });
    expect(toField(145, 499, box).y).toBe(AIM_FLOOR);
    expect(AIM_FLOOR).toBe(TUNING.gun.y - 60);
  });

  it('keeps the field at the bottom of a taller screen, and aims past the top along the same line', () => {
    const tall = { left: 0, top: 0, width: 270, height: 600 };
    expect(toField(135, 120, tall)).toEqual({ x: 270, y: 0 });
    expect(toField(135, 360, tall)).toEqual({ x: 270, y: 480 });
    const { x, y } = toField(40, 20, tall), { gun } = TUNING;
    // The finger is at (80, -200) in field units.
    expect(y).toBe(0);
    expect((x - gun.x) / gun.y).toBeCloseTo((80 - gun.x) / (gun.y + 200), 2);
  });

  it('sends one start, the latest move of each frame, and one end', () => {
    fire(canvas, 'pointerdown', 100, 100);
    fire(canvas, 'pointermove', 110, 100); fire(canvas, 'pointermove', 120, 100);
    input.flush(); input.flush();
    fire(canvas, 'pointerup', 120, 100); fire(canvas, 'lostpointercapture', 120, 100);
    expect(sent).toEqual([['start', 180, 160], ['move', 220, 160], ['end', 220, 160]]);
  });

  it('ends once when cancelled, when the finger leaves, and when the tab is hidden', () => {
    const ends = () => sent.filter(([k]) => k === 'end').length;
    fire(canvas, 'pointerdown', 100, 100); fire(canvas, 'pointercancel'); fire(canvas, 'pointerup');
    expect(ends()).toBe(1);
    fire(canvas, 'pointerdown', 100, 100); fire(canvas, 'pointermove', 5, 100); fire(canvas, 'pointermove', 100, 100); fire(canvas, 'pointerup', 100, 100);
    expect(ends()).toBe(2);
    fire(canvas, 'pointerdown', 100, 100); page.hidden = true; fire(page, 'visibilitychange'); fire(canvas, 'pointerup');
    expect(ends()).toBe(3);
    expect(sent.at(-1)).toEqual(['end', 180, 160]);
  });

  it('ignores a second finger', () => {
    fire(canvas, 'pointerdown', 100, 100); fire(canvas, 'pointerdown', 200, 200, 2); fire(canvas, 'pointermove', 210, 200, 2); fire(canvas, 'pointerup', 210, 200, 2);
    input.flush();
    expect(sent).toEqual([['start', 180, 160]]);
  });
});
