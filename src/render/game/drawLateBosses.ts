import { both, box, disc, eye, mirror, poly, stroke, trace, whole, type Ctx, type Pts, type Spec } from './canvas';
import { cracks, hazard, INK, rivets, shell, twin } from './shell';

/** The bosses of stages 7 to 10 in pieces, the same way as in drawBosses.ts. src/render/game/lateRigs.ts puts them together. */

const ramp = (c: Ctx, x0: number, y0: number, x1: number, y1: number, stops: readonly (readonly [number, string])[]) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
};
/** Paint only inside an outline. */
const inside = (c: Ctx, outline: Pts, draw: () => void) => { c.save(); trace(c, outline); c.clip(); draw(); c.restore(); };

// ---------- Shuttlewight: a weaver's shuttle as long as a tram ----------
/** The left half of the hull. The nose is on the left, the open end on the right. */
const PROW: Pts = [[-76, 3], [-60, -10], [-30, -25], [10, -34], [62, -36], [70, -30], [70, 30], [60, 35], [6, 33], [-34, 24], [-62, 13]];
const TORN: Pts = [[-76, 3], [-60, -10], [-30, -25], [10, -34], [40, -36], [48, -22], [38, -12], [56, -2], [40, 8], [52, 20], [36, 34], [6, 33], [-34, 24], [-62, 13]];
function prow(c: Ctx, second: boolean): void {
  shell(c, second ? TORN : PROW, '#17382c', '#e9f9cd', () => {
    poly(c, [[-60, -9], [-30, -24], [10, -33], [70, -36], [70, -21], [6, -19], [-34, -9], [-62, 0]], 1, '#c6e69a');
    poly(c, [[-30, -24], [10, -33], [70, -36], [70, -31], [10, -28], [-28, -18]], 1, '#f1ffd6');
    poly(c, [[-64, 0], [-34, -9], [6, -19], [70, -21], [70, 9], [6, 11], [-34, 9]], 1, '#24523c');
    poly(c, [[-62, 6], [-34, 9], [6, 11], [70, 9], [70, 34], [6, 33], [-34, 24]], 1, '#6fa256');
    poly(c, [[-34, 18], [6, 25], [70, 26], [70, 36], [6, 34], [-34, 25]], 1, '#3f6e41');
    stroke(c, [[70, 9], [6, 11], [-40, 8]], 2, INK);
    // Tram windows with violet light inside.
    for (const x of [0, 21, 42]) { box(c, x - 8, -15, 16, 20, INK); c.fillStyle = ramp(c, 0, -13, 0, 4, [[0, '#ffe9ff'], [0.5, '#e08cff'], [1, '#7a3aa6']]); c.fillRect(x - 6, -13, 12, 16); }
    for (const x of [10.5, 31.5, 53]) stroke(c, [[x, -34], [x, 34]], 1.6, 'rgba(8,24,18,.75)');
    // The steel nose, polished by miles of thread.
    poly(c, [[-76, 3], [-60, -10], [-40, -20], [-46, 2], [-42, 21], [-62, 13]], 1, '#f7fbee'); poly(c, [[-76, 3], [-46, 2], [-42, 21], [-62, 13]], 1, '#a3b39a');
    stroke(c, [[-39, -21], [-45, 2], [-41, 22]], 3, INK);
    rivets(c, [[-28, 16], [-10, 20], [10, 22], [32, 23], [54, 22]], 2.4, '#e9f9cd');
  });
  eye(c, -25, 0, 9, 6.5, second ? '#fff' : '#ff4a38', '#ffe3d2');
  poly(c, [[-40, -14], [-14, -13], [-16, -6], [-34, -5]], 1, INK);
  if (second) for (const y of [-26, -8, 3, 14, 28]) stroke(c, [[34 + ((y * 7) % 9), y], [58 + ((y * 5) % 11), y + 5]], 1.4, '#e08cff');
}
/** The open frame between the two halves. */
const cradle = (c: Ctx) => {
  shell(c, whole([[0, -47], [-34, -47], [-48, -38], [-48, -22], [-38, -30], [0, -32]]), '#24523c', '#e9f9cd', () => { both(c, [[0, -46], [-34, -46], [-46, -37], [0, -39]], 1, '#f1ffd6', '#c6e69a'); hazard(c, -30, -39, 60, 6); });
  shell(c, whole([[0, 46], [-30, 46], [-48, 34], [-48, 20], [-36, 30], [0, 31]]), '#24523c', '#e9f9cd', () => both(c, [[0, 33], [-36, 32], [-44, 26], [-44, 34], [-30, 44], [0, 44]], 1, '#6fa256', '#3f6e41'));
  rivets(c, twin([[-40, -30], [-40, 30]]), 2.6, '#f1ffd6');
};
function reel(c: Ctx): void {
  box(c, -46, -4.5, 92, 9, INK); box(c, -46, -2.5, 92, 5, '#f7fbee');
  box(c, -31, -26, 62, 52, INK);
  c.fillStyle = ramp(c, 0, -24, 0, 24, [[0, '#3a1656'], [0.26, '#c26cf0'], [0.42, '#fbe2ff'], [0.7, '#9a48cc'], [1, '#34124e']]); c.fillRect(-29, -24, 58, 48);
  for (let x = -27; x < 29; x += 4.6) stroke(c, [[x, -24], [x + 2, 24]], 1.1, 'rgba(48,14,74,.6)');
  for (const x of [-35, 35]) { c.beginPath(); c.roundRect(x - 6, -32, 12, 64, 4); c.fillStyle = INK; c.fill(); c.fillStyle = ramp(c, 0, -30, 0, 30, [[0, '#f1ffd6'], [0.5, '#9cc86f'], [1, '#2f5a38']]); c.beginPath(); c.roundRect(x - 4, -30, 8, 60, 3); c.fill(); }
}
/** Hangs under the hull on its own thread. */
function bobbin(c: Ctx): void {
  box(c, -3, -28, 6, 56, INK); box(c, -1.4, -27, 2.8, 54, '#f7fbee');
  c.beginPath(); c.roundRect(-13, -15, 26, 30, 7); c.fillStyle = INK; c.fill();
  c.fillStyle = ramp(c, -11, 0, 11, 0, [[0, '#5a2480'], [0.35, '#f6d2ff'], [0.65, '#c26cf0'], [1, '#431664']]); c.beginPath(); c.roundRect(-11, -13, 22, 26, 6); c.fill();
  for (let y = -10; y < 13; y += 4) stroke(c, [[-11, y], [11, y + 2]], 1, 'rgba(60,18,90,.6)');
  for (const y of [-18, 18]) { c.beginPath(); c.roundRect(-16, y - 4.5, 32, 9, 3); c.fillStyle = INK; c.fill(); box(c, -14, y - 2.6, 28, 2.6, '#f1ffd6'); box(c, -14, y, 28, 2.6, '#7fae62'); }
}
const trolley = (c: Ctx) => {
  shell(c, whole([[0, -14], [-20, -14], [-26, -6], [-22, 4], [-9, 8], [-7, 32], [0, 32]]), '#24523c', '#e9f9cd', () => { both(c, [[0, -13], [-20, -13], [-24, -6], [0, -4]], 1, '#f1ffd6', '#9cc86f'); both(c, [[0, 8], [-8, 8], [-6, 32], [0, 32]], 1, '#6fa256', '#3f6e41'); });
  for (const x of [-15, 15]) { disc(c, x, -16, 11, INK); disc(c, x, -16, 8.6, '#a3b39a'); disc(c, x - 1, -17, 6.4, '#f7fbee'); disc(c, x, -16, 2.6, INK); }
};
function net(c: Ctx): void {
  const rim: [number, number][] = [], n = 12;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = i % 2 ? 40 : 51; rim.push([Math.cos(a) * r, Math.sin(a) * r]); }
  c.lineCap = c.lineJoin = 'round';
  for (const [w, colour] of [[5, 'rgba(16,4,26,.85)'], [2, '#f0c4ff']] as const) {
    for (const k of [1, 0.7, 0.42]) stroke(c, [...rim, rim[0]!].map(([x, y]) => [x * k, y * k] as const), w, colour);
    for (const [x, y] of rim) stroke(c, [[0, 0], [x, y]], w * 0.8, colour);
  }
  // Lead weights on the corners.
  for (let i = 0; i < n; i += 2) { const [x, y] = rim[i]!; disc(c, x, y, 6, INK); disc(c, x, y, 4.2, '#b9d98a'); disc(c, x - 1, y - 1, 1.6, '#f7fbee'); }
}
const needle = (c: Ctx) => { shell(c, [[-54, 0], [-20, -5], [34, -7], [50, 0], [34, 7], [-20, 5]], '#a3b39a', '#f7fbee', () => { poly(c, [[-54, 0], [-20, -5], [34, -7], [50, 0]], 1, '#f7fbee'); }); box(c, 24, -2.4, 16, 4.8, INK); };

