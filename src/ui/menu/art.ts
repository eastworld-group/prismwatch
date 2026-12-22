import type { CharacterArt, RobotId } from '../../contracts';
import * as registry from '../../art/registry';
import { sortedParts, svgDataUri, toSvg, wrapSvg } from '../../art/svg';
import { ROBOTS } from '../../data';
import { h } from '../game/dom';

export type Tier = 0 | 1 | 2 | 3;

/** The look changes at the levels that also improve the skill. */
export const lookLevels = (id: RobotId): readonly number[] => ROBOTS.find((r) => r.id === id)?.skill.upgrades.map((u) => u.level) ?? [];
export const tierAt = (id: RobotId, level: number): Tier => lookLevels(id).filter((l) => level >= l).length as Tier;

const { getRobotArt } = registry as { getRobotArt?: (id: RobotId, tier: Tier) => CharacterArt };
/** Until every robot is drawn, the first one stands in. */
const artOf = (id: RobotId, tier: Tier): CharacterArt => getRobotArt?.(id, tier) ?? registry.robotArt.find((a) => a.id === id) ?? registry.robotArt[0]!;

const uris = new Map<string, string>();
function uri(id: RobotId, tier: Tier, silhouette: boolean): string {
  const key = `${id}${tier}${silhouette}`;
  let found = uris.get(key);
  if (!found) uris.set(key, (found = svgDataUri(toSvg(artOf(id, tier), { silhouette }))));
  return found;
}

/** A still picture. An image keeps its gradient names to itself, so many can share a page. */
export function portrait(id: RobotId, tier: Tier, className = ''): HTMLImageElement {
  const img = h('img', `pm-portrait ${className}`);
  img.src = uri(id, tier, false);
  img.alt = '';
  img.draggable = false;
  return img;
}

/** Only the outline, for a robot not met yet. */
export function shadowOf(id: RobotId, tier: Tier = 0, className = ''): HTMLElement {
  const el = h('span', `pm-shadow ${className}`);
  el.style.setProperty('--shape', `url("${uri(id, tier, true)}")`);
  el.setAttribute('aria-hidden', 'true');
  return el;
}

/** The robot in parts that breathe, look around and glow. menu.css moves them around the joints set here. */
export function living(id: RobotId, tier: Tier, className = ''): HTMLElement {
  const parts = sortedParts(artOf(id, tier)).map((p) => `<g data-part="${p.name}" style="transform-origin:${p.pivot.x}px ${p.pivot.y}px${p.blend === 'add' ? ';mix-blend-mode:screen' : ''}">${p.svg}</g>`);
  const el = h('span', `pm-living ${className}`);
  el.innerHTML = wrapSvg(parts.join(''));
  el.setAttribute('aria-hidden', 'true');
  return el;
}
