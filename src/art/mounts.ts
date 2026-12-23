import type { Mount } from '../contracts/art';
import type { WeaponId } from '../contracts/ids';
import type { Choice } from '../contracts/view';
import { BONE, disc, flat, flats, INK, line, mass, plate, STEEL, type Energy, type Ramp } from './kit';

/** The three weapon colours as light, and as lit metal. */
const RED: Energy = { deep: '#8f2a26', main: '#ff5a47', core: '#ffe2d2' };
const GREEN: Energy = { deep: '#1f6a41', main: '#6fe08a', core: '#eafff0' };
const BLUE: Energy = { deep: '#1f5590', main: '#5ab8ff', core: '#e6f7ff' };
const RED_TIP: Ramp = { lo: '#a8322c', mid: '#ff5a47', hi: '#ff8468', rim: '#ffd0b8' };
const GREEN_TIP: Ramp = { lo: '#2c8a52', mid: '#6fe08a', hi: '#a3f0b2', rim: '#eafff0' };
const ICE: Ramp = { lo: '#2f7fc4', mid: '#5ab8ff', hi: '#a8dcff', rim: '#ffffff' };
/** Lighter than a robot's steel, so a thin tool still shows against the night. */
const TOOL: Ramp = { lo: '#4b6a78', mid: '#7f9ea9', hi: '#a9c3c9', rim: '#e2f1f0' };

const FOOT = plate('-8 -8 8 -8 11 3 -11 3', STEEL, 2.5);
const lamp = (x: number, y: number, r: number, e: Energy) => disc(x, y, r, e.main, e.deep, 2.5) + disc(x - r * 0.25, y - r * 0.3, r * 0.38, e.core);
/** A stroke with a dark edge. */
const rod = (points: string, fill: string, width: number) => line(points, INK, width + 3) + line(points, fill, width);
/** A corner of a star or a saw at every step of a turn: `radii` one after the other. */
const wheel = (x: number, y: number, count: number, radii: readonly (readonly [radius: number, turn: number])[]) =>
  Array.from({ length: count }, (_, i) => radii.map(([r, turn]) => { const a = ((i + turn) / count) * Math.PI * 2; return `${(x + Math.sin(a) * r).toFixed(1)} ${(y - Math.cos(a) * r).toFixed(1)}`; }).join(' ')).join(' ');
/** A small missile, its nose at the point. */
const small = (x: number, y: number) => mass(`${x - 5} ${y + 34} ${x - 5} ${y + 11} ${x + 5} ${y + 11} ${x + 5} ${y + 34}`, INK, BONE.mid) + flat(`${x + 1} ${y + 34} ${x + 1} ${y + 12} ${x + 4} ${y + 12} ${x + 4} ${y + 34}`, BONE.lo) + plate(`${x - 5.5} ${y + 14} ${x} ${y} ${x + 5.5} ${y + 14}`, GREEN_TIP, 2);

