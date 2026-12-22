import type { ArtPart, CharacterArt, Point } from '../contracts/art';

/** 0 for a new robot, then one more at levels 4, 7 and 10. */
export type Tier = 0 | 1 | 2 | 3;
export const TIERS: readonly Tier[] = [0, 1, 2, 3];
export type DrawRobot = (tier: Tier) => CharacterArt;

/** The sim fires from fixed points, so every robot at every tier has its launchers here. */
export const SOCKETS = { muzzle: { x: 173, y: 22 }, racks: [{ x: 30, y: 12 }, { x: 14, y: 26 }, { x: 49, y: 19 }] } as const;

/** One material, lit from the upper left. */
export interface Ramp {
  readonly lo: string;
  readonly mid: string;
  readonly hi: string;
  readonly rim: string;
}
/** One kind of energy, from its soft edge to its hot core. */
export interface Energy {
  readonly deep: string;
  readonly main: string;
  readonly core: string;
}

export const INK = '#11242e';
/** Worn bone armour, the same on every robot the city built. */
export const BONE: Ramp = { lo: '#94835f', mid: '#d5c8a3', hi: '#e6dbb9', rim: '#fff3d2' };
export const STEEL: Ramp = { lo: '#273f4c', mid: '#466270', hi: '#628189', rim: '#9ccdc7' };

const n = (v: number) => String(Math.round(v * 10) / 10);
export const nums = (points: string): number[] => points.trim().split(/[\s,]+/).map(Number);
const path = (xy: readonly number[], close = true) => `M${xy.map(n).join(' ')}${close ? 'Z' : ''}`;
/** Mirrors points across the middle of the robot. Light still comes from the left, unlike a flipped drawing. */
export const mirror = (points: string, axis = 100): string =>
  points.split('|').map((p) => nums(p).map((v, i) => (i % 2 ? v : 2 * axis - v)).join(' ')).join('|');
export const both = (draw: (at: (points: string) => string, left: boolean) => string, axis = 100): string =>
  draw((p) => p, true) + draw((p) => mirror(p, axis), false);

/** A flat polygon. */
export const flat = (points: string, fill: string): string => `<path fill="${fill}" d="${path(nums(points))}"/>`;
/** Several flat polygons of one colour, separated by "|". */
export const flats = (list: string, fill: string): string => `<path fill="${fill}" d="${list.split('|').map((p) => path(nums(p))).join('')}"/>`;
/** Square bolts, 3 units wide, at each point. */
export const bolts = (points: string, fill: string, size = 3): string => {
  const xy = nums(points), half = size / 2;
  return `<path fill="${fill}" d="${xy.flatMap((x, i) => (i % 2 ? [] : [`M${n(x - half)} ${n(xy[i + 1]! - half)}h${size}v${size}h-${size}Z`])).join('')}"/>`;
};
/** The dark mass behind plates, with a pale edge so it stands out from the night. */
export const mass = (points: string, edge = '#54747e', fill = INK): string =>
  `<path fill="${fill}" stroke="${edge}" stroke-width="2" d="${path(nums(points))}"/>`;
export const line = (points: string, stroke: string, width = 2): string =>
  `<path fill="none" stroke="${stroke}" stroke-width="${width}" d="${points.split('|').map((p) => path(nums(p), false)).join('')}"/>`;
/** The outline of a closed shape, for halos and frames. */
export const frame = (points: string, stroke: string, width: number): string =>
  `<path fill="none" stroke="${stroke}" stroke-width="${width}" d="${points.split('|').map((p) => path(nums(p))).join('')}"/>`;
/** A crack of light between plates. */
export const seam = (points: string, e: Energy, width = 2): string =>
  `<g stroke-linecap="round" stroke-opacity=".4">${line(points, e.main, width * 2.6)}</g>${line(points, e.main, width)}${line(points, e.core, width * 0.45)}`;
export const disc = (x: number, y: number, r: number, fill: string, edge = '', width = 2): string =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${edge ? ` stroke="${edge}" stroke-width="${width}"` : ''}/>`;

/**
 * An armour plate: dark outline, flat face, and bevels shaded by the way each edge faces. Works for convex
 * shapes and mild dents. `bevel` is the depth of the cut edge.
 */
export function plate(points: string, ramp: Ramp, bevel = 4, ink = INK): string {
  const xy = nums(points), count = xy.length / 2;
  const at = (i: number): [number, number] => { const k = ((i % count) + count) % count; return [xy[k * 2]!, xy[k * 2 + 1]!]; };
  let area = 0;
  for (let i = 0; i < count; i++) { const [ax, ay] = at(i), [bx, by] = at(i + 1); area += ax * by - bx * ay; }
  const turn = area > 0 ? 1 : -1;
  const edges = Array.from({ length: count }, (_, i) => {
    const [ax, ay] = at(i), [bx, by] = at(i + 1), len = Math.hypot(bx - ax, by - ay) || 1;
    const nx = ((by - ay) / len) * turn, ny = (-(bx - ax) / len) * turn, light = -0.5 * nx - 0.87 * ny;
    const shade = light > 0.62 ? 'rim' : light > 0.05 ? 'hi' : light > -0.45 ? null : 'lo';
    const depth = shade === 'rim' ? bevel * 0.6 : shade === 'lo' ? bevel * 1.35 : bevel;
    return { ax: ax - nx * depth, ay: ay - ny * depth, dx: bx - ax, dy: by - ay, shade };
  });
  // Where the inner lines of two neighbouring edges cross.
  const inner = edges.map((e, i): [number, number] => {
    const p = edges[(i + count - 1) % count]!, cross = p.dx * e.dy - p.dy * e.dx;
    if (Math.abs(cross) < 1) return [e.ax, e.ay];
    const t = ((e.ax - p.ax) * e.dy - (e.ay - p.ay) * e.dx) / cross;
    return [p.ax + p.dx * t, p.ay + p.dy * t];
  });
  let out = `<path fill="${ramp.mid}" stroke="${ink}" stroke-width="3" d="${path(xy)}"/>`;
  for (const shade of ['hi', 'lo', 'rim'] as const) {
    const d = edges.map((e, i) => (e.shade === shade ? path([...at(i), ...at(i + 1), ...inner[(i + 1) % count]!, ...inner[i]!]) : '')).join('');
    if (d) out += `<path fill="${ramp[shade]}" d="${d}"/>`;
  }
  return out;
}

/** The light at the mouth of the weapon. It moves with the weapon. */
export function flare(id: string, e: Energy, x: number, y: number, rx: number, ry: number, pivot: Point, extra = ''): ArtPart {
  return {
    name: 'glow', pivot, z: 6, blend: 'add',
    svg: `<defs><radialGradient id="${id}-flare"><stop stop-color="${e.main}" stop-opacity=".85"/><stop offset="1" stop-color="#000000" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}-flare)"/>${extra}`,
  };
}

export const tierId = (robot: string, tier: Tier): string => (tier ? `${robot}-${tier}` : robot);
