import { both, box, disc, eye, gear, mirror, poly, stroke, trace, whole, type Ctx, type Pts, type Spec } from './canvas';

/**
 * The bosses in pieces, in field units around each piece's own middle. src/render/game/bosses.ts puts them together and moves them.
 * `0` is the healthy shell, `1` the torn-open one of the second half, `x` the cracks that lie over either.
 */
const INK = '#080b14', FIRE = '#ffb347', GLARE = '#fff3cf';

/** A piece: dark outside line, body colour, its plates cut to the outline, then a light edge. */
function shell(c: Ctx, outline: Pts, base: string, edge: string, plates: () => void): void {
  c.lineJoin = 'round';
  trace(c, outline); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  c.fillStyle = base; c.fill();
  c.save(); trace(c, outline); c.clip(); plates(); c.restore();
  trace(c, outline); c.lineWidth = 1.8; c.strokeStyle = edge; c.stroke();
}
const rivets = (c: Ctx, at: Pts, r: number, colour: string) => { for (const [x, y] of at) { disc(c, x, y + 0.8, r, INK); disc(c, x, y, r * 0.8, colour); } };
const twin = (pts: Pts): Pts => [...pts, ...mirror(pts)];
function hazard(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  box(c, x, y, w, h, '#d9a441');
  for (let i = -h; i < w + h; i += 14) poly(c, [[x + i, y + h], [x + i + 7, y + h], [x + i + 7 + h, y], [x + i + h, y]], 1, '#231c1a');
  box(c, x, y, w, 1.6, 'rgba(255,240,190,.6)');
  c.restore();
}
/** Light through broken plates. The same every time, because the dice are fixed. */
function cracks(c: Ctx, outline: Pts, seed: number, w: number, h: number): void {
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.save(); trace(c, outline); c.clip(); c.lineCap = 'round'; c.lineJoin = 'round';
  const lines: [number, number][][] = [];
  for (let i = 0; i < 7; i++) {
    let a = rnd() * 6.28, x = (rnd() - 0.5) * w * 0.7, y = (rnd() - 0.5) * h * 0.6;
    const line: [number, number][] = [[x, y]];
    for (let k = 0; k < 5; k++) { a += (rnd() - 0.5) * 1.9; const d = 7 + rnd() * 12; x += Math.cos(a) * d; y += Math.sin(a) * d; line.push([x, y]); }
    lines.push(line);
    disc(c, line[0]![0], line[0]![1], 4 + rnd() * 5, '#120c12');
  }
  for (const [width, colour] of [[8, 'rgba(255,80,30,.35)'], [3.6, '#ff7a33'], [1.4, '#ffe9b0']] as const) for (const line of lines) stroke(c, line, width, colour);
  c.restore();
}