const MOUNTED: Readonly<Record<WeaponId, () => string>> = {
  popgun: () => FOOT + plate('-5 -6 -5 -46 5 -46 5 -6', STEEL, 2.5) + plate('-8 -44 -8 -54 8 -54 8 -44', BONE, 2.5) + flat('-3 -58 3 -58 3 -54 -3 -54', GREEN.main),
  // Three noses over a low box.
  'seeker-missiles': () => FOOT + small(-12, -50) + small(12, -50) + small(0, -60)
    + plate('-18 -26 18 -26 15 -6 -15 -6', TOOL, 4) + flat('-13 -19 13 -19 12 -11 -12 -11', INK) + flats('-10 -17 -5 -17 -5 -13 -10 -13|-2.5 -17 2.5 -17 2.5 -13 -2.5 -13|5 -17 10 -17 10 -13 5 -13', GREEN.main),
  // One fat rocket on a rail.
  'siege-rocket': () => plate('12 3 12 -44 17 -44 17 3', STEEL, 1.5) + rod('2 -34 15 -34|2 -14 15 -14', STEEL.rim, 2) + plate('-3 -26 -18 -12 -18 -1 -3 -7 12 -1 12 -12', TOOL, 3)
    + plate('-13 -7 -13 -40 7 -40 7 -7', BONE, 4) + plate('-13 -38 -11 -50 -3 -60 5 -50 7 -38', RED_TIP, 4) + flat('-13 -30 7 -30 7 -25 -13 -25', INK) + flat('-7 -5 1 -5 3 2 -9 2', RED.main),
  // A lens in a tube, and the needle of light that leaves it.
  'lance-laser': () => FOOT + rod('0 -40 0 -60', RED.main, 6) + line('0 -40 0 -60', RED.core, 2) + `<path fill="${RED.main}" stroke="${INK}" stroke-width="3" d="M-10 -34A10 11 0 0 1 10 -34Z"/><path fill="${RED.core}" d="M-7 -36A7 7 0 0 1 -1 -42V-36Z"/>`
    + plate('-9 -5 -9 -28 9 -28 9 -5', STEEL, 3) + plate('-14 -26 -14 -35 14 -35 14 -26', BONE, 3) + flat('-3 -22 3 -22 3 -10 -3 -10', INK) + flat('-1.5 -21 1.5 -21 1.5 -11 -1.5 -11', RED.main),
  // Two long rails, open at the end.
  'rail-driver': () => FOOT + flat('-3 -8 3 -8 3 -34 0 -40 -3 -34', GREEN.main) + flat('-1 -8 1 -8 1 -32 -1 -32', GREEN.core)
    + plate('-14 -12 -14 -60 -6 -56 -6 -12', TOOL, 2.5) + plate('6 -12 6 -56 14 -60 14 -12', TOOL, 2.5) + plate('-16 -18 16 -18 16 -8 -16 -8', BONE, 3),
  // Three rings on a post, a ball, and its lightning.
  'arc-coil': () => FOOT + rod('0 -6 0 -44', GREEN.main, 7) + plate('-17 -14 17 -14 17 -7 -17 -7', BONE, 2) + plate('-14 -26 14 -26 14 -19 -14 -19', BONE, 2) + plate('-11 -38 11 -38 11 -31 -11 -31', BONE, 2)
    + lamp(0, -48, 8, GREEN) + rod('9 -50 14 -57 14 -48 18 -52', GREEN.core, 1.5) + rod('-9 -50 -14 -57 -14 -48 -18 -52', GREEN.core, 1.5),
  // A cluster of ice in a cup.
  'cryo-beam': () => FOOT + plate('-7 -18 -18 -40 -14 -46 -2 -20', ICE, 3) + plate('7 -18 18 -40 14 -46 2 -20', ICE, 3) + plate('-7 -16 -8 -46 0 -60 8 -46 7 -16', ICE, 4) + flat('-1 -52 2 -44 1 -24 -3 -24 -4 -44', BLUE.core)
    + plate('-13 -22 13 -22 8 -7 -8 -7', BONE, 3),
  // A bell with a flame in it, and its tank.
  'scorch-jet': () => FOOT + rod('4 -8 6 -30', STEEL.rim, 5) + flat('6 -60 13 -48 12 -38 0 -38 -1 -46 4 -50', RED.main) + flat('6 -52 9 -46 8 -38 3 -38 3 -45', '#ffd08a')
    + plate('-4 -42 16 -42 11 -28 1 -28', BONE, 3) + `<rect x="-18" y="-36" width="14" height="34" rx="7" fill="${RED.deep}" stroke="${INK}" stroke-width="3"/><rect x="-16" y="-33" width="5" height="28" rx="2.5" fill="${RED.main}"/>`,
  // A dark ball that floats over a claw.
  'gravity-charge': () => FOOT + plate('-4 -4 -18 -20 -17 -40 -11 -46 -11 -22 0 -12', TOOL, 2.5) + plate('4 -4 18 -20 17 -40 11 -46 11 -22 0 -12', TOOL, 2.5)
    + disc(0, -43, 12, INK) + disc(0, -43, 9, '#0b2a1c') + `<circle cx="0" cy="-43" r="10" fill="none" stroke="${GREEN.main}" stroke-width="3.5" stroke-dasharray="17 3.94"/>` + disc(0, -43, 3.5, GREEN.core, GREEN.main, 2.5),
  // An arch of light over a little tower.
  'shield-pylon': () => FOOT + plate('-6 -4 -4 -30 4 -30 6 -4', BONE, 3) + lamp(0, -34, 6, BLUE) + `<g fill="none"><path stroke="${INK}" stroke-width="9" d="M-15.5 -34A15.5 21 0 0 1 15.5 -34"/><path stroke="${BLUE.main}" stroke-width="6" d="M-15.5 -34A15.5 21 0 0 1 15.5 -34"/><path stroke="${BLUE.core}" stroke-width="2" d="M-15.5 -34A15.5 21 0 0 1 15.5 -34"/></g>`,
  // A saw on an arm.
  'buzz-blade': () => FOOT + plate('-5 -4 -4 -40 4 -40 5 -4', STEEL, 2.5) + mass(wheel(0, -41, 8, [[18, 0], [11, 0.2]]), INK, '#dff3fb') + disc(0, -41, 8.5, '#4f7da6') + lamp(0, -41, 5, BLUE),
};

