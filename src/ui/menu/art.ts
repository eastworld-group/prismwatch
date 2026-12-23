import type { Outfit, RobotId } from '../../contracts';
import { builtOutfit, getOutfitArt, getRobotArt, lookTier } from '../../art/registry';
import { sortedParts, svgDataUri, toSvg, wrapSvg } from '../../art/svg';
import { h } from '../game/dom';

const uris = new Map<string, string>();
function uri(id: RobotId, level: number, silhouette: boolean): string {
  const tier = lookTier(id, level), key = `${id}${tier}${silhouette}`;
  let found = uris.get(key);
  if (!found) uris.set(key, (found = svgDataUri(toSvg(getRobotArt(id, tier), { silhouette }))));
  return found;
}

/** A still picture. An image keeps its gradient names to itself, so many can share a page. */
export function portrait(id: RobotId, level: number, className = ''): HTMLImageElement {
  const img = h('img', `pm-portrait ${className}`);
  img.src = uri(id, level, false);
  img.alt = '';
  img.draggable = false;
  return img;
}

/** Only the outline, for what is still to come. */
export function shadowOf(id: RobotId, level = 1, className = ''): HTMLElement {
  const el = h('span', `pm-shadow ${className}`);
  el.style.setProperty('--shape', `url("${uri(id, level, true)}")`);
  el.setAttribute('aria-hidden', 'true');
  return el;
}

/** The robot without gear, carrying what its path holds by then. */
export const bare = (robot: RobotId, level: number, forks?: readonly [number, number]): Outfit => builtOutfit(robot, level, forks);

/** The robot in parts that breathe, look around and glow. The styles move them around the joints set here. */
export function living(outfit: Outfit, className = ''): HTMLElement {
  const parts = sortedParts(getOutfitArt(outfit)).map((p) => `<g data-part="${p.name}" style="transform-origin:${p.pivot.x}px ${p.pivot.y}px${p.blend === 'add' ? ';mix-blend-mode:screen' : ''}">${p.svg}</g>`);
  const el = h('span', `pm-living ${className}`);
  el.innerHTML = wrapSvg(parts.join(''));
  el.setAttribute('aria-hidden', 'true');
  return el;
}
