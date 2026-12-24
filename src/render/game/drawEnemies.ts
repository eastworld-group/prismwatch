import { ELITE, ENEMIES } from '../../data/enemies';
import { MACHINES, MACHINE_OUTLINES, machinePlates, type MachinePart } from './drawMachines';
import { ORIGINALS, variation, type EnemyWorld, type Original } from './enemyWorlds';
import { both, disc, eye, poly, trace, whole, type Ctx, type Pts, type Spec } from './canvas';

/** Bodies are painted for the elite size, the largest they are shown at. */
export const PAINTED = ELITE.radius;
export const SHAPES = [...ORIGINALS, ...MACHINES] as const;
export type EnemyShape = (typeof SHAPES)[number];
export const RADIUS = Object.fromEntries(ENEMIES.map(e => [e.id, e.radius])) as Record<EnemyShape, number>;

/** Silhouettes in units of the enemy's radius. Enemies face down, towards the city. */
const OUTLINE: Readonly<Record<EnemyShape, Pts>> = {
  // A heavy missile on its way down: blunt nose, four thick fins.
  warhead: whole([[0, -1.5], [-0.46, -1.5], [-0.52, -1.2], [-1.24, -1.78], [-1.3, -0.92], [-0.68, -0.3], [-0.7, 0.6], [-0.5, 1.2], [-0.2, 1.66], [0, 1.8]]),
  // Thin and quick.
  dart: whole([[0, -1.7], [-0.34, -1.7], [-0.38, -1.25], [-1.0, -1.95], [-0.98, -1.15], [-0.48, -0.5], [-0.46, 0.6], [-0.2, 1.6], [0, 2.1]]),
  // A swept wing.
  scout: whole([[0, -0.98], [-0.26, -0.98], [-0.42, -0.5], [-1.02, -0.82], [-1.15, -0.35], [-0.34, 0.45], [0, 1.2]]),
  // An open claw. Its two forward prongs tell it apart at any size.
  swarmer: whole([[0, -1.05], [-0.72, -0.72], [-1.12, 0.2], [-0.62, 1.2], [-0.42, 0.25], [0, -0.05]]),
  // A slab with shoulders.
  hulk: whole([[0, -1.02], [-0.42, -1.02], [-0.85, -0.82], [-1.18, -0.42], [-1.12, 0.6], [-0.72, 0.72], [-0.45, 1.05], [0, 1.05]]),
  // A wide ram with two horns. The shield it carries in front is drawn apart.
  warden: whole([[0, -0.42], [-0.34, -0.5], [-0.62, -1.18], [-0.84, -0.6], [-1.22, -0.16], [-1.02, 0.5], [-0.5, 0.72], [0, 0.8]]),
  // Two halves that only just hold together.
  splitter: whole([[0, -0.42], [-0.3, -1.12], [-0.86, -0.86], [-1.14, -0.1], [-0.96, 0.7], [-0.42, 1.16], [0, 0.42]]),
  // A cross.
  mender: whole([[0, -1.16], [-0.36, -1.16], [-0.36, -0.36], [-1.16, -0.36], [-1.16, 0.36], [-0.36, 0.36], [-0.36, 1.16], [0, 1.16]]),
  // Thin, long, with a whip of a tail and wings swept forward.
  weaver: whole([[0, -1.7], [-0.16, -0.86], [-0.44, -0.62], [-0.22, -0.2], [-0.62, 0.18], [-1.24, 1.0], [-0.42, 0.68], [0, 1.24]]),
  // A flying wing with a bomb under it.
  bomber: whole([[0, -0.72], [-0.36, -0.86], [-0.5, -0.5], [-1.6, -0.56], [-1.68, -0.18], [-0.62, 0.2], [-0.5, 0.62], [-0.26, 1.02], [0, 1.1]]),
  ...MACHINE_OUTLINES,
};
/** Half the picture, in radii. */
const REACH: Readonly<Record<EnemyShape, readonly [number, number]>> = {
  warhead: [1.66, 2.2], dart: [1.5, 2.42], scout: [1.74, 1.48], swarmer: [1.8, 1.8], hulk: [1.54, 1.5],
  warden: [1.62, 1.72], splitter: [1.59, 1.7], mender: [1.7, 1.34], weaver: [1.72, 1.91], bomber: [1.96, 1.28],
  keg: [1.24, 1.9], skipper: [1.1, 1.88], blinker: [0.94, 1.74], parasol: [1.72, 1.29], lodestone: [1.22, 1.22], carrier: [1.62, 1.1],
};

