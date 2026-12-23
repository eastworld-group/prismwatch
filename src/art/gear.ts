import { ART_W, type PartName } from '../contracts/art';
import type { GearTier, PartSlot, RobotId } from '../contracts/ids';
import { bolts, both, disc, flat, flats, INK, line, mass, plate, type Energy, type Ramp } from './kit';

interface Metal extends Ramp { readonly light: Energy }
/** Dull steel, green, blue, violet, gold. Red stones keep gold apart from a yellow robot. */
const METALS: Readonly<Record<GearTier, Metal>> = {
  1: { lo: '#3b4346', mid: '#6d777a', hi: '#8c9799', rim: '#c4cdcb', light: { deep: INK, main: '#98a3a3', core: '#dfe6e2' } },
  2: { lo: '#1f6a35', mid: '#36a852', hi: '#69d176', rim: '#d0fbc8', light: { deep: '#14502a', main: '#8df59a', core: '#f1ffec' } },
  3: { lo: '#1b4696', mid: '#2f7ce0', hi: '#62adf8', rim: '#cfebff', light: { deep: '#12306b', main: '#6fe0ff', core: '#f0fdff' } },
  4: { lo: '#54208c', mid: '#a845e6', hi: '#cd86fa', rim: '#f8e0ff', light: { deep: '#3d1268', main: '#ff7af0', core: '#fff0fd' } },
  5: { lo: '#a45f0c', mid: '#f2ac1c', hi: '#ffd34f', rim: '#fff8cf', light: { deep: '#8f1f2c', main: '#ff4f56', core: '#ffe4d6' } },
};

interface Spot { readonly x: number; readonly y: number; readonly scale: number; readonly turn: number; /** Half the width of the gun or the waist it goes round, before scaling. */ readonly width: number }
type Fit = Readonly<Record<PartSlot, Spot>>;

const at = (x: number, y: number, scale: number, width = 0, turn = 0): Spot => ({ x, y, scale, turn, width });
/** Where each piece sits on each robot. The same at every level. */
const FITS: Readonly<Record<RobotId, Fit>> = {
  rusty: { barrel: at(169.5, 56, 0.85, 10, 5.6), loader: at(166, 172, 0.8), plating: at(106, 160, 0.68), generator: at(141, 108, 0.8), optics: at(110, 91, 0.95), toolkit: at(101, 184, 0.7, 35) },
  rook: { barrel: at(172, 46.5, 1, 18.5, 5), loader: at(157, 162, 1), plating: at(99, 124, 1), generator: at(137, 58, 1), optics: at(115, 71, 0.85), toolkit: at(97, 160, 1, 30) },
  juno: { barrel: at(172, 58, 0.97, 16, 4), loader: at(156, 160, 1), plating: at(101, 110, 0.9), generator: at(141, 60, 1), optics: at(118, 73, 0.85), toolkit: at(100, 147, 0.95, 22) },
  bram: { barrel: at(172.5, 54, 0.97, 19.5, 3), loader: at(156, 160, 1.05), plating: at(100, 110, 1.15), generator: at(141, 61, 1), optics: at(112, 78, 0.9), toolkit: at(100, 165, 1, 40) },
  hive: { barrel: at(172, 66, 1, 13, 4), loader: at(156, 158, 0.95), plating: at(100, 106, 0.95), generator: at(139, 62, 0.95), optics: at(107, 73, 0.72), toolkit: at(100, 152, 0.95, 20) },
  isla: { barrel: at(169.5, 92, 1, 15, 3), loader: at(166, 164, 0.9), plating: at(100, 111, 0.9), generator: at(142, 58, 0.9), optics: at(108, 77, 0.68), toolkit: at(100, 143, 0.95, 21) },
  nix: { barrel: at(171, 66, 1, 18), loader: at(158, 160, 0.95), plating: at(100, 110, 0.9), generator: at(143, 62, 0.95), optics: at(110, 75, 0.72), toolkit: at(100, 146, 0.95, 20) },
};

