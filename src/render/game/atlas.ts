import type Phaser from 'phaser';
import type { Pic } from './paint';

/** Bodies are painted for the elite size, the largest they are shown at. */
const BIG = 1.6;
const PAD = 3;
const FONT = '"SF Pro Rounded", ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif';

type Ctx = CanvasRenderingContext2D;
type Pts = readonly (readonly [number, number])[];

const trace = (c: Ctx, pts: Pts, r: number) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r)));
  c.closePath();
};
const poly = (c: Ctx, pts: Pts, r: number, fill: string) => { trace(c, pts, r); c.fillStyle = fill; c.fill(); };
const mirror = (pts: Pts): Pts => pts.map(([x, y]) => [-x, y] as const);
const both = (c: Ctx, pts: Pts, r: number, left: string, right: string) => { poly(c, pts, r, left); poly(c, mirror(pts), r, right); };
const radial = (c: Ctx, r: number, stops: readonly (readonly [number, string])[]) => {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  c.fillStyle = g;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
};
const white = (a: number) => `rgba(255,255,255,${a})`;

/** Silhouettes in units of the enemy's radius. Enemies face down, towards the city. */
const OUTLINE: Readonly<Record<EnemyShape, Pts>> = {
  // A swept dart.
  scout: [[0, 1.2], [-0.34, 0.45], [-1.15, -0.35], [-1.02, -0.82], [-0.42, -0.5], [-0.26, -0.98], [0.26, -0.98], [0.42, -0.5], [1.02, -0.82], [1.15, -0.35], [0.34, 0.45]],
  // An open claw. Its two forward prongs tell it apart at any size.
  swarmer: [[-0.62, 1.2], [-1.12, 0.2], [-0.72, -0.72], [0, -1.05], [0.72, -0.72], [1.12, 0.2], [0.62, 1.2], [0.42, 0.25], [0, -0.05], [-0.42, 0.25]],
  // A slab with shoulders.
  hulk: [[-0.45, 1.05], [-0.72, 0.72], [-1.12, 0.6], [-1.18, -0.42], [-0.85, -0.82], [-0.42, -1.02], [0.42, -1.02], [0.85, -0.82], [1.18, -0.42], [1.12, 0.6], [0.72, 0.72], [0.45, 1.05]],
};
export type EnemyShape = 'scout' | 'swarmer' | 'hulk';
const RADIUS: Readonly<Record<EnemyShape, number>> = { scout: 15, swarmer: 10, hulk: 27 };

function eye(c: Ctx, x: number, y: number, rx: number, ry: number, colour: string, hot: string): void {
  c.save();
  c.shadowColor = colour; c.shadowBlur = rx * 3;
  c.fillStyle = colour;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.fill();
  c.restore();
  c.fillStyle = hot;
  c.beginPath(); c.ellipse(x, y, rx * 0.55, ry * 0.55, 0, 0, Math.PI * 2); c.fill();
}