// ---------- Rivetmaw: a hanging industrial jaw between two arms that do not match ----------
const MAW = whole([[0, -66], [-22, -66], [-30, -86], [-52, -84], [-60, -60], [-90, -44], [-102, -6], [-94, 30], [-78, 14], [-66, 40], [-52, 16], [-39, 42], [-26, 18], [-13, 44], [0, 20]]);
const CHIN = whole([[0, 10], [-13, -14], [-26, 8], [-39, -14], [-52, 6], [-66, -20], [-84, -26], [-92, 10], [-68, 38], [-30, 52], [0, 54]]);
const mawTeeth = (c: Ctx) => { for (const x of [-66, -39, -13, 13, 39, 66]) { poly(c, [[x - 12, 14], [x + 12, 14], [x, 42]], 1, '#e9dcb8'); poly(c, [[x + 3, 14], [x + 12, 14], [x, 42]], 1, '#a4946d'); } };
function maw(c: Ctx, second: boolean): void {
  shell(c, MAW, '#2c3348', '#b9c8ea', () => {
    both(c, [[-2, -62], [-54, -58], [-86, -40], [-80, -24], [-2, -34]], 1, '#7684a8', '#566184');
    both(c, [[-54, -58], [-86, -40], [-96, -6], [-90, 12], [-70, 4], [-66, -30]], 1, '#94a3c8', '#64709a');
    both(c, [[-30, -84], [-50, -82], [-56, -60], [-24, -62]], 1, '#aebde0', '#7785aa');
    both(c, [[-2, -20], [-64, -26], [-74, 6], [-56, 14], [-2, 14]], 1, '#4a5474', '#3b4460');
    mawTeeth(c);
    box(c, -90, 8, 180, 7, '#1b2032');
    hazard(c, -62, -46, 124, 11);
    // An angry brow.
    both(c, [[-6, -8], [-58, -26], [-62, -12], [-12, 4]], 1, INK, INK);
    rivets(c, twin([[-80, -18], [-82, -4], [-66, -48], [-16, -56], [-38, -74]]), 3, '#d6c08a');
  });
  if (!second) { eye(c, -36, -9, 13, 4.6, '#ff4a38', '#ffe3d2'); eye(c, 36, -9, 13, 4.6, '#ff4a38', '#ffe3d2'); return; }
  // The brow is gone: a furnace behind bent ribs.
  const hole: Pts = [[-34, -62], [-8, -52], [10, -66], [38, -56], [30, -34], [46, -18], [22, 2], [-6, 8], [-34, 0], [-28, -20], [-46, -38]];
  poly(c, hole, 1, INK);
  c.save(); trace(c, hole); c.clip();
  const g = c.createRadialGradient(0, -26, 2, 0, -26, 46);
  g.addColorStop(0, GLARE); g.addColorStop(0.3, FIRE); g.addColorStop(0.7, '#e0301c'); g.addColorStop(1, '#3a0d12');
  c.fillStyle = g; c.fillRect(-60, -80, 120, 100);
  for (const x of [-22, 0, 22]) stroke(c, [[x - 4, -70], [x + 3, -30], [x - 2, 12]], 5, '#1a1420');
  c.restore();
  stroke(c, [...hole, hole[0]!], 2, '#ffcf8a');
  eye(c, -56, -10, 10, 6, '#fff', '#fff'); eye(c, 56, -10, 10, 6, '#fff', '#fff');
}
function chin(c: Ctx): void {
  shell(c, CHIN, '#2c3348', '#b9c8ea', () => {
    for (const x of [-66, -39, -13, 13, 39, 66]) { poly(c, [[x - 13, 12], [x + 13, 12], [x, -16]], 1, '#e9dcb8'); poly(c, [[x + 3, 12], [x + 13, 12], [x, -16]], 1, '#a4946d'); }
    both(c, [[-2, 14], [-60, 8], [-86, -8], [-84, 12], [-64, 34], [-2, 46]], 1, '#6b789c', '#4c577a');
    both(c, [[-2, 40], [-32, 36], [-66, 30], [-30, 50], [-2, 52]], 1, '#94a3c8', '#64709a');
    hazard(c, -34, 20, 68, 9);
    rivets(c, twin([[-74, 6], [-58, 20]]), 3, '#d6c08a');
  });
}
function ram(c: Ctx): void {
  box(c, -11, -34, 22, 60, INK); box(c, -8, -34, 16, 60, '#c6d2ea'); box(c, 0, -34, 8, 60, '#7e8cae');
  for (const y of [-14, -2, 10]) box(c, -12, y, 24, 5, '#3d4664');
  shell(c, whole([[0, -62], [-18, -60], [-28, -44], [-22, -26], [0, -22]]), '#4c577a', '#b9c8ea', () => { both(c, [[0, -60], [-18, -58], [-26, -44], [0, -44]], 1, '#94a3c8', '#6d7aa0'); disc(c, 0, -42, 9, INK); disc(c, 0, -42, 6, '#d6a24a'); });
  shell(c, whole([[0, 14], [-30, 14], [-40, 24], [-40, 50], [-32, 60], [0, 60]]), '#4c577a', '#dbe5fb', () => { box(c, -40, 14, 80, 14, '#94a3c8'); hazard(c, -40, 30, 80, 13); box(c, -40, 47, 80, 14, '#39415c'); });
}
function gun(c: Ctx): void {
  for (const x of [-14, 14]) { box(c, x - 10, 10, 20, 50, INK); box(c, x - 7, 10, 14, 48, '#8492b4'); box(c, x - 7, 10, 5, 48, '#c3d0ea'); box(c, x - 10, 44, 20, 8, '#d6a24a'); disc(c, x, 59, 6, '#ff5a2a'); }
  shell(c, whole([[0, -62], [-18, -60], [-28, -44], [-36, -20], [-36, 14], [-24, 24], [0, 24]]), '#434d6c', '#b9c8ea', () => {
    both(c, [[0, -60], [-18, -58], [-28, -40], [-32, -18], [0, -18]], 1, '#94a3c8', '#64709a');
    disc(c, 0, 0, 20, INK); disc(c, 0, 0, 17, '#6b789c'); for (let i = 0; i < 6; i++) disc(c, Math.cos(i * 1.047) * 10, Math.sin(i * 1.047) * 10, 3.6, '#231c1a'); disc(c, 0, 0, 4, '#ff6a3a');
  });
}
const girder = (c: Ctx) => { box(c, -42, -13, 84, 26, INK); box(c, -40, -11, 80, 5, '#94a3c8'); box(c, -40, 6, 80, 5, '#64709a'); for (let x = -40; x < 40; x += 16) stroke(c, [[x, 7], [x + 8, -7], [x + 16, 7]], 3, '#7684a8'); };

