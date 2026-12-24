import type Phaser from 'phaser';
import { clamp, noise, type Painter, type Pic, WHITE } from './paint';
import { grid, hasSheet, piece, setSheet, sheetKey, snap } from './pixels';

/**
 * The marks of boss moves as true pixels, painted once at the start. Sizes count sprite pixels.
 * Red glass is to be tapped, a valve wheel is to be held, a number says which comes first, and pale blue is done.
 */
const SHEET = 'marks', SIDE = 1024;
export const LENSES = [15, 18, 21, 25, 29, 34, 40] as const;
type Kind = 'tap' | 'done' | 'shut' | 'valve0' | 'valve1';
const KINDS: readonly Kind[] = ['tap', 'done', 'shut', 'valve0', 'valve1'];
/** Rim, dark rim, glass from shadow to light, gleam. */
const GLASS: Record<Kind, readonly number[]> = {
  tap: [0xffe2a8, 0xb0642a, 0x5e0618, 0x9c0f22, 0xdc2434, 0xff5a4c, 0xffe9dc], done: [0xf4fdff, 0x3f7f9c, 0x0d3550, 0x175a7c, 0x2a8fb4, 0x6fd6ee, 0xffffff],
  shut: [0x8a93a6, 0x3f4656, 0x161b26, 0x1f2634, 0x2c3546, 0x3b465b, 0x8a93a6],
  valve0: [0xffe2a8, 0xb0642a, 0x07182a, 0x0b2238, 0x103049, 0x103049, 0xffffff], valve1: [0xffe2a8, 0xb0642a, 0x07182a, 0x0b2238, 0x103049, 0x103049, 0xffffff],
};
const INK = 0x08060c;
const FONT: Record<string, readonly string[]> = {
  1: ['.##.', '###.', '.##.', '.##.', '.##.', '.##.', '####'], 2: ['####.', '...##', '...##', '.###.', '##...', '##...', '#####'], 3: ['####.', '...##', '...##', '.###.', '...##', '...##', '####.'],
  4: ['##.##', '##.##', '##.##', '#####', '...##', '...##', '...##'], 5: ['#####', '##...', '####.', '...##', '...##', '...##', '####.'], 6: ['.###.', '##...', '####.', '##.##', '##.##', '##.##', '.###.'],
  check: ['......##', '.....###', '#...###.', '##.###..', '.####...', '..##....'], cross: ['##..##', '.####.', '..##..', '.####.', '##..##'], lock: ['.###.', '#...#', '#...#', '#####', '##.##', '#####'],
};
const places = new Map<string, readonly [number, number, number, number]>();
const RINGS = Array.from({ length: 27 }, (_, i) => 12 + i * 2);

/** Paints the sheet and hands it to the graphics chip. */
export function makeMarks(scene: Phaser.Scene): void {
  if (hasSheet(SHEET) && scene.textures.exists(sheetKey(SHEET))) return;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIDE;
  const c = canvas.getContext('2d');
  if (!c) return;
  let x = 0, y = 0, row = 0;
  const image = c.createImageData(SIDE, SIDE), dot = (px: number, py: number, tint: number) => { const o = (py * SIDE + px) * 4; image.data[o] = tint >> 16; image.data[o + 1] = (tint >> 8) & 255; image.data[o + 2] = tint & 255; image.data[o + 3] = 255; };
  const add = (name: string, w: number, h: number, colour: (px: number, py: number) => number) => {
    if (x + w > SIDE) { x = 0; y += row + 1; row = 0; }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const tint = colour(i, j); if (tint >= 0) dot(x + i, y + j, tint); }
    places.set(name, [x, y, w, h]);
    x += w + 1; row = Math.max(row, h);
  };
  for (const r of RINGS) add(`ring${r}`, r * 2, r * 2, (i, j) => { const d = Math.hypot(i + 0.5 - r, j + 0.5 - r); return d <= r && d > r - 2 ? WHITE : -1; });
  for (const r of LENSES) for (const kind of KINDS) {
    const g = GLASS[kind];
    add(`${kind}${r}`, r * 2, r * 2, (i, j) => {
      const dx = i + 0.5 - r, dy = j + 0.5 - r, d = Math.hypot(dx, dy);
      if (d > r) return -1;
      if (d > r - 1.2) return INK;
      if (d > r - 2.4) return dx + dy < 0 ? g[0]! : g[1]!;
      if (d > r - 3.6) return g[1]!;
      if (d > r - 4.8) return INK;
      if (kind === 'valve0' || kind === 'valve1') {
        // A wheel with spokes, a quarter further on in its second picture.
        const turn = kind === 'valve0' ? 0 : Math.PI / 8, a = Math.abs((((Math.atan2(dy, dx) + turn) % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2) - Math.PI / 4), across = Math.sin(a) * d;
        if (d < r * 0.24) return dx + dy < 0 ? 0xffe2a8 : 0xd88a3a;
        if (across < 1.6 && d < r * 0.66) return dx + dy < 0 ? 0xe8a24c : 0xa8602c;
        if (d > r * 0.6 && d < r * 0.74) return dx + dy < 0 ? 0xffd08a : 0xb0642a;
        return -1;
      }
      const lx = dx + r * 0.32, ly = dy + r * 0.36, gleam = Math.hypot(lx, ly);
      if (kind !== 'shut' && gleam < r * 0.13) return g[6]!;
      // Bands of light, broken up where they meet.
      const light = 1 - Math.hypot(dx + r * 0.18, dy + r * 0.22) / r + ((i + j) & 1 ? 0.035 : -0.035);
      return light > 0.72 ? g[5]! : light > 0.42 ? g[4]! : light > 0.16 ? g[3]! : g[2]!;
    });
  }
  for (const [name, rows] of Object.entries(FONT)) for (const [tag, k] of [['', name.length > 1 ? 2 : 3], ['s', 1]] as const) {
    const w = rows[0]!.length, h = rows.length, on = (i: number, j: number) => rows[Math.floor(j / k)]?.[Math.floor(i / k)] === '#';
    // White with a hard dark line round it.
    add(`${tag}${name}`, w * k + 2, h * k + 2, (i, j) => on(i - 1, j - 1) ? WHITE : on(i - 2, j - 1) || on(i, j - 1) || on(i - 1, j - 2) || on(i - 1, j) ? INK : -1);
  }
  c.putImageData(image, 0, 0);
  const key = sheetKey(SHEET);
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, canvas)?.setFilter(1);
  setSheet(SHEET, SIDE, SIDE);
}
export const hasMarks = (): boolean => hasSheet(SHEET);

