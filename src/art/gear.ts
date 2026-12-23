import { ART_W, type PartName } from '../contracts/art';
import type { GearTier, PartSlot, RobotId } from '../contracts/ids';
import { bolts, both, disc, flat, INK, line, mass, plate, type Energy, type Ramp } from './kit';

/**
 * Gear is trim: bands, edges, rivets and stones in the colour of its tier. The robot under it stays the star, so nothing here
 * covers a face or a heart, and only thin lines are longer than 30 units.
 */
interface Metal extends Ramp { readonly light: Energy }
/** Dull steel, green, blue, violet, gold. Red stones keep gold apart from a yellow robot. */
const METALS: Readonly<Record<GearTier, Metal>> = {
  1: { lo: '#3b4346', mid: '#6d777a', hi: '#8c9799', rim: '#c4cdcb', light: { deep: INK, main: '#98a3a3', core: '#dfe6e2' } },
  2: { lo: '#1f6a35', mid: '#36a852', hi: '#69d176', rim: '#d0fbc8', light: { deep: '#14502a', main: '#8df59a', core: '#f1ffec' } },
  3: { lo: '#1b4696', mid: '#2f7ce0', hi: '#62adf8', rim: '#cfebff', light: { deep: '#12306b', main: '#6fe0ff', core: '#f0fdff' } },
  4: { lo: '#54208c', mid: '#a845e6', hi: '#cd86fa', rim: '#f8e0ff', light: { deep: '#3d1268', main: '#ff7af0', core: '#fff0fd' } },
  5: { lo: '#a45f0c', mid: '#f2ac1c', hi: '#ffd34f', rim: '#fff8cf', light: { deep: '#8f1f2c', main: '#ff4f56', core: '#ffe4d6' } },
};

interface Spot { readonly x: number; readonly y: number; readonly scale: number; readonly turn: number; /** Half the width of the gun, the heart's ring or the belt, before scaling. */ readonly width: number }
type Round = readonly [x: number, y: number, radius: number];
/** `left` lies on the arm. The right arm is in front of the trim, so `right` is a little wider and shows as an edge. `neck` is the lowest point of the collar and half its width. */
interface Shoulders { readonly left: Round; readonly right: Round; readonly neck: readonly [y: number, width: number] }
type Fit = Readonly<Record<Exclude<PartSlot, 'plating'>, Spot>> & { readonly plating: Shoulders };

const at = (x: number, y: number, scale: number, width = 0, turn = 0): Spot => ({ x, y, scale, turn, width });
const on = (left: Round, right: Round, y: number, width: number): Shoulders => ({ left, right, neck: [y, width] });
/** Where each piece sits on each robot. The same at every level. */
const FITS: Readonly<Record<RobotId, Fit>> = {
  rusty: { barrel: at(169.5, 50, 0.85, 10, 5.6), loader: at(166, 176, 0.75), plating: on([78, 146, 19], [129, 146, 21], 136, 18), generator: at(106, 161, 1, 19), optics: at(125, 105, 0.75), toolkit: at(97, 185, 0.75, 36) },
  rook: { barrel: at(167, 87, 0.95, 13, 5), loader: at(160, 160, 1), plating: on([39, 99, 23], [138, 99, 24], 104, 26), generator: at(99, 124, 1, 23), optics: at(128, 77, 0.95), toolkit: at(97, 160, 1, 27) },
  juno: { barrel: at(170, 90, 0.9, 12, 3), loader: at(162, 160, 1), plating: on([50, 100, 21], [145, 100, 23], 100, 24), generator: at(100, 113, 1, 20), optics: at(129, 72, 0.9), toolkit: at(100, 147, 0.85, 22) },
  bram: { barrel: at(165, 104, 0.95, 13), loader: at(162, 162, 1), plating: on([36, 102, 23], [152, 100, 27], 127, 36), generator: at(100, 141, 1, 18), optics: at(130, 78, 0.95), toolkit: at(100, 176, 0.95, 30) },
  hive: { barrel: at(168, 83, 0.95, 13, 2), loader: at(162, 158, 0.95), plating: on([64, 98, 17], [138, 98, 20], 92, 22), generator: at(100, 105, 1, 18), optics: at(118, 66, 0.8), toolkit: at(100, 153, 0.9, 18) },
  isla: { barrel: at(168, 103, 0.85, 12, 3), loader: at(165, 160, 0.9), plating: on([58, 98, 18], [142, 98, 21], 96, 22), generator: at(100, 112, 1, 20), optics: at(121, 70, 0.8), toolkit: at(100, 146, 0.85, 21) },
  nix: { barrel: at(169, 105, 0.85, 14), loader: at(163, 160, 0.95), plating: on([53, 97, 20], [143, 97, 23], 90, 22), generator: at(100, 111, 1, 20), optics: at(121, 71, 0.8), toolkit: at(100, 147, 0.8, 20) },
};

