import { both, box, disc, eye, poly, stroke, whole, type Ctx } from '../canvas';
import { either, is, wear } from '../rig';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { bossArt } from './kit';

const brass = '#ffcf80',
  fire = '#ff5825',
  hot = '#fff4be';
const skirt = whole([[0, -78], [-24, -76], [-45, -65], [-57, -49], [-64, -20], [-70, 14], [-80, 34], [-99, 49], [-102, 61], [-86, 67], [0, 72]]);
function bell(c: Ctx, split: boolean) {
  shell(c, skirt, '#572334', brass, () => {
    const g = c.createLinearGradient(-90, 0, 90, 0);
    for (const [i, v] of ['#461c25', '#b55024', '#ffb652', '#bc5727', '#753022', '#421929', '#a13c1f'].entries()) g.addColorStop(i / 6, v);
    c.fillStyle = g;
    c.fillRect(-104, -80, 208, 150);
    both(c, [[0, -77], [-45, -66], [-59, -44], [0, -51]], 1, brass, '#c87833');
    for (const y of [-46, 23, 40]) {
      const w = y + 110;
      stroke(c, [[-w, y + 7], [-40, y], [0, y - 2], [40, y], [w, y + 7]], 8, '#421929');
      stroke(c, [[-w, y + 4], [-40, y - 3], [0, y - 5], [40, y - 3], [w, y + 4]], 3, brass);
    }
    both(c, [[-56, -30], [-6, -13], [-10, 5], [-48, -4]], 1, INK, INK);
    both(c, [[-46, -21], [-12, -10], [-14, -3], [-39, -9]], 1, fire, fire);
    both(c, [[-43, -19], [-15, -10], [-15, -6], [-32, -10]], 1, hot, hot);
    rivets(
      c,
      twin([[-22, -60], [-43, -54], [-25, 29], [-59, 32]]),
      3,
      hot,
    );
    poly(c, [[35, -43], [22, -18], [36, 6], [17, 26], [31, 32], [15, 68], [43, 30], [31, 24], [47, 6], [30, -19]], 1, INK);
    stroke(c, [[35, -43], [26, -18], [41, 6], [24, 25], [37, 31], [17, 64]], 2, fire);
    if (split) {
      const breach = whole([[0, -64], [-12, -38], [-45, -48], [-31, -17], [-55, 8], [-28, 12], [-40, 42], [0, 31]]);
      poly(c, breach, 1, INK);
      poly(c, breach, 0.87, fire);
      poly(c, breach, 0.62, hot);
      for (const x of [-23, 0, 23])
        stroke(c, [[x, -41], [x - 6, -19], [x + 6, 16], [x, 36]], 6, '#371421');
    }
  });
  c.beginPath();
  c.ellipse(0, 59, 98, 12, 0, 0, Math.PI * 2);
  c.fillStyle = INK;
  c.fill();
  c.strokeStyle = brass;
  c.lineWidth = 2;
  c.stroke();
  for (let x = -72; x <= 72; x += 12) box(c, x - 3, 54, 6, 8, fire);
  eye(c, 0, 59, 45, 5, fire, hot);
}

export const cinderbell = bossArt(
  0xff8a3a,
  {
    body: { w: 214, h: 166, draw: (c) => bell(c, false) },
    open: { w: 214, h: 166, draw: (c) => bell(c, true) },
    damage: { w: 214, h: 166, draw: (c) => cracks(c, skirt, 92, 140, 95) },
    yoke: {
      w: 88,
      h: 66,
      draw: (c) => {
        disc(c, 0, -5, 24, INK);
        disc(c, 0, -5, 20, brass);
        disc(c, 0, -5, 12, '#4c2531');
        shell(
          c,
          whole([[0, 4], [-28, 4], [-39, 22], [0, 27]]),
          '#863720',
          brass,
          () => rivets(c, twin([[-19, 14]]), 4, hot),
        );
      },
    },
    pump: {
      w: 102,
      h: 76,
      draw: (c) => {
        box(c, -49, -22, 87, 44, INK);
        for (let x = -34; x <= 20; x += 11) {
          poly(c, [[x, -25], [x + 6, -30], [x + 12, -23], [x + 12, 23], [x + 6, 30], [x, 25]], 1, '#3a1926');
          stroke(c, [[x, -25], [x + 6, -30], [x + 11, -23]], 2, brass);
          box(c, x + 3, -25, 4, 50, '#b34a26');
          box(c, x + 4, -19, 2, 36, fire);
        }
        shell(
          c,
          [[22, -33], [35, -33], [45, -19], [45, 25], [24, 31]],
          '#8b4128',
          brass,
          () => {
            box(c, 24, -34, 8, 64, '#e88539');
            rivets(c, [[36, -16], [36, 14]], 3, hot);
          },
        );
      },
    },
    vent: {
      w: 44,
      h: 54,
      draw: (c) => {
        shell(
          c,
          whole([[0, -23], [-14, -23], [-18, 12], [-13, 20], [0, 22]]),
          '#422033',
          brass,
          () => {
            for (const y of [-16, -8, 0]) box(c, -10, y, 20, 4, fire);
          },
        );
        eye(c, 0, 14, 12, 5, fire, hot);
      },
    },
    clapper: {
      w: 62,
      h: 62,
      draw: (c) => {
        disc(c, 0, 0, 28, INK);
        disc(c, 0, 0, 25, '#9c321b');
        eye(c, 0, 0, 21, 21, fire, hot);
        stroke(c, [[-19, -12], [-6, -21], [7, -21]], 3, hot);
      },
    },
  },
  (r, p, a) => {
    const swing = is(p, 'clapper'),
      pump = is(p, 'bellows'),
      vent = is(p, 'cinders'),
      toll = is(p, 'peal');
    const breath = Math.sin(p.t * 3),
      y = breath * 3 - toll * 15 + p.strike * 9;
    const x = swing ? (p.marks[0]?.x ?? (180 * swing - 90) * p.flip) : Math.sin(p.t * 1.9) * 18 * (1 - toll);
    const cy = 83 - toll * 18 + p.strike * 20;
    r.put(a.yoke, 0, y - 90);
    for (const side of [-1, 1]) {
      const k = 1 + breath * 0.07 + pump * 0.24 - p.strike * 0.2;
      r.line(r.atlas.solid, side * 45, y - 23, side * 130, y - 16, 26, 0x331722, 1);
      r.put(a.pump, side * 94, y - 20, -side * 0.14, side * k, 1);
      r.put(a.vent, side * 131, y + 18 + vent * 7, -side * 0.23);
      r.light(r.atlas.glow, side * 115, y - 20, pump, pump, 0xff5720, pump);
      r.light(r.atlas.glow, side * 135, y + 29, 0.3 + vent, 0.3 + vent, 0xff5720, 0.3 + vent * 0.7);
    }
    r.put(either(a.body, a.open, p), 0, y);
    wear(r, a.damage, 0, y, p);
    r.line(r.atlas.solid, 0, y + 56, x, cy, 17, 0x321421, 1);
    r.line(r.atlas.solid, 0, y + 54, x, cy - 2, 6, 0xffad42, 1);
    r.put(a.clapper, x, cy, x / 50, 1.1 + toll * 0.3, 1.1 + toll * 0.3);
    r.light(r.atlas.glow, x, cy, 1 + p.wind, 1 + p.wind, 0xff6321, 0.55 + p.wind * 0.45);
    r.light(r.atlas.glow, 0, y + 42, 1.5, 0.6, 0xff5119, vent);
    if (toll) r.light(r.atlas.ring, 0, cy, toll * 2, toll * 0.65, 0xffcb62, toll);
  },
);
