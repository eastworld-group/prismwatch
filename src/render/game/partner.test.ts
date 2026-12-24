import { afterEach, expect, it, vi } from 'vitest';
import { getOutfitArt, outfitKey } from '../../art/registry';
import { previewOutfit } from './preview';
import { Helper } from './helper';
import { Robot } from './robot';
import { BattleScene, type Costume } from './scene';

// Exercise the actual serialized prepare queue without a renderer or DOM.
vi.mock('phaser', () => ({ default: { Scene: class {}, GameObjects: { Image: class {} }, BlendModes: { ADD: 1 } } }));
vi.mock('./city', () => ({ paintCity: () => ({ city: {}, lights: {} }) }));

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it('reuses partner textures across changes to Rusty and replaces them only on a new set or rank', async () => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
  const outfit = previewOutfit(new URLSearchParams('items=r3&partner=rook:2'));
  const first: Costume = { art: getOutfitArt(outfit), key: outfitKey(outfit), look: 'night', partner: outfit.partner, rusty: null, stage: null };
  const scene = new BattleScene(first, 1, { frame: () => null, ready: vi.fn(), failed: vi.fn() });
  const image = { setOrigin() { return this; }, setScale() { return this; }, setDepth() { return this; }, setBlendMode() { return this; }, setVisible() { return this; } };
  Object.assign(scene, { textures: { exists: () => true, create: () => ({ add: vi.fn() }) }, add: { image: () => image } });
  const removed: string[] = [];
  const load = vi.spyOn(Robot, 'load').mockImplementation(async (_scene, _art, key) => ({ destroy: () => removed.push(key) }) as unknown as Robot);
  const helpers = vi.spyOn(Helper, 'load').mockImplementation(async (_scene, _art, key) => ({ destroy: () => removed.push(key) }) as unknown as Helper);
  await Promise.all([scene.dress(first), scene.dress(first)]);
  expect(load).toHaveBeenCalledTimes(1);
  expect(helpers).toHaveBeenCalledTimes(1);
  const next = { ...first, key: 'other-rusty' };
  await scene.dress(next);
  expect(removed).toEqual([first.key]);
  await scene.dress({ ...next, partner: { set: 'rook', rank: 3 } });
  await scene.dress({ ...next, partner: { set: 'juno', rank: 3 } });
  await scene.dress({ ...next, partner: null });
  expect(load).toHaveBeenCalledTimes(2);
  expect(helpers).toHaveBeenCalledTimes(3);
  expect(removed).toEqual([first.key, 'partner-rook-2', 'partner-rook-3', 'partner-juno-3']);
});
