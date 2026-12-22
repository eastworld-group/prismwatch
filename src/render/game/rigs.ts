import type { BossId } from '../../contracts/ids';
import type { Atlas } from './atlas';
import { AMBER, clamp, extent, FILL, type Layers, lerp, noise, type Pic, TINT, WHITE } from './paint';

/** What a boss is doing, from 0 to 1 unless said otherwise. */
export interface Pose {
  /** Seconds of game time. */
  t: number;
  attack: string | null;
  /** How far the warning has run. */
  wind: number;
  /** 1 at the moment an attack lands, then falls. */
  strike: number;
  stun: number;
  /** Second half: 0 or 1, eased. */
  second: number;
  /** 1 in the first half, -1 in the second: pieces that belong to a mark change sides with it. */
  flip: number;
  health: number;
  /** 1 to -1 and back when a face turns away. */
  turn: number;
}

/** Puts a boss together from its pieces: one place that moves, tilts, whitens and finally tears apart everything. */
export class Rig {
  x = 0;
  y = 0;
  rotation = 0;
  scale = 1;
  shade = WHITE;
  flash = 0;
  /** White heat before it blows, 0 to 1. */
  heat = 0;
  /** Seconds since it came apart, 0 while whole. */
  apart = 0;
  private piece = 0;

  constructor(readonly atlas: Atlas, readonly layers: Layers) {}

  begin(): void { this.piece = 0; }

  put(pic: Pic, x: number, y: number, rotation = 0, sx = 1, sy = 1, tint = WHITE): void {
    const n = this.piece++, { bodies } = this.layers, k = this.scale;
    let c = Math.cos(this.rotation), s = Math.sin(this.rotation), px = this.x + (x * c - y * s) * k, py = this.y + (x * s + y * c) * k, turn = rotation + this.rotation, alpha = 1;
    if (this.apart > 0) {
      const t = this.apart, a = Math.atan2(y, x) + (noise(n) - 0.5) * 1.6, v = 130 + noise(n + 9) * 210;
      c = Math.cos(a); s = Math.sin(a);
      px += c * v * t; py += s * v * t + 210 * t * t; turn += (noise(n + 5) - 0.5) * 6 * t; alpha = clamp(1.7 - t, 0, 1);
    }
    if (alpha <= 0) return;
    bodies.sprite(pic, px, py, sx * k, sy * k, turn, tint === WHITE ? this.shade : tint, alpha, TINT);
    const white = Math.max(this.flash * 0.34, this.heat);
    if (white > 0.02) bodies.sprite(pic, px, py, sx * k, sy * k, turn, this.heat > 0.1 ? 0xffe2b8 : WHITE, white * alpha, FILL);
  }

  light(pic: Pic, x: number, y: number, sx: number, sy: number, tint: number, alpha: number, rotation = 0): void {
    if (this.apart > 0) return;
    const c = Math.cos(this.rotation), s = Math.sin(this.rotation), k = this.scale;
    this.layers.foeLight.sprite(pic, this.x + (x * c - y * s) * k, this.y + (x * s + y * c) * k, sx * k, sy * k, rotation + this.rotation, tint, alpha);
  }

  line(pic: Pic, x0: number, y0: number, x1: number, y1: number, width: number, tint: number, alpha: number, lit = false): void {
    if (this.apart > 0) return;
    const c = Math.cos(this.rotation), s = Math.sin(this.rotation), k = this.scale;
    (lit ? this.layers.foeLight : this.layers.bodies).line(pic, this.x + (x0 * c - y0 * s) * k, this.y + (x0 * s + y0 * c) * k, this.x + (x1 * c - y1 * s) * k, this.y + (x1 * s + y1 * c) * k, width * k, width * k, tint, alpha, alpha);
  }