/** A square block of metal, a third of the size of a plate. */
const bar = (l: number, t: number, r: number, b: number, m: Ramp) => {
  const w = r - l, h = b - t, rect = (x: number, y: number, dx: number, dy: number) => `M${+x.toFixed(1)} ${+y.toFixed(1)}h${+dx.toFixed(1)}v${+dy.toFixed(1)}h${+(-dx).toFixed(1)}z`;
  return `<path fill="${m.mid}" stroke="${INK}" stroke-width="3" d="${rect(l, t, w, h)}"/><path fill="${m.lo}" d="${rect(l, b - h * 0.28, w, h * 0.28)}${rect(r - 2, t, 2, h)}"/><path fill="${m.rim}" d="${rect(l, t, w, 2)}${rect(l, t, 1.5, h * 0.72)}"/>`;
};
const gem = (x: number, y: number, r: number, e: Energy) => disc(x, y, r, e.deep, INK, 2) + disc(x, y, r * 0.72, e.main) + disc(x - r * 0.2, y - r * 0.25, r * 0.32, e.core);
/** A stone in a metal setting. */
const stone = (x: number, y: number, r: number, m: Metal) => disc(x, y, r + 1.5, m.mid, INK, 2) + disc(x, y, r, m.light.deep) + disc(x, y, r * 0.75, m.light.main) + disc(x - r * 0.25, y - r * 0.3, r * 0.35, m.light.core);
/** A thin strip of metal, lit from above. */
const strip = (points: string, m: Ramp, width: number) => `<g stroke-linejoin="round">${line(points, INK, width + 3)}${line(points, m.mid, width)}</g><g transform="translate(-0.4 ${(-width * 0.28).toFixed(1)})">${line(points, m.rim, +(width * 0.32).toFixed(1))}</g>`;
/** A point on a circle, in degrees clockwise from the top. */
const polar = (x: number, y: number, r: number, turn: number): readonly [number, number] => { const a = (turn * Math.PI) / 180; return [x + Math.sin(a) * r, y - Math.cos(a) * r]; };
const corners = (x: number, y: number, r: number, turns: readonly number[]) => turns.map((a) => polar(x, y, r, a).map((v) => v.toFixed(1)).join(' ')).join(' ');
/** A small ray that stands on a circle. */
const ray = (x: number, y: number, r: number, turn: number, length: number, m: Ramp, half = 3) => {
  const [ax, ay] = polar(x, y, r + length, turn), foot = (side: number) => polar(x, y, Math.hypot(r, half), turn + (side * half * 57.3) / r);
  return plate([foot(-1), [ax, ay], foot(1)].map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join(' '), m, 1.5);
};

type Draw = (t: GearTier, m: Metal, width: number) => string;

/** A collar where the gun leaves its casing, clear of the muzzle and of every rebuilt shape: one band, then two with a stone between them. */
const barrel: Draw = (t, m, w) => {
  const band = (y: number, h: number, over = 2) => bar(-w - over, y, w + over, y + h, m);
  if (t === 1) return band(-4, 7);
  if (t === 2) return band(-5, 10) + bolts(`${-w + 2} 0 0 0 ${w - 2} 0`, m.light.core);
  const pair = band(-11, 7) + band(5, 7);
  if (t === 3) return pair + stone(0, 0.5, 4.5, m);
  const ears = both((p) => plate(p(`${-w} -9 ${-w - 5} -14 ${-w - 4} 6 ${-w} 10`), m, 2), 0);
  if (t === 4) return ears + pair + line(`${-w + 1} 0.5 ${w - 1} 0.5`, m.light.main, 2) + stone(0, 0.5, 5.5, m);
  return both((p) => plate(p(`${-w} -9 ${-w - 6} -18 ${-w - 5} 6 ${-w} 10`), m, 2), 0) + pair + plate('-8 -7 0 -14 8 -7 8 7 0 14 -8 7', m, 2.5) + stone(0, 0, 5.2, m) + bolts(`${-w + 1} 8.5 ${w - 1} 8.5`, m.light.main, 4);
};