function enemy(c: Ctx, kind: EnemyShape, damage: number): void {
  const r = RADIUS[kind] * BIG;
  c.lineJoin = 'round';
  // A light edge keeps the shape readable against the night and against its neighbours.
  trace(c, OUTLINE[kind], r);
  c.lineWidth = 3.4; c.strokeStyle = '#0a0d16'; c.stroke();
  c.fillStyle = kind === 'swarmer' ? '#5b3436' : kind === 'scout' ? '#40354f' : '#343a4e'; c.fill();

  if (kind === 'scout') {
    both(c, [[0, 1.12], [-0.3, 0.42], [-0.24, -0.9], [0, -0.9]], r, '#8d79a0', '#65547a');
    both(c, [[-0.36, 0.36], [-1.08, -0.36], [-0.98, -0.72], [-0.4, -0.38]], r, '#74628a', '#54456a');
    both(c, [[-1.08, -0.36], [-0.98, -0.72], [-0.82, -0.62], [-0.9, -0.24]], r, '#c4b1d6', '#97839f');
    both(c, [[0, 1.12], [-0.1, 0.88], [0, 0.72]], r, '#e8dbf2', '#b9a6c8');
    eye(c, 0, 0.12 * r, 0.17 * r, 0.27 * r, '#ff4a38', '#ffe3d2');
  } else if (kind === 'swarmer') {
    both(c, [[-0.62, 1.1], [-1.02, 0.18], [-0.66, -0.64], [0, -0.94], [0, -0.16], [-0.5, 0.2]], r, '#c07a55', '#8d5244');
    both(c, [[-0.62, 1.1], [-0.92, 0.36], [-0.58, 0.34]], r, '#ffe0ae', '#e0b184');
    both(c, [[-0.3, -0.72], [0, -0.86], [0, -0.42], [-0.34, -0.32]], r, '#e8a877', '#b3704f');
    eye(c, 0, -0.16 * r, 0.27 * r, 0.23 * r, '#ff8a2e', '#fff2cf');
  } else {
    both(c, [[-0.06, -0.96], [-0.4, -0.96], [-0.78, -0.78], [-0.66, -0.2], [-0.06, -0.08]], r, '#7c86a2', '#5d6684');
    both(c, [[-0.78, -0.74], [-1.1, -0.4], [-1.05, 0.52], [-0.72, 0.62], [-0.6, -0.14]], r, '#69728f', '#474f69');
    both(c, [[-0.74, -0.72], [-1.06, -0.38], [-1.05, -0.2], [-0.66, -0.52]], r, '#b4bfd8', '#8790ab');
    both(c, [[-0.06, 0.02], [-0.58, -0.08], [-0.64, 0.62], [-0.4, 0.94], [-0.06, 0.94]], r, '#525b77', '#3d4560');
    both(c, [[-0.4, 0.94], [-0.64, 0.62], [-0.6, 0.5], [-0.06, 0.72], [-0.06, 0.94]], r, '#8d97b3', '#666f8b');
    c.fillStyle = '#c9a15c';
    for (const x of [-0.98, 0.86]) c.fillRect(x * r, 0.06 * r, 0.12 * r, 0.3 * r);
    c.fillStyle = '#10131f';
    trace(c, [[-0.46, 0.06], [0.46, 0.06], [0.34, 0.42], [-0.34, 0.42]], r); c.fill();
    eye(c, -0.2 * r, 0.22 * r, 0.1 * r, 0.085 * r, '#ff4a38', '#ffe3d2');
    eye(c, 0.2 * r, 0.22 * r, 0.1 * r, 0.085 * r, '#ff4a38', '#ffe3d2');
  }

  trace(c, OUTLINE[kind], r);
  c.lineWidth = 1.5; c.strokeStyle = kind === 'swarmer' ? 'rgba(255,214,170,.75)' : kind === 'scout' ? 'rgba(214,196,232,.75)' : 'rgba(190,204,232,.75)'; c.stroke();

  if (!damage) return;
  // Broken plates and molten cracks. The second stage adds to the first.
  c.save();
  trace(c, OUTLINE[kind], r); c.clip();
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

function halo(c: Ctx, kind: EnemyShape, scale: number): void {
  const r = RADIUS[kind] * BIG;
  // Drawn far off the picture, so only its blurred shadow lands inside.
  c.shadowColor = '#fff'; c.shadowBlur = 15 * scale; c.shadowOffsetX = 4000;
  c.translate(-4000 / scale, 0);
  trace(c, OUTLINE[kind], r * 1.02);
  c.lineWidth = 7; c.stroke(); c.fill(); c.fill();
}

function rim(c: Ctx, kind: EnemyShape): void {
  const r = RADIUS[kind] * BIG;
  c.lineJoin = 'round';
  trace(c, OUTLINE[kind], r * 1.03);
  c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
}

function rocketShape(c: Ctx, w: number, h: number, nose: string, band: string): void {
  const t = -h / 2, b = h / 2, x = w / 2;
  c.fillStyle = '#5c7178';
  trace(c, [[-x, b], [-x, b - h * 0.12], [-x * 0.5, b - h * 0.38], [x * 0.5, b - h * 0.38], [x, b - h * 0.12], [x, b], [x * 0.5, b - h * 0.07], [-x * 0.5, b - h * 0.07]], 1); c.fill();
  const body = c.createLinearGradient(-x * 0.6, 0, x * 0.6, 0);
  body.addColorStop(0, '#fffaf0'); body.addColorStop(0.55, '#e6dcc4'); body.addColorStop(1, '#94886f');
  c.fillStyle = body;
  c.beginPath(); c.moveTo(-x * 0.6, b - h * 0.1); c.lineTo(-x * 0.6, t + h * 0.3); c.quadraticCurveTo(-x * 0.5, t + h * 0.08, 0, t); c.quadraticCurveTo(x * 0.5, t + h * 0.08, x * 0.6, t + h * 0.3); c.lineTo(x * 0.6, b - h * 0.1); c.closePath(); c.fill();
  c.save(); c.clip();
  c.fillStyle = nose; c.fillRect(-x, t, w, h * 0.3);
  c.fillStyle = band; c.fillRect(-x, t + h * 0.5, w, h * 0.1);
  c.restore();
}

export type PicName =
  | 'solid' | 'soft' | 'glow' | 'flare' | 'spark' | 'ring' | 'shock' | 'chunk' | 'smoke' | 'edge' | 'word'
  | 'missile' | 'mini-missile' | 'rocket' | 'lock0' | 'lock1' | 'lock2' | 'lock3' | 'nk'
  | `${EnemyShape}${0 | 1 | 2}` | `halo-${EnemyShape}` | `rim-${EnemyShape}` | `n${number}` | `b${number}`;
export type Atlas = Readonly<Record<PicName, Pic>>;
/** Distance from an enemy's centre to its lock bracket, for lock0 to lock3. */
export const LOCK_SIZE = [18, 24, 36, 53] as const;

interface Spec { name: PicName; w: number; h: number; draw: (c: Ctx, scale: number) => void; scale?: number; inset?: number }

function specs(measure: (font: string, text: string) => number): Spec[] {
  const list: Spec[] = [
    { name: 'solid', w: 8, h: 8, inset: 2, draw: (c) => { c.fillStyle = '#fff'; c.fillRect(-4, -4, 8, 8); } },
    // A strip that is brightest along its middle: every beam, trail and spark.
    { name: 'soft', w: 8, h: 32, inset: 2, draw: (c) => {
      const g = c.createLinearGradient(0, -16, 0, 16);
      for (let i = 0; i <= 16; i++) { const f = 1 - Math.abs(i / 8 - 1); g.addColorStop(i / 16, white(f * f * (3 - 2 * f))); }
      c.fillStyle = g; c.fillRect(-4, -16, 8, 32);
    } },
    { name: 'glow', w: 96, h: 96, draw: (c) => radial(c, 48, [[0, white(1)], [0.12, white(0.82)], [0.3, white(0.42)], [0.6, white(0.11)], [1, white(0)]]) },
    { name: 'flare', w: 64, h: 64, draw: (c) => {
      radial(c, 14, [[0, white(1)], [0.4, white(0.6)], [1, white(0)]]);
      for (const turn of [0, Math.PI / 2]) {
        c.save(); c.rotate(turn);
        const g = c.createLinearGradient(-32, 0, 32, 0);
        g.addColorStop(0, white(0)); g.addColorStop(0.5, white(1)); g.addColorStop(1, white(0));
        c.fillStyle = g; c.beginPath(); c.moveTo(-32, 0); c.lineTo(0, -3.4); c.lineTo(32, 0); c.lineTo(0, 3.4); c.closePath(); c.fill(); c.restore();
      }
    } },
    { name: 'spark', w: 10, h: 10, draw: (c) => radial(c, 5, [[0, white(1)], [0.45, white(0.95)], [1, white(0)]]) },
    // The outer edge of the stroke is the true radius: 80 units at scale 1.
    { name: 'ring', w: 160, h: 160, draw: (c) => {
      radial(c, 80, [[0, white(0)], [0.62, white(0)], [0.9, white(0.26)], [0.945, white(0.5)], [0.955, white(1)], [0.99, white(1)], [1, white(0)]]);
    } },
    { name: 'shock', w: 160, h: 160, draw: (c) => radial(c, 80, [[0, white(0)], [0.5, white(0)], [0.82, white(0.55)], [0.9, white(0.75)], [1, white(0)]]) },
    { name: 'chunk', w: 10, h: 10, draw: (c) => { poly(c, [[-0.8, -0.3], [0.1, -0.9], [0.9, 0.1], [0.2, 0.8], [-0.6, 0.6]], 5, '#4d4662'); poly(c, [[-0.8, -0.3], [0.1, -0.9], [0.3, -0.1], [-0.4, 0.1]], 5, '#cdbbdc'); } },
    { name: 'smoke', w: 64, h: 64, draw: (c) => {
      for (const [x, y, r] of [[0, 0, 26], [-10, 6, 20], [11, 5, 19], [3, -10, 20]] as const) { c.save(); c.translate(x, y); radial(c, r, [[0, white(0.3)], [0.6, white(0.16)], [1, white(0)]]); c.restore(); }
    } },
    // Bright at the rim of the screen, clear in the middle. Small on purpose: it is all gradient.
    { name: 'edge', w: 135, h: 240, scale: 1, inset: 1, draw: (c) => {
      const image = c.createImageData(135, 240);
      for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) {
        const dx = Math.max(0, 1 - Math.min(x, 134 - x) / 40), dy = Math.max(0, 1 - Math.min(y, 239 - y) / 48);
        const i = (y * 135 + x) * 4;
        image.data[i] = image.data[i + 1] = image.data[i + 2] = 255;
        image.data[i + 3] = 255 * Math.min(1, dx * dx + dy * dy);
      }
      const at = c.getTransform();
      c.putImageData(image, at.e - 67.5, at.f - 120);
    } },
    { name: 'missile', w: 12, h: 25, draw: (c) => rocketShape(c, 10, 24, '#57c977', '#57c977') },
    { name: 'mini-missile', w: 8, h: 14, draw: (c) => rocketShape(c, 6.5, 13, '#a9f0b8', '#57c977') },
    { name: 'rocket', w: 20, h: 40, draw: (c) => rocketShape(c, 17, 38, '#ff5a47', '#ae7945') },
  ];
  for (const kind of ['scout', 'swarmer', 'hulk'] as const) {
    const size = RADIUS[kind] * BIG * 2.6;
    for (const damage of [0, 1, 2] as const) list.push({ name: `${kind}${damage}`, w: size, h: size, draw: (c) => enemy(c, kind, damage) });
    list.push({ name: `rim-${kind}`, w: size, h: size, draw: (c) => rim(c, kind) });
    list.push({ name: `halo-${kind}`, w: size + 40, h: size + 40, scale: 1, draw: (c, s) => halo(c, kind, s) });
  }
  LOCK_SIZE.forEach((r, i) => list.push({ name: `lock${i as 0 | 1 | 2 | 3}`, w: r * 2 + 8, h: r * 2 + 8, draw: (c) => {
    const arm = 5 + r * 0.24;
    for (const [width, colour] of [[4.6, 'rgba(6,20,34,.75)'], [2.4, '#fff']] as const) {
      c.lineWidth = width; c.strokeStyle = colour; c.lineCap = 'square';
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
        c.beginPath(); c.moveTo(sx * r, sy * (r - arm)); c.lineTo(sx * r, sy * r); c.lineTo(sx * (r - arm), sy * r); c.stroke();
      }
    }
  } }));
  const glyph = (name: PicName, text: string, size: number, outline: number) => {
    const font = `800 ${size}px ${FONT}`, w = Math.ceil(measure(font, text));
    list.push({ name, w: w + outline * 2, h: size * 1.16, draw: (c) => {
      c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.lineWidth = outline * 2; c.strokeStyle = 'rgba(4,12,18,.9)'; c.strokeText(text, 0, size * 0.04);
      c.fillStyle = '#fff'; c.fillText(text, 0, size * 0.04);
    } });
  };
  for (let d = 0; d < 10; d++) { glyph(`n${d}`, String(d), 28, 2.6); glyph(`b${d}`, String(d), 62, 4); }
  glyph('nk', 'k', 28, 2.6);
  glyph('word', 'Wave', 62, 4);
  return list;
}

