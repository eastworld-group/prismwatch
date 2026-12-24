import type Phaser from 'phaser';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { getOutfitArt, outfitKey } from '../../art/registry';
import { STAGES } from '../../data/stages';
import { bossSheets, grid, hasSheet, keepBosses, loadSheet, setSheet } from './pixels';
import { PixelRusty } from './pixelRusty';
import { previewOutfit } from './preview';
import { Robot } from './robot';
import { BattleScene, type Costume } from './scene';

vi.mock('phaser', () => ({ default: { Scene: class {}, GameObjects: { Image: class {} }, BlendModes: { ADD: 1 } } }));
vi.mock('./city', () => ({ paintCity: () => ({ city: {}, lights: {} }) }));
vi.mock('../artTextures', () => ({ registerCanvas: (scene: { textures: { addImage(key: string): void } }, key: string) => { scene.textures.addImage(key); } }));
vi.mock('./quads', () => ({ QuadLayer: class { clear() {} destroy() {} sprite() {} line() {} quad() {} } }));

/** Pictures that come only when the test says so. */
const waiting = new Map<string, { come: () => void; fail: () => void }>();
let quick: (url: string) => boolean = () => true;
class Picture {
  src = ''; width = 1000; height = 1000;
  decode(): Promise<void> {
    return new Promise((come, no) => { if (quick(this.src)) come(); else waiting.set(/([\w-]+)\.\w+(?:\?.*)?$/.exec(this.src)![1]!, { come, fail: () => no(new Error('gone')) }); });
  }
}
beforeEach(() => {
  waiting.clear(); quick = () => true;
  vi.stubGlobal('Image', Picture);
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }), setTimeout: (run: () => void, ms: number) => setTimeout(run, ms), clearTimeout: (t: number) => clearTimeout(t) });
  vi.useFakeTimers();
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function stage() {
  const textures = new Set<string>(), shown = new Set<string>();
  const image = (_x: number, _y: number, key: string) => {
    shown.add(key);
    const it = { width: 1080, height: 1920, destroy: () => { shown.delete(key); } };
    return new Proxy(it, { get: (t, name) => name in t ? t[name as keyof typeof t] : name === 'then' ? undefined : function (this: unknown) { return this; } });
  };
  return {
    textures, shown,
    parts: {
      sys: { isActive: () => true, isVisible: () => true }, add: { image },
      textures: { exists: (key: string) => textures.has(key), addImage: (key: string) => { textures.add(key); return { setFilter() {} }; }, remove: (key: string) => { textures.delete(key); } },
    },
  };
}
function battle() {
  const outfit = previewOutfit(new URLSearchParams('items=r3')), it = stage();
  const costume = (at: number | null, rusty: string | null = null): Costume => ({ art: getOutfitArt(outfit), key: outfitKey(outfit), look: 'night', partner: null, rusty, stage: at });
  const scene = new BattleScene(costume(null), 1, { frame: () => null, ready: vi.fn(), failed: vi.fn() });
  Object.assign(scene, it.parts);
  const older = vi.spyOn(Robot, 'load').mockImplementation(async () => ({ destroy() {} }) as unknown as Robot);
  return { ...it, scene, costume, older };
}
const skies = (shown: Set<string>) => [...shown].filter((key) => /^(?:world|city)-/.test(key));

it('opens the battle in the painted city when the world hangs, and changes to it when it comes', async () => {
  const { scene, costume, shown, textures } = battle();
  quick = (url) => !url.includes('worlds');
  let open = false;
  const going = scene.dress(costume(6)).then(() => { open = true; });
  await vi.advanceTimersByTimeAsync(1000);
  expect(open).toBe(false);
  await vi.advanceTimersByTimeAsync(500);
  await going;
  expect(skies(shown)).toEqual(['city-night']);
  waiting.get('02-town')!.come();
  await vi.advanceTimersByTimeAsync(1);
  expect(skies(shown)).toEqual(['world-02-town']);
  expect([...textures].filter((key) => /^(?:city|lights)-/.test(key))).toEqual([]);
});