/** Shadow colour under the plates, and the edge light that keeps each apart from the night. */
const BASE: Readonly<Record<EnemyShape, readonly [string, string]>> = {
  warhead: ['#2b2d40', 'rgba(255,206,184,.98)'], dart: ['#3a2834', 'rgba(255,206,184,.98)'],
  scout: ['#40354f', 'rgba(226,208,248,.95)'], swarmer: ['#5b3436', 'rgba(255,220,180,.95)'], hulk: ['#343a4e', 'rgba(200,214,244,.9)'],
  warden: ['#2b3a55', 'rgba(180,220,255,.95)'], splitter: ['#4d3d24', 'rgba(255,236,170,.95)'], mender: ['#56344a', 'rgba(255,220,240,.95)'],
  weaver: ['#1f4448', 'rgba(180,250,238,.95)'], bomber: ['#46302c', 'rgba(255,208,186,.95)'],
  keg: ['#6d242e', '#ffcf81'], skipper: ['#432339', '#ffdd89'], blinker: ['#514291', '#bbfaff'],
  parasol: ['#16354b', '#9cfcff'], lodestone: ['#851327', '#ffab86'], carrier: ['#693831', '#ffda86'],
};

const plates: Readonly<Record<EnemyShape, (c: Ctx, r: number, trim?: (c: Ctx, r: number) => void) => void>> = {
  ...machinePlates,
  warhead(c, r, trim) {
    both(c, [[-0.5, -1.1], [-1.12, -1.6], [-1.18, -0.96], [-0.62, -0.42]], r, '#d8503c', '#8f2c28');
    both(c, [[0, -1.4], [-0.38, -1.4], [-0.44, -1.1], [-0.6, -0.3], [-0.6, 0.5], [0, 0.5]], r, '#7d839c', '#4b5069');
    both(c, [[-0.24, -1.1], [-0.4, -0.3], [-0.4, 0.5], [-0.24, 0.5]], r, '#c3c9dc', '#5d627c');
    both(c, [[0, 0.02], [-0.6, 0.02], [-0.6, 0.3], [0, 0.3]], r, '#ffc24a', '#d08a26');
    both(c, [[0, 0.56], [-0.62, 0.56], [-0.44, 1.12], [-0.16, 1.54], [0, 1.66]], r, '#ff5a3c', '#c22f22');
    both(c, [[-0.3, 0.6], [-0.46, 0.6], [-0.3, 1.14], [-0.14, 1.4]], r, '#ffb49a', '#e0523c');
    trim?.(c, r);
    eye(c, -0.26 * r, 0.76 * r, 0.13 * r, 0.09 * r, '#ffd23a', '#fff'); eye(c, 0.26 * r, 0.76 * r, 0.13 * r, 0.09 * r, '#ffd23a', '#fff');
  },
  dart(c, r, trim) {
    both(c, [[-0.38, -1.15], [-0.9, -1.74], [-0.88, -1.18], [-0.44, -0.62]], r, '#ffb14a', '#c0702a');
    both(c, [[0, -1.6], [-0.26, -1.6], [-0.38, -0.5], [-0.38, 0.6], [0, 0.6]], r, '#b8596a', '#7a3448');
    trim?.(c, r);
    both(c, [[0, 0.62], [-0.36, 0.62], [-0.16, 1.5], [0, 1.92]], r, '#ffe0b8', '#f0925a');
  },
  scout(c, r, trim) {
    both(c, [[0, 1.12], [-0.3, 0.42], [-0.24, -0.9], [0, -0.9]], r, '#8d79a0', '#65547a');
    both(c, [[-0.36, 0.36], [-1.08, -0.36], [-0.98, -0.72], [-0.4, -0.38]], r, '#74628a', '#54456a');
    both(c, [[-1.08, -0.36], [-0.98, -0.72], [-0.82, -0.62], [-0.9, -0.24]], r, '#c4b1d6', '#97839f');
    both(c, [[0, 1.12], [-0.1, 0.88], [0, 0.72]], r, '#e8dbf2', '#b9a6c8');
    trim?.(c, r);
    eye(c, 0, 0.12 * r, 0.17 * r, 0.27 * r, '#ff4a38', '#ffe3d2');
  },
  swarmer(c, r, trim) {
    both(c, [[-0.62, 1.1], [-1.02, 0.18], [-0.66, -0.64], [0, -0.94], [0, -0.16], [-0.5, 0.2]], r, '#c07a55', '#8d5244');
    both(c, [[-0.62, 1.1], [-0.92, 0.36], [-0.58, 0.34]], r, '#ffe0ae', '#e0b184');
    both(c, [[-0.3, -0.72], [0, -0.86], [0, -0.42], [-0.34, -0.32]], r, '#e8a877', '#b3704f');
    trim?.(c, r);
    eye(c, 0, -0.16 * r, 0.27 * r, 0.23 * r, '#ff8a2e', '#fff2cf');
  },
  hulk(c, r, trim) {
    both(c, [[-0.06, -0.96], [-0.4, -0.96], [-0.78, -0.78], [-0.66, -0.2], [-0.06, -0.08]], r, '#7c86a2', '#5d6684');
    both(c, [[-0.78, -0.74], [-1.1, -0.4], [-1.05, 0.52], [-0.72, 0.62], [-0.6, -0.14]], r, '#69728f', '#474f69');
    both(c, [[-0.74, -0.72], [-1.06, -0.38], [-1.05, -0.2], [-0.66, -0.52]], r, '#b4bfd8', '#8790ab');
    both(c, [[-0.06, 0.02], [-0.58, -0.08], [-0.64, 0.62], [-0.4, 0.94], [-0.06, 0.94]], r, '#525b77', '#3d4560');
    both(c, [[-0.4, 0.94], [-0.64, 0.62], [-0.6, 0.5], [-0.06, 0.72], [-0.06, 0.94]], r, '#8d97b3', '#666f8b');
    c.fillStyle = '#c9a15c';
    for (const x of [-0.98, 0.86]) c.fillRect(x * r, 0.06 * r, 0.12 * r, 0.3 * r);
    trim?.(c, r);
    poly(c, [[-0.46, 0.06], [0.46, 0.06], [0.34, 0.42], [-0.34, 0.42]], r, '#10131f');
    eye(c, -0.2 * r, 0.22 * r, 0.1 * r, 0.085 * r, '#ff4a38', '#ffe3d2');
    eye(c, 0.2 * r, 0.22 * r, 0.1 * r, 0.085 * r, '#ff4a38', '#ffe3d2');
  },
  warden(c, r, trim) {
    both(c, [[-0.04, -0.36], [-0.34, -0.42], [-0.78, -0.5], [-0.68, 0.1], [-0.04, 0.2]], r, '#6f8fbb', '#4f6c98');
    both(c, [[-0.62, -1.08], [-0.78, -0.58], [-0.46, -0.52]], r, '#dcecff', '#a9c0dd');
    both(c, [[-0.86, -0.5], [-1.14, -0.14], [-0.96, 0.42], [-0.74, 0.16]], r, '#8fb1da', '#5e7aa6');
    both(c, [[-0.04, 0.28], [-0.7, 0.18], [-0.92, 0.48], [-0.48, 0.64], [-0.04, 0.72]], r, '#3f5880', '#33486c');
    both(c, [[-0.92, 0.48], [-0.48, 0.64], [-0.04, 0.72], [-0.04, 0.58], [-0.5, 0.5]], r, '#c3dcfa', '#93aecd');
    trim?.(c, r);
    eye(c, -0.24 * r, 0.02 * r, 0.12 * r, 0.09 * r, '#ff4a38', '#ffe3d2'); eye(c, 0.24 * r, 0.02 * r, 0.12 * r, 0.09 * r, '#ff4a38', '#ffe3d2');
  },
  splitter(c, r, trim) {
    both(c, [[-0.14, -0.3], [-0.34, -1.0], [-0.8, -0.78], [-1.04, -0.08], [-0.6, 0.06], [-0.14, 0.04]], r, '#c9a955', '#96793c');
    both(c, [[-0.34, -1.0], [-0.8, -0.78], [-1.04, -0.08], [-0.86, -0.12], [-0.68, -0.64]], r, '#fff0ba', '#d8bd76');
    both(c, [[-0.14, 0.14], [-0.6, 0.16], [-1.02, 0.04], [-0.88, 0.62], [-0.42, 1.04], [-0.14, 0.52]], r, '#8f7436', '#6d572b');
    trim?.(c, r);
    // The seam it will break along.
    c.save(); c.shadowColor = '#fff27a'; c.shadowBlur = 0.5 * r; c.lineJoin = 'miter';
    c.beginPath(); c.moveTo(0, -0.44 * r); c.lineTo(-0.1 * r, -0.2 * r); c.lineTo(0.09 * r, 0); c.lineTo(-0.08 * r, 0.22 * r); c.lineTo(0, 0.44 * r);
    c.lineWidth = 0.2 * r; c.strokeStyle = '#ffd62e'; c.stroke(); c.lineWidth = 0.08 * r; c.strokeStyle = '#fffbe0'; c.stroke(); c.restore();
    eye(c, -0.56 * r, 0.3 * r, 0.13 * r, 0.13 * r, '#ff4a38', '#ffe3d2'); eye(c, 0.56 * r, 0.3 * r, 0.13 * r, 0.13 * r, '#ff4a38', '#ffe3d2');
  },
  mender(c, r, trim) {
    for (const [x, y, w, h] of [[-0.3, -1.08, 0.6, 0.7], [-0.3, 0.38, 0.6, 0.7], [-1.08, -0.3, 0.7, 0.6], [0.38, -0.3, 0.7, 0.6]] as const) { c.fillStyle = '#d99bbd'; c.fillRect(x * r, y * r, w * r, h * r); }
    for (const [x, y, w, h] of [[-0.3, -1.08, 0.2, 0.7], [-0.3, 0.38, 0.2, 0.7], [-1.08, -0.3, 0.7, 0.18], [0.38, -0.3, 0.7, 0.18]] as const) { c.fillStyle = '#ffe4f1'; c.fillRect(x * r, y * r, w * r, h * r); }
    c.fillStyle = '#8f5574'; c.fillRect(-0.36 * r, -0.36 * r, 0.72 * r, 0.72 * r);
    trim?.(c, r);
    disc(c, 0, 0, 0.5 * r, '#6a3b56'); disc(c, 0, 0, 0.43 * r, '#f6c9df');
    eye(c, 0, 0, 0.26 * r, 0.26 * r, '#ff5fb0', '#fff');
  },
  weaver(c, r, trim) {
    both(c, [[-0.03, -1.58], [-0.13, -0.84], [-0.34, -0.6], [-0.17, -0.18], [-0.03, -0.1]], r, '#5fc4b4', '#3c8f88');
    both(c, [[-0.03, -0.04], [-0.24, -0.1], [-0.6, 0.26], [-0.42, 0.56], [-0.03, 1.1]], r, '#3f9a92', '#2c706f');
    both(c, [[-0.62, 0.28], [-1.12, 0.9], [-0.46, 0.58]], r, '#c8fff0', '#8ad6c8');
    both(c, [[-0.03, 1.12], [-0.2, 0.78], [-0.03, 0.6]], r, '#d9fff5', '#9fe0d3');
    trim?.(c, r);
    eye(c, 0, 0.26 * r, 0.12 * r, 0.24 * r, '#ff4a38', '#ffe3d2');
  },
  bomber(c, r, trim) {
    both(c, [[-0.5, -0.42], [-1.52, -0.48], [-1.58, -0.24], [-0.6, 0.1]], r, '#c0785c', '#8d5342');
    both(c, [[-1.52, -0.48], [-1.58, -0.24], [-1.24, -0.12], [-1.2, -0.46]], r, '#ffd0ac', '#cf9474');
    both(c, [[-0.03, -0.64], [-0.34, -0.76], [-0.44, 0.0], [-0.03, 0.1]], r, '#dc9a78', '#a56a53');
    c.fillStyle = '#1b1216'; for (const x of [-1.02, 0.78]) c.fillRect(x * r, -0.4 * r, 0.24 * r, 0.26 * r);
    trim?.(c, r);
    disc(c, 0, 0.44 * r, 0.52 * r, '#2a1b1e');
    disc(c, -0.04 * r, 0.42 * r, 0.44 * r, '#6b4038');
    eye(c, 0, 0.46 * r, 0.24 * r, 0.24 * r, '#ff7a2a', '#ffe9b0');
  },
};

