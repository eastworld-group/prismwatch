import type { ArtPart, CharacterArt, Point } from '../contracts/art';

/** Partner ranks 1 through 5 use these five drawings. */
/** Which of two ways a big robot was built. The shipped ones use the first. */
export type Choice = 0 | 1 | 2;
export type Tier = 0 | 1 | 2 | 3 | 4;
export const TIERS: readonly Tier[] = [0, 1, 2, 3, 4];
/** `rebuild` is the way the main gun was rebuilt: 0 as bought, 1 the first option, 2 the second. Pass stripped for parts without the partner’s lights and keepsake. */
export type DrawRobot = (tier: Tier, rebuild?: Choice, stripped?: boolean) => CharacterArt;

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
/** Pale gold with white edges. Only the final machines wear it, so they look like a class of their own. */
export const DAWN: Ramp = { lo: '#b8742a', mid: '#ffdc86', hi: '#fff0bf', rim: '#ffffff' };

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

/** The outline of a curved tongue from a wide foot to a point. `bend` pushes its middle to the left of the way it grows, `w` is half its width. */
const tonguePath = (x0: number, y0: number, x1: number, y1: number, bend: number, w: number, foot: number, from = -1, to = 1): string => {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (y1 - y0) / len, ny = -(x1 - x0) / len;
  const cx = (x0 + x1) / 2 + nx * bend * 2, cy = (y0 + y1) / 2 + ny * bend * 2;
  const at = (x: number, y: number, k: number) => `${n(x + nx * k)} ${n(y + ny * k)}`;
  return `M${at(x0, y0, from * foot)}Q${at(cx, cy, from * w * 2)} ${n(x1)} ${n(y1)}Q${at(cx, cy, to * w * 2)} ${at(x0, y0, to * foot)}Z`;
};
/** A flat tongue, for fire and water. */
export const tongue = (x0: number, y0: number, x1: number, y1: number, bend: number, w: number, fill: string, foot = w): string => `<path fill="${fill}" d="${tonguePath(x0, y0, x1, y1, bend, w, foot)}"/>`;
/** A curved blade: a light side and a dark side that meet in a ridge. */
export const blade = (x0: number, y0: number, x1: number, y1: number, bend: number, w: number, c: Ramp, foot = w, edge = INK): string => {
  const lit = -(y1 - y0) * 0.5 + (x1 - x0) * 0.87 > 0, half = (left: boolean) => tonguePath(x0, y0, x1, y1, bend, w, foot, left ? 0 : -1, left ? 1 : 0);
  return `<path fill="${c.mid}" stroke="${edge}" stroke-width="3" stroke-linejoin="round" d="${tonguePath(x0, y0, x1, y1, bend, w, foot)}"/><path fill="${c.hi}" d="${half(lit)}"/><path fill="${c.lo}" d="${half(!lit)}"/>`;
};
/** A line of light along the outer edge of a blade with the same numbers. */
export const edgeLight = (x0: number, y0: number, x1: number, y1: number, bend: number, w: number, e: Energy, width = 2.5, foot = w): string => {
  const side = bend < 0 ? -1 : 1, inset = Math.max(0, w - width * 0.6), d = tonguePath(x0, y0, x1, y1, bend, inset, foot * (inset / w), side, side).split('Q').slice(0, 2).join('Q');
  return `<g fill="none"><path stroke="${e.main}" stroke-width="${width}" d="${d}"/><path stroke="${e.core}" stroke-width="${n(width * 0.4)}" d="${d}"/></g>`;
};
/** Soft light behind a part. Keep it inside the canvas, so no edge ever shows. */
export const aura = (id: string, x: number, y: number, rx: number, ry: number, colour: string, strength = 0.5): string =>
  `<defs><radialGradient id="${id}"><stop stop-color="${colour}" stop-opacity="${strength}"/><stop offset=".55" stop-color="${colour}" stop-opacity="${Math.round(strength * 45) / 100}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
/** The cut stone that every final machine carries, in its own light. */
export const prism = (x: number, y: number, r: number, e: Energy): string => {
  const p = (list: string) => nums(list).map((v, i) => n((i % 2 ? y : x) + v * r)).join(' ');
  return plate(p('0 -1.55 1.05 0 0 1.55 -1.05 0'), DAWN, r * 0.28) + flat(p('0 -1.05 0.7 0 0 1.05 -0.7 0'), e.main) + flat(p('0 -1.05 0 0 -0.7 0'), '#ffffff') + flat(p('0 -1.05 0.7 0 0 0'), e.core) + flat(p('0 1.05 0.7 0 0 0'), e.deep);
};

/** The light at the mouth of the weapon. It moves with the weapon. */
export function flare(id: string, e: Energy, x: number, y: number, rx: number, ry: number, pivot: Point, extra = ''): ArtPart {
  return {
    name: 'glow', pivot, z: 6, blend: 'add',
    svg: `<defs><radialGradient id="${id}-flare"><stop stop-color="${e.main}" stop-opacity=".85"/><stop offset="1" stop-color="#000000" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}-flare)"/>${extra}`,
  };
}

export const tierId = (robot: string, tier: Tier): string => (tier ? `${robot}-${tier}` : robot);

/** Shared with menus. Indexed by ItemTier, D = 1 through SSS = 7. */
export const TIER_LOOK = {
  1: { main: '#98a9b6', light: '#dce7ec', dark: '#53677a', glow: '#d4e2ef' },
  2: { main: '#4ed880', light: '#bcffac', dark: '#157251', glow: '#80ff9b' },
  3: { main: '#449aff', light: '#a2e5ff', dark: '#224eae', glow: '#57cfff' },
  4: { main: '#b36aff', light: '#efbcff', dark: '#6430b0', glow: '#dc85ff' },
  5: { main: '#ffc034', light: '#fff397', dark: '#ae5516', glow: '#ffe269' },
  6: { main: '#ff5126', light: '#ffb451', dark: '#aa1931', glow: '#ff6320' },
  7: { main: '#fffdf5', light: '#ffffff', dark: '#95b9df', glow: '#92faff' },
} as const;
