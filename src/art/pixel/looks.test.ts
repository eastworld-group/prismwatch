import { describe, expect, it } from 'vitest';
import { ITEMS } from '../../data';
import { cellOf } from '../../ui/menu/sprite';
import { iconOf, lookOf, wishes, worldOf } from './looks';
import { SPRITES } from './manifest';
import type { PixelSprite, World } from './types';

const wears = (robot: string | null, build: number | null, tier: number) => ({ robot, build, items: { gun: tier ? { tier } : null } });
const have = (...names: string[]) => Object.fromEntries(names.map((n) => [n, SPRITES['rusty/d'] as PixelSprite]));

describe('the look of Rusty', () => {
  it('goes from the scrap suit over the outfit of the weapon to the great suits', () => {
    expect(wishes(wears(null, null, 0))).toEqual(['d']);
    expect(wishes(wears('rook', 0, 1))).toEqual(['d']);
    expect(wishes(wears('rook', 0, 4))[0]).toBe('rook');
    expect(wishes(wears('rook', 1, 4)).slice(0, 2)).toEqual(['rook-boulder', 'rook']);
    expect(wishes(wears('nix', 0, 8))[0]).toBe('legendary-nix');
    expect(wishes(wears('nix', 0, 9))[0]).toBe('mythic');
  });

  it('takes the nearest picture there is, and none if there is none', () => {
    expect(lookOf(wears('rook', 1, 4), have('rusty/rook', 'rusty/d'))).toBe('rusty/rook');
    expect(lookOf(wears('rook', 1, 4), have('rusty/d'))).toBe('rusty/d');
    expect(lookOf(wears('rook', 1, 4), {})).toBeNull();
  });
});

describe('item icons', () => {
  it('has a picture for every item in every tier', () => {
    expect(ITEMS.length).toBeGreaterThan(30);
    for (const { kind } of ITEMS) for (let tier = 1; tier <= 9; tier++) expect(iconOf(kind, tier), `${kind} ${tier}`).not.toBeNull();
  });
  it('looks worn, fine or grand, and falls back to the fine one', () => {
    const all = have('icon-plain/weapon-boulder', 'icon/weapon-boulder', 'icon-grand/weapon-boulder');
    expect([3, 4, 6, 7].map((tier) => iconOf('rook-1', tier, all))).toEqual(['icon-plain/weapon-boulder', 'icon/weapon-boulder', 'icon/weapon-boulder', 'icon-grand/weapon-boulder']);
    expect(iconOf('rook-1', 9, have('icon/weapon-boulder'))).toBe('icon/weapon-boulder');
    expect(iconOf('rook-core', 2, have('icon-plain/rook-core'))).toBe('icon-plain/rook-core');
  });
});

describe('worlds', () => {
  const ten = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, { image: String(i + 1) } as World]));
  it('changes after every fifth stage', () => {
    expect([1, 5, 6, 10, 11, 25, 26, 45, 46, 50].map((stage) => worldOf(stage, ten)?.image)).toEqual(['1', '1', '2', '2', '3', '5', '6', '9', '10', '10']);
  });
  it('shows the nearest one while a picture is missing', () => {
    const { 1: first, 4: fourth } = ten;
    expect(worldOf(14, { 1: first!, 4: fourth! })?.image).toBe('1');
    expect(worldOf(70, ten)?.image).toBe('10');
    expect(worldOf(1, {})).toBeNull();
  });
});

it('gives every pixel of a menu picture a whole number of screen pixels', () => {
  expect(cellOf(60, 60, 47, 47, 3)).toBe(3);
  expect(cellOf(60, 60, 47, 47, 2)).toBe(2);
  expect(cellOf(47 * 2 / 3 - 0.5, 60, 47, 47, 3)).toBe(2);
  expect(cellOf(10, 10, 47, 47, 1)).toBeLessThan(1);
});
