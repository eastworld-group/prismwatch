import type { AimState } from '../../contracts/sim';
import { TUNING } from '../../data/tuning';
import type { Atlas } from './atlas';
import { grid } from './pixels';
import { BLUE, clamp, ICE, type Layers, WHITE } from './paint';

const SIDES = [-1.15, 1.15] as const;
const LENGTH = 1500, STRIPS = 14, BENT = 2;
/** How far the row of dashes runs, and the room from one to the next. */
const REACH = 760, GAP = 24;
/** The drawn muzzle lies a little beside the true line of fire. The guide and the slugs join it over this distance, in the same way. */
export const JOIN = 220;
/** The gun turns this far to each side: 80 degrees. */
export const AIM_LIMIT = (80 * Math.PI) / 180;

/** Where the gun points, in radians from straight up. Right is positive. */
export const angleTo = (x: number, y: number): number => clamp(Math.atan2(x - TUNING.gun.x, TUNING.gun.y - y), -AIM_LIMIT, AIM_LIMIT);

/** The line the main gun fires along, and round it the narrow cone in which enemies are Locked. Always there. */
export class Aim {
  /** 0 to 1: something is Locked. */
  private hold = 0;

  constructor(private readonly atlas: Atlas, private readonly layers: Layers) {}

  /** `beam`: the main gun is a steady beam, which already shows where it points. */
  draw(aim: AimState, muzzle: { readonly x: number; readonly y: number }, locked: boolean, byHand: boolean, beam: boolean, time: number, dt: number): void {
    const { gun, lock } = TUNING, { under } = this.layers, { solid, glow } = this.atlas, turn = angleTo(aim.x, aim.y), dx = Math.sin(turn), dy = -Math.cos(turn);
    this.hold = clamp(this.hold + (locked ? dt * 8 : -dt * 5), 0, 1);
    // The robot turns the gun itself, so its line is only a hint.
    const bright = (byHand ? 1 : 0.36) * (0.8 + 0.2 * this.hold);
    // Where a slug is drawn after flying this far. What the guide covers is what can be Locked.
    const off = (d: number) => Math.max(0, 1 - d / JOIN), px = (d: number) => gun.x + dx * d + (muzzle.x - gun.x) * off(d), py = (d: number) => gun.y + dy * d + (muzzle.y - gun.y) * off(d);
    // The first strips end exactly where the guide has joined the line of fire: it bends there.
    const strip = (i: number) => i <= BENT ? (JOIN * i) / BENT : JOIN + ((LENGTH - JOIN) * (i - BENT)) / (STRIPS - BENT);
    // Two fans from the middle line, where the light is, to the edges, where there is none.
    for (let i = 0; i < STRIPS; i++) {
      const a = strip(i), b = strip(i + 1), alpha = bright * (0.17 + 0.09 * this.hold) * (1 - (i / STRIPS) * 0.8), ax = px(a), ay = py(a), bx = px(b), by = py(b);
      for (const side of SIDES) { const wa = a * lock.halfWidth * side, wb = b * lock.halfWidth * side; under.quad(solid, ax, ay, bx, by, bx - dy * wb, by + dx * wb, ax - dy * wa, ay + dx * wa, BLUE, alpha, 0); }
    }
    under.sprite(glow, muzzle.x, muzzle.y, 0.3, 0.3, 0, BLUE, 0.7 * bright);
    if (beam) return;
    // One row of short dashes from his muzzle to where the gun points. They run out and fade on the way.
    const { unit } = grid;
    const run = (time * 90) % GAP, tint = this.hold > 0.5 ? WHITE : ICE;
    for (let at = 14 + run; at < REACH; at += GAP) {
      const fade = (1 - at / REACH) * Math.min(1, (at - 14) / 20 + 0.2);
      under.line(solid, px(at), py(at), px(at + unit * 5), py(at + unit * 5), unit * 1.5, unit * 1.5, tint, 0.62 * bright * fade, 0.62 * bright * fade);
    }
  }
}