const box = (l: number, t: number, r: number, b: number) => `${l} ${t} ${r} ${t} ${r} ${b} ${l} ${b}`;
/** A square block of metal, a third of the size of a plate. */
const bar = (l: number, t: number, r: number, b: number, m: Ramp) => {
  const w = r - l, h = b - t, rect = (x: number, y: number, dx: number, dy: number) => `M${+x.toFixed(1)} ${+y.toFixed(1)}h${+dx.toFixed(1)}v${+dy.toFixed(1)}h${+(-dx).toFixed(1)}z`;
  return `<path fill="${m.mid}" stroke="${INK}" stroke-width="3" d="${rect(l, t, w, h)}"/><path fill="${m.lo}" d="${rect(l, b - h * 0.28, w, h * 0.28)}${rect(r - 2, t, 2, h)}"/><path fill="${m.rim}" d="${rect(l, t, w, 2)}${rect(l, t, 1.5, h * 0.72)}"/>`;
};
const gem = (x: number, y: number, r: number, e: Energy) => disc(x, y, r, e.deep, INK, 2) + disc(x, y, r * 0.72, e.main) + disc(x - r * 0.2, y - r * 0.25, r * 0.32, e.core);
/** A belt of shells along a curve. */
const belt = (d: string, m: Metal, w = 9) => `<g fill="none"><path stroke="${INK}" stroke-width="${w + 4}" d="${d}"/><path stroke="${m.mid}" stroke-width="${w}" stroke-dasharray="4.5 2" d="${d}"/><path stroke="${m.rim}" stroke-width="${w * 0.3}" stroke-dasharray="4.5 2" d="${d}"/></g>`;

const HANDLE: Ramp = { lo: '#7a2c33', mid: '#c9473f', hi: '#e2694f', rim: '#ffb496' };
type Draw = (t: GearTier, m: Metal, width: number) => string;

/** A clamp, then a cage, then a crown round the muzzle. The middle stays open so the gun shows. */
const barrel: Draw = (t, m, w) => {
  const wide = Math.min(w + 9, 25), mid = bar(-w - 4, -12, -w + 3, 14, m) + bar(w - 3, -12, w + 4, 14, m);
  const band = (y: number, h: number, over = 3) => bar(-w - over, y, w + over, y + h, m);
  if (t === 1) return band(-5, 10) + bolts(`${-w + 2} 0 ${w - 2} 0`, m.light.core);
  if (t === 2) return mid + band(-14, 8) + band(8, 8) + bolts(`${-w + 3} 12 0 12 ${w - 3} 12`, m.light.core);
  const vents = both((p) => plate(p(`${-w} -16 ${-wide} -10 ${-wide} 4 ${-w} 12`), m, 3) + flat(p(box(-wide + 2, -6, -wide + 4, 2)), m.light.main), 0);
  if (t === 3) return vents + mid + band(-18, 9) + band(10, 10, 4) + gem(0, 15, 4.5, m.light);
  const spikes = both((p) => plate(p(`${-w - 5} -8 ${-w - 5} -30 ${-w + 1} -40 ${-w + 3} -8`), m, 3) + line(p(`${-w - 1} -30 ${-w - 1} -12`), m.light.main, 2), 0);
  if (t === 4) return spikes + vents + mid + band(-16, 8) + band(10, 12, 5) + gem(0, 16, 6, m.light);
  const wings = both((p) => plate(p(`${-w + 2} 30 ${-wide} 18 ${-wide} -14 ${-w - 3} -2 ${-w + 2} 8`), m, 4) + flat(p(`${-wide + 3} 14 ${-wide + 3} -4 ${-wide + 6} 4 ${-wide + 6} 16`), m.light.main), 0);
  return spikes + wings + mid + band(-20, 10, 4) + plate(`${-w - 6} 10 0 16 ${w + 6} 10 ${w + 4} 26 0 34 ${-w - 4} 26`, m, 4) + gem(0, 24, 8, m.light) + bolts(`${-w + 2} -15 0 -15 ${w - 2} -15`, m.light.main, 4);
};

