import type { Point } from '../contracts/art';
import type { TurretId } from '../contracts/ids';
import { bolts, BONE, both, disc, flat, flats, INK, line, plate, seam, STEEL, type Energy, type Ramp } from './kit';

/** Every gun is drawn on this square and stands on its lower edge. The head turns around the pivot and is drawn pointing up. */
export const TURRET_BOX = 120;
export const TURRET_PIVOT: Point = { x: 60, y: 74 };
/** Levels where the look changes. The first is the day it is bought. */
export const TURRET_LOOKS = [1, 5, 10, 15, 20] as const;

export interface TurretArt {
  /** Stands still. Inner SVG markup, without an <svg> tag. */
  readonly base: string;
  /** Drawn over the base, and turns. */
  readonly head: string;
  /** Where shots or light leave while the head points up. */
  readonly muzzle: Point;
}
/** Index into TURRET_LOOKS. */
export const turretLook = (level: number): number => Math.max(0, TURRET_LOOKS.filter((l) => level >= l).length - 1);

const TIN: Ramp = { lo: '#4a5457', mid: '#7d8988', hi: '#a2adaa', rim: '#e2e9e1' };
const WOOD: Ramp = { lo: '#6b4a2c', mid: '#a67a48', hi: '#c4985f', rim: '#efcd94' };
const RUST: Ramp = { lo: '#6b3826', mid: '#a05b3a', hi: '#c27a4d', rim: '#f2b988' };
const IRON: Ramp = { lo: '#23272e', mid: '#454c57', hi: '#667080', rim: '#aeb9c6' };
const GUNMETAL: Ramp = { lo: '#3a4350', mid: '#66717f', hi: '#929eac', rim: '#dfe8ee' };
const BRASS: Ramp = { lo: '#8a5a1e', mid: '#d99a34', hi: '#f2bf57', rim: '#fff0b8' };
const COPPER: Ramp = { lo: '#7c3a20', mid: '#c8693a', hi: '#ea9058', rim: '#ffd3a0' };
const GREEN: Ramp = { lo: '#1f4a37', mid: '#3a8058', hi: '#5aa674', rim: '#b6f0be' };
const CRIMSON: Ramp = { lo: '#6d1f2b', mid: '#b8323a', hi: '#dc5449', rim: '#ffb59c' };
const FROST: Ramp = { lo: '#2a5a86', mid: '#5b9cc9', hi: '#93c9e6', rim: '#f2fdff' };
const NAVY: Ramp = { lo: '#16294a', mid: '#2b4a7c', hi: '#4570a6', rim: '#9cc8f0' };
const ICE: Ramp = { lo: '#4f9fd8', mid: '#9adcf8', hi: '#cdf2ff', rim: '#ffffff' };
const VIOLET: Ramp = { lo: '#33225e', mid: '#5c3f9e', hi: '#8462cc', rim: '#d6bcff' };
const YELLOW: Ramp = { lo: '#9a6414', mid: '#eaa928', hi: '#ffcb4e', rim: '#fff2ae' };
const EMBER: Ramp = { lo: '#ff7a2e', mid: '#ffb54a', hi: '#ffe9a8', rim: '#ffe9a8' };
const VOID: Ramp = { lo: INK, mid: '#0b1218', hi: '#1d2a33', rim: '#667080' };

const LEAF: Energy = { deep: '#1d6a3a', main: '#6fe08a', core: '#eafff0' };
const HEAT: Energy = { deep: '#7a2414', main: '#ff7a2e', core: '#ffe9a8' };
const COLD: Energy = { deep: '#1b5a94', main: '#6fd0ff', core: '#f4fdff' };
const VOLT: Energy = { deep: '#6a1f8a', main: '#ff7ae6', core: '#fff0ff' };
const MEND: Energy = { deep: '#14655a', main: '#5cf0c4', core: '#effff8' };