// ---------- Ladlejack: a foundry crane on three legs, with a pot of molten metal ----------
const CAB = whole([[0, -42], [-40, -42], [-50, -30], [-66, -22], [-70, 4], [-56, 22], [-34, 26], [-26, 38], [0, 38]]);
function jack(c: Ctx, second: boolean): void {
  shell(c, CAB, '#2c2228', '#ffe4dc', () => {
    both(c, [[0, -41], [-40, -41], [-48, -30], [0, -26]], 1, '#f0e2e0', '#b8a4a7');
    both(c, [[0, -26], [-48, -30], [-64, -21], [-68, 3], [0, -2]], 1, '#a8969a', '#7d696e');
    both(c, [[0, -2], [-68, 3], [-55, 21], [-33, 25], [-25, 37], [0, 37]], 1, '#66535a', '#463840');
    hazard(c, -44, 24, 88, 8);
    both(c, [[0, -20], [-46, -23], [-58, -8], [-44, 6], [0, 6]], 1, INK, INK);
    // A grille of teeth under the visor.
    for (const x of [-27, -16, -5, 6, 17]) { poly(c, [[x, 10], [x + 10, 10], [x + 8, 20], [x + 2, 20]], 1, '#f0e2e0'); }
    if (second) { poly(c, [[-70, -30], [-44, -40], [-36, -22], [-50, -14], [-38, 0], [-70, 10]], 1, INK); for (const y of [-26, -12, 0]) stroke(c, [[-66, y], [-46, y - 5]], 4, '#ff7a3a'); }
    rivets(c, twin([[-60, -14], [-62, -2], [-34, -35], [-14, -35]]), 2.8, '#ffe4dc');
  });
  // One long visor, like the slot of a furnace door.
  const g = ramp(c, -48, 0, 48, 0, [[0, '#ff4a1e'], [0.5, second ? '#ffffff' : '#ffe08a'], [1, '#ff4a1e']]);
  c.save(); c.shadowColor = '#ff5a2a'; c.shadowBlur = 16; c.fillStyle = g; c.beginPath(); c.roundRect(-44, -13, 88, 9, 4.5); c.fill(); c.fill(); c.restore();
  for (const x of [-22, 0, 22]) box(c, x - 1.6, -16, 3.2, 15, INK);
}
/** The front left leg: hip at the upper right, knee out to the left, ankle at the bottom. */
function strut(c: Ctx): void {
  c.lineJoin = c.lineCap = 'round';
  const thigh: Pts = [[38, -80], [-24, -22]], shin: Pts = [[-24, -22], [-32, 78]];
  for (const [w, colour] of [[27, INK], [22, '#7d696e']] as const) stroke(c, thigh, w, colour);
  stroke(c, [[34, -84], [-28, -26]], 6, '#f0e2e0'); stroke(c, [[42, -72], [-18, -16]], 5, '#463840');
  // A lattice shin.
  for (const [w, colour] of [[26, INK], [20, '#463840']] as const) stroke(c, shin, w, colour);
  for (let y = -14; y < 72; y += 17) { const x = -25 - (y + 14) * 0.08; stroke(c, [[x - 8, y], [x + 8, y + 9], [x - 8, y + 17]], 3, '#b8a4a7'); }
  stroke(c, [[-33, -20], [-41, 78]], 4, '#f0e2e0'); stroke(c, [[-15, -20], [-23, 78]], 4, '#a8969a');
  disc(c, -24, -22, 19, INK); disc(c, -24, -22, 16, '#a8969a'); disc(c, -26, -24, 12, '#f0e2e0'); disc(c, -24, -22, 6.5, INK); disc(c, -24, -22, 4.4, '#ff8a5c');
}
const boot = (c: Ctx) => shell(c, whole([[0, -20], [-14, -20], [-17, -6], [-30, 6], [-32, 18], [0, 20]]), '#463840', '#ffe4dc', () => { both(c, [[0, -19], [-13, -19], [-16, -6], [-28, 6], [0, 5]], 1, '#f0e2e0', '#a8969a'); hazard(c, -32, 7, 64, 7); });
const POT: Pts = whole([[0, -44], [-50, -46], [-60, -40], [-56, -30], [-50, 14], [-32, 40], [0, 46]]);
function ladle(c: Ctx, second: boolean): void {
  shell(c, POT, '#2c2228', '#ffe4dc', () => {
    both(c, [[0, -32], [-54, -32], [-49, 14], [-31, 39], [0, 45]], 1, '#7d696e', '#4a3b42');
    both(c, [[-54, -32], [-34, -32], [-30, 12], [-20, 40], [-32, 39], [-49, 14]], 1, '#b8a4a7', '#5c4a50');
    // Glowing hot from below.
    c.fillStyle = ramp(c, 0, -10, 0, 46, [[0, 'rgba(255,90,40,0)'], [0.55, 'rgba(255,90,40,.45)'], [1, 'rgba(255,196,96,.95)']]); c.fillRect(-60, -10, 120, 60);
    for (const y of [-20, 10]) { box(c, -60, y, 120, 8, INK); box(c, -60, y + 1.5, 120, 3, '#f0e2e0'); }
    rivets(c, twin([[-40, -16], [-20, -16], [-34, 14], [-14, 14]]), 2.6, '#ffe4dc');
  });
  if (second) {
    const split: Pts = [[-30, -34], [-12, -14], [-22, 2], [2, 14], [-6, 30], [8, 46]], branch: Pts = [[2, 14], [26, 4], [34, -12]];
    inside(c, POT, () => { c.lineCap = c.lineJoin = 'round'; for (const [w, colour] of [[17, INK], [11, '#ff5a2a'], [5, '#ffd070'], [2, '#fff']] as const) for (const l of [split, branch]) stroke(c, l, w, colour); });
  }
  // The lip, and the melt in it.
  c.beginPath(); c.ellipse(0, -42, 60, 13, 0, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.ellipse(0, -42, 57, 11, 0, 0, 7); c.fillStyle = '#f0e2e0'; c.fill();
  c.beginPath(); c.ellipse(0, -41, 50, 8, 0, 0, 7); c.fillStyle = ramp(c, -50, 0, 50, 0, [[0, '#ff5a2a'], [0.45, '#fff3c8'], [1, '#ff7a2e']]); c.fill();
  for (const x of [-58, 58]) { disc(c, x, -20, 11, INK); disc(c, x, -20, 8, '#f0e2e0'); disc(c, x, -20, 3.4, '#ff8a5c'); }
}
const crank = (c: Ctx) => {
  c.lineCap = 'round';
  for (const [w, colour] of [[14, INK], [8.5, '#ff8a5c'], [3, '#ffe0c4']] as const) { c.beginPath(); c.arc(0, 0, 29, 0, 7); c.lineWidth = w; c.strokeStyle = colour; c.stroke(); for (let i = 0; i < 3; i++) { const a = i * 2.094 - 1.57; stroke(c, [[0, 0], [Math.cos(a) * 28, Math.sin(a) * 28]], w * 0.8, colour); } }
  disc(c, 0, 0, 10, INK); disc(c, 0, 0, 7, '#f0e2e0'); disc(c, 0, -29, 9, INK); disc(c, 0, -29, 6.4, '#f0e2e0');
};
const hook = (c: Ctx) => {
  c.lineCap = c.lineJoin = 'round';
  for (const [w, colour] of [[19, INK], [13, '#a8969a'], [4, '#f0e2e0']] as const) { c.beginPath(); c.moveTo(0, -20); c.lineTo(0, -4); c.bezierCurveTo(24, 4, 20, 32, -2, 30); c.bezierCurveTo(-16, 28, -20, 18, -17, 10); c.lineWidth = w; c.strokeStyle = colour; c.stroke(); }
  shell(c, whole([[0, -40], [-13, -38], [-16, -24], [-8, -15], [0, -14]]), '#463840', '#ffe4dc', () => { hazard(c, -16, -36, 32, 9); });
};
const slag = (c: Ctx) => {
  disc(c, 0, 0, 29, INK);
  const g = c.createRadialGradient(-7, -8, 2, 0, 0, 27); g.addColorStop(0, '#fffbe2'); g.addColorStop(0.35, '#ffc25a'); g.addColorStop(0.75, '#ff5a2a'); g.addColorStop(1, '#8a1e14'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 26.5, 0, 7); c.fill();
  // A broken crust.
  for (const pts of [[[8, 6], [20, 2], [22, 14], [12, 20]], [[-22, 6], [-10, 10], [-12, 20], [-20, 15]], [[4, -24], [16, -20], [14, -10], [6, -14]]] as Pts[]) poly(c, pts, 1, '#3a1a1c');
  disc(c, -9, -10, 4.5, '#fff');
};

// ---------- Twinpane: two mirrors on one hinge ----------
/** The frame's outside and the glass in it. The hinge side is on the right. */
const FRAME: Pts = [[2, -118], [14, -98], [40, -94], [52, -82], [52, 92], [42, 104], [16, 106], [2, 118], [-12, 106], [-42, 104], [-54, 88], [-50, 40], [-58, 0], [-50, -44], [-54, -80], [-38, -94], [-10, -98]];
const GLASS: Pts = [[1, -90], [30, -82], [40, -70], [40, 82], [30, 92], [-30, 92], [-41, 80], [-41, -68], [-28, -82]];
/** What a broken pane keeps: teeth of glass along the frame. */
const TEETH: readonly Pts[] = [[[-41, -68], [-28, -82], [1, -90], [8, -58], [-8, -70], [-16, -40], [-28, -52], [-34, -18]], [[40, -70], [40, -10], [28, -30], [32, -52], [18, -62], [28, -82]], [[-41, 82], [-41, 20], [-30, 42], [-22, 34], [-14, 62], [0, 54], [10, 78], [24, 60], [28, 44], [40, 34], [40, 82], [30, 92], [-30, 92]]];
function glass(c: Ctx): void {
  c.fillStyle = ramp(c, -30, -90, 30, 92, [[0, '#d2fff6'], [0.3, '#7fe6ea'], [0.6, '#b6b2f4'], [1, '#ff9ccb']]); c.fillRect(-60, -120, 120, 240);
  // The city, upside down.
  for (const [x, w, h] of [[-42, 11, 24], [-31, 8, 40], [-23, 12, 18], [-11, 9, 30], [-2, 13, 14], [11, 8, 36], [19, 12, 22], [31, 10, 32]] as const) box(c, x, -92, w, h, 'rgba(52,48,110,.34)');
  for (const [x, w, a] of [[-50, 20, 0.5], [-20, 7, 0.55], [26, 15, 0.3]] as const) poly(c, [[x, 94], [x + w, 94], [x + w + 46, -94], [x + 46, -94]], 1, `rgba(255,255,255,${a})`);
}
function pane(c: Ctx, broken: boolean): void {
  shell(c, FRAME, '#48417e', '#ffffff', () => {
    poly(c, [[2, -117], [-10, -98], [-38, -94], [-54, -80], [-50, -44], [-58, 0], [-50, 40], [-54, 88], [-42, 104], [-36, 92], [-44, 80], [-44, -70], [-30, -85], [2, -94]], 1, '#f2efff');
    poly(c, [[2, -117], [14, -98], [40, -94], [52, -82], [44, -70], [30, -85], [2, -94]], 1, '#cfc8f4');
    poly(c, [[52, -82], [52, 92], [42, 104], [32, 94], [43, 82], [43, -70]], 1, '#8d84c4');
    poly(c, [[-42, 104], [-12, 106], [2, 117], [16, 106], [42, 104], [32, 94], [-32, 94]], 1, '#a9a2d6');
  });
  trace(c, GLASS); c.fillStyle = broken ? '#0c0a22' : INK; c.fill();
  if (broken) {
    inside(c, GLASS, () => { c.fillStyle = 'rgba(255,90,150,.28)'; c.fillRect(-60, -120, 120, 240); for (const y of [-54, -10, 36]) { box(c, -50, y, 100, 9, INK); box(c, -50, y + 2, 100, 3, '#6a62a4'); } });
    for (const t of TEETH) { inside(c, t, () => glass(c)); stroke(c, [...t, t[0]!], 1.8, '#fff'); }
  } else { inside(c, GLASS, () => glass(c)); stroke(c, [...GLASS, GLASS[0]!], 2, '#fff'); }
  for (const y of [-106, 106]) { disc(c, 2, y, 6.5, INK); disc(c, 2, y, 4.6, '#ff6aa8'); disc(c, 1, y - 1, 1.7, '#fff'); }
}
/** Cracks in glass are white stars, not fire. */
function starred(c: Ctx): void {
  inside(c, GLASS, () => {
    c.lineCap = 'round';
    for (const [x, y, r, n] of [[-14, -34, 46, 9], [18, 40, 40, 8]] as const) {
      for (let i = 0; i < n; i++) { const a = i * (6.283 / n) + 0.3, k = 0.6 + ((i * 37) % 10) / 20; stroke(c, [[x, y], [x + Math.cos(a + 0.12) * r * k * 0.5, y + Math.sin(a + 0.12) * r * k * 0.5], [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]], 3.4, 'rgba(20,16,56,.75)'); stroke(c, [[x, y], [x + Math.cos(a + 0.12) * r * k * 0.5, y + Math.sin(a + 0.12) * r * k * 0.5], [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]], 1.3, '#fff'); }
      disc(c, x, y, 4, '#fff');
    }
  });
}
/** The gun in the glass. It turns round the middle of the picture. */
function ghost(c: Ctx): void {
  const gun = whole([[0, -60], [-11, -60], [-11, -46], [-7, -44], [-7, -14], [-13, -12], [-13, -2], [-24, 2], [-29, 14], [-29, 26], [0, 26]]);
  c.lineJoin = 'round'; trace(c, gun); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); c.fillStyle = '#120e30'; c.fill();
  both(c, [[0, -57], [-8, -57], [-8, -48], [0, -48]], 1, '#5a529c', '#2c2660'); both(c, [[-2, -42], [-5, -42], [-5, -15], [-2, -15]], 1, '#5a529c', '#2c2660');
  both(c, [[0, 5], [-22, 5], [-26, 14], [0, 14]], 1, '#3f3880', '#241e52'); for (const y of [-36, -28, -20]) box(c, -7, y, 14, 3, '#120e30');
  eye(c, 0, -5, 4.5, 4.5, '#ff3a6a', '#fff');
}
const hinge = (c: Ctx) => {
  shell(c, whole([[0, -124], [-7, -110], [-12, -100], [-12, 100], [-7, 110], [0, 124]]), '#48417e', '#ffffff', () => { both(c, [[0, -122], [-6, -110], [-10, -100], [-10, 100], [-6, 110], [0, 122]], 1, '#cfc8f4', '#8d84c4'); for (const y of [-84, -60, 58, 82]) { box(c, -14, y, 28, 6, INK); box(c, -14, y + 1.6, 28, 2, '#f2efff'); } });
  // Its one eye sits on the hinge.
  poly(c, whole([[0, -40], [-20, -10], [-20, 6], [0, 36]]), 1, INK); poly(c, whole([[0, -35], [-16.5, -9], [-16.5, 5], [0, 31]]), 1, '#f2efff'); poly(c, whole([[0, -27], [-11.5, -7], [-11.5, 3], [0, 23]]), 1, '#2a1440');
  eye(c, 0, -2, 7.5, 13, '#ff3a6a', '#fff');
};
/** One shutter: a small mirror with folding slats. */
const panel = (c: Ctx) => {
  shell(c, whole([[0, -46], [-30, -42], [-34, -34], [-34, 34], [-30, 42], [0, 46]]), '#48417e', '#ffffff', () => { both(c, [[0, -45], [-30, -41], [-33, -34], [-33, 34], [-30, 41], [0, 45]], 1, '#cfc8f4', '#8d84c4'); });
  inside(c, whole([[0, -36], [-26, -34], [-26, 34], [0, 36]]), () => { glass(c); for (let y = -36; y < 36; y += 12) { box(c, -28, y, 56, 3.4, '#37306a'); box(c, -28, y + 3.4, 56, 1.4, '#fff'); } });
};

