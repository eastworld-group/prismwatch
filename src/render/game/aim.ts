import type { AimState } from '../../contracts/sim';
import { TUNING } from '../../data/tuning';
import type { Atlas } from './atlas';
import { BLUE, clamp, ICE, type Layers, WHITE } from './paint';

const SIDES = [-1.15, 1.15] as const;
const LENGTH = 1500, STRIPS = 14;
/** The drawn muzzle lies a little beside the true line of fire. The line and the slugs join it over this distance. */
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
    const { gun, lock } = TUNING, { under } = this.layers, { solid, soft, glow } = this.atlas, turn = angleTo(aim.x, aim.y), dx = Math.sin(turn), dy = -Math.cos(turn);
    this.hold = clamp(this.hold + (locked ? dt * 8 : -dt * 5), 0, 1);
    // The robot turns the gun itself, so its line is only a hint.
    const bright = (byHand ? 1 : 0.36) * (0.8 + 0.2 * this.hold);
    // How far the muzzle lies beside the true line, to the right of it.
    const aside = (muzzle.y - gun.y) * dx - (muzzle.x - gun.x) * dy;
    // Two fans from the middle line, where the light is, to the edges, where there is none.
    for (let i = 0; i < STRIPS; i++) {
      const a = (LENGTH * i) / STRIPS, b = (LENGTH * (i + 1)) / STRIPS, alpha = bright * (0.3 + 0.14 * this.hold) * (1 - (i / STRIPS) * 0.8), oa = aside * Math.max(0, 1 - a / JOIN), ob = aside * Math.max(0, 1 - b / JOIN), ax = gun.x + dx * a - dy * oa, ay = gun.y + dy * a + dx * oa, bx = gun.x + dx * b - dy * ob, by = gun.y + dy * b + dx * ob;
      for (const side of SIDES) { const wa = a * lock.halfWidth * side, wb = b * lock.halfWidth * side; under.quad(solid, ax, ay, bx, by, bx - dy * wb, by + dx * wb, ax - dy * wa, ay + dx * wa, BLUE, alpha, 0); }
    }
    under.sprite(glow, muzzle.x, muzzle.y, 0.3, 0.3, 0, BLUE, 0.7 * bright);
    if (beam) return;
    // The gun swings out a little as it turns, so the line starts at its mouth and joins the true one a little further on.
    const from = Math.max(0, (muzzle.x - gun.x) * dx + (muzzle.y - gun.y) * dy) + JOIN, sx = gun.x + dx * from, sy = gun.y + dy * from, ex = gun.x + dx * LENGTH, ey = gun.y + dy * LENGTH;
    const mx = muzzle.x + dx * 4, my = muzzle.y + dy * 4;
    under.line(soft, mx, my, sx, sy, 5, 5, BLUE, 0.75 * bright, 0.75 * bright);
    under.line(soft, mx, my, sx, sy, 1.9, 1.9, this.hold > 0.5 ? WHITE : ICE, bright, bright);
    under.line(soft, sx, sy, ex, ey, 5, 5, BLUE, 0.75 * bright, 0.3 * bright);
    under.line(soft, sx, sy, ex, ey, 1.9, 1.9, this.hold > 0.5 ? WHITE : ICE, bright, 0.5 * bright);
    // Light runs out along it: this is the way it fires.
    for (let i = 0; i < 3; i++) { const f = (time * 0.55 + i / 3) % 1, at = from + f * 900; under.line(soft, gun.x + dx * at, gun.y + dy * at, gun.x + dx * (at + 34), gun.y + dy * (at + 34), 1, 4.5, WHITE, 0, 0.8 * (1 - f) * bright); }
  }
}