const drum = (x: number, y: number, r: number, m: Metal, shells: number) => {
  const ring = r * 0.62, step = ((2 * Math.PI * ring) / shells).toFixed(2);
  const dots = (stroke: string, size: number) => `<circle cx="${x}" cy="${y}" r="${ring.toFixed(2)}" stroke="${stroke}" stroke-width="${size.toFixed(1)}" stroke-dasharray="0 ${step}"/>`;
  return `${disc(x, y, r, m.lo, INK, 3)}${disc(x - 0.8, y - 0.8, r * 0.86, m.mid)}<g fill="none" stroke-linecap="round"><path stroke="${m.rim}" stroke-width="2" d="M${(x - r * 0.84).toFixed(1)} ${y}A${(r * 0.84).toFixed(1)} ${(r * 0.84).toFixed(1)} 0 0 1 ${x} ${(y - r * 0.84).toFixed(1)}"/>${dots(INK, r * 0.4 + 2)}${dots(m.light.main, r * 0.4)}</g>${disc(x, y, r * 0.24, INK)}${disc(x, y, r * 0.14, m.light.core)}`;
};
/** A magazine at the grip, then a drum. */
const loader: Draw = (t, m) => {
  if (t === 1) return bar(-5, -7, 5, 8, m) + line('-3 0 3 0|-3 4 3 4', INK, 1.5);
  if (t === 2) return bar(-7, -8, 7, 9, m) + flat('-3 -3 3 -3 3 5 -3 5', INK) + flat('-2 -2 2 -2 2 4 -2 4', m.light.main);
  if (t === 3) return drum(0, 0, 10, m, 5);
  if (t === 4) return drum(0, 0, 12.5, m, 6) + gem(0, 0, 4.5, m.light);
  return [45, 135, 225, 315].map((a) => ray(0, 0, 12, a, 5, m)).join('') + drum(0, 0, 13, m, 8) + gem(0, 0, 5.5, m.light);
};

/** A band along the outer edge of each shoulder and a thin collar. The chest stays free. */
const plating = (t: GearTier, m: Metal, { left, right, neck: [y, w] }: Shoulders): string => {
  const pad = ([cx, cy, r]: Round, side: number) => {
    const turns = [-108, -72, -36, -4].map((a) => a * side), rays = t < 5 ? '' : [-90, -54, -20].map((a, i) => ray(cx, cy, r, a * side, i === 1 ? 10 : 7, m)).join('');
    const [sx, sy] = polar(cx, cy, r, -54 * side), size = t === 3 ? 3 : t === 4 ? 3.8 : 4.8;
    return rays + strip(corners(cx, cy, r, turns), m, t === 1 ? 3 : t < 4 ? 4.5 : 5.5) + (t < 4 ? '' : line(corners(cx, cy, r - 5.5, turns), m.light.main, 1.5))
      + (t === 1 ? '' : bolts(corners(cx, cy, r, [turns[0]! * 0.88, turns[2]! * 0.55]), m.light.core, 2.5)) + (t < 3 ? '' : stone(sx, sy, size, m));
  };
  const collar = t === 1 ? '' : strip(`${100 - w} ${y - 13} ${100 - w * 0.45} ${y - 2} 100 ${y} ${100 + w * 0.45} ${y - 2} ${100 + w} ${y - 13}`, m, t < 4 ? 2.5 : 3.5);
  return collar + pad(left, 1) + pad(right, -1);
};

/** A ring round the heart. The heart itself is never touched. */
const generator: Draw = (t, m, r) => {
  const ring = (radius: number, stroke: string, width: number) => `<circle r="${radius}" stroke="${stroke}" stroke-width="${width}"/>`, w = t === 1 ? 2.5 : t < 4 ? 3.5 : 4;
  const hoop = `<g fill="none">${ring(r, INK, w + 3)}${ring(r, m.mid, w)}${ring(r + w * 0.25, m.hi, 1)}${t < 4 ? '' : ring(r - 3.5, m.light.main, 1.2)}</g>`;
  const spots = (turns: readonly number[], draw: (x: number, y: number) => string) => turns.map((a) => { const [x, y] = polar(0, 0, r, a); return draw(+x.toFixed(1), +y.toFixed(1)); }).join('');
  if (t === 1) return hoop + spots([90, 270], (x, y) => disc(x, y, 2.5, m.hi, INK, 1.5));
  if (t === 2) return hoop + spots([45, 135, 225, 315], (x, y) => disc(x, y, 3, m.light.main, INK, 2));
  if (t === 3) return hoop + spots([60, 180, 300], (x, y) => stone(x, y, 3, m));
  if (t === 4) return hoop + spots([45, 135, 225, 315], (x, y) => stone(x, y, 3.4, m));
  return [90, 270].map((a) => ray(0, 0, r + 1, a, 8, m, 4)).join('') + hoop + spots([50, 130, 230, 310], (x, y) => stone(x, y, 4, m));
};

