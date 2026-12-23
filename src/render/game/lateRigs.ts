import { clamp, noise, WHITE } from './paint';
import { type Draw, either, is, type Pose, type Rig, wear } from './rig';

/** The bosses of stages 7 to 10. Their loose pieces stand where the marks of the warning are, wherever the rules put them. */

const spotX = (p: Pose, i: number, home: number) => (p.attack ? p.marks[i]?.x ?? home : home);
const spotY = (p: Pose, i: number, home: number) => (p.attack ? p.marks[i]?.y ?? home : home);
/** Pieces that belong to one attack come in at its start and leave after it. */
const come = (wind: number) => clamp(wind * 9, 0, 1);
/** Every mark glows as the blow comes closer, so an attack nobody drew has its tell too. */
const tell = (r: Rig, p: Pose, tint: number) => {
  if (p.attack) for (const m of p.marks) if (m.open) r.light(r.atlas.glow, m.x, m.y, 0.5 + p.wind * 0.9, 0.5 + p.wind * 0.9, tint, 0.3 + p.wind * 0.6);
};

export const shuttlewight: Draw = (r, p) => {
  const { atlas: a } = r, { solid, soft } = a, f = p.flip, warp = is(p, 'warp-line'), tangle = is(p, 'tangle'), wound = is(p, 'rail-strike'), stitch = is(p, 'cross-stitch');
  const gap = p.second * (24 + Math.sin(p.t * 1.7) * 5) + wound * 5 - p.strike * 12, lean = p.drift * 0.03;
  // Two rails across the whole sky. They stay level and where they are, whatever the shuttle does.
  const tilt = r.rotation; r.rotation = 0;
  const left = -r.x / r.scale - 40, right = (540 - r.x) / r.scale + 40;
  for (let x = 0, first = Math.ceil((left * r.scale + r.x) / 108) * 108; x < 7; x++) { const at = (first + x * 108 - r.x) / r.scale; r.line(solid, at, -66, at, -1100, 6, 0x0b1f18, 1); r.line(solid, at - 1, -66, at - 1, -1100, 2, 0x6fa256, 1); r.put(solid, at, -70, 0, 2.6, 1.6, 0x24523c); }
  for (const [y, w, dark, pale] of [[-74, 5, 0x0b1f18, 0x3f6e41], [-62, 9, 0x0b1f18, 0xc6e69a]] as const) { r.line(solid, left, y, right, y, w + 3, dark, 1); r.line(solid, left, y - 1, right, y - 1, w * 0.5, pale, 1); }
  for (const side of [-1, 1]) r.put(a.trolley, side * (72 + gap), -46 + Math.sin(p.t * 9 + side) * 0.8);
  r.rotation = tilt;
  // Thread streams from the end that trails.
  for (const side of [-1, 1]) for (let k = 0; k < 4; k++) {
    const long = 34 + 120 * Math.max(0, -p.drift * side) + noise(k) * 26;
    let px = side * (164 + gap), py = 3;
    for (let i = 1; i <= 7; i++) { const g = i / 7, qx = side * (164 + gap + long * g), qy = 3 + (k - 1.5) * 15 * g + g * g * 22 + Math.sin(g * 7 - p.t * 7 + k * 1.9) * 7 * g; r.line(soft, px, py, qx, qy, 4.6, k % 2 ? 0xe9f9cd : 0xe08cff, 0.95 - g * 0.7); px = qx; py = qy; }
  }
  // Three spools under the hull.
  for (let i = 0; i < 3; i++) {
    const m = p.marks[i], on = warp > 0 && m !== undefined, home = (i - 1) * 92, x = on ? m.x : home + (i - 1) * gap * 0.8, y = (on ? m.y + 14 : 54) + Math.sin(p.t * 2.1 + i * 2) * 3, lit = on && m.open, size = lit ? 1.2 : 0.95;
    r.line(solid, x * 0.94, 20, x, y - 20, 3.4, 0x2a0e3e, 1); r.line(solid, x * 0.94, 20, x, y - 20, 1.6, 0xf0c4ff, 1);
    r.put(a.bobbin, x, y, Math.sin(p.t * 1.6 + i) * 0.1 - p.drift * 0.14, size, size);
    if (lit) { r.light(a.glow, x, y, 1.5, 1.5, 0xe08cff, 1); r.light(a.flare, x, y, 1.6 + Math.sin(p.t * 12) * 0.3, 1.6, WHITE, 0.8, p.t * 2); }
  }
  // The big reel turns between the halves: ridges come over the top and go down the front.
  r.put(a.reel, 0, 0, lean, 1 + wound * 0.08, 1 + wound * 0.08);
  const speed = 3 + Math.abs(p.drift) * 4 + p.wind * 10;
  for (let i = 0; i < 5; i++) { const w = p.t * speed + i * 1.2566, front = Math.cos(w); if (front > 0) { const y = Math.sin(w) * 21; r.line(solid, -28, y, 28, y, 1.2 + front * 2.6, 0xfbe2ff, 0.3 + front * 0.55); } }
  if (p.second > 0.5) for (let i = 0; i < 7; i++) { const y = -30 + i * 10, s = Math.sin(p.t * 9 + i * 2.2) * 4; r.line(soft, -30 - gap, y, 30 + gap, -y * 0.6 + s, 5, i % 2 ? 0xff8ad8 : 0xe08cff, 0.9, true); }
  r.put(a.cradle, 0, 0, lean);
  const hull = either(a.prow0, a.prow1, p), drop = p.second * Math.sin(p.t * 2.2) * 7;
  for (const side of [-1, 1]) {
    const x = side * (94 + gap), y = side * drop + p.strike * 6, rot = lean + side * p.second * 0.07;
    r.put(hull, x, y, rot, -side, 1); wear(r, a.prowx, x, y, p, rot, -side);
    const lead = 0.5 + 0.5 * p.drift * side; r.light(a.glow, side * (119 + gap), y, 0.4 + lead * 0.5, 0.4 + lead * 0.5, 0xff4a38, 0.4 + lead * 0.5);
  }
  if (wound > 0) { r.light(a.glow, 0, 0, 1 + wound * 1.6, 0.8 + wound * 1.1, 0xe08cff, wound); const x = 119 * f; r.light(a.flare, x, 0, wound * 2.6, wound * 2.6, WHITE, wound * wound, p.t * 4); }
  if (tangle > 0) {
    const x = spotX(p, 0, -72 * f), y = spotY(p, 0, 24), torn = p.marks[0]?.share ?? 0, k = come(tangle) * (1 - torn * 0.2) * (1.06 + Math.sin(p.t * 3) * 0.05);
    for (const side of [-1, 1]) { r.line(solid, x * 0.7 + side * 34, 26, x + side * 34 * k, y - 26 * k, 3.6, 0x2a0e3e, 1); r.line(solid, x * 0.7 + side * 34, 26, x + side * 34 * k, y - 26 * k, 1.8, 0xf0c4ff, 1); }
    r.light(a.glow, x, y, 1.7 * k, 1.7 * k, 0xc26cf0, 0.8); r.put(a.net, x, y, p.t * 0.5 + torn * Math.sin(p.t * 40) * 0.08, k, k);
  }
  if (stitch > 0) for (let i = 0; i < p.marks.length; i++) {
    const m = p.marks[i]!, to = p.marks[(i + 1) % p.marks.length]!, rot = i % 2 ? Math.PI : 0;
    r.line(solid, 0, 10, m.x, m.y, 3.4, 0x2a0e3e, 1); r.line(solid, 0, 10, m.x, m.y, 1.8, 0xf0c4ff, 1);
    r.put(a.needle, m.x, m.y, rot + Math.atan2(to.y - m.y, Math.abs(to.x - m.x) + 40) * 0.4 * (i % 2 ? -1 : 1), come(stitch) * 1.3, come(stitch) * 1.3);
  }
  tell(r, p, 0xe08cff);
  if (p.second > 0.5) r.light(a.glow, 0, 0, 1.9, 1.3, 0xe04ad0, 0.4 + 0.2 * Math.sin(p.t * 8));
};

