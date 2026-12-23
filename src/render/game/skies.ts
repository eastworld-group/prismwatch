import { FIELD_W } from '../../contracts/ids';
import type { StageDef } from '../../contracts/content';
import type { Ctx } from './canvas';

/** Extra picture on every side, so a shaking camera never shows the edge. */
export const OVERSCAN = 20;
/** The most sky that can lie above the field: a 9:20 screen. */
export const SKY_MAX = 240;
/** Top of the painted picture, and where the picture of the lit windows starts. */
export const PAINT_TOP = -SKY_MAX - OVERSCAN, LIGHTS_TOP = 730;
/** Top of the wall the robot stands on. */
export const WALL = 903;

export type LookName = StageDef['look'];
/** The buildings are small and low, so the sky above them is far and wide. The rows below are written at full size. */
export const BUILT = 0.5;
export const L = -OVERSCAN, R = FIELD_W + OVERSCAN, W = R - L;

/** One row of buildings: ground line, lowest and highest roof, wall, roof edge, window colour, share of lit windows. */
export type Row = readonly [number, number, number, string, string, string, number];
export interface Look {
  readonly sky: readonly (readonly [number, string])[];
  readonly stars: number;
  /** Clouds: x, y, radius, colour. */
  readonly haze: readonly (readonly [number, number, number, string])[];
  readonly rows: readonly [Row, Row, Row];
  readonly glow: string;
  /** The sky turns to the first of these after wave 5, and to the second after wave 10. */
  readonly threats: readonly [number, number];
  readonly wall: readonly [string, string, string, string, string];
  /** What makes this sky its own, behind the city. */
  scene(c: Ctx, rnd: () => number): void;
  /** Something on a roof now and then. */
  roof?(c: Ctx, x: number, top: number, w: number, rnd: () => number, back: boolean): void;
}

export const blob = (c: Ctx, x: number, y: number, r: number, colour: string, flat = 1) => {
  c.save(); c.translate(x, y); c.scale(1, flat);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore();
};
const orb = (c: Ctx, x: number, y: number, r: number, stops: readonly [string, string, string]) => {
  const g = c.createLinearGradient(x - r * 0.8, y - r * 0.8, x + r * 0.85, y + r * 0.8);
  stops.forEach((s, i) => g.addColorStop(i * 0.5, s));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
};