const drum = (x: number, y: number, r: number, m: Metal, shells: number) => {
  const ring = r * 0.62, step = ((2 * Math.PI * ring) / shells).toFixed(2);
  const dots = (stroke: string, size: number) => `<circle cx="${x}" cy="${y}" r="${ring.toFixed(2)}" stroke="${stroke}" stroke-width="${size.toFixed(1)}" stroke-dasharray="0 ${step}"/>`;
  return `${disc(x, y, r, m.lo, INK, 3)}${disc(x - 0.8, y - 0.8, r * 0.86, m.mid)}<g fill="none" stroke-linecap="round"><path stroke="${m.rim}" stroke-width="2" d="M${(x - r * 0.84).toFixed(1)} ${y}A${(r * 0.84).toFixed(1)} ${(r * 0.84).toFixed(1)} 0 0 1 ${x} ${(y - r * 0.84).toFixed(1)}"/>${dots(INK, r * 0.4 + 2)}${dots(m.light.main, r * 0.4)}</g>${disc(x, y, r * 0.24, INK)}${disc(x, y, r * 0.14, m.light.core)}`;
};
/** A tin of corks, then drums, then a revolver that feeds itself. */
const loader: Draw = (t, m) => {
  if (t === 1) return bar(-8, -9, 8, 10, m) + line('-5 -2 5 -2|-5 3 5 3', INK, 2);
  if (t === 2) return drum(0, 0, 12, m, 5);
  if (t === 3) return belt('M-4 8Q-24 14 -30 -8', m, 8) + drum(0, 0, 15, m, 6);
  if (t === 4) return belt('M-4 8Q-32 20 -40 -14', m, 10) + drum(15, 11, 11, m, 5) + drum(-2, 0, 16, m, 6) + gem(-2, 0, 5, m.light);
  return belt('M6 14Q-34 34 -50 -18', m, 13) + drum(20, 14, 13, m, 5) + drum(-3, 2, 21, m, 8) + gem(-3, 2, 7, m.light);
};

/** One plate from a tram, then a breastplate either side of the heart, then shoulders. */
const plating: Draw = (t, m) => {
  if (t === 1) return plate('-42 -22 -17 -18 -18 6 -38 4', m, 4) + bolts('-37 -17 -22 -14 -23 1 -34 0', m.light.core);
  const chest = both((p) => plate(p(t < 4 ? '-44 -24 -16 -20 -21 0 -16 18 -34 12' : '-48 -28 -14 -22 -21 0 -14 24 -38 16'), m, 5) + bolts(p('-37 -17 -30 7'), m.light.core), 0);
  if (t === 2) return chest;
  const collar = plate(t === 3 ? '-18 -30 18 -30 10 -17 0 -14 -10 -17' : '-26 -36 26 -36 14 -18 0 -14 -14 -18', m, 4) + gem(0, -21, t === 3 ? 3.5 : 5, m.light);
  if (t === 3) return chest + collar;
  const pads = both((p) => (t === 5 ? plate(p('-58 -38 -70 -70 -46 -46'), m, 3) + plate(p('-44 -44 -46 -72 -32 -44'), m, 3) : plate(p('-56 -40 -62 -62 -42 -46'), m, 3))
    + plate(p(t === 5 ? '-76 -14 -70 -40 -44 -52 -24 -42 -26 -26 -52 -22' : '-70 -16 -64 -36 -42 -46 -26 -38 -28 -26 -50 -22'), m, 6) + gem(p('-52 -34').split(' ').map(Number)[0]!, -34, t === 5 ? 6 : 4, m.light), 0);
  const belly = t === 5 ? both((p) => plate(p('-34 20 -12 28 -8 40 -28 36'), m, 4), 0) : '';
  return belly + chest + collar + pads;
};