  /** From a point on the boss straight up and out of the sky. */
  hang(x: number, y: number, link: number, dark: number, pale: number): void {
    if (this.apart > 0) return;
    const { bodies } = this.layers, { solid } = this.atlas, c = Math.cos(this.rotation), s = Math.sin(this.rotation), px = this.x + (x * c - y * s) * this.scale, py = this.y + (x * s + y * c) * this.scale;
    bodies.line(solid, px, py, px, -extent.sky - 40, link ? 3 : 4.5, link ? 3 : 4.5, dark, 1, 1);
    if (!link) { bodies.line(solid, px - 0.8, py, px - 0.8, -extent.sky - 40, 1.2, 1.2, pale, 0.9, 0.9); return; }
    for (let at = py - 4, i = 0; at > -extent.sky - 30; at -= link, i++) { bodies.sprite(solid, px, at, (i % 2 ? 4 : 9) / 8, (link * 0.8) / 8, 0, dark, 1); bodies.sprite(solid, px, at, (i % 2 ? 1.6 : 5.6) / 8, (link * 0.62) / 8, 0, pale, 1); }
  }
}

type Draw = (r: Rig, p: Pose) => void;
const either = (first: Pic, then: Pic, p: Pose) => (p.second > 0.5 ? then : first);
const is = (p: Pose, ...ids: string[]) => (p.attack !== null && ids.includes(p.attack) ? p.wind : 0);
/** Cracks show under 75%, more under 30%, and again late in the second half. */
const wear = (r: Rig, pic: Pic, x: number, y: number, p: Pose, rotation = 0, sx = 1) => {
  const worn = clamp((0.78 - p.health) * 5, 0, 1);
  if (worn > 0 && r.apart === 0) r.layers.bodies.sprite(pic, r.x + (x * Math.cos(r.rotation) - y * Math.sin(r.rotation)) * r.scale, r.y + (x * Math.sin(r.rotation) + y * Math.cos(r.rotation)) * r.scale, sx * r.scale, r.scale, rotation + r.rotation, WHITE, worn * (0.8 + 0.2 * Math.sin(p.t * 6)));
};

const rivetmaw: Draw = (r, p) => {
  const { atlas: a } = r, slam = p.strike * p.strike, ram = is(p, 'pile-driver', 'clamp'), heat = is(p, 'cannon', 'clamp'), jaw = is(p, 'jaw', 'clamp') || p.wind * 0.3;
  const open = clamp(0.22 + Math.sin(p.t * 1.6) * 0.1 + jaw * 0.9 + p.second * 0.12 - slam * 1.2, 0, 1.2), f = p.flip;
  r.hang(-41, -84, 15, 0x10141f, 0x8792b0); r.hang(41, -84, 15, 0x10141f, 0x8792b0);
  const ry = 24 + Math.sin(p.t * 1.6 + 1) * 4 - ram * 42 + slam * 46, gy = 22 + Math.sin(p.t * 1.6 + 2.4) * 4 - heat * 10 + slam * 12;
  r.put(a.girder, -104 * f, -18); r.put(a.girder, 104 * f, -18);
  r.put(a.ram, -152 * f, ry, 0, 1, 1); r.put(a.gun, 152 * f, gy, Math.sin(heat * 30) * heat * 0.02);
  if (heat > 0) { r.light(a.glow, 152 * f, gy + 60, 0.3 + heat * 0.9, 0.3 + heat * 0.9, 0xff5a2a, heat); r.light(a.flare, 152 * f, gy + 60, heat * 1.4, heat * 1.4, 0xffe2b0, heat * heat, p.t * 3); }
  if (ram > 0) r.light(a.glow, -152 * f, ry + 40, 0.9, 0.5, 0xffa03c, ram * 0.8);
  r.put(a.disc, 0, 26 + open * 12, 0, 0.86, 0.42 + open * 0.16, 0x0a0508);
  r.put(a.chin, 0, 30 + open * 34);
  r.light(a.glow, 0, 32 + open * 14, 1.5, 0.35 + open * 0.75, p.second > 0.5 ? 0xff7a2a : 0xff3a22, 0.4 + open * 0.6);
  r.put(either(a.maw0, a.maw1, p), 0, -open * 7); wear(r, a.mawx, 0, -open * 7, p);
  if (p.second > 0.5) r.light(a.glow, 0, -30, 1.5, 1.2, 0xff6a2a, (0.55 + 0.25 * Math.sin(p.t * 8)) * p.second);
};