function enemy(c: Ctx, kind: EnemyShape, damage: number, outline: Pts, variant?: ReturnType<typeof variation>): void {
  const r = RADIUS[kind] * PAINTED, [base, edge] = BASE[kind];
  c.lineJoin = 'round';
  // A dark rim outside and a light edge inside keep the shape readable against the night and its neighbours.
  trace(c, outline, r);
  c.lineWidth = 4.6; c.strokeStyle = '#070a12'; c.stroke();
  c.fillStyle = base; c.fill();
  if (variant) { c.save(); c.clip(); }
  plates[kind](c, r, variant?.paint);
  if (variant) c.restore();
  trace(c, outline, r);
  c.lineWidth = 2; c.strokeStyle = variant?.edge ?? edge; c.stroke();

  if (!damage) return;
  // Broken plates and molten cracks. The second stage adds to the first.
  c.save();
  trace(c, outline, r); c.clip();
  const holes: Pts[] = [[[0.5, -1.1], [1.3, -0.7], [0.86, -0.3], [0.7, -0.56], [0.52, -0.42]], [[-1.3, 0.1], [-0.82, 0.2], [-0.94, 0.46], [-0.7, 0.8], [-1.3, 0.9]]];
  const cracks: Pts[] = [[[0.6, -0.6], [0.28, -0.42], [0.38, -0.22], [0.02, -0.1]], [[-0.86, 0.3], [-0.5, 0.12], [-0.42, -0.32], [-0.14, -0.6]], [[0.5, 0.9], [0.24, 0.6], [0.5, 0.5]]];
  for (const h of holes.slice(0, damage)) poly(c, h, r, '#0b0e18');
  c.lineCap = 'round';
  for (const [width, colour] of [[4.5, 'rgba(255,96,40,.55)'], [1.8, '#ffd48a']] as const) {
    c.lineWidth = width; c.strokeStyle = colour;
    for (const line of cracks.slice(0, damage === 1 ? 1 : 3)) {
      c.beginPath(); line.forEach(([x, y], i) => (i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r))); c.stroke();
    }
  }
  c.restore();
}