const can = (x: number, top: number, w: number, end: number, m: Metal) => bar(x - w, top, x + w, end, m) + bar(x - w + 3, top - 6, x + w - 3, top, m) + flat(box(x - w + 3, top + 10, x + w - 3, top + 15), m.light.main);
/** A battery over the shoulder, then a power station. */
const generator: Draw = (t, m) => {
  if (t === 1) return can(0, -10, 8, 40, m);
  if (t === 2) return can(0, -20, 10, 40, m) + line('-7 2 7 2', m.light.core, 2);
  const pylon = (x: number, top: number) => bar(x - 3, top + 6, x + 3, 20, m) + gem(x, top + 2, 5, m.light);
  if (t === 3) return pylon(-9, -42) + can(6, -22, 9, 40, m);
  const spark = (d: string) => `<path fill="none" stroke="${m.light.main}" stroke-width="4" stroke-opacity=".45" d="${d}"/><path fill="none" stroke="${m.light.core}" stroke-width="1.5" d="${d}"/>`;
  return pylon(-11, -48) + pylon(9, -54) + spark('M-11 -46L-4 -54L1 -45L9 -52') + can(0, -26, 13, 40, m);
};
/** The last generator needs a ring as big as the robot. */
const ring = (m: Metal) => {
  const teeth = Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30 + 15} 100 112)" d="M94 27L100 15 106 27Z"/>`).join('');
  return `<g fill="${m.mid}" stroke="${INK}" stroke-width="2.5">${teeth}</g><g fill="none"><circle cx="100" cy="112" r="82" stroke="${INK}" stroke-width="12"/><circle cx="100" cy="112" r="82" stroke="${m.lo}" stroke-width="8"/><circle cx="99" cy="111" r="83" stroke="${m.hi}" stroke-width="4"/><circle cx="100" cy="112" r="76" stroke="${m.light.main}" stroke-width="2"/></g>`;
};

/** A magnifying glass for one eye, then a watchmaker's worst day. The other eye stays free. */
const optics: Draw = (t, m) => {
  const lens = (x: number, y: number, r: number) => disc(x, y, r + 1.5, m.mid, INK, 2.5) + `<path fill="none" stroke="${m.rim}" stroke-width="1.5" d="M${x - r - 0.5} ${y}A${r + 0.5} ${r + 0.5} 0 0 1 ${x} ${y - r - 0.5}"/>` + disc(x, y, r - 2, m.light.main, m.light.deep) + disc(x - r * 0.25, y - r * 0.28, r * 0.25, m.light.core);
  if (t === 1) return line('6 -2 16 -5', INK, 5) + line('6 -2 16 -5', m.hi, 2.5) + lens(0, 0, 7);
  const side = plate('6 -8 18 -10 20 4 8 6', m, 3);
  if (t === 2) return side + lens(0, 0, 8);
  const scope = plate('11 -24 19 -25 21 -4 12 -3', m, 3) + flat('12.500 -23 17.500 -23.500 18 -18 13 -17.500', m.light.main);
  if (t === 3) return scope + side + lens(0, 0, 9);
  if (t === 4) return line('17 -20 24 -40', INK, 5) + line('17 -20 24 -40', m.rim, 2) + gem(24, -40, 4, m.light) + scope + side + lens(12, -12, 6) + lens(0, 0, 10);
  return plate('-37 -11 -50 -36 -30 -20 -11 -19 6 -21 27 -46 24 -16 8 -14 -11 -12', m, 3) + gem(-11, -17, 4.5, m.light) + scope + plate('6 -8 22 -10 24 6 8 8', m, 3) + lens(17, 9, 6) + lens(16, -10, 6.5) + lens(0, 0, 10);
};