// ---------- Hollow Crown: five towers round nothing ----------
/** Its foot is at the bottom, y = 66. */
const TOWER = whole([[0, -92], [-3, -66], [-8, -52], [-16, -40], [-13, -34], [-25, -38], [-28, -30], [-25, -14], [-17, -6], [-20, 46], [-30, 58], [-30, 66], [0, 70]]);
const STUMP: Pts = [[-14, -36], [-6, -22], [2, -42], [10, -24], [16, -34], [25, -38], [28, -30], [25, -14], [17, -6], [20, 46], [30, 58], [30, 66], [0, 70], [-30, 66], [-30, 58], [-20, 46], [-17, -6], [-25, -14], [-28, -26]];
/** Black stone in gold armour. */
function tower(c: Ctx, second: boolean): void {
  shell(c, second ? STUMP : TOWER, '#1c0f0c', '#fff0be', () => {
    both(c, [[0, -92], [-3, -66], [-8, -52], [-16, -39], [0, -34]], 1, '#ffe08a', '#a8701c'); both(c, [[0, -92], [-1.5, -66], [-4, -52], [-6, -37], [0, -34]], 1, '#fffbe6', '#d9a441');
    both(c, [[0, -8], [-17, -7], [-20, 48], [0, 54]], 1, '#4a2a22', '#2a1512'); both(c, [[-17, -7], [-12, -7], [-14, 50], [-20, 47]], 1, '#ffd76a', '#8a5a1a');
    // A collar of claws holds the spire.
    both(c, [[0, -34], [-13, -35], [-25, -38], [-28, -30], [-25, -14], [-17, -5], [0, -5]], 1, '#ffe39a', '#b67a22'); both(c, [[0, -14], [-24, -16], [-17, -6], [0, -5]], 1, '#b67a22', '#7a4e14');
    for (const x of [-18, -9, 0, 9, 18]) poly(c, [[x - 3, -29], [x + 3, -29], [x + 2, -19], [x, -16], [x - 2, -19]], 1, INK);
    both(c, [[0, 50], [-20, 45], [-30, 58], [-30, 66], [0, 69]], 1, '#ffe08a', '#a06c20'); box(c, -34, 55, 68, 2.6, INK);
    // One tall window, lit red from inside.
    const slit = whole([[0, -1], [-6.5, 9], [-6.5, 36], [0, 43]]); trace(c, slit); c.lineWidth = 5; c.strokeStyle = '#d9a441'; c.stroke(); c.fillStyle = ramp(c, 0, 0, 0, 42, [[0, '#fff3c8'], [0.4, second ? '#ff7a4a' : '#ffb347'], [1, '#e0201c']]); c.fill(); box(c, -1.1, 0, 2.2, 42, INK); box(c, -7, 18, 14, 2.2, INK);
  });
  if (second) { inside(c, STUMP, () => { c.fillStyle = ramp(c, 0, -42, 0, -4, [[0, '#fff3cf'], [0.4, '#ff6a3a'], [1, 'rgba(160,20,30,0)']]); c.fillRect(-28, -44, 56, 40); }); stroke(c, [[-14, -36], [-6, -22], [2, -42], [10, -24], [16, -34]], 2.2, '#fff'); return; }
  disc(c, 0, -88, 8.5, INK); disc(c, 0, -88, 6.4, '#ff2f42'); disc(c, -2, -90, 2.4, '#fff');
}
/** A leaf of the crown between two towers. Its foot is a red stone in the band. */
const leaf = (c: Ctx) => {
  shell(c, whole([[0, -44], [-5, -31], [-13, -20], [-10, -14], [-14, 0], [-12, 24], [0, 29]]), '#3b260b', '#fff0be', () => { both(c, [[0, -44], [-5, -31], [-13, -20], [-10, -14], [-14, 0], [-12, 24], [0, 29]], 1, '#ffd76a', '#a8701c'); both(c, [[0, -44], [-3, -28], [-4, 0], [0, 4]], 1, '#fffbe6', '#e0aa48'); both(c, [[0, 0], [-14, -4], [-14, 1], [0, 5]], 1, '#5a3d16', '#34160f'); });
  poly(c, whole([[0, 4], [-6.5, 14], [0, 24]]), 1, INK); poly(c, whole([[0, 7], [-4.2, 14], [0, 21]]), 1, '#ff2f42'); poly(c, [[0, 7], [-4.2, 14], [0, 14]], 1, '#ffd0c8');
};
/** The jewel the crown was made for. */
function jewel(c: Ctx, second: boolean): void {
  const cut = whole([[0, -50], [-20, -30], [-31, -4], [-20, 26], [0, 50]]), cold = !second;
  shell(c, cut, cold ? '#ffd45a' : '#ff4a38', '#ffffff', () => {
    both(c, [[0, -50], [-20, -30], [-31, -4], [-12, -8]], 1, cold ? '#fffbe6' : '#ffd9c0', cold ? '#ffe08a' : '#ff8a6a');
    both(c, [[0, 50], [-20, 26], [-31, -4], [-12, -8]], 1, cold ? '#ffc23a' : '#ff3a3a', cold ? '#c47a14' : '#96101e');
    both(c, [[0, -50], [-12, -8], [0, 14]], 1, '#ffffff', cold ? '#fff0b8' : '#ffc0a8'); both(c, [[0, 14], [-12, -8], [0, 50]], 1, cold ? '#ffe08a' : '#ff7a5a', cold ? '#e89a24' : '#c01c2a');
  });
  poly(c, whole([[0, -20], [-7, -4], [0, 14]]), 1, second ? '#fff' : '#2a0a08');
  if (!second) eye(c, 0, -3, 2.6, 7, '#ff3a3a', '#fff');
}
const bell = (c: Ctx) => {
  disc(c, 0, 29, 8, INK); disc(c, 0, 29, 5.6, '#ff5a4a');
  shell(c, whole([[0, -34], [-7, -34], [-9, -28], [-20, -16], [-23, 10], [-33, 22], [-33, 28], [0, 30]]), '#3b260b', '#fff0be', () => { both(c, [[0, -28], [-9, -27], [-19, -15], [-22, 10], [-31, 22], [0, 22]], 1, '#ffe39a', '#b67a22'); both(c, [[0, -28], [-6, -27], [-9, 22], [0, 22]], 1, '#fff6cf', '#d9a441'); box(c, -34, 10, 68, 4, INK); box(c, -34, 21, 68, 2.4, INK); });
};
const lamp = (c: Ctx) => {
  shell(c, whole([[0, -26], [-9, -20], [-14, -12], [-14, 14], [-9, 21], [0, 25]]), '#3b260b', '#fff0be', () => { both(c, [[0, -25], [-9, -19], [-13, -11], [0, -11]], 1, '#ffe39a', '#b67a22'); both(c, [[0, 24], [-9, 20], [-13, 13], [0, 13]], 1, '#b67a22', '#6e4614'); });
  c.fillStyle = ramp(c, 0, -10, 0, 12, [[0, '#fff'], [0.5, '#ffd45a'], [1, '#ff5a2a']]); c.fillRect(-10, -10, 20, 22); box(c, -1.2, -10, 2.4, 22, INK);
};
/** The gate that comes down: a portcullis with teeth. */
function gate(c: Ctx): void {
  const arch = whole([[0, -58], [-30, -52], [-54, -34], [-58, -18], [-58, 34], [-46, 34], [-46, 40], [0, 40]]);
  shell(c, arch, '#3b260b', '#fff0be', () => {
    both(c, [[0, -57], [-30, -51], [-53, -33], [-57, -18], [-57, 34], [0, 34]], 1, '#ffd76a', '#a06c20');
    c.beginPath(); c.moveTo(-44, 44); c.lineTo(-44, -18); c.bezierCurveTo(-34, -44, 34, -44, 44, -18); c.lineTo(44, 44); c.closePath(); c.fillStyle = '#240a0c'; c.fill();
    c.fillStyle = ramp(c, 0, -30, 0, 44, [[0, 'rgba(255,60,50,.15)'], [1, 'rgba(255,90,60,.75)']]); c.fill();
    rivets(c, twin([[-51, -10], [-51, 10], [-50, 28], [-38, -40], [-14, -51]]), 2.8, '#fff6cf');
  });
  for (const x of [-33, -16.5, 0, 16.5, 33]) { stroke(c, [[x, -34 + Math.abs(x) * 0.36], [x, 44]], 9, INK); stroke(c, [[x, -34 + Math.abs(x) * 0.36], [x, 44]], 5, '#ffe39a'); poly(c, [[x - 6.5, 42], [x + 6.5, 42], [x, 60]], 1, INK); poly(c, [[x - 3.6, 43], [x + 3.6, 43], [x, 55]], 1, '#fff6cf'); }
  for (const y of [-12, 14]) { box(c, -46, y - 4.5, 92, 9, INK); box(c, -46, y - 2.4, 92, 4.6, '#d9a441'); }
}