// ---------- Spindle Nest: a spool factory on a thread, on spider legs, carrying eggs ----------
const TOP = whole([[0, -36], [-12, -36], [-20, -22], [-62, -16], [-88, -2], [-84, 14], [-60, 22], [0, 26]]);
const LOW = whole([[0, -20], [-58, -18], [-76, -4], [-62, 10], [-26, 20], [-10, 38], [0, 44]]);
const flange = (c: Ctx, outline: Pts, low: boolean, second: boolean) => shell(c, outline, '#4a3a2c', '#ffe2a8', () => {
  if (low) { both(c, [[0, -18], [-58, -16], [-72, -4], [0, 2]], 1, '#c99b52', '#94703a'); both(c, [[0, 4], [-66, -2], [-28, 16], [-10, 34], [0, 40]], 1, '#8a6536', '#694c29'); }
  else { both(c, [[0, -34], [-12, -34], [-18, -20], [0, -18]], 1, '#ffdf9c', '#c39a56'); both(c, [[0, -18], [-60, -14], [-84, -2], [-70, 6], [0, 8]], 1, '#d9ab5e', '#a47c41'); both(c, [[0, 10], [-78, 6], [-58, 20], [0, 24]], 1, '#7c5b31', '#5e4425'); }
  if (second) both(c, [[-48, -30], [-30, -8], [-44, 4], [-30, 30], [-70, 30], [-66, -6]], 1, INK, '#94703a');
  rivets(c, twin(low ? [[-48, -8], [-24, -9]] : [[-66, -4], [-44, -7], [-22, -9]]), 2.6, '#fff0c8');
});
function nestFace(c: Ctx, second: boolean): void {
  shell(c, whole([[0, -34], [-24, -30], [-40, -8], [-32, 16], [-14, 26], [-10, 40], [0, 30]]), '#2d2038', '#d8b8ff', () => {
    both(c, [[0, -32], [-24, -28], [-36, -8], [0, -10]], 1, '#7c5a9c', '#5c4278');
    both(c, [[0, 14], [-30, 12], [-14, 24], [-10, 36], [0, 28]], 1, '#9a76bd', '#6f5190');
  });
  const colour = second ? '#fff' : '#ff4a38';
  for (const [x, y, r] of [[-14, -2, 7], [14, -2, 7], [-26, -12, 4], [26, -12, 4], [-9, -17, 3.4], [9, -17, 3.4]] as const) eye(c, x, y, r, r, colour, '#ffe3d2');
}
function drum(c: Ctx, second: boolean): void {
  const g = c.createLinearGradient(-64, 0, 64, 0);
  for (const [at, colour] of [[0, '#2a1d3a'], [0.25, second ? '#a8455e' : '#8b6bb5'], [0.45, second ? '#ffb18e' : '#d9c2f5'], [0.75, second ? '#7a2a46' : '#6d5196'], [1, '#20162e']] as const) g.addColorStop(at, colour);
  box(c, -64, -46, 128, 92, INK); c.fillStyle = g; c.fillRect(-61, -46, 122, 92);
  for (let y = -44; y < 46; y += 6) box(c, -61, y, 122, 1.6, 'rgba(24,12,40,.55)');
}
function leg(c: Ctx): void {
  c.lineJoin = 'round'; c.lineCap = 'round';
  // From the hub at the lower right, up to the knee, down to the claw.
  const upper: Pts = [[56, 14], [-8, -58]], lower: Pts = [[-8, -58], [-46, 8], [-42, 62]];
  for (const [w, colour] of [[20, INK], [15, '#a47c41'], [5, '#ffe2a8']] as const) stroke(c, upper, w, colour);
  for (const [w, colour] of [[16, INK], [11, '#7c5b31'], [3.4, '#e6bd77']] as const) stroke(c, lower, w, colour);
  disc(c, -8, -58, 13, INK); disc(c, -8, -58, 10, '#d9ab5e'); disc(c, -8, -58, 4, '#5a2a30');
  poly(c, [[-52, 52], [-32, 52], [-42, 78]], 1, '#fff0c8');
}
function egg(c: Ctx): void {
  c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(16, -26, 24, 2, 18, 16); c.bezierCurveTo(12, 30, -12, 30, -18, 16); c.bezierCurveTo(-24, 2, -16, -26, 0, -30); c.closePath();
  c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  const g = c.createRadialGradient(-4, 2, 2, 0, 4, 28);
  g.addColorStop(0, '#fff2b8'); g.addColorStop(0.45, '#ff9a4a'); g.addColorStop(1, '#8a2c3e');
  c.fillStyle = g; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#ffdcae'; c.stroke();
  c.fillStyle = 'rgba(60,12,30,.75)'; c.beginPath(); c.ellipse(2, 8, 8, 10, 0.4, 0, 7); c.fill(); disc(c, -1, 5, 2.4, '#ff4a38');
}
const hatch = (c: Ctx) => { disc(c, 0, 0, 30, INK); disc(c, 0, 0, 27, '#a47c41'); disc(c, -1, -1, 24, '#d9ab5e'); disc(c, 0, 0, 19, INK); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.047); poly(c, [[2, -2], [18, -7], [15, 9]], 1, i % 2 ? '#7c5a9c' : '#9a76bd'); c.restore(); } rivets(c, [[-22, 0], [22, 0], [0, -22], [0, 22]], 2.4, '#fff0c8'); };
const torch = (c: Ctx) => {
  shell(c, [[-46, -8], [-10, -14], [14, -12], [30, -6], [30, 6], [14, 12], [-10, 14], [-46, 8]], '#5e4425', '#ffe2a8', () => { box(c, -46, -14, 80, 13, '#d9ab5e'); box(c, -8, -14, 8, 28, INK); });
  disc(c, -40, 0, 11, INK); disc(c, -40, 0, 8, '#d9ab5e'); poly(c, [[30, -4], [44, 0], [30, 4]], 1, '#dff6ff');
};