const wrench = (x: number, y: number, turn: number, s: number, m: Metal) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${mass('-3 0 -3 -18 -8 -23 -8 -32 -3 -33 -3 -26 3 -26 3 -33 8 -32 8 -23 3 -18 3 0', INK, m.mid)}${line('-1.500 0 -1.500 -19 -6 -24 -6 -30', m.rim)}</g>`;
/** A belt with a pouch, then a workshop. */
const toolkit: Draw = (t, m, w) => {
  const strap = mass(`${-w} -4 0 0 ${w} -4 ${w} 4 0 9 ${-w} 4`, INK, t === 1 ? '#68473a' : m.mid) + line(`${-w} -2.500 0 1.500 ${w} -2.500`, t === 1 ? '#b98d70' : m.rim) + (t < 3 ? bar(-6, -3, 6, 9, m) : gem(0, 4, 4 + t, m.light));
  const x = -w - 2;
  if (t === 1) return strap + bar(x - 7, 0, x + 8, 15, m) + line(`${x - 5} 5 ${x + 6} 5`, INK, 1.5);
  if (t === 2) return wrench(x, 6, -14, 0.8, m) + strap + bar(x - 9, 0, x + 9, 18, m) + line(`${x - 7} 6 ${x + 7} 6`, INK, 1.5);
  const s = t === 3 ? 1 : t === 4 ? 1.2 : 1.5, r = 12 * s, top = 2, end = top + 20 * s, half = 2.2 * s, cy = (top + end) / 2 + 2;
  const plus = flats(`${box(x - half, cy - 3 * half, x + half, cy + 3 * half)}|${box(x - 3 * half, cy - half, x + 3 * half, cy + half)}`, m.light.core);
  const chest = bar(x - r, top, x + r, end, m) + bar(x - r - 2, top - 2, x + r + 2, top + 5, m) + plus;
  const tools = wrench(x - 5 * s, 8, -16, t === 5 ? 1.1 : s, m) + (t >= 4 ? flat(box(x + 3, -26, x + 7, 0), INK) + flat(box(x + 4, -25, x + 6, 0), m.rim) + bar(x + 1, -15, x + 9, 4, HANDLE) : '');
  const pouch = bar(w - 8, 2, w + 7, 18, m);
  return tools + (t === 5 ? wrench(x - 14, 8, -48, 0.95, m) : '') + strap + pouch + chest;
};

export const SLOTS = ['barrel', 'loader', 'plating', 'generator', 'optics', 'toolkit'] as const satisfies readonly PartSlot[];
/** The part that carries each piece, and how far a Legendary one shines. */
const DRAW: Readonly<Record<PartSlot, { readonly part: PartName; readonly draw: Draw; readonly shine: number }>> = {
  barrel: { part: 'prop', draw: barrel, shine: 40 },
  loader: { part: 'prop', draw: loader, shine: 40 },
  plating: { part: 'body', draw: plating, shine: 55 },
  generator: { part: 'back', draw: generator, shine: 50 },
  optics: { part: 'head', draw: optics, shine: 45 },
  toolkit: { part: 'body', draw: toolkit, shine: 48 },
};

export interface Piece { readonly part: PartName; /** Drawn before the part. */ readonly under: string; /** Drawn after it. */ readonly over: string }

/** One piece of gear, drawn to fit the robot. Gradient ids start with `id`. The back of a final machine would hide a generator, so `final` puts it in front. */
export function gearPiece(robot: RobotId, slot: PartSlot, tier: GearTier, id: string, final: boolean): Piece {
  const { part, draw, shine } = DRAW[slot], { x, y, scale, turn, width } = FITS[robot][slot], m = METALS[tier];
  const svg = `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}${scale === 1 ? '' : ` scale(${scale})`}">${draw(tier, m, width)}</g>`;
  // The light ends inside the canvas, so no edge ever shows.
  const r = Math.min(shine, x, ART_W - x), light = `${id}-${slot}`;
  const halo = tier < 5 ? '' : `<defs><radialGradient id="${light}"><stop stop-color="#ffd34f" stop-opacity="${part === 'body' ? 0.3 : 0.6}"/><stop offset="1" stop-color="#ffb01c" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${shine}" fill="url(#${light})"/>`;
  if (slot !== 'generator') return { part, under: halo, over: svg };
  const under = halo + (tier === 5 ? ring(m) : '');
  return final ? { part, under, over: svg } : { part, under: under + svg, over: '' };
}