const spindle: Draw = (r, p) => {
  const { atlas: a } = r, f = p.flip, brood = is(p, 'brood'), swarm = is(p, 'swarm'), weld = is(p, 'weld'), stab = is(p, 'spindle');
  const sway = Math.sin(p.t * 1.3) * 0.05, reach = p.strike * 0.18;
  r.hang(0, -92, 0, 0x3a2c4c, 0xd9c2f5); r.hang(-9, -88, 0, 0x2a2038, 0x8b6bb5); r.hang(9, -88, 0, 0x2a2038, 0x8b6bb5);
  r.put(a.spider, -84, -22, 0.36 + sway, 0.92, 0.92, 0x8d86a0); r.put(a.spider, 84, -22, -0.36 + sway, -0.92, 0.92, 0x8d86a0);
  r.put(a.spider, -96, 2, -sway - reach, 1, 1); r.put(a.spider, 96, 2, -sway + reach, -1, 1);
  r.line(a.solid, 0, 24, -96 * f, 24, 13, 0x2a1d14, 1); r.line(a.solid, 0, 22, -96 * f, 22, 7, 0xa47c41, 1);
  r.put(a.torch, 106 * f, -20 + Math.sin(p.t * 2.2) * 3, weld * Math.sin(p.t * 24) * 0.05, f < 0 ? -1 : 1, 1);
  r.put(either(a.drum0, a.drum1, p), 0, 0);
  // The thread runs round: bands that come in at one side and leave at the other.
  const speed = 1.3 + p.wind * 5 + p.second * 1.4;
  for (let i = 0; i < 7; i++) { const w = p.t * speed + i * 0.8976, x = Math.sin(w) * 58, front = Math.cos(w); if (front > 0) r.line(a.solid, x, -44, x * 0.94 + 5, 44, 1.5 + front * 3.4, p.second > 0.5 ? 0xffd9c4 : 0xf2e6ff, 0.5 + front * 0.3); }
  wear(r, a.drumx, 0, 0, p);
  r.put(either(a.spool0, a.spool1, p), 0, -64); r.put(either(a.base0, a.base1, p), 0, 62);
  r.put(a.hatch, -102 * f, 24, p.t * 0.4 + brood * 2.4, 1 + brood * 0.12, 1 + brood * 0.12);
  if (brood > 0) r.light(a.glow, -102 * f, 24, brood * 0.9, brood * 0.9, 0xff8a3a, brood);
  const beat = 1 + Math.sin(p.t * (3 + swarm * 16)) * (0.04 + swarm * 0.07) + swarm * 0.16;
  r.put(a.egg, -146, 30, sway * 2, beat, beat); r.put(a.egg, 146, 30, sway * 2, beat, beat); r.put(a.egg, 0, 62, 0, beat * 0.92, beat * 0.92);
  for (const [x, y] of [[-146, 34], [146, 34], [0, 66]] as const) r.light(a.glow, x, y, 0.5 + swarm * 0.5, 0.5 + swarm * 0.5, 0xff8a3a, 0.35 + swarm * 0.65);
  r.put(either(a.nestface0, a.nestface1, p), 0, -4 + stab * 6, 0, 0.94, 0.94);
  if (stab > 0) r.light(a.glow, 102 * f, 24, stab, stab, 0xff4a6a, stab);
  if (weld > 0) { const x = 152 * f; r.light(a.glow, x, -20, 0.8 * weld, 0.8 * weld, 0x8fe0ff, weld); r.light(a.flare, x, -20, 1.5 * weld, 1.5 * weld, WHITE, 0.6 + 0.4 * Math.sin(p.t * 50), p.t * 7); }
  if (p.second > 0.5) r.light(a.glow, 0, 0, 1.6, 1.3, 0xff3a6a, 0.3 + 0.15 * Math.sin(p.t * 7));
};

