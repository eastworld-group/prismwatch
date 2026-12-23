import type { CharacterArt } from '../contracts/art';
import type { HeroRank, Outfit } from '../contracts/view';
import { SLOTS, type ItemKey, type ItemSlot, type ItemTier, type SetId } from '../contracts/ids';
import type { DrawRobot, Tier } from './kit';
import bram from './robots/bram';
import hive from './robots/hive';
import isla from './robots/isla';
import juno from './robots/juno';
import nix from './robots/nix';
import rook from './robots/rook';
import { rusty, furnace } from './robots/core';
import { finish, sets, type Wardrobe } from './items';

const heroes: Readonly<Record<SetId, DrawRobot>> = { rook, juno, bram, hive, isla, nix };

/** A robot that was built from a full set, as it stands beside Rusty. It gets grander with every rank. */
export const getHeroArt = (set: SetId, rank: HeroRank): CharacterArt => heroes[set]((rank - 1) as Tier);

/** Equal keys look equal. The partner is a drawing of its own. */
export const outfitKey = ({ items, weapons }: Outfit): string =>
  `rusty-${SLOTS.map((slot) => { const item = items[slot]; return item ? `${item.set}${item.tier}` : '0'; }).join('')}${weapons.map((w) => `-${w ?? 0}`).join('')}`;

/** Rusty wears the same pieces as the menu icons. His partner has a separate texture key. */
export function getOutfitArt(outfit: Outfit): CharacterArt {
  const id = outfitKey(outfit), { items, weapons } = outfit;
  let total = 0, lowest: ItemTier = 7;
  const worn: Wardrobe = {};
  for (const slot of SLOTS) {
    const item = items[slot];
    if (!item) continue;
    total += item.tier;
    if (item.tier < lowest) lowest = item.tier;
    const piece = sets[item.set][slot](finish(item.tier, `${id}-${slot}`));
    Object.assign(worn, { [slot]: piece });
  }
  const set = items.gun?.set;
  const full = set && lowest >= 5 && SLOTS.every((slot) => items[slot]?.set === set) ? sets[set] : undefined;
  return rusty(id, worn, weapons, total / (7 * SLOTS.length),
    full && { svg: full.wings(finish(lowest, `${id}-wings`)), motion: full.motion });
}

/** Inner SVG for a 100 × 100 box. No mounts in the backpack icon. */
export function getItemArt(item: ItemKey, id: string): string {
  const [set, slot, tier] = item.split(/[-:]/) as [SetId, ItemSlot, string];
  const piece = sets[set][slot](finish(Number(tier) as ItemTier, id));
  const [x, y, span, turn = 0] = piece.icon;
  let svg: string;
  if ('prop' in piece) svg = piece.prop;
  else if ('head' in piece) svg = (piece.underHead ?? '') + piece.head;
  else if ('armBack' in piece) svg = piece.armBack;
  else if ('fire' in piece) {
    // Foreshorten the rear pipe so the furnace stays readable at 44 px.
    const stack = piece.back ? `<g transform="translate(41 73) scale(.55)">${piece.back}</g>` : '';
    svg = stack + piece.body + furnace(piece.fire, 1);
  }
  else if ('body' in piece) svg = (piece.legs ?? '') + piece.body;
  else svg = piece.back;
  return `<g stroke-linejoin="round" transform="translate(50 50) scale(${(94 / span).toFixed(4)}) rotate(${turn}) translate(${-x} ${-y})">${svg}</g>`;
}