/** A small lens at the temple. */
const optics: Draw = (t, m) => {
  if (t === 1) return stone(0, 0, 3, m);
  const clip = plate('-3 -4 9 -6 9 5 -3 4', m, 2);
  if (t === 2) return clip + stone(0, 0, 4, m);
  const mast = (length: number) => line(`6 -4 9 ${-length}`, INK, 4.5) + line(`6 -4 9 ${-length}`, m.rim, 1.8);
  if (t === 3) return mast(14) + clip + stone(0, 0, 4.8, m);
  if (t === 4) return mast(18) + disc(9, -18, 2.6, m.light.main, INK, 2) + clip + stone(0, 0, 5.5, m);
  return mast(20) + [20, 65, 110].map((a) => ray(0, 0, 6, a, 9, m)).join('') + stone(9, -20, 2.5, m) + stone(0, 0, 6.2, m);
};

const wrench = (x: number, y: number, turn: number, s: number, m: Metal) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${mass('-3 0 -3 -18 -8 -23 -8 -32 -3 -33 -3 -26 3 -26 3 -33 8 -32 8 -23 3 -18 3 0', INK, m.mid)}${line('-1.5 0 -1.5 -19 -6 -24 -6 -30', m.rim)}</g>`;
/** A belt buckle, and one small tool that hangs from the belt. */
const toolkit: Draw = (t, m, w) => {
  const belt = strip(`${-w} -3 0 0 ${w} -3`, m, t < 3 ? 2.5 : 3.5) + wrench(-w * 0.62, 0, 172, 0.5 + t * 0.03, m);
  if (t === 1) return belt + bar(-5, -4, 5, 4, m);
  if (t === 2) return belt + bar(-7, -5, 7, 6, m) + bolts('-4 0.5 4 0.5', m.light.core);
  if (t === 3) return belt + plate('-8 -5 0 -8 8 -5 8 5 0 9 -8 5', m, 2.5) + stone(0, 0.5, 3.5, m);
  if (t === 4) return belt + plate('-13 -6 0 -9 13 -6 9 5 0 11 -9 5', m, 3) + stone(0, 0, 4.5, m);
  return belt + plate('-15 -9 -7 -7 0 -13 7 -7 15 -9 10 5 0 14 -10 5', m, 3) + stone(0, 0, 5.2, m) + bolts(`${-w * 0.8} -2.5 ${w * 0.8} -2.5`, m.light.main, 3.5);
};

export const SLOTS = ['barrel', 'loader', 'plating', 'generator', 'optics', 'toolkit'] as const satisfies readonly PartSlot[];
/** The part that carries each piece, and how far a Legendary one shines. */
const DRAW: Readonly<Record<Exclude<PartSlot, 'plating'>, { readonly part: PartName; readonly draw: Draw; readonly shine: number }>> = {
  barrel: { part: 'prop', draw: barrel, shine: 30 },
  loader: { part: 'prop', draw: loader, shine: 26 },
  generator: { part: 'body', draw: generator, shine: 42 },
  optics: { part: 'head', draw: optics, shine: 24 },
  toolkit: { part: 'body', draw: toolkit, shine: 20 },
};

export interface Piece { readonly part: PartName; /** Drawn before the part. */ readonly under: string; /** Drawn after it. */ readonly over: string }

/** Legendary light. `hollow` is the share of its radius, from the middle, that stays clear. The light ends inside the canvas, so no edge ever shows. */
const shine = (id: string, x: number, y: number, size: number, strength: number, hollow = 0) => {
  const r = Math.min(size, x, ART_W - x);
  return `<defs><radialGradient id="${id}">${hollow ? `<stop offset="${hollow}" stop-color="#ffd34f" stop-opacity="0"/>` : ''}<stop offset="${hollow ? hollow + 0.2 : 0}" stop-color="#ffd34f" stop-opacity="${strength}"/><stop offset="1" stop-color="#ffb01c" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${size}" fill="url(#${id})"/>`;
};

/** One piece of gear, drawn to fit the robot. Gradient ids start with `id`. The heart of a `final` machine is larger, and so is the ring round it. */
export function gearPiece(robot: RobotId, slot: PartSlot, tier: GearTier, id: string, final: boolean): Piece {
  const m = METALS[tier], light = `${id}-${slot}`;
  if (slot === 'plating') {
    const fit = FITS[robot].plating, glow = (name: string, [x, y, r]: Round) => shine(light + name, x, y, r + 10, 0.4, 0.45);
    return { part: 'body', under: '', over: (tier < 5 ? '' : glow('l', fit.left) + glow('r', fit.right)) + plating(tier, m, fit) };
  }
  const { part, draw, shine: size } = DRAW[slot], { x, y, scale, turn, width } = FITS[robot][slot], heart = slot === 'generator';
  const svg = `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}${scale === 1 ? '' : ` scale(${scale})`}">${draw(tier, m, heart && final ? width + 5 : width)}</g>`;
  const halo = tier < 5 ? '' : shine(light, x, y, size, part === 'body' ? 0.4 : 0.65, heart ? 0.45 : 0);
  return part === 'body' ? { part, under: '', over: halo + svg } : { part, under: halo, over: svg };
}