const kilnback: Draw = (r, p) => {
  const { atlas: a } = r, f = p.flip, flame = is(p, 'flame'), mortar = is(p, 'mortar'), seal = is(p, 'seal'), both = is(p, 'vents'), push = p.strike * 12;
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1, k = i >> 1, step = Math.sin(p.t * 3.4 + k * 2.1 + (i % 2) * 3.1);
    r.put(a.claw, side * (46 + k * 28), 58 - k * 7 + step * 5, side * (-0.1 - k * 0.2) + step * 0.14, side < 0 ? 1 : -1, 1);
  }
  r.put(a.stack, 0, -84 - mortar * 8 + push, 0, 1 + mortar * 0.12, 1 + mortar * 0.05);
  r.light(a.glow, 0, -114, 0.6 + mortar * 1.1, 0.5 + mortar * 1.2, 0xff7a2a, 0.6 + mortar * 0.4);
  if (mortar > 0.4) r.light(a.flare, 0, -116, mortar * 1.8, mortar * 1.8, 0xffe2b0, mortar, p.t * 2);
  r.put(a.vent, 104 * f, -26, 0.32 * f); if (seal + both > 0) r.light(a.glow, 108 * f, -26, 0.9, 0.9, seal ? 0x6ac4ff : 0xff7a2a, Math.max(seal, both));
  r.put(either(a.dome0, a.dome1, p), 0, 2); wear(r, a.domex, 0, 2, p);
  r.put(a.nozzle, -116 * f, 33 + Math.sin(p.t * 2) * 2, -0.28 * f + flame * Math.sin(p.t * 40) * 0.02, f < 0 ? -1.05 : 1.05, 1.05);
  const jet = Math.max(flame, both);
  r.light(a.glow, -154 * f, 44, 0.3 + jet * 1.1, 0.3 + jet * 1.1, 0xff7a2a, 0.45 + jet * 0.55); if (jet > 0) r.light(a.flame, -164 * f, 50, 0.6 + jet, 0.6 + jet * 1.2, 0xffc06a, jet, (Math.PI * 0.6) * -f);
  const breath = 0.6 + 0.25 * Math.sin(p.t * 3) + p.wind * 0.3;
  r.light(a.glow, 0, 30, 1.2, 0.5, 0xff8a2a, breath);
  if (p.second > 0.5) r.light(a.glow, 0, -20, 2, 1.1, 0xff6a1e, 0.5 + 0.2 * Math.sin(p.t * 9));
};