export const ladlejack: Draw = (r, p) => {
  const { atlas: a } = r, { solid } = a, f = p.flip, pour = is(p, 'pour', 'overflow'), bubbles = is(p, 'slag-bubbles'), swing = is(p, 'iron-hook'), pushed = pour > 0 ? p.marks[0]?.share ?? 0 : 0;
  const bob = Math.sin(p.t * 1.9) * 3, heat = 0.7 + 0.2 * Math.sin(p.t * 6), foot = (x: number, y: number, k: number, tint: number, n: number) => {
    const burn = 0.8 + 0.25 * Math.sin(p.t * 31 + n * 2) + p.strike * 0.6;
    r.light(a.glow, x, y + 24 * k, 0.9 * k, 0.9 * k, 0xff6a2a, 0.8); r.light(a.flame, x, y + 38 * k, 1.1 * k, burn * k, 0xffb060, 1, Math.PI);
    r.put(a.boot, x, y, 0, k, k, tint);
  };
  // The third leg stands behind the pot.
  r.put(a.strut, 32 * f, 0, 0, -0.62 * f, 0.84, 0x776b70); foot(52 * f, 78, 0.72, 0x776b70, 3);
  for (const side of [-1, 1]) {
    const step = Math.sin(p.t * 2.3 + side * 1.6) * 4, bend = side * p.second * 0.05;
    r.put(a.strut, side * 80, 6 + step * 0.4, bend, -side, 1); foot(side * 112 - bend * 60, 98 + step, 1, WHITE, side);
  }
  // The pot hangs by its ears and tips away from the crank.
  const tip = f * pour * (1.25 - pushed * 0.9) + Math.sin(p.t * 1.3) * 0.05 + f * p.strike * 0.5, c = Math.cos(tip), s = Math.sin(tip), py = 26 + bob;
  for (const side of [-1, 1]) { r.line(solid, side * 9, -36, side * 60 * c, py + side * 60 * s, 9, 0x130e12, 1); r.line(solid, side * 9, -36, side * 60 * c, py + side * 60 * s, 4, 0xb8a4a7, 1); }
  const over = clamp((Math.abs(tip) - 0.55) * 1.7, 0, 1), lx = f * 56 * c + 24 * s, ly = py + f * 56 * s - 24 * c;
  r.put(either(a.ladle0, a.ladle1, p), -20 * s, py + 20 * c, tip); wear(r, a.ladlex, -20 * s, py + 20 * c, p, tip);
  r.light(a.glow, 22 * s, py - 24 * c, 1.5 + pour * 0.6, 0.7 + pour * 0.4, 0xff8a3a, heat, tip);
  if (over > 0) {
    const long = 60 + 250 * over + p.strike * 420;
    r.line(a.soft, lx, ly, lx + f * 14, ly + long, 46, 0xff4a1e, over, true); r.line(a.soft, lx, ly, lx + f * 12, ly + long * 0.94, 24, 0xffb45a, over, true); r.line(a.soft, lx, ly, lx + f * 10, ly + long * 0.86, 10, 0xfff3c8, over, true);
    r.light(a.glow, lx, ly, 1 + over, 1 + over, 0xffa04a, over);
  }
  // Drops fall from the lip, and from the crack in the second half.
  for (let i = 0; i < 6; i++) { if (i > 1 && p.second < 0.5) break; const g = (p.t * (0.7 + noise(i) * 0.4) + noise(i + 4)) % 1; r.light(a.spark, (noise(i * 3) - 0.5) * 60, py + 50 + g * g * 150, 1.7 - g, 2.4 - g, 0xffa04a, 1 - g * g); }
  // Beam, chain and hook on one side, the crank on the other.
  const hx = 112 * f, hookX = swing > 0 ? spotX(p, 0, hx) : hx, hookY = (swing > 0 ? spotY(p, 0, 62) : 34) + Math.sin(p.t * 2.4) * 3 - swing * 8, sweep = Math.sin(p.t * (2 + swing * 9)) * (0.08 + swing * 0.4);
  r.line(solid, 40 * f, -70, hx, -66, 15, 0x130e12, 1); r.line(solid, 40 * f, -71, hx, -67, 9, 0xa8969a, 1); r.line(solid, 40 * f, -73, hx, -69, 3, 0xf0e2e0, 1);
  r.line(solid, hx, -62, hookX, hookY - 38, 5, 0x130e12, 1); r.line(solid, hx, -62, hookX, hookY - 38, 2.2, 0xf0e2e0, 1);
  r.put(a.hook, hookX, hookY, sweep, 1 + swing * 0.2, 1 + swing * 0.2);
  const cx = p.attack === 'pour' ? spotX(p, 0, -132 * f) : -132 * f, turn = pour > 0 ? -f * (p.wind * 7 - pushed * 16) : p.t * 0.4 * f;
  r.line(solid, -104 * f, 32, cx, 32, 15, 0x130e12, 1); r.line(solid, -104 * f, 31, cx, 31, 8, 0xa8969a, 1); r.put(a.crank, cx, 32 + bob * 0.5, turn, 0.94 + pour * 0.2, 0.94 + pour * 0.2);
  if (pour > 0) r.light(a.glow, cx, 32, 1.3, 1.3, 0xff8a5c, 0.4 + pour * 0.5);
  r.put(either(a.jack0, a.jack1, p), 0, -64 + bob, tip * 0.1 + p.drift * 0.03); wear(r, a.jackx, 0, -64 + bob, p, tip * 0.1 + p.drift * 0.03);
  r.light(a.glow, 0, -72 + bob, 1.5 + p.wind * 0.6, 0.5 + p.wind * 0.4, 0xff5a2a, 0.55 + p.wind * 0.4);
  if (bubbles > 0) for (let i = 0; i < p.marks.length; i++) {
    const m = p.marks[i]!, k = come(bubbles) * (1.1 + Math.sin(p.t * 7 + i * 2) * 0.07), done = 1 - m.share * 0.35;
    r.line(a.soft, m.x, m.y - 90, m.x, m.y, 26, 0xff6a2a, 0.55 * come(bubbles), true); r.light(a.glow, m.x, m.y, 1.5 * k, 1.5 * k, 0xff7a2a, 0.9); r.put(a.slag, m.x + Math.sin(p.t * 5 + i) * 1.5, m.y, Math.sin(p.t * 1.4 + i) * 0.4, k * done, (2.2 - k) * k * done);
  }
  tell(r, p, 0xff6a2a);
  if (p.second > 0.5) r.light(a.glow, 0, py + 14, 1.8, 1.5, 0xff5a1e, 0.45 + 0.2 * Math.sin(p.t * 9));
};

