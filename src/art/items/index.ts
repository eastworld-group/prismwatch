/**
 * Set files default-export a SetArt. Coordinates are Rusty's 200 × 240 before posing.
 * gun    → prop replaces popgun, (135,18)–(198,193), grip (152,170), muzzle (173,22). Keep left edge x≥143 by face.
 * pack   → back under mounts, (7,60)–(163,158). Show both ends, clear left (32,72) and right (136,45) above their feet.
 * armour → body (48,121)–(152,203), legs (60,184)–(141,233). Keep detail outside r20 at (100,161), chin y≤121 and hose wrist free.
 * core   → back stack (42,80)–(68,149) with pipe to ring, body (72,139)–(128,184). Leave r12 at (100,161) for fire and bars.
 * helmet → underHead behind bucket, head over (59,23)–(141,75). Clear brows and eyes y≥76, right mount x≥124 above y45.
 * glove  → armBack replaces mitt (17,166)–(74,222), cuff on (46,177). Leave hose above y167 and left boot x≥63 below y202.
 *
 * Each icon is the same pieces, centred on [x,y,span,clockwiseDegrees?] with span
 * measured AFTER rotation. Use metal for the tier and trim(points,width) for SS glow / SSS spectrum.
 * Armour draws before the core. The core supplies fire colours, Rusty adds the flame and bars.
 * In core icons only, the stack (back) sits behind the ring at translate(41 73) scale(.55).
 * The gun supplies muzzle light. Guns pointing up along x=173 fit the grip with rotate(8.08 173 22).
 * wings draws behind a matching full set at S+, up to 30 units outside the canvas.
 * Import types only from here. A new set replaces its stand-in file with no registry edits.
 */
import type { Motion } from '../../contracts/art';
import type { ItemSlot, ItemTier, SetId } from '../../contracts/ids';
import { INK, line, nums, TIER_LOOK, type Energy, type Ramp } from '../kit';
import rook from './rook';
import juno from './juno';
import nix from './nix';
import hive from './hive';
import isla from './isla';
import bram from './bram';

export interface Finish {
  tier: ItemTier;
  built: boolean; // B+
  grand: boolean; // S+
  metal: Ramp;
  id: string; // prefix any custom gradient ids with this
  trim: (points: string, width?: number) => string;
}

interface Pieces {
  gun: { prop: string; light: Energy };
  pack: { back: string };
  armour: { body: string; legs?: string };
  core: { body: string; back?: string; fire: Energy };
  helmet: { head: string; underHead?: string };
  glove: { armBack: string };
}
type Drawing<S extends ItemSlot> = Pieces[S] & { icon: readonly [x: number, y: number, span: number, turn?: number] };
export type Wardrobe = { [S in ItemSlot]?: Drawing<S> };
export type SetArt = { [S in ItemSlot]: (finish: Finish) => Drawing<S> } & {
  wings: (finish: Finish) => string;
  motion: Motion['wings'];
};

export const sets: Readonly<Record<SetId, SetArt>> = { rook, juno, nix, hive, isla, bram };

export function finish(tier: ItemTier, id: string): Finish {
  const { main, light, dark, glow } = TIER_LOOK[tier];
  let count = 0;
  function trim(points: string, width = 3): string {
    const edge = line(points, INK, width + 2);
    if (tier < 6) return edge + line(points, main, width);
    const shine = `<g stroke-opacity=".22">${line(points, glow, width + 8)}</g><g stroke-opacity=".5">${line(points, glow, width + 4)}</g>`;
    if (tier === 6) return edge + shine + line(points, light, width) + line(points, '#fffab0', width * 0.4);
    const key = `${id}-rgb${count++}`;
    // Use user space so perfectly horizontal and vertical strokes also have a gradient.
    const path = nums(points.split('|')[0]!);
    const [x, y] = path, [endX, endY] = path.slice(-2);
    return `<defs><linearGradient id="${key}" gradientUnits="userSpaceOnUse" x1="${x}" y1="${y}" x2="${endX}" y2="${endY}" spreadMethod="reflect"><stop stop-color="#ff509e"/><stop offset=".32" stop-color="#ffda39"/><stop offset=".65" stop-color="#39ffde"/><stop offset="1" stop-color="#9771ff"/></linearGradient></defs>`
      + edge + shine + line(points, `url(#${key})`, width + 1);
  }
  return { tier, built: tier >= 3, grand: tier >= 5, id, metal: { mid: main, hi: light, lo: dark, rim: '#fff' }, trim };
}