const splitjaw: Draw = (r, p) => {
  const { atlas: a } = r, dive = is(p, 'dive'), fire = is(p, 'crossfire'), move = is(p, 'transfer'), pinch = is(p, 'pincer');
  // In the second half they trade places, half a turn round the knot.
  const angle = (1 - p.flip) * 0.5 * Math.PI, gap = 76 + Math.sin(p.t * 1.9) * 5 + pinch * 34 - p.strike * 52, head = (side: number) => {
    const w = angle + (side > 0 ? 0 : Math.PI), x = Math.cos(w) * gap, y = Math.sin(w) * gap * 0.7 + Math.sin(p.t * 2.3 + side) * 6, down = side > 0 ? dive : 0, px = x + Math.sign(x || side) * down * 34, py = y + down * 66;
    return { x: px, y: py, face: px < 0 ? 1 : -1, rot: (px < 0 ? 1 : -1) * (Math.sin(p.t * 1.9 + side) * 0.07 - down * 0.5 - pinch * 0.2 + p.strike * 0.3), glow: side < 0 ? fire : down };
  };
  const one = head(-1), two = head(1), charge = 0.4 + move * 0.6;
  for (const h of [one, two]) for (let k = 0; k < 3; k++) {
    let px = 0, py = 8;
    for (let i = 1; i <= 7; i++) { const g = i / 7, wave = Math.sin(g * 9 + p.t * (6 + move * 14) + k * 2.1) * 9 * Math.sin(g * Math.PI), qx = h.x * 0.86 * g, qy = 8 + (h.y - 8) * g + wave; if (!k) r.line(a.solid, px, py, qx, qy, 9, 0x1a0816, 1); r.line(a.soft, px, py, qx, qy, k ? 5 : 8, k ? 0xffa8d6 : 0xff4a9a, charge, true); px = qx; py = qy; }
  }
  for (const h of [one, two]) {
    r.put(either(a.crescent0, a.crescent1, p), h.x, h.y, h.rot, h.face, 1); wear(r, a.crescentx, h.x, h.y, p, h.rot, h.face);
    if (h.glow > 0) { r.light(a.glow, h.x + h.face * 18, h.y, 0.8 + h.glow * 1.4, 1 + h.glow * 1.5, 0xff4a6a, h.glow); r.light(a.flare, h.x + h.face * 24, h.y, h.glow * 2, h.glow * 2, 0xffe0e8, h.glow * h.glow, p.t * 4); }
  }
  const beat = 1 + Math.sin(p.t * 5) * 0.05 + move * 0.25;
  r.put(either(a.knot0, a.knot1, p), 0, 8, p.t * (0.7 + p.second), beat, beat); r.light(a.glow, 0, 8, 0.8 * beat + move * 0.6, 0.8 * beat + move * 0.6, 0xff4a9a, 0.6 + move * 0.4);
};

const hail: Draw = (r, p) => {
  const { atlas: a } = r, f = p.flip, spear = is(p, 'spear'), storm = is(p, 'blizzard'), pump = is(p, 'pump'), snap = is(p, 'radiator');
  const spin = p.t * (3 + p.second * 3) + storm * storm * 26;
  for (const side of [-1, 1]) {
    r.line(a.solid, side * 40, 12, side * 92, 12, 17, 0x0c1626, 1); r.line(a.solid, side * 40, 10, side * 92, 10, 9, 0x86a8c0, 1);
    r.put(a.cage, side * 120, 12); r.put(a.blades, side * 120, 12, side * spin);
    if (storm > 0) { r.light(a.swirl, side * 120, 12, 0.6 + storm * 0.3, 0.6 + storm * 0.3, 0x9fe4ff, storm * 0.9, -side * spin); r.light(a.glow, side * 120, 12, 1 + storm * 0.6, 1 + storm * 0.6, 0x6fd0ff, storm * 0.7); }
  }
  r.put(a.coils, -82 * f, -42, 0, 1, 1); r.put(a.pump, 84 * f, -36 + Math.sin(p.t * (4 + pump * 14)) * (2 + pump * 3));
  if (snap > 0) r.light(a.glow, -85 * f, -40, 1.1 * snap, 1.1 * snap, 0x9fe8ff, snap); if (pump > 0) r.light(a.glow, 88 * f, -34, 1.1 * pump, 1.1 * pump, 0xff7ac0, pump);
  const grown = 0.42 + spear * 0.75 + p.strike * 0.2;
  r.put(a.spear, 0, 74 + grown * 36 + p.strike * 70, 0, 0.8 + spear * 0.35, grown); if (spear > 0) { r.light(a.glow, 0, 100, 0.7 * spear + 0.2, 1.2 * spear, 0x8fe4ff, spear); r.light(a.flare, 0, 78 + grown * 76, spear * 1.5, spear * 1.5, WHITE, spear); }
  r.put(either(a.chest0, a.chest1, p), 0, 0); wear(r, a.chestx, 0, 0, p);
  // Cold falls off it.
  for (let i = 0; i < 8; i++) { const g = (p.t * (0.35 + noise(i) * 0.3) + noise(i + 3)) % 1; r.light(a.star, (noise(i * 5) - 0.5) * 230 + Math.sin(p.t + i) * 8, 40 + g * 130, 0.5, 0.5, 0xd6f4ff, Math.sin(g * Math.PI) * 0.8, p.t + i); }
  if (p.second > 0.5) r.light(a.glow, -6, -6, 1.7, 1.7, 0x4fc4ff, 0.5 + 0.2 * Math.sin(p.t * 6)); else r.light(a.glow, 0, -28, 0.5, 0.4, 0xff3a30, 0.6);
};