it('never hangs up the world of another stage', async () => {
  const { scene, costume, shown, textures } = battle();
  await scene.dress(costume(1));
  expect(skies(shown)).toEqual(['world-01-slums']);
  quick = (url) => !url.includes('worlds');
  const third = scene.dress(costume(11));
  await vi.advanceTimersByTimeAsync(1);
  waiting.get('03-highcity')!.fail();
  await third;
  // The look is the same as before, and still there is a city.
  expect(skies(shown)).toEqual(['city-night']);
  const fourth = scene.dress(costume(16));
  await vi.advanceTimersByTimeAsync(1300);
  await fourth;
  const fifth = scene.dress(costume(21));
  await vi.advanceTimersByTimeAsync(1);
  waiting.get('04-above')!.come();
  await vi.advanceTimersByTimeAsync(1300);
  await fifth;
  expect(skies(shown)).toEqual(['city-night']);
  waiting.get('05-clouds')!.come();
  await vi.advanceTimersByTimeAsync(1);
  expect(skies(shown)).toEqual(['world-05-clouds']);
  expect([...textures].filter((key) => key.startsWith('world-'))).toEqual(['world-05-clouds']);
});

it('sends the older Rusty when his sheet hangs, and the right one when it comes', async () => {
  const { scene, costume, older } = battle();
  const fine = vi.spyOn(PixelRusty, 'load').mockImplementation(async (on, name) => await loadSheet(on, 'rusty') ? { name, destroy() {} } as unknown as PixelRusty : null);
  quick = (url) => !/rusty|menu/.test(url);
  const going = scene.dress(costume(null, 'rusty/d'));
  await vi.advanceTimersByTimeAsync(4100);
  await going;
  expect(older).toHaveBeenCalledTimes(1);
  // Nobody waits for it again.
  const second = scene.dress(costume(null, 'rusty/d'));
  await vi.advanceTimersByTimeAsync(20);
  await second;
  expect(older).toHaveBeenCalledTimes(1);
  fine.mockClear();
  for (const { come } of waiting.values()) come();
  await vi.advanceTimersByTimeAsync(10);
  expect(fine).toHaveBeenCalledTimes(1);
  expect(await fine.mock.results[0]!.value).not.toBeNull();
});

it('keeps only the sheets of the bosses of this stage', async () => {
  const { textures, parts } = stage(), scene = parts as unknown as Phaser.Scene;
  const of = (id: number) => STAGES.find((s) => s.id === id)!.waves.flatMap((w) => [w.boss, w.mini].filter((b) => b !== undefined));
  const load = (ids: readonly string[]) => Promise.all([...bossSheets(ids)].map((sheet) => loadSheet(scene, sheet)));
  const here = () => [...textures].filter((key) => key.startsWith('px-boss')).map((key) => key.slice(3)).sort();
  expect(grid.unit).toBeGreaterThan(0);
  setSheet('battle', 10, 10);
  for (const id of STAGES.map((s) => s.id)) {
    keepBosses(scene, of(id));
    await load(of(id));
    expect(here(), `stage ${id}`).toEqual([...bossSheets(of(id))].sort());
    expect(here().length, `stage ${id}`).toBeGreaterThan(0);
  }
  expect(hasSheet('battle')).toBe(true);
  // One that is still on its way when its boss is gone does not stay either.
  keepBosses(scene, []);
  expect(here()).toEqual([]);
  quick = () => false;
  keepBosses(scene, of(1));
  const late = load(of(1));
  await vi.advanceTimersByTimeAsync(1);
  keepBosses(scene, []);
  for (const { come } of waiting.values()) come();
  await late;
  expect(here()).toEqual([]);
  expect([...bossSheets(of(1))].some(hasSheet)).toBe(false);
});