/** Paints every picture of the battle once, onto one texture, so the whole field draws in a few batches. */
export function makeAtlas(scene: Phaser.Scene, key: string, ratio: number): Atlas {
  const canvas = document.createElement('canvas');
  let c = canvas.getContext('2d')!;
  const all = specs((font, text) => { c.font = font; return c.measureText(text).width; });
  const size = (s: Spec) => ({ w: Math.ceil(s.w * (s.scale ?? ratio)) + PAD * 2, h: Math.ceil(s.h * (s.scale ?? ratio)) + PAD * 2 });
  // Shelf packing, tallest first.
  const width = 1024 * (ratio > 1 ? 2 : 1);
  const places = new Map<Spec, { x: number; y: number }>();
  let x = 0, y = 0, shelf = 0;
  for (const s of [...all].sort((a, b) => size(b).h - size(a).h)) {
    const { w, h } = size(s);
    if (x + w > width) { x = 0; y += shelf; shelf = 0; }
    places.set(s, { x, y });
    x += w; shelf = Math.max(shelf, h);
  }
  canvas.width = width; canvas.height = y + shelf;
  c = canvas.getContext('2d')!;
  const atlas: Partial<Record<PicName, Pic>> = {};
  for (const s of all) {
    const at = places.get(s)!, { w, h } = size(s), scale = s.scale ?? ratio, inset = s.inset ?? 0;
    c.save();
    c.beginPath(); c.rect(at.x, at.y, w, h); c.clip();
    c.setTransform(scale, 0, 0, scale, at.x + w / 2, at.y + h / 2);
    s.draw(c, scale);
    c.restore();
    // The picture's box, centred in its place. Insets keep stretched pictures from picking up their own edge.
    const pw = s.w * scale - inset * 2, ph = s.h * scale - (s.name === 'soft' ? 0 : inset * 2);
    const cx = at.x + w / 2, cy = at.y + h / 2;
    // Phaser 4 keeps textures upside down, so v counts from the bottom.
    atlas[s.name] = { uv: { u0: (cx - pw / 2) / canvas.width, v0: 1 - (cy - ph / 2) / canvas.height, u1: (cx + pw / 2) / canvas.width, v1: 1 - (cy + ph / 2) / canvas.height }, w: s.w, h: s.h };
  }
  scene.textures.addCanvas(key, canvas);
  return atlas as Atlas;
}