// ---------- Kilnback: a crab with a furnace for a shell ----------
const DOME = whole([[0, -62], [-38, -58], [-76, -38], [-102, -2], [-108, 26], [-88, 40], [-50, 48], [0, 52]]);
function dome(c: Ctx, second: boolean): void {
  shell(c, DOME, '#3b2620', '#ffc79a', () => {
    both(c, [[0, -60], [-36, -56], [-50, -30], [-44, 2], [0, 4]], 1, '#b06a48', '#844c36');
    both(c, [[-38, -57], [-74, -37], [-90, 0], [-52, 6], [-54, -28]], 1, '#cc8358', '#925640');
    both(c, [[-78, -34], [-102, 0], [-104, 22], [-94, 8], [-84, -8]], 1, '#eaa878', '#b87350');
    both(c, [[0, 10], [-98, 10], [-104, 26], [-86, 37], [0, 48]], 1, '#6a4132', '#4d3028');
    for (const x of [-46, 46]) stroke(c, [[x * 0.8, -56], [x * 1.2, -24], [x * 1.05, 6]], 3.4, INK);
    stroke(c, [[-104, 8], [104, 8]], 4, INK);
    // The furnace mouth.
    poly(c, [[-42, 14], [42, 14], [34, 42], [-34, 42]], 1, INK);
    for (const x of [-27, -9, 9, 27]) { const g = c.createLinearGradient(0, 16, 0, 42); g.addColorStop(0, '#ff5a2a'); g.addColorStop(1, '#ffe08a'); c.fillStyle = g; c.fillRect(x - 6, 17, 12, 23); }
    rivets(c, twin([[-92, 18], [-74, 24], [-56, 28], [-24, -48], [-66, -30]]), 3, '#ffd9b0');
  });
  if (second) {
    const hole: Pts = [[-60, -46], [-20, -60], [6, -44], [30, -54], [62, -34], [48, -14], [62, 4], [18, 2], [-8, -8], [-34, 4], [-68, -6], [-52, -26]];
    poly(c, hole, 1, '#1a0b0c'); c.save(); trace(c, hole); c.clip();
    const g = c.createRadialGradient(0, -20, 4, 0, -20, 66); g.addColorStop(0, GLARE); g.addColorStop(0.35, FIRE); g.addColorStop(0.75, '#e23a18'); g.addColorStop(1, '#45110d');
    c.fillStyle = g; c.fillRect(-90, -70, 180, 90);
    for (const [x, y, r] of [[-34, -30, 13], [2, -18, 16], [36, -28, 12], [-14, -46, 9]] as const) { disc(c, x, y, r, '#2a1110'); disc(c, x - 2, y - 2, r * 0.72, '#51211a'); }
    c.restore(); stroke(c, [...hole, hole[0]!], 2.4, '#ffd08a');
  }
  eye(c, -60, 25, 8, 5, second ? '#fff' : '#ff4a38', '#ffe3d2'); eye(c, 60, 25, 8, 5, second ? '#fff' : '#ff4a38', '#ffe3d2');
}
const stack = (c: Ctx) => shell(c, whole([[0, -30], [-24, -30], [-26, -20], [-17, -14], [-22, 30], [0, 32]]), '#4d3028', '#ffc79a', () => { both(c, [[0, -28], [-23, -28], [-24, -20], [0, -20]], 1, '#eaa878', '#b87350'); both(c, [[0, -14], [-16, -14], [-20, 28], [0, 30]], 1, '#b06a48', '#7a4633'); hazard(c, -24, 0, 48, 9); box(c, -18, -30, 36, 4, '#ff8a3a'); });
function claw(c: Ctx): void {
  c.lineJoin = 'round'; c.lineCap = 'round';
  for (const [w, colour] of [[19, INK], [13, '#925640'], [4, '#eaa878']] as const) stroke(c, [[12, -26], [-8, -8], [-4, 12]], w, colour);
  poly(c, [[-14, 8], [6, 8], [2, 24], [-6, 36], [-8, 22]], 1, INK); poly(c, [[-10, 9], [3, 9], [0, 22], [-5, 31], [-5, 20]], 1, '#ffd9b0');
}
const nozzle = (c: Ctx) => { shell(c, [[42, -14], [6, -18], [-20, -14], [-44, -22], [-44, 22], [-20, 14], [6, 18], [42, 14]], '#4d3028', '#ffc79a', () => { box(c, -44, -22, 90, 20, '#cc8358'); box(c, -16, -20, 7, 40, INK); box(c, 8, -20, 6, 40, '#eaa878'); }); poly(c, [[-44, -18], [-36, -12], [-36, 12], [-44, 18]], 1, '#ffb347'); };
const vent = (c: Ctx) => shell(c, whole([[0, -26], [-20, -26], [-26, -16], [-26, 18], [-18, 26], [0, 26]]), '#4d3028', '#ffc79a', () => { box(c, -26, -26, 52, 10, '#eaa878'); for (const y of [-12, -2, 8]) { box(c, -20, y, 40, 7, INK); box(c, -17, y + 1.5, 34, 4, '#ff8a3a'); } });