function halo(c: Ctx, kind: EnemyShape, outline: Pts, scale: number): void {
  const r = RADIUS[kind] * PAINTED;
  // Drawn far off the picture, so only its blurred shadow lands inside.
  c.shadowColor = '#fff'; c.shadowBlur = 15 * scale; c.shadowOffsetX = 4000;
  c.translate(-4000 / scale, 0);
  trace(c, outline, r * 1.02);
  c.lineWidth = 7; c.stroke(); c.fill(); c.fill();
}

function rim(c: Ctx, kind: EnemyShape, outline: Pts): void {
  c.lineJoin = 'round';
  trace(c, outline, RADIUS[kind] * PAINTED * 1.03);
  c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
}

export type EnemyPic = MachinePart | `${EnemyShape}${0 | 1 | 2}` | `halo-${EnemyShape}` | `rim-${EnemyShape}`;

export function enemySpecs(world: EnemyWorld = 0, kinds: readonly EnemyShape[] = SHAPES): Spec<EnemyPic>[] {
  const list: Spec<EnemyPic>[] = [];
  for (const kind of kinds) {
    const variant = world && ORIGINALS.includes(kind as Original) ? variation(kind as Original, OUTLINE[kind], world) : undefined;
    const outline = variant?.outline ?? OUTLINE[kind], diameter = RADIUS[kind] * PAINTED * 2;
    const w = diameter * REACH[kind][0], h = diameter * REACH[kind][1];
    for (const damage of [0, 1, 2] as const) list.push({ name: `${kind}${damage}`, w, h, draw: c => enemy(c, kind, damage, outline, variant) });
    list.push({ name: `rim-${kind}`, w, h, draw: c => rim(c, kind, outline) });
    list.push({ name: `halo-${kind}`, w: w + 40, h: h + 40, scale: 1, draw: (c, s) => halo(c, kind, outline, s) });
  }
  return list;
}
