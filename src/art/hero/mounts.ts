import type { WeaponId } from '../../contracts/ids';
import { WEAPONS } from '../../data/weapons';
import { mountArt } from '../mounts';
import { at, box, e, finish, ink, l, light, p, snow } from './materials';

// In filling order. Place (30,54) of the texture at the spot, then turn it.
// Reserve occupied bottle positions before adding pickups to the other rails.
export const MOUNT_SPOTS = [
  { x: 38, y: 47, turn: -9 }, { x: 59, y: 49, turn: 5 },
  { x: 74, y: 69, turn: -17 }, { x: 125, y: 65, turn: 19 },
  { x: 80, y: 125, turn: -28 }, { x: 118, y: 120, turn: 26 },
] as const;

const paints = { red: 'juno', green: 'bram', blue: 'isla' };
type Rank = 1 | 2 | 3 | 4 | 5;

export function getMountArt(weapon: WeaponId, rank: Rank): { svg: string; box: 60; } {
  const id = 'mount-' + weapon + '-' + rank;
  const paint = paints[WEAPONS.find(w => w.id === weapon)!.colour];
  const rim = rank >= 4 ? 'gold' : 'chrome';
  const head = mountArt(weapon, id);
  // A smaller, canted second head on a shared cross shaft. Let the two
  // outlines separate above the casing, even on the broad missile rack.
  const twin = rank >= 2 ? box(rim, -20, -13, 36, 7, 2) +
    at(-12, -7, head, -12, .56, .63) : '';
  const housing = rank >= 3 ?
    p(rim, 'M-22 -18L-16 -25H16L22 -18 18 -4H-18Z') +
    box(paint + 'Y', -18, -21, 36, 14, 3) +
    e(ink, 0, -14, 9) + e(rank === 5 ? 'amber' : 'chromeB', 0, -14, 7) +
    l(ink, 2.5, 'M-2 -11L4 -18') : '';
  const brass = rank >= 4 ?
    p('brass', 'M-24 -31L-17 -24 -12 -6H-22Z M24 -31L17 -24 12 -6H22Z') +
    box('gold', -17, -6, 34, 6, 2) : '';
  const heat = rank === 5 ? e('halo', 8, -46, 21, 19, .65) +
    p(light, 'M-25 -14L-28 -39 -20 -28 -20 -18Z M25 -14L28 -39 20 -28 20 -18Z') +
    p(snow, 'M4 -54L13 -56 15 -65 17 -56 26 -54 17 -52 15 -44 13 -52Z') : '';
  const device = twin + at(rank > 1 ? 6 : 0, 0, head, 0, rank >= 4 ? 1.22 : 1, rank >= 4 ? 1 : .89) +
    housing + brass + heat + box(rim, -13, -4, 26, 7, 2);
  return { svg: finish(id, at(30, 54, device, 0, .8)), box: 60 };
}
