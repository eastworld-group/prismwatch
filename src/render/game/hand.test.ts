import type Phaser from 'phaser';
import { expect, it, vi } from 'vitest';
import { SPRITES } from '../../art/pixel/manifest';
import type { Atlas } from './atlas';
import { setSheet } from './pixels';
import { PixelRusty } from './pixelRusty';

vi.mock('./quads', () => ({ QuadLayer: class { clear() {} destroy() {} sprite() {} line() {} quad() {} } }));

const atlas = new Proxy({}, { get: (_, name) => ({ name, uv: { u0: 0, v0: 0, u1: 1, v1: 1 }, w: 10, h: 10 }) }) as Atlas;
const load = async (name: string) => {
  for (const s of [SPRITES[name]!, SPRITES[`${name}!`]!]) { setSheet(s.sheet, 1000, 1000); if (s.scarf) setSheet(s.scarf.sheet, 1000, 1000); }
  return (await PixelRusty.load({ textures: { exists: () => true } } as unknown as Phaser.Scene, name, atlas, 'atlas', () => false))!;
};
/** Seconds with an empty hand while this runs, in steps of a sixtieth. */
function bare(rusty: PixelRusty, seconds: number, each?: (frame: number) => void, heat = 0): number {
  const inside = rusty as unknown as { empty: number };
  let frames = 0;
  for (let i = 0; i < seconds * 60; i++) { each?.(i); rusty.draw(i / 60, 1 / 60, 0, heat, 'combat'); if (inside.empty > 0) frames++; }
  return frames / 60;
}

it('empties his hand only for the weapon he throws', async () => {
  const rusty = await load('rusty/nix');
  // A second weapon, a skill, a charged power and a beam leave it alone.
  expect(bare(rusty, 1.5, (i) => { if (i % 15 === 0) rusty.shoot(); if (i === 30) rusty.skill(); if (i === 60) rusty.launch(true); }, 1)).toBe(0);
  // And so the next true throw is seen.
  rusty.main(); rusty.shoot();
  expect(bare(rusty, 1)).toBeGreaterThan(0.15);
});

it('begins a new run with a full hand that can throw at once', async () => {
  const rusty = await load('rusty/nix');
  rusty.main();
  expect(bare(rusty, 0.1)).toBeGreaterThan(0);
  rusty.clear();
  expect(bare(rusty, 0.1)).toBe(0);
  rusty.clear();
  rusty.main();
  expect(bare(rusty, 0.1)).toBeGreaterThan(0);
});
