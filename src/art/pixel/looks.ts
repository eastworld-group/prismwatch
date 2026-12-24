import { SPRITES, WORLDS } from './manifest';
import type { PixelSprite, World } from './types';

/** What decides how Rusty looks. The tier runs from 1 (D) to 9 (Mythic). */
export interface Wears {
  readonly robot: string | null;
  readonly build: number | null;
  readonly items: { readonly gun: { readonly tier: number } | null };
}

/** The second and the special weapon of each set, as their pictures are called. */
const WEAPONS: Readonly<Record<string, readonly [string, string]>> = {
  rook: ['boulder', 'volcano'], juno: ['flame', 'comet'], nix: ['void', 'doom'], hive: ['lightning', 'storm'],
  isla: ['frost', 'aurora'], bram: ['hammer', 'stronghold'], cosmo: ['sonic', 'bigbang'],
};
/** The first weapon of each set. */
const FIRST: Readonly<Record<string, string>> = { rook: 'rocket', juno: 'laser', nix: 'blade', hive: 'swarm', isla: 'prism', bram: 'saw', cosmo: 'ray' };
/** From these tiers on he looks fine, and then grand. The items change at the same steps. */
const FINE = 4, GRAND = 7, MYTHIC = 9;

/** The pictures that fit, best first. He always holds the weapon he wears: plain, fine or grand. Only bare hands get the popgun suit. */
export function wishes({ robot, build, items }: Wears): string[] {
  const tier = items.gun?.tier ?? 0;
  if (!robot || !tier) return ['d'];
  const later = build ? WEAPONS[robot]?.[build - 1] : undefined, fine = later ? `${robot}-${later}` : robot;
  // Special weapons begin with the fine look. Below it they work like the first weapon, and so he holds that one.
  if (tier < FINE) return [`plain-${robot}-${later && build !== 2 ? later : FIRST[robot]}`, 'c', 'd'];
  if (tier < GRAND) return [fine, robot, 'c', 'd'];
  return [...(tier >= MYTHIC && !later ? [`mythic-${robot}`] : []), `legendary-${fine}`, fine, `legendary-${robot}`, robot, 'c', 'd'];
}

/** A Mythic weapon without a picture of its own shimmers like opal. */
export const opalOf = ({ items }: Wears, look: string | null): boolean => (items.gun?.tier ?? 0) >= MYTHIC && !!look && !look.startsWith('rusty/mythic-');

/** Looks whose weapon leaves the hand with the shot. */
export const throwsIt = (look: string): boolean => /^rusty\/(?:plain-|legendary-|mythic-)?(?:nix(?:-blade|-void)?|rook-boulder|bram(?:-saw)?)$/.test(look);

/** A hammer strikes without leaving his hand. A wind-up drawing also identifies a strike. */
export const strikes = (look: string): boolean => /^rusty\/(?:plain-|legendary-)?bram-hammer$/.test(look);

/** The left edge of the legs on drawings where a weapon hangs beside them down to the boots. */
const GRIP = new Map<PixelSprite, number>();
for (const [name, width] of Object.entries({
  bram: 26, 'legendary-bram': 28, 'mythic-bram': 28, 'plain-bram-saw': 22,
  'bram-hammer': 36, 'bram-hammer!': 34, 'plain-bram-hammer': 27, 'plain-bram-hammer!': 25,
  'legendary-bram-hammer': 35, 'legendary-bram-hammer!': 35,
  isla: 14, 'legendary-isla': 14, 'mythic-isla': 14, 'plain-isla-prism': 17,
})) {
  const sprite = SPRITES[`rusty/${name}`];
  if (sprite) GRIP.set(sprite, width);
}
export const gripOf = (sprite: PixelSprite): number => GRIP.get(sprite) ?? 0;

/** Rusty's sprite for what he wears, `rusty/…`, or null while there is no picture at all. */
export function lookOf(outfit: Wears, have: Readonly<Record<string, PixelSprite>> = SPRITES): string | null {
  const look = wishes(outfit).find((name) => `rusty/${name}` in have);
  return look ? `rusty/${look}` : null;
}

/** The picture of an item: worn metal up to B, fine up to SS, grand from SSS on. A missing one shows the fine one. `kind` is `set-place` or `set-build`. */
export function iconOf(kind: string, tier: number, have: Readonly<Record<string, PixelSprite>> = SPRITES): string | null {
  const [set = '', place = ''] = kind.split('-'), weapon = place === '0' ? FIRST[set] : WEAPONS[set]?.[Number(place) - 1], name = /^[0-2]$/.test(place) ? `weapon-${weapon}` : kind;
  const wanted = tier < 4 ? 'icon-plain' : tier < 7 ? 'icon' : 'icon-grand';
  return [`${wanted}/${name}`, `icon/${name}`].find((n) => n in have) ?? null;
}

/** Five stages share a world. One without a picture shows the nearest earlier one. */
export function worldOf(stage: number, have: Readonly<Record<number, World>> = WORLDS): World | null {
  const last = Math.max(0, ...Object.keys(have).map(Number)), wanted = Math.floor((Math.max(1, stage) - 1) / 5) + 1;
  for (let n = Math.min(wanted, last); n > 0; n--) if (have[n]) return have[n]!;
  for (let n = wanted; n <= last; n++) if (have[n]) return have[n]!;
  return null;
}