export type LateBossPic =
  | 'prow0' | 'prow1' | 'prowx' | 'cradle' | 'reel' | 'bobbin' | 'trolley' | 'net' | 'needle'
  | 'jack0' | 'jack1' | 'jackx' | 'strut' | 'boot' | 'ladle0' | 'ladle1' | 'ladlex' | 'crank' | 'hook' | 'slag'
  | 'pane0' | 'pane1' | 'panex' | 'ghost' | 'hinge' | 'panel'
  | 'tower0' | 'tower1' | 'towerx' | 'leaf' | 'jewel0' | 'jewel1' | 'bell' | 'lamp' | 'gate';

export function lateBossSpecs(scale: number): Spec<LateBossPic>[] {
  const s = (name: LateBossPic, w: number, h: number, draw: (c: Ctx) => void): Spec<LateBossPic> => ({ name, w, h, draw, scale });
  return [
    s('prow0', 162, 82, (c) => prow(c, false)), s('prow1', 162, 82, (c) => prow(c, true)), s('prowx', 162, 82, (c) => cracks(c, TORN, 611, 120, 60)), s('cradle', 106, 104, cradle), s('reel', 96, 70, reel),
    s('bobbin', 38, 60, bobbin), s('trolley', 58, 68, trolley), s('net', 118, 118, net), s('needle', 116, 22, needle),
    s('jack0', 150, 94, (c) => jack(c, false)), s('jack1', 150, 94, (c) => jack(c, true)), s('jackx', 150, 94, (c) => cracks(c, CAB, 73, 120, 70)), s('strut', 104, 182, strut), s('boot', 72, 48, boot),
    s('ladle0', 142, 108, (c) => ladle(c, false)), s('ladle1', 142, 108, (c) => ladle(c, true)), s('ladlex', 142, 108, (c) => cracks(c, POT, 2203, 90, 70)), s('crank', 78, 82, crank), s('hook', 50, 86, hook), s('slag', 60, 60, slag),
    s('pane0', 128, 246, (c) => pane(c, false)), s('pane1', 128, 246, (c) => pane(c, true)), s('panex', 90, 190, starred), s('ghost', 66, 128, ghost), s('hinge', 46, 256, hinge), s('panel', 76, 100, panel),
    s('tower0', 74, 200, (c) => tower(c, false)), s('tower1', 74, 150, (c) => tower(c, true)), s('towerx', 74, 150, (c) => cracks(c, mirror(STUMP), 87, 40, 100)), s('leaf', 42, 78, leaf),
    s('jewel0', 72, 110, (c) => jewel(c, false)), s('jewel1', 72, 110, (c) => jewel(c, true)), s('bell', 74, 80, bell), s('lamp', 36, 60, lamp), s('gate', 126, 126, gate),
  ];
}