function pic(name: string): Pic | null { const at = places.get(name); return at ? piece(SHEET, ...at) : null; }
/** Draws a picture of the sheet with its middle here, on the grid. */
export function put(on: Painter, name: string, x: number, y: number, tint = WHITE, alpha = 1): void {
  const p = pic(name), { unit } = grid;
  if (p) on.sprite(p, snap(x) + ((p.w & 1) * unit) / 2, snap(y) + ((p.h & 1) * unit) / 2, unit, unit, 0, tint, alpha);
}
/** The largest lens that fits a radius in field units, in sprite pixels. */
export function lens(radius: number): number {
  const wanted = radius / grid.unit + 1;
  return LENSES.reduce((best, r) => (r <= wanted ? r : best), LENSES[0] as number);
}
/** A ring of about this radius in field units. */
export function ring(on: Painter, x: number, y: number, radius: number, tint: number, alpha: number): void {
  const wanted = Math.round(radius / grid.unit / 2) * 2;
  put(on, `ring${clamp(wanted, RINGS[0]!, RINGS[RINGS.length - 1]!)}`, x, y, tint, alpha);
}
/** One square block of `size` sprite pixels on the grid. */
export function block(on: Painter, solid: Pic, x: number, y: number, size: number, tint: number, alpha: number): void {
  const k = (size * grid.unit) / solid.w;
  on.sprite(solid, snap(x), snap(y), k, k, 0, tint, alpha);
}
/** Blocks round a circle from the top, clockwise, for the share that is lit. */
export function blocks(on: Painter, solid: Pic, x: number, y: number, radius: number, count: number, share: number, size: number, tint: number, dark: number, alpha: number): void {
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) / count) * Math.PI * 2, px = x + Math.sin(a) * radius, py = y - Math.cos(a) * radius, lit = i < share * count;
    block(on, solid, px, py, size + 2, INK, alpha * (lit ? 0.9 : 0.45));
    block(on, solid, px, py, size, lit ? tint : dark, alpha * (lit ? 1 : 0.6));
  }
}
/** Fills a lens from below: the share that is done, in rows of whole pixels. */
export function level(on: Painter, solid: Pic, x: number, y: number, r: number, share: number, tint: number, alpha: number): void {
  const { unit } = grid, inner = r - 5, rows = Math.round(inner * 2 * share), k = unit / solid.w;
  for (let i = 0; i < rows; i += 2) {
    const dy = inner - i - 1, half = Math.sqrt(Math.max(0, inner * inner - dy * dy));
    on.sprite(solid, snap(x), snap(y) + dy * unit, 2 * Math.round(half) * k, 2 * k, 0, tint, alpha);
  }
}
/** An arrowhead of blocks that points along (dx, dy). */
export function arrow(on: Painter, solid: Pic, x: number, y: number, dx: number, dy: number, size: number, tint: number, alpha: number): void {
  const { unit } = grid;
  for (const [s, colour] of [[4, INK], [2, tint]] as const) for (let i = 0; i <= size; i++) for (const side of i ? [-1, 1] : [1]) {
    const back = -i * unit, out = i * side * unit;
    block(on, solid, x + dx * (back + (size * unit) / 2) - dy * out, y + dy * (back + (size * unit) / 2) + dx * out, s, colour, alpha);
  }
}
/** The line of a slide: a dark bed, red glass, and pale blue as far as the finger has come. */
export function rail(on: Painter, solid: Pic, points: readonly { x: number; y: number }[], dx: number, dy: number, share: number, time: number, broken: number, alpha: number): void {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y);
  const step = grid.unit * 4, wave = (time * 150) % 34;
  for (const pass of [0, 1, 2]) {
    let gone = 0, next = 0;
    for (let i = 1; i < points.length; i++) {
      const p = points[i - 1]!, q = points[i]!, d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      for (; next <= gone + d; next += step) {
        const f = (next - gone) / d, done = next < share * total, fall = broken ? broken * 60 * (0.4 + noise(next)) : 0;
        const x = p.x + (q.x - p.x) * f + dx + (broken ? (noise(next + 3) - 0.5) * 40 * broken : 0), y = p.y + (q.y - p.y) * f + dy + fall;
        if (pass === 0) block(on, solid, x, y, 13, INK, 0.92 * alpha);
        else if (pass === 1) block(on, solid, x, y, 9, broken ? 0x5a6274 : done ? 0x9fe2ff : 0xd41a2e, alpha);
        else if (done || broken) block(on, solid, x, y, 5, broken ? 0x3a4152 : WHITE, alpha);
        else block(on, solid, x, y, 3, Math.abs(((next - wave) % 34 + 34) % 34) < 9 ? 0xffe9a0 : 0xff7a5a, alpha);
      }
      gone += d;
    }
  }
}