// ---------- Splitjaw: two crescents that share one heart ----------
const CRESCENT: Pts = [[30, -96], [2, -88], [-28, -62], [-46, -24], [-48, 14], [-34, 54], [-6, 84], [28, 98], [16, 72], [34, 62], [6, 50], [22, 32], [-6, 22], [14, 2], [-8, -12], [18, -28], [0, -44], [26, -58], [12, -72]];
function crescent(c: Ctx, second: boolean): void {
  shell(c, CRESCENT, second ? '#4d1226' : '#3a1c3c', '#ffb3d0', () => {
    poly(c, [[26, -94], [2, -86], [-26, -60], [-44, -22], [-46, 12], [-30, 8], [-26, -20], [-10, -52], [10, -76]], 1, second ? '#d8405e' : '#b0557f');
    poly(c, [[-46, 16], [-32, 54], [-4, 82], [24, 95], [8, 72], [-14, 46], [-28, 14]], 1, second ? '#a12a4a' : '#7c3a60');
    poly(c, [[2, -86], [-26, -60], [-44, -22], [-36, -20], [-20, -54]], 1, second ? '#ff9a9a' : '#f0a6c4');
    // Teeth along the inside.
    for (const pts of [[[8, -74], [26, -58], [0, -46]], [[0, -42], [18, -28], [-8, -14]], [[-8, -10], [14, 2], [-6, 20]], [[-6, 24], [22, 32], [6, 48]], [[8, 52], [34, 62], [16, 70]]] as Pts[]) { poly(c, pts, 1, '#fff0dc'); }
    stroke(c, [[-34, -30], [-14, -40]], 4, INK); stroke(c, [[-40, 8], [-16, 6]], 4, INK); stroke(c, [[-30, 44], [-10, 34]], 4, INK);
  });
  eye(c, -14, -52, 9, 6, second ? '#fff' : '#ff4a38', '#ffe3d2'); eye(c, -26, -6, 5, 5, '#ff4a38', '#ffe3d2');
}
const knot = (c: Ctx, second: boolean) => { c.save(); for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); poly(c, [[-7, -20], [7, -20], [0, i % 2 ? -34 : -28]], 1, INK); poly(c, [[-4.5, -20], [4.5, -20], [0, i % 2 ? -30 : -25]], 1, '#f0a6c4'); } c.restore(); disc(c, 0, 0, 23, INK); disc(c, 0, 0, 20, '#7c3a60'); disc(c, -2, -2, 17, '#b0557f'); eye(c, 0, 0, 11, 11, second ? '#fff' : '#ff5fa0', '#fff'); };

