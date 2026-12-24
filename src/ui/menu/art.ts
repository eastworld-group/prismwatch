import { MOODS, type CharacterArt, type Mood } from '../../contracts/art';
import type { GunId, HeroRank, ItemKey, ItemTier, Outfit, SetId } from '../../contracts';
import { gunParts, itemKey } from '../../data';
import { getHeroArt, getItemArt, getOutfitArt } from '../../art/registry';
import { getHelperArt } from '../../art/steam/helpers';
import { sortedParts, svgDataUri, toSvg, wrapSvg } from '../../art/svg';
import { h, pic } from '../game/dom';
import { tierName, tierOf } from './inventory';

let serial = 0;

/** Item gradients are local to a drawing, even when two copies meet in a merge. */
function itemPicture(key: ItemKey, build: Outfit['build']) {
  return pic(`<svg viewBox="0 0 100 100" focusable="false">${getItemArt(key, `item-${++serial}`, build)}</svg>`);
}

export function itemArt(key: ItemKey, build: Outfit['build'] = null): HTMLElement {
  const tier = tierOf(key);
  const el = h('span', 'pm-item', itemPicture(key, build), h('strong', 'pm-letter', tierName(tier)));
  el.dataset['tier'] = String(tier);
  return el;
}

/** The rack and boss prizes have a weapon identity but no tier of their own. */
export function gunArt(gun: GunId, tier: ItemTier): HTMLElement {
  const [set, build] = gunParts(gun);
  return h('span', 'pm-item pm-gun-art', itemPicture(itemKey(set, 'gun', tier), build));
}

const uris = new Map<string, string>();
/** These depend on the entire outfit, so keep them only for the life of the sheet. */
export function formPortrait(outfit: Outfit, silhouette: boolean): HTMLImageElement {
  const el = h('img', `pm-portrait${silhouette ? ' pm-shadow' : ''}`);
  el.src = svgDataUri(toSvg(getOutfitArt(outfit), { silhouette }));
  el.alt = '';
  el.draggable = false;
  return el;
}

function still(draw: typeof getHeroArt, kind: string, set: SetId, rank: HeroRank, silhouette: boolean): HTMLImageElement {
  const key = `${kind}-${set}-${rank}-${silhouette}`, el = h('img', `pm-portrait ${kind}${silhouette ? ' pm-shadow' : ''}`);
  if (!uris.has(key)) uris.set(key, svgDataUri(toSvg(draw(set, rank), { silhouette })));
  el.src = uris.get(key)!;
  el.alt = '';
  el.draggable = false;
  return el;
}

/** Rusty in the suit of a set. */
export const portrait = (set: SetId, rank: HeroRank, silhouette = false) => still(getHeroArt, 'pm-suit', set, rank, silhouette);
/** The small robot that flies beside him. */
export const helper = (set: SetId, rank: HeroRank, silhouette = false) => still(getHelperArt, 'pm-helper', set, rank, silhouette);

/** Move each drawing around its own joints. A second Rusty can stand in front of the first. */
export const living = (outfit: Outfit, className = '') => moving(getOutfitArt(outfit), className);

/** The helper in flight. Without a mood it looks about, blinks and smiles on its own. */
export function flying(set: SetId, rank: HeroRank, mood?: Mood): HTMLElement {
  const art = getHelperArt(set, rank), { faces } = art, el = moving(!faces ? art : { ...art, parts: art.parts.map(p => p.name !== 'head' ? p
    : { ...p, svg: MOODS.map(m => `<g data-mood="${m}">${faces[m]}</g>`).join('') }) }, 'pm-flying');
  if (mood) el.dataset.mood = mood;
  return el;
}

function moving(art: CharacterArt, className: string): HTMLElement {
  const id = `living-${++serial}`;
  const parts = sortedParts(art).map((p) => `<g data-part="${p.name}" style="transform-origin:${p.pivot.x}px ${p.pivot.y}px${p.blend === 'add' ? ';mix-blend-mode:screen' : ''}">${p.svg}</g>`);
  const el = h('span', `pm-living ${className}`);
  el.dataset.base = art.motion?.base ?? 'stand';
  el.dataset.wings = art.motion?.wings ?? 'still';
  el.style.setProperty('--weight', String(art.motion?.weight ?? 1));
  el.innerHTML = wrapSvg(parts.join('').replaceAll(`${art.id}-`, `${id}-`), Math.max(0, ...art.parts.map(p => p.bleed ?? 0)));
  el.setAttribute('aria-hidden', 'true');
  return el;
}
