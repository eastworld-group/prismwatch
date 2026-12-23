import type Phaser from 'phaser';
import { FIELD_H, FIELD_W } from '../../contracts/ids';
import type { Ctx } from './canvas';

/** Extra picture on every side, so a shaking camera never shows the edge. */
export const OVERSCAN = 20;
/** The most sky that can lie above the field: a 9:20 screen. */
export const SKY_MAX = 240;
/** Top of the painted picture, and where the picture of the lit windows starts. */
export const PAINT_TOP = -SKY_MAX - OVERSCAN, LIGHTS_TOP = 730;
/** Top of the wall the robot stands on. */
const WALL = 903;

export type LookName = 'night' | 'dusk' | 'ice' | 'furnace' | 'void';
/** The buildings are small and low, so the sky above them is far and wide. The rows below are written at full size. */
const BUILT = 0.5;
const L = -OVERSCAN, R = FIELD_W + OVERSCAN, W = R - L;

/** One row of buildings: ground line, lowest and highest roof, wall, roof edge, window colour, share of lit windows. */
type Row = readonly [number, number, number, string, string, string, number];
interface Look {
  readonly sky: readonly (readonly [number, string])[];
  readonly stars: number;
  /** Clouds: x, y, radius, colour. */
  readonly haze: readonly (readonly [number, number, number, string])[];
  readonly rows: readonly [Row, Row, Row];
  readonly glow: string;
  readonly wall: readonly [string, string, string, string, string];
  /** What makes this sky its own, behind the city. */
  scene(c: Ctx, rnd: () => number): void;
  /** Something on a roof now and then. */
  roof?(c: Ctx, x: number, top: number, w: number, rnd: () => number, back: boolean): void;
}

const blob = (c: Ctx, x: number, y: number, r: number, colour: string, flat = 1) => {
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

const LOOKS: Readonly<Record<LookName, Look>> = {
  night: {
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
};
export const lookNamed = (look: string): LookName => (look in LOOKS ? (look as LookName) : 'night');

/** The sky over the last city, painted once for a run. Quiet at the top, where the fighting is. `lights` gets only the windows, to be added when the city glows. */
export function paintCity(scene: Phaser.Scene, key: string, lights: string, name: LookName, ratio: number): void {
  const look = LOOKS[name], H = FIELD_H + OVERSCAN - PAINT_TOP;
  const canvas = document.createElement('canvas'), lamp = document.createElement('canvas');
  canvas.width = lamp.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio); lamp.height = Math.round((FIELD_H + OVERSCAN - LIGHTS_TOP) * ratio);
  const c = canvas.getContext('2d')!, l = lamp.getContext('2d')!;
  c.scale(ratio, ratio); c.translate(OVERSCAN, -PAINT_TOP); l.scale(ratio, ratio); l.translate(OVERSCAN, -LIGHTS_TOP);
  // A fixed sequence, so the city is the same every time.
  let seed = 41;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const sky = c.createLinearGradient(0, PAINT_TOP, 0, 900);
  for (const [at, colour] of look.sky) sky.addColorStop(at, colour);
  c.fillStyle = sky; c.fillRect(L, PAINT_TOP, W, H);
  for (const [x, y, r, colour] of look.haze) blob(c, x, y, r, colour);
  for (let i = 0; i < look.stars; i++) {
    const y = PAINT_TOP + rnd() * rnd() * 1000, big = rnd() < 0.12, x = L + rnd() * W;
    c.fillStyle = `rgba(${big ? '224,238,244' : '170,200,214'},${0.12 + rnd() * 0.4})`;
    c.fillRect(x, y, big ? 2 : 1.2, big ? 2 : 1.2);
  }
  look.scene(c, rnd);

  // The far side of the city, half lost in the air.
  c.fillStyle = look.rows[0][3]; c.globalAlpha = 0.42;
  for (let x = L; x < R;) { const w = 5 + rnd() * 9, h = 14 + rnd() * rnd() * 64; c.fillRect(x, 872 - h, w, h + 20); if (rnd() < 0.12) c.fillRect(x + w / 2, 872 - h - 12, 0.8, 12); x += w + (rnd() < 0.2 ? 3 : 0); }
  c.globalAlpha = 1;

  look.rows.forEach(([ground, low, high, colour, edge, window, lit], index) => {
    let x = L;
    // The rows stand closer together than they are written, down at the wall.
    const base = 912 - (912 - ground) * 0.7;
    while (x < R) {
      const w = 13 + rnd() * 21, h = (low + rnd() * rnd() * (high - low)) * BUILT, top = base - h;
      c.fillStyle = colour; c.fillRect(x, top, w, FIELD_H + OVERSCAN - top); l.clearRect(x, top, w, FIELD_H + OVERSCAN - top);
      c.fillStyle = edge; c.fillRect(x, top, w, 1.2);
      if (rnd() < 0.4) { c.fillStyle = colour; c.fillRect(x + w * 0.3, top - 6, w * 0.34, 6); }
      if (look.roof) { c.save(); c.translate(x, top); c.scale(BUILT, BUILT); look.roof(c, 0, 0, w / BUILT, rnd, index === 0); c.restore(); }
      if (rnd() < 0.34) {
        const mast = 7 + rnd() * 14;
        c.fillStyle = colour; c.fillRect(x + w * 0.5, top - mast, 1, mast);
        c.fillStyle = '#ff6a55'; c.fillRect(x + w * 0.5 - 0.7, top - mast - 1, 2, 2);
      }
      for (let wy = top + 4.5; wy < base + 16; wy += 5.4) for (let wx = x + 3; wx < x + w - 3.5; wx += 4.4) {
        const dice = rnd();
        if (dice < lit) { c.fillStyle = window; c.globalAlpha = 0.35 + rnd() * 0.65; c.fillRect(wx, wy, 1.8, 2.7); c.globalAlpha = 1; }
        // More people switch their lights on when the robot is winning.
        if (dice < lit * 3) { l.fillStyle = 'rgba(255,255,255,.22)'; l.fillRect(wx - 1.2, wy - 1.2, 4.2, 5.1); l.fillStyle = 'rgba(255,255,255,.95)'; l.fillRect(wx, wy, 1.8, 2.7); }
      }
      x += w + (rnd() < 0.3 ? 3 : 0);
    }
    if (index === 1) blob(c, 270, 900, 330, look.glow);
  });

  // The wall the robot stands on.
  const [high, mid, deep, line, mark] = look.wall, wall = c.createLinearGradient(0, WALL, 0, FIELD_H + OVERSCAN);
  wall.addColorStop(0, high); wall.addColorStop(0.25, mid); wall.addColorStop(1, deep);
  c.fillStyle = wall; c.fillRect(L, WALL, W, 90); l.clearRect(L, WALL, W, 90);
  c.fillStyle = line; c.fillRect(L, WALL, W, 2);
  c.fillStyle = 'rgba(4,8,14,.5)';
  for (let x = L; x < R; x += 32) c.fillRect(x, WALL + 2, 1.4, 70);
  c.fillStyle = mark;
  for (let x = L + 13; x < R; x += 32) c.fillRect(x, WALL + 7, 7, 2);
  scene.textures.addCanvas(key, canvas); scene.textures.addCanvas(lights, lamp);
}