// ---------- Hail Cabinet: a cold store that got loose ----------
const CHEST = whole([[0, -96], [-34, -96], [-50, -84], [-60, -64], [-60, 58], [-50, 74], [-40, 66], [-34, 88], [-24, 70], [-14, 82], [0, 68]]);
function chest(c: Ctx, second: boolean): void {
  shell(c, CHEST, '#2c4560', '#e4f7ff', () => {
    both(c, [[0, -94], [-34, -94], [-48, -82], [-58, -64], [0, -64]], 1, '#dff1fb', '#a9c8dc');
    both(c, [[-2, -58], [-56, -58], [-56, 52], [-2, 52]], 1, '#b4d2e4', '#86a8c0');
    both(c, [[-50, -52], [-8, -52], [-8, 46], [-50, 46]], 1, '#cfe6f3', '#9bbbd0');
    both(c, [[-50, -52], [-8, -52], [-8, -47], [-44, -47], [-44, 46], [-50, 46]], 1, '#fff', '#c3dcea');
    box(c, -1.6, -60, 3.2, 112, INK);
    for (const x of [-9, 5]) box(c, x, -6, 4, 30, '#33475e');
    both(c, [[-58, 56], [-48, 70], [-40, 60], [-34, 82], [-24, 64], [-14, 76], [0, 60], [0, 52], [-58, 52]], 1, '#bff0ff', '#86cfee');
    rivets(c, twin([[-48, -72], [-24, -78]]), 3, '#5f86a4');
  });
  if (!second) { disc(c, 0, -28, 22, INK); disc(c, 0, -28, 19, '#1b2b44'); eye(c, 0, -28, 12, 7, '#ff4a38', '#ffe3d2'); disc(c, -8, -35, 3, 'rgba(255,255,255,.7)'); return; }
  // One door torn off, the other bent. The cold heart shows.
  const hole: Pts = [[-52, -54], [-6, -58], [12, -46], [28, -56], [40, -30], [26, -8], [40, 14], [22, 40], [-4, 34], [-20, 48], [-50, 46], [-42, 10]];
  poly(c, hole, 1, '#071426'); c.save(); trace(c, hole); c.clip();
  const g = c.createRadialGradient(-6, -6, 3, -6, -6, 58); g.addColorStop(0, '#fff'); g.addColorStop(0.3, '#8fe6ff'); g.addColorStop(0.7, '#1f6fd0'); g.addColorStop(1, '#0a1c40');
  c.fillStyle = g; c.fillRect(-70, -70, 140, 130);
  for (const y of [-38, -18, 24, 36]) stroke(c, [[-60, y], [50, y + 4]], 4.5, '#122038');
  c.restore(); stroke(c, [...hole, hole[0]!], 2.4, '#e4f7ff');
  eye(c, -6, -4, 15, 9, '#ff3a30', '#fff');
}
const rotorCage = (c: Ctx) => { disc(c, 0, 0, 44, INK); disc(c, 0, 0, 41, '#86a8c0'); disc(c, -1, -1, 38, '#dff1fb'); disc(c, 0, 0, 33, '#0e1c30'); for (let i = 0; i < 8; i++) { const a = i * 0.785; stroke(c, [[Math.cos(a) * 33, Math.sin(a) * 33], [Math.cos(a) * 41, Math.sin(a) * 41]], 3, '#5f86a4'); } };
const blades = (c: Ctx) => { for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * 1.2566); poly(c, [[-3, -6], [-15, -27], [2, -32], [9, -8]], 1, '#9fd6ee'); poly(c, [[-3, -6], [-15, -27], [-8, -29], [2, -8]], 1, '#f0fcff'); c.restore(); } disc(c, 0, 0, 8.5, INK); disc(c, 0, 0, 6.5, '#ff5a47'); };
const spear = (c: Ctx) => { shell(c, [[-14, -40], [14, -40], [9, -8], [0, 44], [-9, -8]], '#4aa6dc', '#f0fcff', () => { poly(c, [[-14, -40], [-2, -40], [0, 44], [-9, -8]], 1, '#d6f6ff'); poly(c, [[-2, -40], [5, -40], [0, 44]], 1, '#8fdcfa'); }); };
const pump = (c: Ctx) => { shell(c, whole([[0, -24], [-14, -24], [-20, -14], [-20, 18], [-12, 26], [0, 26]]), '#33526e', '#e4f7ff', () => { box(c, -20, -24, 40, 9, '#dff1fb'); box(c, -14, -8, 12, 28, '#b4d2e4'); }); disc(c, 4, 6, 10, INK); disc(c, 4, 6, 7.5, '#6fd8ff'); };
const coils = (c: Ctx) => { box(c, -24, -30, 48, 60, INK); for (const x of [-18, -6, 6, 18]) { box(c, x - 4.5, -27, 9, 54, '#86a8c0'); box(c, x - 4.5, -27, 3, 54, '#f0fcff'); } box(c, -24, -30, 48, 5, '#5f86a4'); box(c, -24, 25, 48, 5, '#5f86a4'); };

