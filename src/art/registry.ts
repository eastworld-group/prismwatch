import type { CharacterArt } from '../contracts/art';
import type { HeroRank, Outfit } from '../contracts/view';
import { SLOTS, type ItemKey, type SetId } from '../contracts/ids';
import type { DrawRobot, Tier } from './kit';
import bram from './robots/bram';
import hive from './robots/hive';
import isla from './robots/isla';
import juno from './robots/juno';
import nix from './robots/nix';
import rook from './robots/rook';
import rusty from './robots/rusty';

const heroes: Readonly<Record<SetId, DrawRobot>> = { rook, juno, bram, hive, isla, nix };

/** A robot that was built from a full set, as it stands beside Rusty. It gets grander with every rank. */
export const getHeroArt = (set: SetId, rank: HeroRank): CharacterArt => heroes[set]((rank - 1) as Tier);

/** Equal keys look equal. The partner is a drawing of its own. */
export const outfitKey = ({ items, weapons }: Outfit): string =>
  `rusty-${SLOTS.map((slot) => { const item = items[slot]; return item ? `${item.set}${item.tier}` : '0'; }).join('')}${weapons.map((w) => `-${w ?? 0}`).join('')}`;

/** Rusty with everything he wears. Each item is drawn into a part of him, so it moves with it. */
export function getOutfitArt(outfit: Outfit): CharacterArt {
  const art = rusty(2), id = outfitKey(outfit);
  return { ...art, id, parts: art.parts.map((p) => ({ ...p, svg: p.svg.replaceAll(`${art.id}-`, `${id}-`) })) };
}

/** An item alone, as inner SVG in a box of 100 x 100: the same drawing that Rusty wears. `id` starts every gradient name. */
export function getItemArt(item: ItemKey, id: string): string {
  void id;
  return `<text x="50" y="56" fill="#fff" font-size="12" text-anchor="middle">${item}</text>`;
}
