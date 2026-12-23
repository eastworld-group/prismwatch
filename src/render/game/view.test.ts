import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BossState, EnemyPool, ProjectilePool } from '../../contracts/sim';
import { ENEMIES } from '../../data/enemies';
import { TUNING } from '../../data/tuning';
import { TURRET } from '../../data/turrets';
import { Aim, AIM_LIMIT, angleTo } from './aim';
import type { Atlas } from './atlas';
import { CHUNKS, Effects, POPS, SPARKS } from './effects';
import { Enemies } from './enemies';
import { PUFFS } from './fallers';
import { AimInput, pointAt, toField } from './input';
import { DamageNumbers, numberCap } from './numbers';
import type { Layers, Painter } from './paint';
import { SCARS, Scars } from './scars';
import { Shots, SLUG } from './shots';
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
const enemyPool = (): EnemyPool => ({ ...base(), hp: f().fill(10), maxHp: f().fill(10), shield: f(), slow: f().fill(1), vx: f(), lit: new Uint8Array(8), elite: new Uint8Array(8) });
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
    enemies.draw(pool, 1, 0, 0.016, 1, 9);
    expect(seen['bodies']).toHaveLength(0);
    expect(enemies.find(9)).toMatchObject({ boss: true, x: 270, y: 210 });
  });

  it('draws a new enemy where it is, and a known one between its last two ticks', () => {
    const { layers, seen, wipe } = board(), enemies = new Enemies(atlas, layers), pool = enemyPool();
    pool.kind.fill(ENEMIES.findIndex((e) => e.id === 'scout'));
    pool.count = 1; pool.id[0] = 5; pool.x[0] = 100; pool.y[0] = 50; pool.prevX[0] = 90; pool.prevY[0] = 50;
    enemies.draw(pool, 0.5, 0, 0.016, 1);
    expect(seen['bodies']![0]).toMatchObject({ x: 100, y: 50 });
    wipe();
    enemies.draw(pool, 0.5, 0, 0.016, 1);
    expect(seen['bodies']![0]).toMatchObject({ x: 95, y: 50 });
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

describe('shots from the wall', () => {
  it('leave from their own gun, while the robot\'s slugs start at its muzzle', () => {
    const { layers, seen } = board(), shots = new Shots(atlas, layers), pool = shotPool(), { gun } = TUNING, pad = TURRET.pads[2]!;
    pool.kind.fill(SLUG); pool.count = 2; pool.id[0] = 1; pool.id[1] = 2;
    pool.x[0] = pool.prevX[0] = gun.x; pool.y[0] = pool.prevY[0] = gun.y - 5;
    pool.x[1] = pool.prevX[1] = pad.x; pool.y[1] = pool.prevY[1] = pad.y - 5;
    shots.draw(pool, 1, 0.016, vi.fn(), { x: gun.x + 30, y: gun.y });
    const [own, wall] = seen['shots']!;
    expect(own!.x).toBeGreaterThan(gun.x + 25);
    expect(wall!.x).toBe(pad.x);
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

describe('falling missiles', () => {
  const fall = (enemies: Enemies, pool: EnemyPool, frame: number) => {
    for (let i = 0; i < pool.count; i++) { pool.prevX[i] = pool.x[i]!; pool.prevY[i] = pool.y[i]!; pool.x[i]! += 2; pool.y[i] = pool.y[i]! > 840 ? 45 : pool.y[i]! + 6; }
    enemies.draw(pool, 1, frame / 60, 1 / 60, 1);
  };

  it('mark the place where they will land, on their own path, only near the end', () => {
    const { layers, seen, wipe } = board(), enemies = new Enemies(atlas, layers), pool = enemyPool();
    pool.count = 1; pool.id[0] = 3; pool.x[0] = 100; pool.y[0] = 200;
    fall(enemies, pool, 1); fall(enemies, pool, 2);
    expect(seen['foes']!.filter((q) => q.pic === 'ring')).toHaveLength(0);
    pool.x[0] = 100; pool.y[0] = 700;
    fall(enemies, pool, 3); wipe(); fall(enemies, pool, 4);
    expect(seen['foes']!.find((q) => q.pic === 'ring')!.x).toBeCloseTo(100 + (TUNING.baseLine - 700) / 3, 0);
  });

  it('never have more smoke than the budget', () => {
    const { layers, seen, wipe } = board(), enemies = new Enemies(atlas, layers), pool = enemyPool();
    pool.count = 8;
    for (let i = 0; i < 8; i++) { pool.id[i] = i + 1; pool.x[i] = 60 * i; pool.y[i] = 50 + 90 * i; }
    for (let i = 0; i < 900; i++) { wipe(); fall(enemies, pool, i); }
    expect(seen['ground']!.length).toBeGreaterThan(50);
    expect(seen['ground']!.length).toBeLessThanOrEqual(PUFFS);
  });

  it('leave a limited number of scars, and hits close together share one', () => {
    const scars = new Scars(atlas, board().layers);
    scars.hit(100, 1); scars.hit(110, 1);
    expect(scars.places).toHaveLength(1);
    for (let i = 0; i < 40; i++) scars.hit((i * 97) % 540, 0.5);
    expect(scars.places.length).toBeLessThanOrEqual(SCARS);
    scars.clear();
    expect(scars.places).toHaveLength(0);
  });
});

describe('the aim line', () => {
  it('runs from the gun through the aim point', () => {
    const { layers, seen } = board(), { gun } = TUNING, at = pointAt(0.5);
    new Aim(atlas, layers).draw({ ...at, auto: false, handUntil: 0 }, gun, false, true, false, 0, 0.016);
    const start = seen['under']!.filter((q) => q.pic === 'soft').at(-1)!;
    expect(angleTo(at.x, at.y)).toBeCloseTo(0.5, 2);
    expect((start.x - gun.x) / (gun.y - start.y)).toBeCloseTo(Math.tan(0.5), 2);
  });
});

describe('aiming', () => {
  const box = { left: 0, top: 0, width: 270, height: 480 }, degrees = (n: number) => (n * Math.PI) / 180;
  // Just enough of a page to run the listeners.
  class Stub extends EventTarget { style = {}; getBoundingClientRect() { return box; } setPointerCapture() {} }
  class Field {}
  const fire = (type: string, x = 0, y = 0, more = {}) => canvas.dispatchEvent(Object.assign(new Event(type), { clientX: x, clientY: y, pointerId: 1, button: 0, buttons: 1, pointerType: 'touch', ...more }));
  const key = (type: string, name: string) => page.dispatchEvent(Object.assign(new Event(type), { key: name }));
  let canvas: Stub, page: Stub, sent: number[], input: AimInput, gun: number, speed: number, clock: number;
  /** The same as a frame of the view: what is sent is where the gun points next. */
  const frame = (seconds = 1 / 60) => { input.flush(seconds); gun = sent.at(-1) ?? gun; };
  beforeEach(() => {
    canvas = new Stub(); page = new Stub(); sent = []; gun = 0; speed = 1; clock = 1000;
    vi.stubGlobal('window', page); vi.stubGlobal('HTMLInputElement', Field);
    vi.spyOn(performance, 'now').mockImplementation(() => clock);
    input = new AimInput(canvas as unknown as HTMLElement, { angle: () => gun, speed: () => speed, send: (x, y) => sent.push(angleTo(x, y)) });
  });
  afterEach(() => { input.destroy(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('knows the field is at the bottom of a taller screen', () => {
    const tall = { left: 0, top: 0, width: 270, height: 600 };
    expect(toField(135, 120, tall)).toEqual({ x: 270, y: 0 });
    expect(toField(135, 20, tall)).toEqual({ x: 270, y: -200 });
  });

  it('turns from where the gun is, by the slide and not by the place, and sends once a frame', () => {
    gun = degrees(-20);
    fire('pointerdown', 200, 300);
    for (let x = 200; x >= 146; x -= 6) fire('pointermove', x, 300);
    expect(sent).toHaveLength(0);
    frame(); frame();
    expect(sent).toHaveLength(1);
    expect(gun).toBeCloseTo(degrees(-20 - (54 / 270) * 150), 2);
  });

  it('ignores up and down, and follows the speed setting', () => {
    fire('pointerdown', 100, 100); fire('pointermove', 100, 300); frame();
    expect(sent).toHaveLength(0);
    speed = 2; fire('pointermove', 127, 300); frame();
    expect(gun).toBeCloseTo(degrees(30), 2);
  });

  it('stops at the limit, and comes back at once', () => {
    fire('pointerdown', 10, 100); fire('pointermove', 260, 100); frame();
    expect(gun).toBeCloseTo(AIM_LIMIT, 2);
    fire('pointermove', 233, 100); frame();
    expect(gun).toBeCloseTo(AIM_LIMIT - degrees(15), 2);
  });

  it('keeps the aim when the thumb lifts, and points at the spot of a tap', () => {
    fire('pointerdown', 100, 100); fire('pointermove', 154, 100); clock += 100; fire('pointerup', 154, 100); frame();
    expect(gun).toBeCloseTo(degrees(30), 2);
    fire('pointerdown', 40, 200); clock += 100; fire('pointerup', 42, 203); frame();
    expect(gun).toBeCloseTo(angleTo(84, 406), 2);
    fire('pointerdown', 200, 200); clock += 400; fire('pointerup', 200, 200); frame();
    expect(sent).toHaveLength(2);
  });

  it('counts the last stretch of a quick flick, which never was a move', () => {
    fire('pointerdown', 40, 200); clock += 60; fire('pointerup', 94, 200); frame();
    expect(gun).toBeCloseTo(degrees(30), 2);
  });

  it('starts the next slide from the gun after the battle was interrupted', () => {
    fire('pointerdown', 100, 100); fire('pointermove', 154, 100); frame();
    fire('pointermove', 260, 100); input.release();
    fire('pointermove', 268, 100); fire('pointerup', 268, 100); frame();
    expect(sent).toHaveLength(1);
    clock += 100;
    fire('pointerdown', 100, 100); fire('pointermove', 109, 100); frame();
    expect(gun).toBeCloseTo(degrees(35), 2);
  });

  it('ignores a second finger, and a cancelled touch is no tap', () => {
    fire('pointerdown', 100, 100); fire('pointerdown', 200, 200, { pointerId: 2 }); fire('pointermove', 260, 200, { pointerId: 2 }); fire('pointerup', 260, 200, { pointerId: 2 });
    fire('pointercancel', 100, 100); fire('pointerup', 100, 100); frame();
    expect(sent).toHaveLength(0);
  });

  it('points at the mouse without a button, and turns with the arrow keys', () => {
    fire('pointermove', 60, 100, { pointerType: 'mouse', buttons: 0 }); frame();
    expect(gun).toBeCloseTo(angleTo(120, 200), 2);
    clock += 500; gun = 0;
    key('keydown', 'ArrowRight'); for (let i = 0; i < 10; i++) { clock += 16; frame(); }
    expect(gun).toBeGreaterThan(degrees(10));
    const at = sent.length;
    key('keyup', 'ArrowRight'); frame();
    expect(sent).toHaveLength(at);
  });
});