export const twinpane: Draw = (r, p) => {
  const { atlas: a } = r, echo = is(p, 'echo-shot', 'double-echo'), shutter = is(p, 'shutter'), glint = is(p, 'splinters');
  const open = clamp(0.9 + Math.sin(p.t * 0.9) * 0.08 - shutter * 0.34 + p.strike * 0.14, 0.4, 1.04), turned = clamp(-p.aim * 0.75, -0.62, 0.62);
  // Loose glass drifts round it.
  const loose = 6 + Math.round(p.second * 7);
  for (let i = 0; i < loose; i++) { const w = p.t * 0.35 + i * (6.283 / loose), x = Math.cos(w) * (134 + noise(i) * 20), y = Math.sin(w) * (104 + noise(i + 7) * 24), k = 0.7 + noise(i + 3) * 0.8; r.put(a.shard, x, y, p.t * (0.6 + noise(i)) + i, k * Math.cos(p.t * 1.5 + i), k, i % 2 ? 0xffb4da : 0x9ffcf2); }
  for (const side of [-1, 1]) {
    const gone = side > 0 && p.second > 0.5, wide = open * (gone ? 0.82 : 1), x = side * (10 + 54 * wide), y = Math.sin(p.t * 1.4 + side) * 4 + p.strike * side * 5, tilt = side * (0.05 + Math.sin(p.t * 1.1) * 0.015 + shutter * 0.05);
    r.put(gone ? a.pane1 : a.pane0, x, y, tilt, -side * wide, 1);
    if (gone) { r.light(a.glow, x, y, 1.2, 1.9, 0xff4a8a, 0.4 + 0.2 * Math.sin(p.t * 9)); continue; }
    // Your own gun, the other way round.
    const gy = y + 34, k = 1.12, tx = x + Math.sin(turned) * 62 * k * wide, ty = gy - Math.cos(turned) * 62 * k;
    r.put(a.ghost, x, gy, turned, k * wide, k);
    if (echo > 0) { r.light(a.glow, tx, ty, 0.4 + echo * 1.1, 0.4 + echo * 1.1, 0xff3a7a, echo); r.light(a.flare, tx, ty, echo * 2.2, echo * 2.2, WHITE, echo * echo, p.t * 3); }
    const run = ((p.t * 0.22 + (side + 1) * 0.3) % 1) * 2 - 1, at = x + run * 34 * wide;
    r.line(a.soft, at - 9, y + 78, at + 9, y - 74, 9, WHITE, 0.5 * (1 - run * run), true);
    if (glint > 0) r.line(a.soft, x - 30 * wide, y + 80 - glint * 150, x + 30 * wide, y + 70 - glint * 150, 34, 0xd6fffa, glint, true);
    wear(r, a.panex, x, y, p, tilt, -side * wide);
  }
  r.put(a.hinge, 0, Math.sin(p.t * 1.4) * 2); r.light(a.glow, 0, -2, 0.5 + p.wind * 0.9, 0.7 + p.wind * 0.9, 0xff3a6a, 0.6 + p.wind * 0.4);
  if (p.attack && !shutter) for (let i = 0; i < p.marks.length; i++) { const m = p.marks[i]!, k = come(p.wind) * (1.7 + p.wind * 0.6); r.line(a.soft, 0, -2, m.x, m.y, 7, glint ? 0xd6fffa : 0xff8ac0, 0.25 + p.wind * 0.6, true); r.put(a.shard, m.x, m.y, p.t * 2 + i, k, k, glint ? 0xd6fffa : 0xffa0cc); }
  if (glint > 0) for (const m of p.marks) r.light(a.flare, m.x, m.y, 1 + glint * 3, 1 + glint * 3, WHITE, glint, p.t * 2);
  if (shutter > 0) for (let i = 0; i < p.marks.length; i++) { const m = p.marks[i]!, k = come(shutter); r.line(a.solid, 0, -10, m.x, m.y - 40, 3, 0xcfc8f4, 0.8 * k); r.put(a.panel, m.x, m.y + 2, 0, k, k); }
  tell(r, p, 0xff6aa8);
};