// ---------- Siege Parliament: three faces that never agree, on one wheel ----------
const FACE = whole([[0, -78], [-9, -96], [-19, -74], [-31, -92], [-40, -68], [-54, -72], [-56, -24], [-46, 22], [-30, 34], [-24, 30], [0, 32]]);
function face(c: Ctx, second: boolean): void {
  shell(c, FACE, '#2a2436', '#ffe3a0', () => {
    both(c, [[0, -64], [-40, -60], [-52, -56], [-52, -36], [0, -44]], 1, '#e0b458', '#a57f36');
    both(c, [[0, -76], [-9, -92], [-17, -66], [0, -62]], 1, '#ffe9ac', '#c79a48'); both(c, [[-20, -70], [-31, -88], [-38, -64], [-22, -62]], 1, '#ffe9ac', '#c79a48');
    both(c, [[0, -40], [-50, -32], [-44, 18], [-28, 28], [-14, 6], [0, 6]], 1, '#77708e', '#575070');
    both(c, [[-50, -32], [-44, 18], [-34, 24], [-32, -18]], 1, '#a49dbb', '#6d6688');
    both(c, [[0, -36], [-7, -30], [-9, 4], [0, 10]], 1, '#b8b1cd', '#7d7698');
    both(c, [[-12, -18], [-46, -32], [-42, -12], [-16, -6]], 1, INK, INK);
    stroke(c, [[-38, 2], [-26, 26]], 3, '#3b3550'); stroke(c, [[38, 2], [26, 26]], 3, '#3b3550');
    if (second) both(c, [[-60, -66], [-36, -54], [-44, -40], [-30, -30], [-60, -20]], 1, INK, '#575070');
  });
  const colour = second ? '#fff' : '#ff3a6a';
  eye(c, -28, -17, 10, 4.4, colour, '#ffe3ea'); eye(c, 28, -17, 10, 4.4, colour, '#ffe3ea');
  disc(c, 0, -52, 7.5, INK); disc(c, 0, -52, 5.5, second ? '#fff' : '#7fd4ff');
}
const verdict = (c: Ctx) => shell(c, whole([[0, -10], [-22, -12], [-30, -8], [-24, 12], [-12, 20], [0, 20]]), '#2a2436', '#ffe3a0', () => { both(c, [[0, 0], [-26, -4], [-22, 10], [-11, 17], [0, 17]], 1, '#77708e', '#575070'); for (const x of [-16, -5.5, 5, 15.5]) box(c, x - 4, -12, 8, 9, '#fff0dc'); box(c, -8, 8, 16, 12, '#e0b458'); });
const wheel = (c: Ctx) => { gear(c, 116, 22, '#3c3450', '#e0b458', '#231d30'); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.047); box(c, -7, -92, 14, 74, INK); box(c, -4, -92, 8, 74, '#a57f36'); c.restore(); } };

