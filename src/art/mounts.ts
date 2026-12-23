import type { Mount } from '../contracts/art';
import type { WeaponId } from '../contracts/ids';
import type { Choice } from '../contracts/view';
import { plate, STEEL } from './kit';

/** A weapon as it is carried on a shoulder or a hip. Drawn around its foot at 0 0, pointing up, in a box from -18 -60 to 18 4. `id` starts every gradient name. */
export function mountArt(weapon: WeaponId, id: string): string {
  void weapon; void id;
  return plate('-9 0 -9 -44 0 -56 9 -44 9 0', STEEL, 3);
}

/** What the robot is for: one badge for each of the six purposes, in a box from -11 -11 to 11 11. */
export function badgeArt(path: string, purpose: Choice): string {
  void path;
  return purpose ? plate('-9 -9 9 -9 9 3 0 11 -9 3', STEEL, 3) : '';
}

/** Bolts a drawing onto a robot. */
export const bolted = (m: Mount, svg: string): string => `<g transform="translate(${m.x} ${m.y})${m.turn ? ` rotate(${m.turn})` : ''}${m.scale === 1 ? '' : ` scale(${m.scale})`}">${svg}</g>`;