/** Five towers, and three leaves of the crown between each two. */
const RING = 20, ring = Array.from({ length: RING }, (_, i) => ({ i, x: 0, z: 0 }));
/** Gold in the shade of the far side. */
const dim = (z: number) => { if (z > 0.6) return WHITE; const v = 0.52 + (z + 1) * 0.3; return (Math.round(255 * v) << 16) | (Math.round(244 * v) << 8) | Math.round(228 * v); };

export const hollowCrown: Draw = (r, p) => {
  const { atlas: a } = r, { solid } = a, march = is(p, 'procession'), descent = is(p, 'descent'), toll = is(p, 'tower-bells'), fall = is(p, 'crownfall'), hot = p.second > 0.5, light = hot ? 0xff5a3a : 0xffc850;
  const spin = p.t * (0.32 + p.second * 0.16) + march * 1.2, wide = 166 + p.second * 8 - fall * 14, deep = 50 + fall * 10, slam = p.strike * p.strike * 34, floor = 42 + fall * 12 + slam, up = -52 + Math.sin(p.t * 1.5) * 5 + fall * 16 + slam;
  for (const q of ring) { const w = spin + (q.i * Math.PI * 2) / RING; q.x = Math.cos(w); q.z = Math.sin(w); }
  ring.sort((m, n) => m.z - n.z);
  // Nothing inside: a well of dark that the light rises from.
  r.put(a.disc, 0, floor - 4, 0, (wide * 0.98) / 80, (deep * 1.04) / 80, 0x070308); r.light(a.glow, 0, floor - 6, 2.4, 0.9, light, 0.5 + p.wind * 0.3);
  r.light(a.corona, 0, up, 1.5 + p.wind * 0.2, 1.5 + p.wind * 0.2, light, 0.2 + p.wind * 0.25, -p.t * 0.12); r.light(a.corona, 0, up, 0.74 + p.wind * 0.12 + p.second * 0.14, 0.74 + p.wind * 0.12 + p.second * 0.14, light, 0.5 + p.wind * 0.2, p.t * 0.25);
  const piece = (q: { i: number; x: number; z: number }) => {
    const w = spin + (q.i * Math.PI * 2) / RING, tower = q.i % 4 === 0, n = q.i >> 2, k = 0.98 + q.z * 0.14, tint = dim(q.z), x = q.x * wide, float = hot ? Math.sin(p.t * 1.8 + q.i * 1.3) * 5 : 0, y = floor + q.z * deep + float, torn = hot && q.i % 4 === 2;
    // The band: gold rims round a dark inlay. From behind only its shaded inside shows.
    if (!torn) for (let j = 0; j < 2; j++) {
      const u = w + (j * Math.PI) / RING, v = u + Math.PI / RING, x0 = Math.cos(u) * wide, x1 = Math.cos(v) * wide, y0 = floor + Math.sin(u) * deep + float, y1 = floor + Math.sin(v) * deep + float, far = Math.sin(u) + Math.sin(v) < 0;
      for (const [at, high, front, back] of [[-17, 41, 0x120a04, 0x120a04], [-14, 35, 0x8a5a1a, 0x3a240c], [-14, 6, 0xffe9ac, 0x8a5f22], [-4, 14, 0x34160f, 0x1c0f08], [13, 5, 0xe0aa48, 0x5a3d16]] as const) r.wall(solid, x0, y0 + at, x1, y1 + at, high, far ? back : front);
    }
    if (!tower) { const tall = k * (q.i % 4 === 2 ? 1.16 : 0.9); r.put(a.leaf, x, y - 15 * tall + (torn ? 6 : 0), torn ? Math.sin(p.t + q.i) * 0.5 : q.x * 0.1, tall * (0.45 + 0.55 * Math.abs(q.z)), tall, tint); return; }
    const broken = hot && n % 2 === 0, lean = q.x * (0.13 + p.second * 0.07 + fall * 0.12), s = Math.sin(lean), c = Math.cos(lean), tx = x + s * 52 * k, ty = y + 22 - c * 56 * k;
    r.put(broken ? a.tower1 : a.tower0, tx, ty, lean, k, k, tint); if (q.z > -0.3) wear(r, a.towerx, tx, ty, p, lean, k, k);
    const jx = tx + s * 88 * k, jy = ty - c * 88 * k, near = 0.6 + (q.z + 1) * 0.2;
    if (broken) { r.light(a.glow, tx + s * 30 * k, ty - c * 34 * k, 0.8, 1, 0xff6a2a, 0.8); return; }
    r.light(a.glow, jx, jy, (0.4 + p.wind * 0.6) * near, (0.4 + p.wind * 0.6) * near, 0xff4a4a, near);
    // The towers feed the jewel.
    if (q.z < 0.2 || p.wind > 0.3 || hot) { const kink = hot ? Math.sin(p.t * 37 + n * 5) * 13 : 0, mx = jx * 0.5 + kink, my = (jy + up) / 2 - 8 + kink * 0.6; r.line(a.soft, jx, jy, mx, my, 5, light, 0.35 + p.wind * 0.6, true); r.line(a.soft, mx, my, 0, up, 5, light, 0.3 + p.wind * 0.3, true); }
  };
  for (const q of ring) if (q.z < 0) piece(q);
  const beat = 1 + Math.sin(p.t * (3 + p.wind * 9)) * 0.03 + p.wind * 0.12 + p.second * 0.16;
  r.light(a.glow, 0, up, 1.9 * beat, 2.1 * beat, light, 0.55); r.put(either(a.jewel0, a.jewel1, p), 0, up, Math.sin(p.t * 0.8) * 0.06, beat, beat);
  r.light(a.flare, -9, up - 26, 0.8 + p.wind * 1.4, 0.8 + p.wind * 1.4, 0xfff6dc, 0.6 + p.wind * 0.4, p.t * 0.7);
  for (const q of ring) if (q.z >= 0) piece(q);
  if (fall > 0) { for (let i = 0; i < 7; i++) { const x = (i - 3) * 44, y = floor + 26 + Math.sqrt(1 - ((i - 3) / 3.6) ** 2) * deep; r.light(a.flame, x, y + 6, 1.3 + fall, (0.6 + fall * 1.5) * (0.8 + 0.3 * Math.sin(p.t * 33 + i * 2)), 0xff7a3a, fall, Math.PI); } r.light(a.glow, 0, floor + 50, 5 * fall, 1.6 * fall, 0xff3a2a, fall); }
  if (march > 0) {
    // One lit gate in the middle, and a chain of lamps drawn past it.
    const y = p.marks[0]?.y ?? 24, k = come(march);
    for (const side of [-1, 1]) { r.line(solid, side * 27, y - 62, side * 27, y + 42, 9, 0x120a04, k); r.line(solid, side * 27, y - 61, side * 27, y + 41, 5, 0xffe9ac, k); r.light(a.glow, side * 27, y - 62, 0.7, 0.7, 0xffe9ac, k); }
    r.line(a.soft, 0, y - 74, 0, y + 50, 66, 0xffe9ac, 0.8 * k, true);
    for (let i = 1; i < p.marks.length; i++) { const m = p.marks[i - 1]!, n = p.marks[i]!; r.line(solid, m.x, m.y - 26, n.x, n.y - 26, 4.5, 0x120a04, k); r.line(solid, m.x, m.y - 26, n.x, n.y - 26, 2, 0xffd76a, k); }
    for (let i = 0; i < p.marks.length; i++) { const m = p.marks[i]!, on = 1 - m.share; r.put(a.lamp, m.x, m.y, Math.sin(p.t * 4 + i) * 0.1, k, k, m.share >= 1 ? 0x6a5c50 : WHITE); r.light(a.glow, m.x, m.y, 0.8 * on, 0.8 * on, 0xffa04a, on); }
  }
  if (descent > 0) {
    const x = spotX(p, 0, 0), y = spotY(p, 0, 40), k = 1.12 * come(descent), shudder = (p.marks[0]?.share ?? 0) * Math.sin(p.t * 50) * 1.6;
    for (const side of [-1, 1]) { r.line(solid, side * 46, floor + deep - 4, x + side * 46, y - 30, 6.5, 0x120a04, 1); r.line(solid, side * 46, floor + deep - 4, x + side * 46, y - 30, 2.6, 0xffd76a, 1); }
    r.light(a.glow, x, y + 30, 2, 1.7, 0xff4a2a, 0.5 + descent * 0.5); r.put(a.gate, x + shudder, y, 0, k, k);
  }
  if (toll > 0) for (let i = 0; i < p.marks.length; i++) {
    const m = p.marks[i]!, y = m.y - (1 - come(toll)) * 260, k = 1.05, wave = (p.t * 1.3 + i * 0.5) % 1;
    r.hang(m.x, y - 32, 12, 0x120a04, 0xffd76a); r.light(a.ring, m.x, y + 14, 0.3 + wave * (0.5 + toll), 0.3 + wave * (0.5 + toll), 0xffd76a, (1 - wave) * toll);
    r.put(a.bell, m.x, y, Math.sin(p.t * 8 + i * 3) * 0.42 * toll * (1 - m.share), k, k);
  }
  tell(r, p, 0xff7a3a);
  if (hot) r.light(a.glow, 0, up, 2.6, 2.6, 0xff3a2a, 0.35 + 0.2 * Math.sin(p.t * 7));
};