export type BossPic =
  | 'maw0' | 'maw1' | 'mawx' | 'chin' | 'ram' | 'gun' | 'girder'
  | 'spool0' | 'spool1' | 'base0' | 'base1' | 'drum0' | 'drum1' | 'drumx' | 'nestface0' | 'nestface1' | 'spider' | 'egg' | 'hatch' | 'torch'
  | 'dome0' | 'dome1' | 'domex' | 'stack' | 'claw' | 'nozzle' | 'vent'
  | 'crescent0' | 'crescent1' | 'crescentx' | 'knot0' | 'knot1'
  | 'chest0' | 'chest1' | 'chestx' | 'cage' | 'blades' | 'spear' | 'pump' | 'coils'
  | 'face0' | 'face1' | 'facex' | 'verdict' | 'wheel';

export function bossSpecs(ratio: number): Spec<BossPic>[] {
  // Big pieces do not need every last pixel.
  const scale = Math.min(ratio, 1.6);
  const s = (name: BossPic, w: number, h: number, draw: (c: Ctx) => void): Spec<BossPic> => ({ name, w, h, draw, scale });
  return [
    s('maw0', 214, 184, (c) => maw(c, false)), s('maw1', 214, 184, (c) => maw(c, true)), s('mawx', 214, 184, (c) => cracks(c, MAW, 77, 180, 110)),
    s('chin', 196, 120, chin), s('ram', 90, 134, ram), s('gun', 84, 136, gun), s('girder', 90, 30, girder),
    s('spool0', 186, 84, (c) => flange(c, TOP, false, false)), s('spool1', 186, 84, (c) => flange(c, TOP, false, true)),
    s('base0', 162, 98, (c) => flange(c, LOW, true, false)), s('base1', 162, 98, (c) => flange(c, LOW, true, true)),
    s('drum0', 130, 94, (c) => drum(c, false)), s('drum1', 130, 94, (c) => drum(c, true)), s('drumx', 130, 94, (c) => cracks(c, [[-61, -46], [61, -46], [61, 46], [-61, 46]], 5, 110, 90)),
    s('nestface0', 100, 90, (c) => nestFace(c, false)), s('nestface1', 100, 90, (c) => nestFace(c, true)), s('spider', 140, 164, leg), s('egg', 52, 70, egg), s('hatch', 66, 66, hatch), s('torch', 108, 40, torch),
    s('dome0', 226, 126, (c) => dome(c, false)), s('dome1', 226, 136, (c) => dome(c, true)), s('domex', 226, 126, (c) => cracks(c, DOME, 1234, 190, 90)),
    s('stack', 62, 72, stack), s('claw', 60, 80, claw), s('nozzle', 98, 54, nozzle), s('vent', 62, 62, vent),
    s('crescent0', 110, 206, (c) => crescent(c, false)), s('crescent1', 110, 206, (c) => crescent(c, true)), s('crescentx', 110, 206, (c) => cracks(c, CRESCENT, 991, 70, 170)), s('knot0', 78, 78, (c) => knot(c, false)), s('knot1', 78, 78, (c) => knot(c, true)),
    s('chest0', 130, 202, (c) => chest(c, false)), s('chest1', 130, 202, (c) => chest(c, true)), s('chestx', 130, 202, (c) => cracks(c, CHEST, 313, 100, 150)),
    s('cage', 94, 94, rotorCage), s('blades', 72, 72, blades), s('spear', 38, 96, spear), s('pump', 50, 60, pump), s('coils', 54, 66, coils),
    s('face0', 122, 202, (c) => face(c, false)), s('face1', 122, 202, (c) => face(c, true)), s('facex', 122, 202, (c) => cracks(c, FACE, 4021, 90, 100)), s('verdict', 70, 46, verdict), { ...s('wheel', 244, 244, wheel), scale: Math.min(ratio, 1.2) },
  ];
}
