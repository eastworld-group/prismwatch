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
const TIERS = ['', 'd', 'c', 'b', 'a', 's', 'ss', 'sss', 'legendary', 'mythic'];

/** The pictures that fit, best first: a scrap suit, then the outfit of his weapon, then the great suits of the last tiers. */
export function wishes({ robot, build, items }: Wears): string[] {
  const tier = items.gun?.tier ?? 0;
  if (!robot || tier < 2) return ['d'];
  const suits = (from: number) => TIERS.slice(1, Math.min(from, TIERS.length - 1) + 1).reverse();
  if (tier === 2) return suits(2);
  const held = build ? WEAPONS[robot]?.[build - 1] : undefined, outfit = held ? [`${robot}-${held}`, robot] : [robot];
  if (tier < 6) return [...outfit, ...suits(tier)];
  if (tier < 8) return [...suits(tier).slice(0, tier - 5), ...outfit, ...suits(5)];
  return [...(tier > 8 ? ['mythic'] : []), `legendary-${robot}`, 'legendary', 'sss', ...outfit, ...suits(6)];
}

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