/** A weapon as it is carried on a shoulder or a hip. Drawn around its foot at 0 0, pointing up, in a box from -18 -60 to 18 4. `id` starts every gradient name. */
export function mountArt(weapon: WeaponId, id: string): string {
  void id;
  return MOUNTED[weapon]();
}

const PATE = '-7 -10 7 -10 10 -7 10 7 7 10 -7 10 -10 7 -10 -7';
/** One emblem for each option of the last fork, in the order of `forks` in src/data/paths.ts. */
const BADGES: Readonly<Record<string, readonly [first: () => string, second: () => string]>> = {
  missile: [
    () => mass(PATE, GREEN.main) + flat(wheel(0, 0, 8, [[8.5, 0], [4, 0.5]]), GREEN.core),
    () => mass(PATE, GREEN.main) + flat('-8.5 -8 -4 -5 4 -5 8.5 -8 7.5 2 3.5 8 -3.5 8 -7.5 2', GREEN.core) + flats('-6 -2 -2 0 -3 2 -6 1|6 -2 2.5 0 3 2 6 1', INK) + line('1 -6 -1 -1 1.5 3 -1 9', INK, 2),
  ],
  laser: [
    () => mass(PATE, RED.main) + flat('0 -9 6 0 5 6 0 8 -5 6 -6 0 -3 -2', RED.main) + flat('0 -2 3 3 0 7 -3 3', '#ffe2a8'),
    () => mass(PATE, RED.main) + flat('-1.5 -9 -8 -2 -3 8 -0.5 3 -3.5 0 0.5 -4', '#e6f7ff') + flat('3 -8 8 -1 2.5 9 3.5 4 0.5 1 4.5 -3', '#8fd2ff'),
  ],
  blade: [
    () => mass(PATE, BLUE.main) + flats('-3 -3 3 -3 3 3 0 10 -3 3|-1.5 -9 1.5 -9 1.5 -5 -1.5 -5', BLUE.core) + flat('-7 -6 7 -6 7 -3 -7 -3', BLUE.main),
    () => mass(PATE, BLUE.main) + flat('-9 4 9 4 9 7 -9 7', '#ffc873') + flat('-7 3 -5.5 -4 -2 -7 2 -7 5.5 -4 7 3', '#ffc873') + line('-2.5 -6 -2.5 2|2.5 -6 2.5 2', INK, 1.5),
  ],
};

/** What the robot is for: one badge for each of the six purposes, in a box from -11 -11 to 11 11. */
export function badgeArt(path: string, purpose: Choice): string {
  return purpose ? (BADGES[path]?.[purpose - 1]?.() ?? '') : '';
}

/** Bolts a drawing onto a robot. */
export const bolted = (m: Mount, svg: string): string => `<g transform="translate(${m.x} ${m.y})${m.turn ? ` rotate(${m.turn})` : ''}${m.scale === 1 ? '' : ` scale(${m.scale})`}">${svg}</g>`;