const CX = TURRET_PIVOT.x, CY = TURRET_PIVOT.y;
/** The same on both sides, lit from the left on both. */
const pair = (draw: (at: (points: string) => string, left: boolean) => string) => both(draw, CX);
/** One thing at the same distance to the left and to the right. */
const sides = (distance: number, draw: (x: number, side: -1 | 1) => string) => draw(CX - distance, -1) + draw(CX + distance, 1);
const turned = (degrees: number, x: number, y: number, inner: string) => `<g transform="rotate(${degrees} ${x} ${y})">${inner}</g>`;
/** A plate given by its left, top, right and bottom, narrower at the top by `cut` on each side. */
const block = (l: number, t: number, r: number, b: number, ramp: Ramp, bevel = 3, cut = 0) => plate(`${l + cut} ${t} ${r - cut} ${t} ${r} ${b} ${l} ${b}`, ramp, bevel);
const oval = (x: number, y: number, rx: number, ry: number, fill: string, edge = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${edge ? ` stroke="${edge}" stroke-width="3"` : ''}/>`;
/** A round lamp of energy in a dark ring. */
const lamp = (x: number, y: number, r: number, e: Energy) => disc(x, y, r, e.deep, INK, 2.5) + disc(x, y, r * 0.7, e.main) + disc(x - r * 0.12, y - r * 0.15, r * 0.36, e.core);
const ball = (x: number, y: number, r: number, ramp: Ramp) => disc(x, y, r, ramp.mid, INK, 3) + disc(x - r * 0.16, y - r * 0.18, r * 0.68, ramp.hi) + disc(x - r * 0.32, y - r * 0.36, r * 0.26, ramp.rim);
/** The joint the head turns on. */
const hub = (r: number, ramp: Ramp, e?: Energy) => disc(CX, CY, r, ramp.mid, INK, 3) + disc(CX - r * 0.12, CY - r * 0.12, r * 0.74, ramp.hi) + (e ? lamp(CX, CY, r * 0.58, e) : disc(CX, CY, r * 0.34, INK));
/** Slanted warning stripes in a strip. */
const hazard = (l: number, t: number, r: number, b: number) => {
  const w = b - t, dark: string[] = [];
  for (let x = l + 2; x + w + 4.5 <= r + 1; x += 9) dark.push(`${x + w} ${t} ${x + w + 4.5} ${t} ${x + 4.5} ${b} ${x} ${b}`);
  return flat(`${l} ${t} ${r} ${t} ${r} ${b} ${l} ${b}`, YELLOW.hi) + flats(dark.join('|'), INK);
};
const fire = (x: number, y: number, w: number, h: number) => {
  const tongue = (k: number, fill: string) => flat([-0.5, 0, -0.42, -0.45, -0.24, -0.3, -0.12, -1, 0.1, -0.5, 0.26, -0.8, 0.36, -0.35, 0.5, 0].map((v, i) => (i % 2 ? y + v * h * k : x + v * w * k).toFixed(1)).join(' '), fill);
  return tongue(1, HEAT.main) + tongue(0.62, HEAT.core);
};

/** One gun at one look. Drawings of the five looks share parts, never the outline. */
type Draw = (look: number) => { readonly base: string; readonly head: string; /** Height of the muzzle. */ readonly muzzle: number };

const missile = (x: number, y: number, w: number, h: number, nose: Ramp) => {
  const half = w / 2, n = h * 0.36;
  return block(x - half, y + n, x + half, y + h, BONE, 2.5) + flat(`${x - half + 1.5} ${y + n + 5} ${x + half - 1.5} ${y + n + 5} ${x + half - 1.5} ${y + n + 9} ${x - half + 1.5} ${y + n + 9}`, nose.mid) +
    plate(`${x} ${y} ${x + half * 0.7} ${y + n * 0.5} ${x + half + 0.5} ${y + n + 1} ${x - half - 0.5} ${y + n + 1} ${x - half * 0.7} ${y + n * 0.5}`, nose, 2.5);
};
const missileRack: Draw = (look) => {
  if (look === 0) return {
    muzzle: 30,
    base: pair((m) => plate(m('54 74 64 74 42 118 30 118'), WOOD, 3)) + block(38, 95, 82, 102, WOOD, 2) + bolts('44 98.500 76 98.500', TIN.rim, 3),
    head: block(51, 52, 69, 90, TIN, 3) + missile(60, 28, 17, 50, GREEN) + block(47, 62, 73, 69, WOOD, 2) + bolts('51 65.500 69 65.500', TIN.rim, 3) + disc(60, 80, 4, INK),
  };
  if (look === 1) return {
    muzzle: 24,
    base: block(47, 76, 73, 110, STEEL, 4, 3) + block(32, 105, 88, 118, STEEL, 4, 6) + bolts('42 112 78 112', STEEL.rim, 3.5),
    head: sides(18, (x) => missile(x, 22, 17, 40, GREEN)) + block(50, 62, 70, 82, STEEL, 3) + pair((m) => plate(m('31 46 53 46 53 86 35 86 31 78'), GREEN, 4) + flats(m('35 54 49 54 49 58 35 58|35 64 49 64 49 68 35 68'), INK)) + hub(9, TIN),
  };
  if (look === 2) return {
    muzzle: 14,
    base: plate('42 78 78 78 88 106 32 106', STEEL, 4) + pair((m) => plate(m('38 92 48 96 44 118 22 118 24 108'), BONE, 4)) + block(46, 100, 74, 118, GREEN, 4),
    head: sides(22, (x) => missile(x, 11, 26, 58, CRIMSON)) + pair((m) => plate(m('20 50 25 46 56 52 56 90 36 92 22 76'), GREEN, 5) + flats(m('28 60 50 63 50 68 28 65'), INK) + plate(m('16 44 24 42 27 66 18 62'), BONE, 3)) + block(52, 48, 68, 92, STEEL, 3) + hub(12, BONE, LEAF),
  };
  if (look === 3) return {
    muzzle: 14,
    base: plate('44 78 76 78 84 104 36 104', STEEL, 4) + pair((m) => plate(m('42 88 32 86 10 108 10 118 34 118'), GREEN, 5) + plate(m('8 106 22 102 28 118 6 118'), BONE, 3)) + block(42, 100, 78, 118, STEEL, 4) + seam('50 109 70 109', LEAF, 3),
    head: pair((m, left) => turned(left ? -16 : 16, CX, CY, missile(left ? 30 : 74, 9, 16, 44, GREEN) + missile(left ? 46 : 90, 9, 16, 44, GREEN) + plate(m('19 38 56 38 56 72 47 80 19 72'), GREEN, 5) + flats(m('24 46 51 46 51 51 24 51'), INK) + seam(m('25 60 48 60'), LEAF, 3) + plate(m('16 34 58 34 58 41 16 41'), BONE, 3))) + plate('48 46 60 36 72 46 72 86 60 94 48 86', STEEL, 4) + hub(12, BONE, LEAF),
  };
  return {
    muzzle: 6,
    base: pair((m) => plate(m('44 84 30 80 4 104 2 118 34 118'), GREEN, 5) + plate(m('2 104 14 96 24 106 26 118 2 118'), BONE, 4) + seam(m('24 95 34 111'), LEAF, 3)) + block(36, 88, 84, 118, STEEL, 5, 5) + plate('46 98 74 98 70 112 60 117 50 112', BRASS, 4) + lamp(60, 105, 5, LEAF),
    head: pair((m, left) => turned(left ? -20 : 20, CX, CY, missile(left ? 27 : 93, 17, 14, 36, GREEN) + missile(left ? 41 : 79, 12, 14, 36, GREEN) + plate(m('17 42 50 38 50 74 40 82 19 74'), GREEN, 5) + plate(m('14 38 50 34 50 42 14 46'), BONE, 3) + seam(m('22 56 40 54|24 66 40 65'), LEAF, 3))) +
      sides(13, (x) => missile(x, 5, 23, 60, CRIMSON)) + plate('33 44 48 50 60 46 72 50 87 44 86 82 74 96 46 96 34 82', GREEN, 6) + plate('30 40 48 47 60 42 72 47 90 40 88 52 72 57 60 53 48 57 32 52', BRASS, 3) + hub(15, BONE, LEAF),
  };
};

const barrel = (x: number, top: number, bottom: number, w: number) => block(x - w / 2, top + 6, x + w / 2, bottom, GUNMETAL, w * 0.28) + block(x - w * 0.75, top, x + w * 0.75, top + 10, GUNMETAL, 2.5) + flat(`${x - w * 0.4} ${top + 1.5} ${x + w * 0.4} ${top + 1.5} ${x + w * 0.4} ${top + 4} ${x - w * 0.4} ${top + 4}`, '#ffb347');
/** Glowing slots across a barrel, for one that never cools down. */
const slots = (x: number, y: number, half: number, n: number) => seam(Array.from({ length: n }, (_, i) => `${x - half} ${y + i * 8} ${x + half} ${y + i * 8}`).join('|'), HEAT, 3);
const chatterGun: Draw = (look) => {
  if (look === 0) return {
    muzzle: 28,
    base: block(55, 78, 65, 104, TIN, 3) + plate('42 96 78 96 73 118 47 118', RUST, 4) + line('43 101 77 101', INK, 2),
    head: barrel(60, 28, 66, 9) + ball(80, 72, 11, TIN) + block(48, 60, 72, 88, RUST, 4) + flats('53 66 67 66 67 69 53 69|53 73 67 73 67 76 53 76', INK),
  };
  if (look === 1) return {
    muzzle: 22,
    base: pair((m) => plate(m('52 78 62 78 40 118 24 118'), STEEL, 3)) + block(52, 76, 68, 112, STEEL, 3),
    head: sides(11, (x) => barrel(x, 22, 64, 9)) + [0, 1, 2, 3].map((i) => block(81 + i * 2, 68 + i * 7, 91 + i * 2, 73 + i * 7, BRASS, 1.5)).join('') + plate('38 56 82 56 84 82 74 92 46 92 36 82', CRIMSON, 5) + line('44 64 76 64', INK, 3) + hub(9, TIN),
  };
  if (look === 2) return {
    muzzle: 12,
    base: plate('46 78 74 78 80 106 40 106', IRON, 4) + block(26, 102, 94, 118, STEEL, 4, 6) + pair((m) => plate(m('24 98 38 98 42 118 20 118'), CRIMSON, 4)),
    head: sides(12, (x) => barrel(x, 11, 62, 13)) + pair((m) => plate(m('38 40 42 58 42 90 28 92 14 72 20 48'), CRIMSON, 5) + line(m('22 70 36 76'), CRIMSON.rim, 2)) + block(38, 54, 82, 90, IRON, 4) + pair((m) => flats(m('43 60 54 60 54 64 43 64'), '#ffc873')) + hub(11, BONE),
  };
  if (look === 3) return {
    muzzle: 8,
    base: plate('44 78 76 78 82 104 38 104', IRON, 4) + pair((m) => plate(m('42 90 30 92 14 106 10 118 40 118'), CRIMSON, 5) + plate(m('20 109 34 109 34 118 20 118'), BRASS, 2)) + block(42, 100, 78, 118, STEEL, 4),
    head: sides(37, (x) => disc(x, 70, 19, IRON.mid, INK, 3) + disc(x, 70, 14, BRASS.mid) + disc(x - 1, 69, 10, BRASS.hi) + bolts(`${x} 60 ${x - 9} 66 ${x + 9} 66 ${x - 6} 77 ${x + 6} 77`, IRON.lo, 5) + disc(x, 70, 4, INK)) +
      sides(13, (x) => barrel(x, 7, 40, 13) + block(x - 9, 22, x + 9, 62, CRIMSON, 4) + slots(x, 29, 4, 3)) + plate('36 54 60 48 84 54 86 84 74 95 46 95 34 84', CRIMSON, 5) + hub(12, BONE, HEAT),
  };
  return {
    muzzle: 5,
    base: pair((m) => plate(m('46 82 28 84 6 102 2 118 40 118'), CRIMSON, 6) + plate(m('4 100 20 90 28 100 22 118 2 118'), BONE, 4) + seam(m('32 94 30 111'), HEAT, 3)) + block(38, 86, 82, 118, IRON, 5, 4) + [46, 56, 66].map((x) => block(x, 100, x + 8, 112, BRASS, 2)).join(''),
    head: sides(42, (x) => barrel(x, 13, 64, 14) + slots(x, 34, 4, 2)) + sides(15, (x) => barrel(x, 4, 62, 17) + slots(x, 24, 5, 3)) + pair((m) => plate(m('32 48 38 62 38 92 24 96 6 80 4 58 14 52'), CRIMSON, 6) + plate(m('2 54 14 46 32 44 34 53 16 58 6 68'), BONE, 4)) +
      plate('36 50 60 58 84 50 86 82 72 98 48 98 34 82', IRON, 5) + plate('44 60 60 66 76 60 74 70 60 77 46 70', BRASS, 3) + hub(13, BONE, HEAT),
  };
};

/** A bowl with its glass on top, `r` wide to each side. */
const bowl = (x: number, y: number, r: number, h: number) =>
  plate(`${x - r} ${y} ${x + r} ${y} ${x + r * 0.82} ${y + h * 0.5} ${x + r * 0.4} ${y + h} ${x - r * 0.4} ${y + h} ${x - r * 0.82} ${y + h * 0.5}`, NAVY, r * 0.22) + line(`${x - r * 0.72} ${y + h * 0.42} ${x + r * 0.72} ${y + h * 0.42}`, FROST.hi, 3) +
  oval(x, y, r, r * 0.3, COLD.deep, INK) + oval(x, y, r * 0.82, r * 0.2, COLD.main) + oval(x - r * 0.1, y - 0.5, r * 0.5, r * 0.1, COLD.core);
const crystal = (x: number, top: number, bottom: number, w: number) => {
  const half = w / 2, waist = top + (bottom - top) * 0.36;
  return plate(`${x} ${top} ${x + half} ${waist} ${x + half * 0.7} ${bottom} ${x - half * 0.7} ${bottom} ${x - half} ${waist}`, ICE, w * 0.24) + flat(`${x} ${top + 5} ${x + half * 0.16} ${waist + 2} ${x} ${bottom - 2} ${x - half * 0.3} ${waist + 2}`, '#ffffff');
};
const coldLamp: Draw = (look) => {
  if (look === 0) return {
    muzzle: 38,
    base: block(56, 74, 64, 112, TIN, 2.5) + plate('38 110 82 110 88 118 32 118', WOOD, 2.5) + line('62 84 72 96 66 108', INK, 2.5),
    head: disc(60, 42, 12, COLD.main, INK, 3) + disc(57, 39, 6, COLD.core) + plate('42 44 78 44 70 62 66 82 54 82 50 62', TIN, 4) + line('48 47 48 36 60 27 72 36 72 47', INK, 2.5) + block(53, 70, 67, 76, RUST, 2),
  };
  if (look === 1) return {
    muzzle: 40,
    base: plate('46 98 74 98 88 118 32 118', STEEL, 4) + pair((m) => plate(m('24 66 34 64 38 90 54 98 54 106 34 100 26 88'), STEEL, 3)),
    head: bowl(60, 42, 30, 42) + sides(28, (x) => disc(x, 72, 6, TIN.hi, INK, 3)),
  };
  if (look === 2) return {
    muzzle: 26,
    base: plate('48 78 72 78 80 106 40 106', NAVY, 4) + plate('30 104 90 104 98 118 22 118', FROST, 4) + seam('48 111 72 111', COLD, 2.5),
    head: block(26, 68, 94, 80, STEEL, 4) + sides(27, (x, side) => turned(side * 13, CX, CY, bowl(x, 28, 22, 42))) + plate('50 58 60 50 70 58 70 88 60 95 50 88', FROST, 4) + hub(9, NAVY, COLD),
  };
  if (look === 3) return {
    muzzle: 12,
    base: plate('46 78 74 78 82 104 38 104', NAVY, 4) + pair((m) => plate(m('40 92 26 94 10 118 38 118'), FROST, 4) + plate(m('18 98 24 108 20 118 8 118 12 106'), ICE, 3)) + block(38, 102, 82, 118, NAVY, 4),
    head: sides(20, (x) => crystal(x, 22, 60, 17)) + crystal(60, 6, 62, 25) + plate('10 44 28 54 60 58 92 54 110 44 100 68 76 86 44 86 20 68', NAVY, 6) + plate('6 38 22 46 60 52 98 46 114 38 112 47 94 57 60 62 26 57 8 47', FROST, 3) + seam('30 68 90 68', COLD, 3) + hub(11, FROST, COLD),
  };
  return {
    muzzle: 5,
    base: pair((m) => plate(m('44 82 28 84 6 106 4 118 40 118'), NAVY, 5) + plate(m('10 92 18 104 16 118 2 118 2 104'), ICE, 3) + plate(m('28 90 34 104 30 118 18 118 22 104'), ICE, 3)) + block(38, 88, 82, 118, NAVY, 5, 4) + plate('50 98 70 98 66 112 60 117 54 112', FROST, 3) + lamp(60, 104, 4.5, COLD),
    head: sides(14, (x, side) => turned(side * 30, CX, CY, bowl(x, 19, 17, 40))) + sides(4, (x, side) => turned(side * 62, CX, CY, bowl(x, 25, 14, 34))) + sides(14, (x) => crystal(x, 18, 62, 16)) + crystal(60, 5, 66, 27) +
      plate('28 56 44 60 60 54 76 60 92 56 90 82 74 98 46 98 30 82', NAVY, 6) + plate('22 50 42 56 60 49 78 56 98 50 94 63 76 68 60 62 44 68 26 63', FROST, 3) + hub(14, FROST, COLD),
  };
};

/** Turns of copper, from `w0` to each side at the top to `w1` at the bottom. */
const coil = (top: number, n: number, w0: number, w1: number, h = 8) => Array.from({ length: n }, (_, i) => {
  const w = w0 + ((w1 - w0) * i) / (n - 1), y = top + i * h;
  return `<rect x="${CX - w}" y="${y}" width="${w * 2}" height="${h}" rx="${h / 2}" fill="${COPPER.mid}" stroke="${INK}" stroke-width="2.5"/>${line(`${CX - w + 4} ${y + 2.6} ${CX + w * 0.4} ${y + 2.6}`, COPPER.rim)}`;
}).join('');
const sparkPole: Draw = (look) => {
  if (look === 0) return {
    muzzle: 29,
    base: block(38, 92, 82, 118, WOOD, 4) + line('38 105 82 105', WOOD.lo) + block(45, 86, 53, 93, TIN, 2) + block(67, 86, 75, 93, COPPER, 2) + seam('54 97 60 103 56 107 64 114', VOLT, 2.5),
    head: block(56, 34, 64, 92, WOOD, 2) + line('55 60 65 56|55 67 65 63|55 74 65 70|55 81 65 77', COPPER.hi, 3) + ball(60, 29, 10, TIN),
  };
  if (look === 1) return {
    muzzle: 22,
    base: plate('42 90 78 90 88 118 32 118', VIOLET, 4) + bolts('42 111 78 111', VIOLET.rim, 3.5),
    head: block(55, 30, 65, 60, STEEL, 3) + coil(46, 5, 11, 21) + block(34, 84, 86, 93, STEEL, 3) + ball(60, 23, 12, BRASS),
  };
  if (look === 2) return {
    muzzle: 20,
    base: plate('44 80 76 80 84 104 36 104', STEEL, 4) + pair((m) => plate(m('34 96 48 96 46 118 20 118'), VIOLET, 4)) + block(44, 100, 76, 118, VIOLET, 4),
    head: seam('30 20 42 26 50 14 60 24 70 14 78 26 90 20', VOLT, 3) + pair((m) => plate(m('54 58 40 50 34 24 24 26 28 56 44 72 54 74'), VIOLET, 4)) + sides(32, (x) => ball(x, 19, 10, COPPER)) + coil(56, 4, 14, 22) + hub(9, BONE, VOLT),
  };
  if (look === 3) return {
    muzzle: 10,
    base: plate('42 82 78 82 86 104 34 104', STEEL, 4) + pair((m) => plate(m('38 94 26 94 10 112 10 118 40 118'), VIOLET, 5)) + sides(40, (x) => ball(x, 98, 6, COPPER)) + block(40, 100, 80, 118, VIOLET, 4) + seam('50 109 70 109', VOLT, 3),
    head: coil(38, 6, 17, 31, 9) + `<rect x="10" y="17" width="100" height="25" rx="12.5" fill="${VIOLET.mid}" stroke="${INK}" stroke-width="3"/><rect x="16" y="20" width="76" height="7" rx="3.5" fill="${VIOLET.rim}"/>` + seam('20 34 100 34', VOLT, 3) + ball(60, 13, 9, BRASS) + plate('42 70 78 70 74 92 46 92', BONE, 4) + lamp(60, 80, 7, VOLT),
  };
  return {
    muzzle: 28,
    base: pair((m) => plate(m('44 84 26 84 4 106 2 118 40 118'), VIOLET, 6) + plate(m('2 102 12 92 24 104 24 118 2 118'), BONE, 4) + seam(m('32 94 28 112'), VOLT, 3)) + block(38, 90, 82, 118, STEEL, 5, 4) + lamp(60, 106, 6, VOLT),
    head: coil(58, 4, 20, 32, 9) + disc(60, 29, 25, VOLT.deep) + seam('60 29 28 22|60 29 92 22|60 29 46 52|60 29 74 52', VOLT, 2.5) + disc(60, 29, 16, VOLT.main, INK, 2) + disc(58, 27, 9, VOLT.core) +
      pair((m) => plate(m('52 66 30 62 10 44 8 18 22 3 28 6 20 22 24 40 38 50 54 52'), VIOLET, 5) + plate(m('8 18 22 3 28 6 20 22'), BRASS, 3) + seam(m('16 36 26 50 42 58'), VOLT, 3)) + plate('50 56 60 50 70 56 72 84 60 96 48 84', BONE, 4) + lamp(60, 73, 8, VOLT),
  };
};

/** An open spanner that holds light between its jaws. */
const spanner = (x: number, y: number, k: number, ramp: Ramp) => plate([-5, 16, -13, 6, -13, -8, -5, -16, -5, -3, 0, 2, 5, -3, 5, -16, 13, -8, 13, 6, 5, 16].map((v, i) => (i % 2 ? y + v * k : x + v * k)).join(' '), ramp, 3 * k);
const boom = (l: number, t: number, r: number, b: number) => {
  const n = Math.max(2, Math.round((b - t) / (r - l))), h = (b - t) / n;
  return block(l, t, r, b, YELLOW) + flat(`${l + 4} ${t + 4} ${r - 4} ${t + 4} ${r - 4} ${b - 3} ${l + 4} ${b - 3}`, INK) + line(Array.from({ length: n }, (_, i) => `${i % 2 ? r - 4 : l + 4} ${t + i * h + 3} ${i % 2 ? l + 4 : r - 4} ${t + (i + 1) * h}`).join('|'), YELLOW.hi, 3.5);
};
/** Crawler tracks as wide as `half` to each side. */
const track = (half: number) => {
  const n = Math.round(half / 7), gap = (half * 2 - 18) / (n - 1);
  return `<rect x="${CX - half}" y="100" width="${half * 2}" height="18" rx="9" fill="${IRON.mid}" stroke="${INK}" stroke-width="3"/>` + Array.from({ length: n }, (_, i) => disc(CX - half + 9 + i * gap, 109, 4.5, IRON.rim, INK, 2)).join('');
};
/** What raises the city's barrier. */
const dome = (x: number) => block(x - 5, 84, x + 5, 104, STEEL, 2) + `<path d="M${x - 10} 86a10 12 0 0 1 20 0Z" fill="${MEND.main}" stroke="${INK}" stroke-width="2.5"/>` + disc(x - 3, 80, 3, MEND.core);
const repairCrane: Draw = (look) => {
  if (look === 0) return {
    muzzle: 27,
    base: plate('34 94 86 94 78 112 42 112', WOOD, 4) + line('39 103 81 103', WOOD.lo) + ball(60, 109, 8, TIN) + block(55, 76, 65, 96, WOOD, 2),
    head: block(56, 40, 64, 88, WOOD, 2) + spanner(60, 33, 0.95, TIN) + line('54 58 66 54|54 64 66 60', BONE.hi, 3) + disc(60, 74, 5, TIN.hi, INK, 2.5),
  };
  if (look === 1) return {
    muzzle: 20,
    base: track(32) + plate('40 84 80 84 84 101 36 101', YELLOW, 4) + flat('45 88 57 88 56 96 44 96', MEND.main) + hazard(62, 90, 80, 96),
    head: boom(51, 38, 69, 90) + spanner(60, 25, 1.15, YELLOW) + hub(8, TIN),
  };
  if (look === 2) return {
    muzzle: 16,
    base: track(40) + plate('36 82 84 82 90 101 30 101', YELLOW, 4) + hazard(40, 90, 80, 97) + sides(42, dome),
    head: boom(47, 40, 73, 92) + pair((m) => plate(m('47 44 34 36 28 18 38 4 46 6 39 19 44 28 54 34'), BONE, 4)) + block(42, 34, 78, 46, YELLOW) + lamp(60, 28, 7, MEND) + hub(11, BONE, MEND),
  };
  if (look === 3) return {
    muzzle: 16,
    base: track(48) + plate('34 80 86 80 96 102 24 102', YELLOW, 5) + hazard(36, 91, 84, 98) + seam('40 86 80 86', MEND, 2.5),
    head: sides(0, (_, side) => turned(side * 25, CX, CY, boom(48, 30, 70, 78) + spanner(59, 19, 1.2, side < 0 ? YELLOW : BONE))) + plate('38 62 60 54 82 62 84 84 70 96 50 96 36 84', YELLOW, 5) + hub(14, BONE, MEND),
  };
  const ring = (r: number, colour: string, width: number, fill = 'none') => `<circle cx="60" cy="60" r="${r}" fill="${fill}" stroke="${colour}" stroke-width="${width}"/>`;
  return {
    muzzle: 20,
    base: track(56) + plate('30 82 90 82 104 102 16 102', YELLOW, 6) + hazard(32, 91, 88, 98) + sides(47, dome),
    head: Array.from({ length: 11 }, (_, i) => turned(-125 + i * 25, CX, 60, block(54, 6, 66, 18, YELLOW, 2.5))).join('') + ring(39, INK, 17) + ring(39, YELLOW.mid, 11) + `<path d="M23 48A39 39 0 0 1 60 21" fill="none" stroke="${YELLOW.rim}" stroke-width="4"/>` + ring(31, MEND.main, 2.5, MEND.deep) +
      sides(0, (_, side) => turned(side * 30, CX, CY, block(54, 34, 66, 80, STEEL) + spanner(60, 22, 1, BONE))) + boom(48, 34, 72, 92) + spanner(60, 25, 1.3, BONE) + lamp(60, 19, 6, MEND) + hub(14, BONE, MEND),
  };
};

const mouth = (y: number, rx: number, ry: number, hot = true) => oval(CX, y, rx, ry, '#0b1218', INK) + (hot ? oval(CX, y + ry * 0.25, rx * 0.72, ry * 0.55, HEAT.deep) + oval(CX, y + ry * 0.35, rx * 0.46, ry * 0.32, HEAT.main) : '');
const scrapMortar: Draw = (look) => {
  if (look === 0) return {
    muzzle: 46,
    base: plate('34 98 86 98 90 112 30 112', WOOD, 4) + sides(22, (x) => disc(x, 109, 9, IRON.lo, INK, 3) + disc(x, 109, 5, RUST.mid)) + pair((m) => plate(m('38 78 46 76 48 100 36 100'), TIN, 2.5)),
    head: plate('43 48 77 48 74 86 66 94 54 94 46 86', TIN, 5) + mouth(48, 17, 5.5, false) + block(41, 60, 79, 67, RUST, 2.5) + plate('58 72 70 71 69 83 59 84', RUST, 2.5) + bolts('61 75 67 80', TIN.rim, 2.5),
  };
  if (look === 1) return {
    muzzle: 38,
    base: block(30, 98, 90, 118, STEEL, 4, 5) + pair((m) => plate(m('30 72 42 70 46 102 30 102'), STEEL, 3)) + bolts('40 110 60 110 80 110', STEEL.rim, 3.5),
    head: plate('24 40 96 40 84 56 78 62 80 86 68 97 52 97 40 86 42 62 36 56', RUST, 6) + mouth(40, 35, 8, false) + line('42 66 78 66', INK, 3) + hub(9, TIN),
  };
  if (look === 2) return {
    muzzle: 34,
    base: plate('36 96 84 96 94 118 26 118', IRON, 5) + pair((m) => plate(m('24 74 36 70 44 100 26 106'), RUST, 4)) + fire(60, 116, 24, 14),
    head: fire(60, 38, 54, 32) + sides(41, (x) => block(x - 6, 34, x + 6, 70, COPPER)) + pair((m) => plate(m('20 62 38 68 38 80 16 74'), COPPER, 3)) + disc(60, 72, 29, IRON.mid, INK, 3) + `<path d="M35 66A26 26 0 0 1 60 46" fill="none" stroke="${IRON.rim}" stroke-width="4"/>` + block(28, 34, 92, 50, RUST, 4, 4) + mouth(35, 28, 6) + pair((m) => flats(m('40 66 56 66 56 71 42 71|43 77 56 77 56 82 47 82'), HEAT.main)),
  };
  if (look === 3) return {
    muzzle: 14,
    base: plate('34 90 86 90 98 118 22 118', IRON, 5) + pair((m) => plate(m('18 78 32 72 42 100 36 118 8 118 10 98'), RUST, 5) + bolts(m('20 108 30 108'), RUST.rim, 4)) + seam('48 108 72 108', HEAT, 3),
    head: sides(41, (x) => block(x - 4, 28, x + 4, 60, TIN, 2.5) + block(x - 8, 52, x + 8, 82, BRASS)) + plate('30 18 90 18 86 86 72 100 48 100 34 86', IRON, 7) + block(26, 28, 94, 42, RUST, 4) + block(27, 54, 93, 68, RUST, 4) + bolts('36 35 60 35 84 35 36 61 84 61', RUST.rim, 4.5) + mouth(17, 31, 8) + seam('44 48 76 48', HEAT, 3) + hub(10, BONE, HEAT),
  };
  return {
    muzzle: 14,
    base: pair((m) => plate(m('42 86 24 84 4 104 2 118 40 118'), RUST, 6) + plate(m('2 100 16 92 26 104 24 118 2 118'), BONE, 4)) + block(36, 92, 84, 118, IRON, 5, 4) + fire(60, 116, 30, 18) + line('50 98 50 117|60 98 60 117|70 98 70 117', INK, 3),
    head: sides(48, (x) => fire(x, 30, 16, 18) + block(x - 7, 28, x + 7, 80, COPPER, 3.5) + block(x - 9, 44, x + 9, 53, BRASS, 2.5)) + fire(60, 24, 62, 22) + plate('18 22 102 22 94 54 88 62 90 86 74 104 46 104 30 86 32 62 26 54', IRON, 7) + mouth(22, 39, 10) +
      pair((m) => flats(m('24 20 33 17 30 34|36 15.500 45 14 41 28|49 13.500 58 13 54 24'), BONE.rim) + plate(m('40 56 56 64 54 72 38 66'), EMBER, 2)) + plate('16 26 34 32 60 34 86 32 104 26 100 44 86 48 60 50 34 48 20 44', RUST, 4) + bolts('28 38 44 41 76 41 92 38', RUST.rim, 4.5) + plate('42 78 78 78 72 94 48 94', VOID, 2) + seam('52 80 52 92|60 80 60 92|68 80 68 92', HEAT, 3),
  };
};

const DRAWINGS: Readonly<Record<TurretId, Draw>> = { 'missile-rack': missileRack, 'chatter-gun': chatterGun, 'cold-lamp': coldLamp, 'spark-pole': sparkPole, 'repair-crane': repairCrane, 'scrap-mortar': scrapMortar };

/** The gun as it looks at this level. */
export function turretArt(id: TurretId, level: number): TurretArt {
  const { base, head, muzzle } = DRAWINGS[id](turretLook(level));
  return { base, head, muzzle: { x: CX, y: muzzle } };
}

/** Left, top and right edge of every look, measured from the pixels. All of them stand at the bottom. */
const EDGES: Readonly<Record<TurretId, readonly (readonly [number, number, number])[]>> = {
  'missile-rack': [[27, 25, 93], [29, 19, 91], [14, 8, 106], [4, 12, 116], [0, 2, 120]],
  'chatter-gun': [[40, 26, 93], [21, 20, 99], [12, 9, 108], [2, 5, 118], [0, 2, 120]],
  'cold-lamp': [[29, 25, 91], [22, 31, 98], [0, 25, 120], [3, 3, 117], [0, 2, 120]],
  'spark-pole': [[36, 17, 84], [29, 9, 91], [16, 7, 104], [8, 2, 112], [0, 1, 120]],
  'repair-crane': [[31, 14, 89], [26, 3, 94], [6, 2, 114], [10, 1, 110], [1, 0, 119]],
  'scrap-mortar': [[27, 41, 93], [21, 30, 99], [11, 6, 109], [6, 7, 114], [0, 2, 120]],
};
const wrap = (inner: string, x = 0, y = 0, w = TURRET_BOX, h = TURRET_BOX) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;
/** One part on the full square, for a texture. */
export const turretPart = (part: string): string => wrap(part);
/** The whole gun with its head up and no empty edge, for menus. It holds no ids, so a page can show it many times. */
export function turretSvg(id: TurretId, level: number): string {
  const { base, head } = turretArt(id, level), [left, top, right] = EDGES[id][turretLook(level)]!;
  return wrap(base + head, left, top, right - left, TURRET_BOX - top);
}