const parliament: Draw = (r, p) => {
  const { atlas: a } = r, all = is(p, 'bombardment', 'quorum'), decree = is(p, 'decree'), last = is(p, 'verdict'), pic = either(a.face0, a.face1, p);
  r.put(a.wheel, 0, -16, p.t * (0.22 + p.second * 0.4 + p.wind * 0.5), 1, 1); r.light(a.ring, 0, -16, 1.5, 1.5, p.second > 0.5 ? 0xff4a7a : 0xe0b458, 0.35 + p.wind * 0.4);
  const one = (x: number, y: number, tilt: number, size: number, speak: number, k: number) => {
    const open = clamp(0.1 + Math.sin(p.t * 1.7 + k * 2) * 0.08 + speak - p.strike * 0.6, 0, 1), turn = k === 1 ? 1 : p.turn, c = Math.cos(tilt), s = Math.sin(tilt), my = (40 + open * 17) * size, bob = Math.sin(p.t * 1.5 + k * 2.1) * 4;
    r.put(a.disc, x - s * 36 * size, y + bob + c * 36 * size, tilt, 0.3 * size * turn, (0.18 + open * 0.14) * size, 0x08040c);
    r.put(a.verdict, x - s * my, y + bob + c * my, tilt, size * turn, size);
    if (speak > 0) r.light(a.glow, x - s * 38 * size, y + bob + c * 38 * size, 0.4 + speak * 1.1, 0.3 + speak * 0.8, 0xff3a6a, speak);
    r.put(pic, x, y + bob, tilt, size * turn, size); wear(r, a.facex, x, y + bob, p, tilt, size * turn);
    if (p.second > 0.5) { r.light(a.glow, x + s * 17 * size, y + bob - c * 17 * size, 0.8, 0.3, 0xff4a7a, 0.55 + 0.2 * Math.sin(p.t * 8 + k)); }
  };
  one(-122, -18, 0.45, 0.84, all, 0); one(122, -18, -0.45, 0.84, all, 2); one(0, 0, 0, 1.08, Math.max(all, last), 1);
  if (decree > 0) { const x = -96 * p.flip; r.light(a.glow, x, -64, 1.1 * decree, 1.1 * decree, 0x6ac4ff, decree); r.light(a.flare, x, -64, 2 * decree, 2 * decree, WHITE, decree, p.t * 3); }
  if (last > 0.2) r.light(a.flare, 0, 46, last * 3.4, last * 3.4, 0xffd0dc, last * last, p.t * 2);
};

export const RIGS: Readonly<Record<BossId, Draw>> = { rivetmaw, 'spindle-nest': spindle, kilnback, splitjaw, 'hail-cabinet': hail, 'siege-parliament': parliament };
/** Each boss's own light, for its entrance, its bar and its end. */
export const BOSS_TINT: Readonly<Record<BossId, number>> = { rivetmaw: 0xff6a3a, 'spindle-nest': 0xc99aff, kilnback: 0xff9a3a, splitjaw: 0xff5a9a, 'hail-cabinet': 0x7fd8ff, 'siege-parliament': AMBER };
export const ease = (from: number, to: number, dt: number, speed: number) => lerp(from, to, 1 - Math.exp(-dt * speed));
