/**
 * D and C gear only. Coordinates are Rusty's 200 × 240 before posing.
 * gun    → prop replaces popgun, (135,18)–(198,193), grip (152,170), muzzle (173,22). Keep left edge x≥143 by face.
 * pack   → back under mounts, (7,60)–(163,158). Show both ends, clear left (32,72) and right (136,45) above their feet.
 * armour → body (48,121)–(152,203). Keep detail outside r20 at (100,161), chin y≤121 and hose wrist free.
 * core   → body (72,139)–(128,184). Leave r12 at (100,161) for fire and bars.
 * helmet → underHead behind bucket, head over (59,23)–(141,75). Clear brows and eyes y≥76, right mount x≥124 above y45.
 * glove  → armBack replaces mitt (17,166)–(74,222), cuff on (46,177). Leave hose above y167 and left boot x≥63 below y202.
 *
 * Each icon is the same pieces, centred on [x,y,span,clockwiseDegrees?] with span
 * measured AFTER rotation. Use metal for the tier.
 * Armour draws before the core. The core supplies fire colours, Rusty adds the flame and bars.
 * The gun supplies muzzle light. Guns pointing up along x=173 fit the grip with rotate(8.08 173 22).
 */
import type { ItemSlot, SetId } from '../../contracts/ids';
import { INK, line, TIER_LOOK, type Energy, type Ramp } from '../kit';
import rook from './rook';
import juno from './juno';
import nix from './nix';
import hive from './hive';
import isla from './isla';
import bram from './bram';

export interface Finish {
  metal: Ramp;
  trim: (points: string, width?: number) => string;
}

interface Pieces {
  gun: { prop: string; light: Energy };
  pack: { back: string };
  armour: { body: string };
  core: { body: string; fire: Energy };
  helmet: { head: string; underHead?: string };
  glove: { armBack: string };
}
type Drawing<S extends ItemSlot> = Pieces[S] & { icon: readonly [x: number, y: number, span: number, turn?: number] };
export type Wardrobe = { [S in ItemSlot]?: Drawing<S> };
export type SetArt = { [S in ItemSlot]: (finish: Finish) => Drawing<S> };

export const sets: Readonly<Record<SetId, SetArt>> = { rook, juno, nix, hive, isla, bram };

export function finish(tier: 1 | 2): Finish {
  const { main, light, dark } = TIER_LOOK[tier];
  return {
    metal: { mid: main, hi: light, lo: dark, rim: '#fff' },
    trim: (points, width = 3) => line(points, INK, width + 2) + line(points, main, width),
  };
}
