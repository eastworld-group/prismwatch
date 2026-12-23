import { both, box, disc, eye, gear, poly, stroke, whole, type Ctx } from '../canvas';
import { either, is, wear } from '../rig';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { bossArt } from './kit';

const enamel = '#e4e2cc',
  shade = '#576175',
  pink = '#ff4169';
const hump = whole([[0, -76], [-34, -72], [-56, -49], [-69, -8], [-60, 36], [-31, 62], [0, 72]]);
function rig(c: Ctx, torn: boolean) {
  shell(c, hump, '#252337', enamel, () => {
    both(c, [[0, -75], [-38, -71], [-57, -44], [-69, 8], [-38, -21], [0, -37]], 1, enamel, '#9c9bad');
    for (let y = -52; y < 38; y += 14) {
      both(c, [[-55, y], [-33, y - 14], [-4, y - 17], [-4, y - 10], [-33, y - 6], [-57, y + 9]], 1, shade, '#444255');
    }
    box(c, -7, -68, 14, 28, pink);
    box(c, -15, -59, 30, 10, pink);
    rivets(
      c,
      twin([[-25, -63], [-48, -39], [-58, -9], [-49, 32]]),
      3.5,
      enamel,
    );
    if (torn) {
      const hole = whole([[0, -47], [-24, -66], [-31, -41], [-54, -56], [-45, -19], [-68, 0], [-35, 8], [-42, 34], [0, 40]]);
      poly(c, hole, 1, INK);
      poly(c, hole, 0.81, '#9d2443');
      for (let x = -40; x <= 40; x += 10)
        stroke(c, [[x, -37], [x / 2, -16], [x, 20]], 4, pink);
    }
  });
}
export const scrapSurgeon = bossArt(
  0xff7a8a,
  {
    body: { w: 150, h: 164, draw: (c) => rig(c, false) },
    torn: { w: 150, h: 164, draw: (c) => rig(c, true) },
    damage: { w: 150, h: 164, draw: (c) => cracks(c, hump, 17, 100, 115) },
    mask: {
      w: 98,
      h: 118,
      draw: (c) => {
        shell(
          c,
          whole([[0, -50], [-32, -39], [-44, -13], [-31, 16], [-14, 41], [0, 52]]),
          shade,
          enamel,
          () => {
            both(c, [[0, -49], [-34, -38], [-42, -9], [0, -22]], 1, enamel, '#a3a0af');
            both(c, [[0, 0], [-26, 10], [-18, 33], [0, 51]], 1, enamel, '#9999ab');
            for (let i = 0; i < 4; i++) box(c, -13 + i, 14 + i * 6, 26 - i * 2, 3, INK);
          },
        );
        for (const s of [-1, 1]) {
          const k = s < 0 ? 21 : 14;
          disc(c, s * 19, -6, k, INK);
          disc(c, s * 19, -6, k - 4, '#842742');
          eye(c, s * 19, -5, k - 8, k - 8, pink, '#fff');
        }
      },
    },
    blade: {
      w: 82,
      h: 82,
      draw: (c) => {
        gear(c, 38, 15, enamel, INK, shade);
        for (let i = 0; i < 15; i++) {
          c.rotate((2 * Math.PI) / 15);
          poly(c, [[0, -30], [11, -38], [6, -27]], 1, '#fff');
        }
        disc(c, 0, 0, 18, shade);
        disc(c, 0, 0, 12, INK);
        eye(c, 0, 0, 8, 8, pink, enamel);
      },
    },
    syringe: {
      w: 52,
      h: 134,
      draw: (c) => {
        box(c, -4, -60, 8, 109, enamel);
        box(c, -16, -61, 32, 7, shade);
        poly(c, [[-4, 26], [4, 26], [0, 65]], 1, enamel);
        shell(
          c,
          whole([[0, -39], [-16, -39], [-16, 16], [-6, 31], [0, 31]]),
          shade,
          enamel,
          () => {
            box(c, -12, -27, 24, 44, pink);
            box(c, -10, -31, 4, 42, '#ffdfe9');
            for (let y = -28; y <= 12; y += 8) box(c, 2, y, 13, 3, INK);
          },
        );
        box(c, -23, -41, 46, 6, enamel);
      },
    },
    clamp: {
      w: 70,
      h: 88,
      draw: (c) => {
        for (const s of [-1, 1]) {
          c.save();
          c.scale(s, 1);
          shell(
            c,
            [[0, -30], [25, -18], [30, 13], [10, 37], [16, -6], [0, -8]],
            shade,
            enamel,
            () => {
              poly(c, [[25, -18], [30, 13], [10, 37], [22, 7]], 1, enamel);
            },
          );
          c.restore();
        }
        disc(c, 0, -24, 14, INK);
        disc(c, 0, -24, 8, pink);
      },
    },
    lamp: {
      w: 80,
      h: 68,
      draw: (c) => {
        shell(
          c,
          whole([[0, -29], [-18, -24], [-35, 6], [-32, 19], [0, 24]]),
          shade,
          enamel,
          () => {
            box(c, -26, -26, 52, 13, enamel);
            box(c, -34, -6, 68, 6, pink);
          },
        );
        eye(c, 0, 14, 30, 10, '#ff95a9', '#fff');
      },
    },
    pod: {
      w: 50,
      h: 62,
      draw: (c) => {
        shell(
          c,
          whole([[0, -26], [-17, -16], [-20, 9], [-10, 22], [0, 26]]),
          shade,
          enamel,
          () => {
            disc(c, 0, 0, 16, INK);
            box(c, -4, -12, 8, 24, pink);
            box(c, -12, -4, 24, 8, pink);
          },
        );
      },
    },
  },
  (r, p, a) => {
    const saw = is(p, 'saw-arm'),
      inject = is(p, 'injection'),
      parts = is(p, 'spare-parts'),
      op = is(p, 'operation');
    const bob = Math.sin(p.t * 2) * 4,
      y = bob - p.strike * 10;
    for (let i = 3; i >= 0; i--) {
      const s = i % 2 ? 1 : -1,
        side = s * p.flip,
        upper = i > 1;
      const charge = (upper ? 0 : i === 0 ? saw : inject) + op;
      const x = side * (upper ? 91 : 128),
        ty = (upper ? -46 : i === 0 ? 42 : 19) + Math.sin(p.t * 3 + i) * 5 - charge * 13 + p.strike * 19;
      const ex = side * (upper ? 71 : 99),
        ey = upper ? -100 : -charge * 24;
      for (const w of [21, 14, 5]) {
        const color = w === 21 ? 0x0b0916 : w === 14 ? 0x555066 : 0xd9d7bf;
        r.line(r.atlas.solid, 0, y, ex, ey, w, color, 1);
        r.line(r.atlas.solid, ex, ey, x, ty, w, color, 1);
      }
      r.put(a.pod, ex, ey, 0, 0.46, 0.46);
      if (i === 0) r.put(a.blade, x, ty, p.t * 2 + charge * 24, 1.16, 1.16);
      if (i === 1) r.put(a.syringe, x, ty, side * (0.08 - charge * 0.2));
      if (upper) r.put(i === 2 ? a.lamp : a.clamp, x, ty, side * (-0.18 + op * 0.4), 0.8, 0.8);
      r.light(r.atlas.glow, x, ty, charge, charge, 0xff3868, charge);
    }
    r.put(either(a.body, a.torn, p), 0, y);
    wear(r, a.damage, 0, y, p);
    for (const s of [-1, 1]) {
      const x = s * (54 + 22 * parts);
      r.line(r.atlas.solid, 0, y, x, 56, 18, 0x40394d, 1);
      r.put(a.pod, x, 51 + bob + parts * 9, -s * 0.24);
      r.light(r.atlas.glow, x, 57, parts, parts, 0xff456a, parts);
    }
    if (op) r.line(r.atlas.soft, -91 * p.flip, -34, 0, 54, 31, 0xffbcc8, op * 0.6, true);
    r.put(a.mask, 0, 17 + y * 1.4 + op * 23, 0.12 * Math.sin(p.t * 2) + p.second * 0.23, p.flip, 1);
    r.light(r.atlas.glow, 0, y + 38, op * 1.5, op, 0xff4670, op);
  },
);