export const LOOKS: Readonly<Record<LookName, Look>> = {
  night: {
    threats: [0x4a2a6a, 0x7a1a24],
    sky: [[0, '#040913'], [0.3, '#050b16'], [0.6, '#081a26'], [0.83, '#12343f'], [0.95, '#2a5156'], [1, '#56665a']], stars: 170,
    haze: [[110, 210, 300, 'rgba(64,52,120,.26)'], [430, 40, 300, 'rgba(24,96,120,.24)'], [400, 480, 260, 'rgba(70,44,96,.16)'], [120, -130, 240, 'rgba(40,60,130,.2)']],
    rows: [[860, 70, 215, '#143640', '#21505a', 'rgba(255,200,115,.2)', 0.16], [880, 34, 135, '#0d2730', '#1f4a54', 'rgba(255,205,125,.5)', 0.22], [905, 16, 58, '#081a22', '#1b414a', 'rgba(255,214,140,.85)', 0.26]],
    glow: 'rgba(255,170,96,.13)', wall: ['#22505a', '#143840', '#0a1e25', '#4d8c92', '#c99a55'],
    scene(c) {
      // A dim ringed planet, low in contrast so it never hides an enemy.
      c.save(); c.translate(438, 176); c.rotate(-0.36);
      const ring = (from: number, to: number) => { c.strokeStyle = 'rgba(150,196,204,.13)'; c.lineWidth = 7; c.beginPath(); c.ellipse(0, 0, 92, 19, 0, from, to); c.stroke(); };
      ring(Math.PI, Math.PI * 2); orb(c, 0, 0, 52, ['#2b5563', '#163540', '#0a1c27']); ring(0, Math.PI);
      c.restore();
    },
  },
  dusk: {
    threats: [0x7a1f3a, 0x2a0a3a],
    sky: [[0, '#0e0a26'], [0.3, '#1d1138'], [0.55, '#3d1a48'], [0.76, '#7a2f4c'], [0.9, '#c25a43'], [1, '#e8a052']], stars: 70,
    haze: [[90, 60, 300, 'rgba(120,60,160,.22)'], [460, 330, 280, 'rgba(190,70,110,.2)'], [270, 760, 380, 'rgba(255,150,80,.22)']],
    rows: [[860, 60, 205, '#5a2842', '#a04c50', 'rgba(255,214,140,.25)', 0.12], [880, 34, 140, '#38182f', '#7c3a45', 'rgba(255,214,140,.6)', 0.2], [905, 16, 60, '#200e20', '#5a2a38', 'rgba(255,224,160,.9)', 0.24]],
    glow: 'rgba(255,150,80,.2)', wall: ['#6e3446', '#431f34', '#1d0d1c', '#d9805c', '#ffc873'],
    scene(c) {
      // A huge low sun behind bars of cloud.
      blob(c, 372, 640, 330, 'rgba(255,150,80,.32)');
      const g = c.createLinearGradient(0, 520, 0, 760); g.addColorStop(0, '#d8604e'); g.addColorStop(1, '#ffb45e'); c.fillStyle = g; c.beginPath(); c.arc(372, 640, 108, 0, 7); c.fill();
      for (const [x, y, w, h, colour] of [[250, 600, 330, 9, '#7d3049'], [300, 634, 300, 13, '#8a3749'], [180, 676, 400, 17, '#a1454a'], [-20, 560, 190, 8, 'rgba(210,100,90,.4)'], [40, 706, 260, 12, 'rgba(225,120,84,.5)'], [-20, 440, 260, 7, 'rgba(150,60,96,.4)'], [330, 400, 240, 8, 'rgba(150,60,96,.4)']] as const) { c.fillStyle = colour; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill(); }
    },
  },
  ice: {
    threats: [0x1a3a8a, 0x5a1a6a],
    sky: [[0, '#04101f'], [0.32, '#07203a'], [0.6, '#0f3e5e'], [0.82, '#2c6d8c'], [0.95, '#7fb2c4'], [1, '#bcd9de']], stars: 150,
    haze: [[270, 860, 420, 'rgba(210,240,250,.24)'], [80, 400, 260, 'rgba(40,130,170,.2)']],
    rows: [[860, 80, 225, '#3a7390', '#cdeaf2', 'rgba(255,230,180,.25)', 0.1], [880, 40, 145, '#235069', '#e2f6fa', 'rgba(255,226,170,.6)', 0.16], [905, 18, 62, '#12344a', '#f0fbfd', 'rgba(255,226,170,.9)', 0.2]],
    glow: 'rgba(190,236,250,.2)', wall: ['#7fb4c6', '#2f6680', '#123246', '#f0fbfd', '#ffd48a'],
    scene(c, rnd) {
      // Northern light in curtains, and a small hard moon.
      for (const [base, colour] of [[60, '70,240,190'], [150, '90,190,255'], [-90, '120,255,200']] as const) for (let x = L; x < R; x += 5) {
        const y = base + Math.sin(x * 0.013 + base) * 46 + Math.sin(x * 0.031) * 14, h = 120 + Math.sin(x * 0.045 + base) * 46 + rnd() * 22, g = c.createLinearGradient(0, y - h, 0, y + 16);
        g.addColorStop(0, `rgba(${colour},0)`); g.addColorStop(0.85, `rgba(${colour},.17)`); g.addColorStop(1, `rgba(${colour},0)`); c.fillStyle = g; c.fillRect(x, y - h, 5, h + 16);
      }
      blob(c, 96, 300, 90, 'rgba(210,240,255,.16)'); orb(c, 96, 300, 24, ['#b9dbe8', '#7fadc4', '#3c6d8a']);
      // Mountains of ice.
      for (const [y, colour, edge] of [[690, '#235a78', '#9fd0e2'], [760, '#2f6a88', '#c4e6f0']] as const) { let x = L; while (x < R) { const w = 90 + rnd() * 110, h = 70 + rnd() * 130; c.fillStyle = colour; c.beginPath(); c.moveTo(x - 20, y + 180); c.lineTo(x + w * 0.45, y - h * 0.4); c.lineTo(x + w + 20, y + 180); c.fill(); c.fillStyle = edge; c.globalAlpha = 0.45; c.beginPath(); c.moveTo(x + w * 0.45, y - h * 0.4); c.lineTo(x + w * 0.28, y + 24); c.lineTo(x + w * 0.42, y + 8); c.lineTo(x + w * 0.5, y + 34); c.closePath(); c.fill(); c.globalAlpha = 1; x += w * 0.7; } }
    },
    roof(c, x, top, w, rnd) { c.fillStyle = '#e8f7fb'; c.beginPath(); c.roundRect(x - 1, top - 3, w + 2, 6, 3); c.fill(); for (let i = x + 3; i < x + w - 3; i += 6) if (rnd() < 0.5) { c.beginPath(); c.moveTo(i, top + 2); c.lineTo(i + 4, top + 2); c.lineTo(i + 2, top + 7 + rnd() * 6); c.fill(); } },
  },
  furnace: {
    threats: [0x7a1a06, 0x3a0404],
    sky: [[0, '#0c0507'], [0.35, '#1b0a0a'], [0.6, '#35110c'], [0.8, '#6b2210'], [0.94, '#b84a16'], [1, '#e88026']], stars: 0,
    haze: [[120, 80, 280, 'rgba(120,40,24,.3)'], [430, 260, 300, 'rgba(90,30,24,.36)'], [250, -120, 300, 'rgba(70,26,24,.4)'], [270, 880, 420, 'rgba(255,120,40,.3)']],
    rows: [[860, 70, 190, '#3c1812', '#8a3a1c', 'rgba(255,150,60,.35)', 0.14], [880, 34, 130, '#260e0c', '#6b2a16', 'rgba(255,170,70,.65)', 0.2], [905, 16, 58, '#150807', '#4a1c10', 'rgba(255,190,90,.95)', 0.26]],
    glow: 'rgba(255,120,40,.26)', wall: ['#5a2415', '#34130d', '#150807', '#e0702a', '#ffb347'],
    scene(c, rnd) {
      // Layers of smoke lit from below, a mountain that burns, and sparks.
      for (let i = 0; i < 26; i++) { const y = -200 + i * 26, x = rnd() * W; blob(c, x, y, 120 + rnd() * 90, `rgba(${i % 2 ? '20,8,8' : '110,38,20'},.2)`, 0.32); }
      c.fillStyle = '#2a0e0b'; c.beginPath(); c.moveTo(-20, 800); c.lineTo(110, 610); c.lineTo(146, 596); c.lineTo(178, 604); c.lineTo(330, 800); c.fill();
      c.lineCap = c.lineJoin = 'round';
      for (const [w, colour] of [[12, 'rgba(255,90,20,.3)'], [5, '#ff7a22'], [2, '#ffe08a']] as const) { c.lineWidth = w; c.strokeStyle = colour; for (const line of [[[146, 598], [138, 640], [158, 676], [150, 730], [170, 790]], [[150, 602], [186, 650], [196, 700], [232, 760]]]) { c.beginPath(); line.forEach(([x, y], i) => (i ? c.lineTo(x!, y!) : c.moveTo(x!, y!))); c.stroke(); } }
      blob(c, 146, 590, 130, 'rgba(255,120,40,.5)');
      for (let i = 0; i < 90; i++) { const s = 1 + rnd() * 1.6; c.fillStyle = `rgba(255,${120 + rnd() * 100},50,${0.2 + rnd() * 0.5})`; c.fillRect(L + rnd() * W, 60 + rnd() * 720, s, s); }
    },
    roof(c, x, top, w, rnd, back) { if (!back || rnd() < 0.45) return; const h = 26 + rnd() * 34; c.fillStyle = '#3c1812'; c.beginPath(); c.moveTo(x + w * 0.2, top); c.lineTo(x + w * 0.3, top - h); c.lineTo(x + w * 0.62, top - h); c.lineTo(x + w * 0.72, top); c.fill(); c.fillStyle = '#ff8a2e'; c.fillRect(x + w * 0.3, top - h, w * 0.32, 3); blob(c, x + w * 0.46, top - h - 20, 40, 'rgba(255,120,40,.32)'); },
  },
  void: {
    threats: [0x7a1a6a, 0x3a0610],
    sky: [[0, '#030208'], [0.35, '#080414'], [0.62, '#150a2c'], [0.84, '#2c1450'], [0.95, '#4c2474'], [1, '#7a4a9a']], stars: 240,
    haze: [[410, 80, 320, 'rgba(120,50,200,.26)'], [80, 360, 300, 'rgba(40,60,180,.24)'], [330, 620, 280, 'rgba(180,50,160,.18)']],
    rows: [[860, 90, 235, '#291650', '#7a4fc0', 'rgba(150,240,255,.3)', 0.12], [880, 40, 150, '#180c36', '#5a37a0', 'rgba(150,240,255,.6)', 0.18], [905, 18, 62, '#0c0620', '#40267c', 'rgba(180,246,255,.95)', 0.22]],
    glow: 'rgba(160,90,255,.2)', wall: ['#4a2c86', '#24124c', '#0c0620', '#b08cff', '#7ff0ff'],
    scene(c, rnd) {
      // A hole in the sky that drinks light, and pieces of a broken moon.
      c.save(); c.translate(400, 150); c.rotate(-0.5);
      for (let i = 0; i < 9; i++) { c.strokeStyle = `rgba(${190 - i * 6},${130 - i * 7},255,${0.05 + i * 0.022})`; c.lineWidth = 7; c.beginPath(); c.ellipse(0, 0, 132 - i * 9, 40 - i * 2.4, 0, 0, 7); c.stroke(); }
      c.fillStyle = '#020106'; c.beginPath(); c.arc(0, 0, 40, 0, 7); c.fill(); c.strokeStyle = 'rgba(226,190,255,.6)'; c.lineWidth = 1.8; c.stroke();
      c.strokeStyle = 'rgba(200,160,255,.34)'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 76, 20, 0, 0.1, Math.PI - 0.1); c.stroke();
      c.restore();
      for (let i = 0; i < 16; i++) { const x = 20 + rnd() * 200, y = 330 + rnd() * 160 + x * 0.3, s = 3 + rnd() * rnd() * 26; c.save(); c.translate(x, y); c.rotate(rnd() * 6); c.fillStyle = '#231544'; c.beginPath(); c.moveTo(-s, -s * 0.3); c.lineTo(-s * 0.2, -s * 0.8); c.lineTo(s, -s * 0.2); c.lineTo(s * 0.5, s * 0.7); c.lineTo(-s * 0.6, s * 0.5); c.fill(); c.fillStyle = 'rgba(150,120,220,.4)'; c.beginPath(); c.moveTo(-s, -s * 0.3); c.lineTo(-s * 0.2, -s * 0.8); c.lineTo(s, -s * 0.2); c.lineTo(0, 0); c.fill(); c.restore(); }
    },
    roof(c, x, top, w, rnd) { if (rnd() < 0.55) return; const m = x + w / 2, h = 16 + rnd() * 30; c.fillStyle = '#5a37a0'; c.beginPath(); c.moveTo(m - 6, top); c.lineTo(m, top - h); c.lineTo(m + 6, top); c.fill(); c.fillStyle = '#7ff0ff'; c.fillRect(m - 1, top - h - 5, 2.4, 5); },
  },
  storm: {
    sky: [[0, '#05080d'], [0.3, '#0b131b'], [0.58, '#182833'], [0.8, '#33505a'], [0.94, '#5f8586'], [1, '#93b0a2']], stars: 0,
    haze: [[120, 40, 330, 'rgba(70,96,112,.3)'], [430, 190, 320, 'rgba(40,62,78,.4)'], [80, 420, 260, 'rgba(120,160,170,.12)'], [270, 860, 420, 'rgba(170,214,204,.2)']],
    rows: [[860, 60, 190, '#2b444c', '#5b828a', 'rgba(255,220,150,.3)', 0.12], [880, 34, 130, '#1b3038', '#3f626b', 'rgba(255,220,150,.65)', 0.2], [905, 16, 58, '#0e1d23', '#2c4a52', 'rgba(255,226,160,.95)', 0.26]],
    glow: 'rgba(180,230,220,.16)', wall: ['#48676d', '#263f46', '#101f25', '#9cc6c4', '#ffce6b'],
    threats: [0x3a5a86, 0x7a2f52],
    scene(c, rnd) {
      // Heavy cloud, a far bolt, and the great bridge the district is named after.
      for (let i = 0; i < 34; i++) { const y = -230 + rnd() * 560; blob(c, L + rnd() * W, y, 70 + rnd() * 120, `rgba(${rnd() < 0.4 ? '104,132,146' : '12,20,28'},.17)`, 0.36); }
      blob(c, 96, 250, 170, 'rgba(180,220,255,.16)');
      c.lineJoin = 'round';
      for (const [w, colour] of [[7, 'rgba(150,200,255,.12)'], [1.6, 'rgba(220,240,255,.32)']] as const) { c.strokeStyle = colour; c.lineWidth = w; for (const line of [[[84, 190], [102, 262], [88, 300], [118, 372], [106, 408], [132, 486]], [[88, 300], [58, 356], [66, 396]], [[118, 372], [152, 420]]]) { c.beginPath(); line.forEach(([x, y], n) => (n ? c.lineTo(x!, y!) : c.moveTo(x!, y!))); c.stroke(); } }
      c.fillStyle = c.strokeStyle = '#26414b';
      for (const x of [128, 418]) { c.fillRect(x - 9, 590, 6, 270); c.fillRect(x + 3, 590, 6, 270); for (const y of [604, 664, 724]) c.fillRect(x - 9, y, 18, 5); }
      c.lineWidth = 3; const cable = (x0: number, y0: number, x1: number, y1: number, low: number) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, low, x1, y1); c.stroke(); };
      cable(128, 592, 418, 592, 940); cable(-60, 770, 128, 592, 730); cable(418, 592, 600, 770, 730);
      c.fillRect(L, 772, W, 7); c.lineWidth = 1; for (let x = 142; x < 412; x += 14) { const u = (x - 128) / 290; c.beginPath(); c.moveTo(x, 592 + 348 * 2 * u * (1 - u)); c.lineTo(x, 772); c.stroke(); }
      c.strokeStyle = 'rgba(190,220,226,.09)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 260; i++) { const x = L + rnd() * (W + 60), y = PAINT_TOP + rnd() * 1080, l = 14 + rnd() * 26; c.moveTo(x, y); c.lineTo(x - l * 0.28, y + l); } c.stroke();
    },
  },
  toxic: {
    sky: [[0, '#030c0a'], [0.3, '#061a15'], [0.58, '#0d3326'], [0.8, '#245a37'], [0.94, '#5f8f42'], [1, '#a9bf5a']], stars: 60,
    haze: [[420, 120, 300, 'rgba(60,140,90,.18)'], [90, 380, 280, 'rgba(30,110,100,.22)'], [270, 880, 440, 'rgba(190,220,90,.26)'], [60, 760, 220, 'rgba(150,220,110,.16)']],
    rows: [[860, 80, 220, '#1f4a35', '#4f8a50', 'rgba(230,140,255,.3)', 0.12], [880, 40, 140, '#123324', '#357044', 'rgba(230,140,255,.6)', 0.18], [905, 18, 60, '#0a2018', '#245238', 'rgba(240,170,255,.95)', 0.22]],
    glow: 'rgba(190,230,90,.18)', wall: ['#3b6b45', '#1f4030', '#0b2018', '#a4d06a', '#e08cff'],
    threats: [0x5a7a10, 0x7a1f7a],
    scene(c, rnd) {
      // Two sick moons, and silk strung between the old line's pylons.
      blob(c, 118, 214, 120, 'rgba(190,240,150,.14)'); orb(c, 118, 214, 40, ['#7fb070', '#3f7050', '#143a2c']); orb(c, 182, 158, 14, ['#6c9a68', '#386349', '#143a2c']);
      const pylons = [[34, 560], [212, 640], [368, 590], [522, 660]] as const;
      c.lineWidth = 1.1;
      for (let i = 0; i < 3; i++) for (let n = 0; n < 7; n++) { const [x0, y0] = pylons[i]!, [x1, y1] = pylons[i + 1]!, a = y0 + n * 24, b = y1 + ((n * 5) % 7) * 20; c.strokeStyle = `rgba(214,246,190,${0.1 + rnd() * 0.16})`; c.beginPath(); c.moveTo(x0, a); c.quadraticCurveTo((x0 + x1) / 2, (a + b) / 2 + 30 + rnd() * 50, x1, b); c.stroke(); }
      for (const [x, y] of pylons) { c.strokeStyle = '#1b4231'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 17, 880); c.lineTo(x, y - 20); c.lineTo(x + 17, 880); for (const u of [0.18, 0.4, 0.66]) { const h = y - 20 + (900 - y) * u; c.moveTo(x - 26 + u * 12, h); c.lineTo(x + 26 - u * 12, h); } c.stroke(); }
      for (let i = 0; i < 9; i++) { const x = 60 + rnd() * 430, y = 650 + rnd() * 70, s = 5 + rnd() * 6; c.strokeStyle = 'rgba(214,246,190,.2)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - 40); c.lineTo(x, y); c.stroke(); c.fillStyle = 'rgba(180,220,150,.4)'; c.beginPath(); c.ellipse(x, y + s, s * 0.55, s, 0, 0, 7); c.fill(); blob(c, x, y + s, s * 3, 'rgba(230,140,255,.24)'); }
      for (let i = 0; i < 12; i++) blob(c, L + rnd() * W, 790 + rnd() * 80, 80 + rnd() * 80, 'rgba(180,220,110,.1)', 0.3);
    },
  },
  ash: {
    sky: [[0, '#08080a'], [0.34, '#121116'], [0.6, '#241d23'], [0.8, '#4c2a30'], [0.94, '#93392f'], [1, '#d56a4c']], stars: 0,
    haze: [[270, 250, 320, 'rgba(170,50,40,.16)'], [60, 520, 280, 'rgba(90,84,96,.2)'], [470, 40, 280, 'rgba(80,76,90,.2)'], [270, 880, 420, 'rgba(230,90,60,.24)']],
    rows: [[860, 60, 180, '#3a2c33', '#7c5a5c', 'rgba(255,150,110,.3)', 0.08], [880, 34, 120, '#241b21', '#574046', 'rgba(255,160,120,.6)', 0.14], [905, 16, 56, '#130e12', '#3a2b31', 'rgba(255,180,140,.9)', 0.18]],
    glow: 'rgba(240,100,70,.2)', wall: ['#5c4a50', '#33272d', '#150f13', '#b0888a', '#ff8a5c'],
    threats: [0x5a1a12, 0x16080a],
    scene(c, rnd) {
      // A burnt-out sun with only its rim alight, over the lip of a crater.
      blob(c, 392, 250, 190, 'rgba(255,90,60,.22)');
      for (const [r, w, a] of [[62, 14, 0.08], [58, 6, 0.2], [55, 2, 0.6]] as const) { c.strokeStyle = `rgba(255,130,90,${a})`; c.lineWidth = w; c.beginPath(); c.arc(392, 250, r, 0, 7); c.stroke(); }
      c.fillStyle = '#0b090c'; c.beginPath(); c.arc(392, 250, 54, 0, 7); c.fill();
      for (const [y, colour, edge] of [[700, '#2b2027', 'rgba(255,130,90,.28)'], [770, '#1d161b', 'rgba(255,110,70,.4)']] as const) { c.fillStyle = colour; c.beginPath(); c.moveTo(L, 920); let x = L, up = y; c.lineTo(x, up); while (x < R) { x += 14 + rnd() * 30; const dip = 1 - Math.min(1, Math.abs(x - 250) / 190); up = y + dip * 74 + (rnd() - 0.5) * 34; c.lineTo(x, up); } c.lineTo(R, 920); c.fill(); c.strokeStyle = edge; c.lineWidth = 1.4; c.stroke(); }
      blob(c, 250, 830, 210, 'rgba(255,110,60,.42)', 0.5);
      for (let i = 0; i < 170; i++) { const s = 0.8 + rnd() * 2, hot = rnd() < 0.18; c.fillStyle = hot ? `rgba(255,140,80,${0.25 + rnd() * 0.4})` : `rgba(190,184,194,${0.06 + rnd() * 0.18})`; c.fillRect(L + rnd() * W, PAINT_TOP + rnd() * 1060, s, s); }
    },
    roof(c, x, top, w, rnd, back) { if (rnd() < (back ? 0.4 : 0.6)) return; c.save(); c.globalCompositeOperation = 'source-over'; c.fillStyle = back ? '#3a2c33' : '#241b21'; c.beginPath(); c.moveTo(x, top + 1); for (let i = 0; i <= 5; i++) c.lineTo(x + (w * i) / 5, top - rnd() * 18); c.lineTo(x + w, top + 1); c.fill(); c.restore(); },
  },
  mirror: {
    sky: [[0, '#080a1c'], [0.3, '#141636'], [0.56, '#2f2f5c'], [0.78, '#6a5686'], [0.93, '#c08ea6'], [1, '#f3cfc0']], stars: 130,
    haze: [[90, 200, 300, 'rgba(80,220,220,.12)'], [450, 330, 300, 'rgba(255,130,190,.14)'], [270, 860, 420, 'rgba(255,214,200,.24)']],
    rows: [[860, 90, 230, '#57507e', '#a6a0d0', 'rgba(140,255,240,.35)', 0.12], [880, 44, 150, '#343260', '#7a76b4', 'rgba(140,255,240,.65)', 0.18], [905, 18, 62, '#1a1a3a', '#4c4a86', 'rgba(170,255,246,.95)', 0.22]],
    glow: 'rgba(255,190,200,.18)', wall: ['#7c78ae', '#403f72', '#1a1a3a', '#d9d4ff', '#7ffff0'],
    threats: [0x1c4a7a, 0x7a1c4a],
    scene(c, rnd) {
      // A second city hangs upside down in the sky, faint as a reflection, over fields of glass.
      c.save(); c.globalAlpha = 0.3;
      for (const [y, colour, most] of [[-60, '#4a4880', 190], [-90, '#2c2c5a', 150]] as const) for (let x = L; x < R;) { const w = 14 + rnd() * 22, h = 40 + rnd() * rnd() * most; c.fillStyle = colour; c.fillRect(x, PAINT_TOP, w, y - PAINT_TOP + h); if (rnd() < 0.4) c.fillRect(x + w / 2, y + h, 1.2, 14); c.fillStyle = 'rgba(140,255,240,.7)'; for (let i = 0; i < 4; i++) c.fillRect(x + 3 + rnd() * (w - 7), y + h - 8 - rnd() * 60, 2, 3); x += w; }
      c.restore();
      const shard = (x: number, y: number, w: number, h: number, lean: number) => { const tip = x + lean; c.fillStyle = '#4b4880'; c.beginPath(); c.moveTo(x - w, y); c.lineTo(tip, y - h); c.lineTo(x + w, y); c.fill(); c.fillStyle = 'rgba(255,190,214,.34)'; c.beginPath(); c.moveTo(x - w, y); c.lineTo(tip, y - h); c.lineTo(x - w * 0.15, y); c.fill(); c.fillStyle = 'rgba(140,250,240,.3)'; c.beginPath(); c.moveTo(x + w * 0.3, y); c.lineTo(tip, y - h); c.lineTo(x + w, y); c.fill(); };
      for (const [x, y, w, h, lean] of [[60, 880, 40, 300, 34], [130, 880, 26, 200, -26], [476, 880, 46, 330, -40], [410, 880, 28, 210, 24], [330, 880, 18, 130, 12], [220, 880, 16, 110, -10]] as const) shard(x, y, w, h, lean);
      for (let i = 0; i < 14; i++) { const x = L + rnd() * W, y = 180 + rnd() * 380, s = 3 + rnd() * 9; c.save(); c.translate(x, y); c.rotate(rnd() * 6); c.fillStyle = `rgba(${rnd() < 0.5 ? '255,190,220' : '150,250,240'},${0.1 + rnd() * 0.16})`; c.beginPath(); c.moveTo(0, -s * 2); c.lineTo(s * 0.7, 0); c.lineTo(0, s * 2); c.lineTo(-s * 0.7, 0); c.fill(); c.restore(); }
    },
    roof(c, x, top, w, rnd) { if (rnd() < 0.5) return; const h = 14 + rnd() * 34; c.fillStyle = 'rgba(170,250,244,.55)'; c.beginPath(); c.moveTo(x + w * 0.3, top); c.lineTo(x + w * 0.5, top - h); c.lineTo(x + w * 0.7, top); c.fill(); },
  },
  crown: {
    sky: [[0, '#080502'], [0.3, '#150d05'], [0.56, '#30200b'], [0.78, '#6e4815'], [0.93, '#c98a2c'], [1, '#ffdf94']], stars: 110,
    haze: [[270, 200, 340, 'rgba(255,190,80,.12)'], [60, 480, 280, 'rgba(150,70,30,.22)'], [490, 460, 280, 'rgba(150,70,30,.22)'], [270, 880, 440, 'rgba(255,214,120,.32)']],
    rows: [[860, 100, 240, '#5a3a14', '#c08a34', 'rgba(255,246,210,.35)', 0.14], [880, 46, 155, '#38230c', '#8a5f22', 'rgba(255,246,210,.7)', 0.2], [905, 18, 62, '#1c1106', '#5a3d16', 'rgba(255,250,224,.95)', 0.26]],
    glow: 'rgba(255,200,100,.24)', wall: ['#8a6226', '#4a3111', '#1c1106', '#ffd879', '#ff5a4a'],
    threats: [0x7a2a08, 0x5a0612],
    scene(c, rnd) {
      // Rays from behind the city, and the broken crown that orbits over it.
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 13; i++) { const a = -Math.PI * (0.08 + (0.84 * i) / 12) + (rnd() - 0.5) * 0.05, w = 0.02 + rnd() * 0.035, g = c.createRadialGradient(270, 860, 60, 270, 860, 900); g.addColorStop(0, 'rgba(255,200,96,.13)'); g.addColorStop(1, 'rgba(255,180,70,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(270, 860); c.lineTo(270 + Math.cos(a - w) * 1100, 860 + Math.sin(a - w) * 1100); c.lineTo(270 + Math.cos(a + w) * 1100, 860 + Math.sin(a + w) * 1100); c.fill(); }
      c.restore();
      c.save(); c.translate(276, 206); c.rotate(-0.1); c.globalAlpha = 0.62;
      const ring = (from: number, to: number, colour: string, w: number) => { c.strokeStyle = colour; c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, 176, 36, 0, from, to); c.stroke(); };
      ring(Math.PI * 1.02, Math.PI * 1.62, '#4c3311', 11); ring(Math.PI * 1.7, Math.PI * 1.96, '#4c3311', 11);
      for (const [a, h] of [[0.08, 40], [0.24, 62], [0.4, 50], [0.5, 78], [0.62, 54], [0.8, 66], [0.94, 38]] as const) { const x = Math.cos(a * Math.PI) * 176, y = Math.sin(a * Math.PI) * 36; c.fillStyle = '#6e4a18'; c.beginPath(); c.moveTo(x - 11, y); c.lineTo(x, y - h); c.lineTo(x + 11, y); c.fill(); c.fillStyle = '#b98434'; c.beginPath(); c.moveTo(x - 11, y); c.lineTo(x, y - h); c.lineTo(x - 2, y); c.fill(); c.fillStyle = '#ff6a50'; c.beginPath(); c.arc(x, y - h, 2.6, 0, 7); c.fill(); }
      ring(0.03, Math.PI * 0.97, '#7a521c', 13); ring(0.03, Math.PI * 0.97, '#d09a40', 2);
      c.restore();
      for (let i = 0; i < 18; i++) { const x = 40 + rnd() * 460, y = 236 + rnd() * 120, s = 1.5 + rnd() * 5; c.save(); c.translate(x, y); c.rotate(rnd() * 6); c.fillStyle = 'rgba(150,106,44,.55)'; c.fillRect(-s, -s * 0.5, s * 2, s); c.restore(); }
    },
    roof(c, x, top, w, rnd, back) { if (!back || rnd() < 0.5) return; const m = x + w / 2, h = 30 + rnd() * 34; c.fillStyle = '#5a3a14'; c.beginPath(); c.moveTo(x + 2, top); c.lineTo(m, top - h); c.lineTo(x + w - 2, top); c.fill(); c.fillStyle = '#ffd879'; c.fillRect(m - 1, top - h - 8, 2, 10); },
  },
};
