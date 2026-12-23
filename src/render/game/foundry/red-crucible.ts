import { both, box, disc, eye, poly, stroke, whole, type Ctx } from '../canvas';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { either, is, wear } from '../rig';
import { bossArt } from './kit';

const pot = whole([
  [0, -47],
  [-80, -50],
  [-80, -29],
  [-69, -22],
  [-55, 53],
  [-34, 74],
  [0, 79],
]);
const fire = '#ff4220',
  hot = '#ffeb89',
  steel = '#a48b96';
function bowl(c: Ctx, burst: boolean) {
  shell(c, pot, '#36182a', '#ffb388', () => {
    const g = c.createLinearGradient(-70, 0, 70, 0);
    for (const [at, col] of [[0, '#682333'], [0.21, '#ee5940'], [0.36, '#a92e32'], [0.73, '#73182c'], [1, '#350f20']] as const)
      g.addColorStop(at, col);
    c.fillStyle = g;
    c.fillRect(-80, -42, 160, 110);
    both(c, [[-69, -25], [-52, -17], [-39, 49], [-55, 55]], 1, '#ffaa66', '#8b4745');
    both(c, [[0, 58], [-57, 42], [-55, 65], [0, 84]], 1, '#63505a', '#433242');
    poly(c, whole([[0, -39], [-82, -54], [-82, -27], [0, -14]]), 1, INK);
    stroke(c, [[-84, -37], [0, -23], [84, -37]], 5, steel);
    rivets(c, twin([[-62, -28], [-36, -24], [-42, 55]]), 3, hot);
    if (burst) {
      poly(c, [[-60, -30], [-22, -17], [0, -32], [43, -24], [27, -5], [47, 21], [10, 36], [0, 76], [-28, 23], [-45, 16]], 1, fire);
      poly(c, [[-29, -29], [26, -26], [7, 0], [21, 17], [0, 53], [-6, 14]], 1, hot);
    }
  });
}
function claw(c: Ctx) {
  shell(
    c,
    [[-34, 45], [-8, 26], [1, -6], [-12, -53], [-42, -80], [-5, -72], [21, -49], [36, 2], [21, 52], [-21, 77], [-41, 66]],
    '#312737',
    steel,
    () => {
      poly(c, [[-42, -80], [-5, -72], [21, -49], [32, 0], [15, 0], [7, -45]], 1, '#927885');
      poly(c, [[-32, 45], [12, 31], [27, 0], [21, 52], [-26, 75]], 1, '#634654');
      stroke(c, [[-32, -74], [-4, -54], [9, -13]], 5, '#ffc6a0');
      stroke(c, [[-22, 58], [9, 42], [20, 17]], 5, fire);
      rivets(c, [[6, -53], [7, 50]], 4, '#f1c19e');
    },
  );
  disc(c, 17, 5, 20, INK);
  disc(c, 17, 5, 16, steel);
  disc(c, 17, 5, 12, '#6f1926');
  eye(c, 17, 5, 8, 8, fire, hot);
}
function bath(c: Ctx) {
  c.beginPath();
  c.ellipse(0, 0, 78, 20, 0, 0, 7);
  c.lineWidth = 9;
  c.strokeStyle = INK;
  c.stroke();
  c.fillStyle = fire;
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = '#ffbc61';
  c.stroke();
  c.beginPath();
  c.ellipse(-4, 3, 65, 13, 0, 0, 7);
  c.fillStyle = hot;
  c.fill();
  for (const [x, h] of [[-52, 36], [-43, 22], [32, 46], [37, 26], [57, 18]] as const) {
    const y = 15 - Math.abs(x) * 0.1;
    stroke(c, [[x, y], [x * 0.95, h]], 9, fire);
    disc(c, x * 0.95, h, 4.5, fire);
    stroke(c, [[x, y], [x * 0.95, h - 2]], 3, hot);
  }
}
export const redCrucible = bossArt(
  0xff5a3a,
  {
    bowl: { w: 172, h: 170, draw: (c) => bowl(c, false) },
    burst: { w: 172, h: 170, draw: (c) => bowl(c, true) },
    cracks: { w: 172, h: 170, draw: (c) => cracks(c, pot, 67, 126, 136) },
    claw: { w: 96, h: 172, draw: claw },
    bath: { w: 172, h: 108, draw: bath },
    drop: {
      w: 32,
      h: 32,
      draw: (c) => {
        disc(c, 0, 0, 12, fire);
        disc(c, -1, -2, 9, '#ff9f23');
        disc(c, -4, -5, 4, '#fffad4');
      },
    },
    scoop: {
      w: 66,
      h: 46,
      draw: (c) => {
        shell(
          c,
          whole([[0, -10], [-28, -12], [-22, 6], [-12, 16], [0, 16]]),
          '#6a3442',
          steel,
          () => {
            box(c, -28, -8, 56, 7, '#ff8057');
            rivets(c, twin([[-14, 6]]), 3, hot);
          },
        );
        eye(c, 0, -10, 24, 6, fire, hot);
      },
    },
    dial: {
      w: 66,
      h: 66,
      draw: (c) => {
        disc(c, 0, 0, 30, INK);
        disc(c, 0, 0, 26, steel);
        disc(c, 0, 0, 22, '#481322');
        for (let i = 0; i < 12; i++) {
          box(c, -1.5, -21, 3, 6, i < 4 ? fire : hot);
          c.rotate(Math.PI / 6);
        }
        eye(c, 0, 0, 7, 7, fire, hot);
      },
    },
  },
  (r, p, a) => {
    const rain = is(p, 'red-rain'),
      swing = is(p, 'ladle-swing'),
      skim = is(p, 'skim'),
      melt = is(p, 'meltdown');
    const beat = Math.sin(p.t * 3),
      y = beat * 3 + 12 * p.strike - 10 * melt;
    const tilt = beat * 0.035 + swing * 0.42 * p.flip * Math.cos(swing * Math.PI);
    for (const s of [-1, 1]) {
      const x = s * (91 + rain * 19 + skim * 5);
      r.line(r.atlas.solid, s * 41, 12 + y, x, 14 + y + rain * 14, 29, 0x120f1c, 1);
      r.line(r.atlas.solid, s * 41, 8 + y, x, 10 + y + rain * 14, 16, 0x927885, 1);
      r.line(r.atlas.solid, s * 41, 8 + y, x, 10 + y + rain * 14, 5, 0xff572b, 1);
      r.put(a.claw, x, 9 + y + rain * 14, s * (0.08 * beat + skim * 0.24 - p.strike * 0.26), s);
      r.light(r.atlas.glow, x + s * 17, 14 + y + rain * 14, 0.6 + rain, 0.6 + rain, 0xff4121, 0.36 + rain * 0.6);
    }
    r.put(either(a.bowl, a.burst, p), 0, y, tilt);
    wear(r, a.cracks, 0, y, p, tilt);
    const bx = 48 * Math.sin(tilt),
      by = y - 48 * Math.cos(tilt);
    r.put(a.bath, bx, by, tilt);
    for (let i = 0; i < 10; i++) {
      const u = (p.t * (0.64 + i * 0.04) + i * 0.431) % 1,
        k = (1 - u) * (0.6 + (i % 3) * 0.32);
      const x = bx + Math.sin(i * 17) * (53 + rain * u * 85),
        h = by + (x - bx) * tilt - 4 * u * (1 - u) * (22 + i * 3 + rain * 45 + p.second * 14);
      r.put(a.drop, x, h, 0, k, k);
    }
    r.light(r.atlas.glow, bx, by, 1.8, 0.7 + skim, 0xff521c, 0.65 + skim * 0.35);
    r.put(a.scoop, 0, y + 61, 0, 0.88, 1);
    const clockX = -9 * Math.sin(tilt) + p.second * 15;
    r.put(a.dial, clockX, y + 9, tilt + p.second * 0.42, 0.86, 0.86);
    const tick = p.t * 0.628 + 2 * p.second + rain * 3;
    r.line(r.atlas.solid, clockX, y + 9, clockX + 16 * Math.sin(tick), y + 9 - 16 * Math.cos(tick), 3, 0xffffff, 1);
    if (swing) {
      const x = p.marks[0]?.x ?? 0;
      r.line(r.atlas.solid, 0, y + 22, x, 40, 9, 0x351923, 1);
      r.put(a.scoop, x, 40, tilt);
    }
    if (melt) {
      r.put(a.drop, 0, 67, 0, 1, 1 + melt * 1.6);
      r.light(r.atlas.flame, 0, 77, 2, 3 * melt, 0xff5321, melt, Math.PI);
    }
  },
);
