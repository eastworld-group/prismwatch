import { box, disc, eye, poly, stroke, type Ctx } from '../canvas';
import { either, is, wear } from '../rig';
import { cracks, INK, rivets, shell } from '../shell';
import { bossArt } from './kit';

const frost = '#a4faff',
  steel = '#527ea9',
  deep = '#14223e';
const rim = Array.from({ length: 32 }, (_, i) => [91 * Math.cos((i * Math.PI) / 16), 91 * Math.sin((i * Math.PI) / 16)] as const);
function safe(c: Ctx, broken: boolean) {
  shell(c, rim, deep, frost, () => {
    disc(c, -3, -4, 87, steel);
    disc(c, 0, 0, 76, INK);
    disc(c, 0, 0, 71, deep);
    for (let i = 0; i < 16; i++) {
      c.rotate(Math.PI / 8);
      rivets(c, [[0, -83]], 3.6, frost);
      box(c, -4, -70, 8, 14, steel);
    }
    if (broken) {
      poly(c, [[-82, -60], [-54, -58], [-42, -89], [-21, -66], [-6, -75], [30, -47], [69, -73], [45, -32], [81, -9], [39, 39], [11, 90], [-42, 52], [-67, 64], [-54, 14]], 1, INK);
      for (let i = 0; i < 8; i++) {
        c.rotate(Math.PI / 4);
        stroke(c, [[-7, -61], [4, -45], [0, -20]], 4, frost);
      }
    }
    disc(c, 0, 0, 46, steel);
    disc(c, 0, 0, 42, INK);
    eye(c, 0, 0, 30, 35, '#22cfff', frost);
    poly(c, [[0, -24], [8, 0], [0, 30], [-8, 0]], 1, INK);
  });
}
export const frostvault = bossArt(
  0x8fe0ff,
  {
    body: { w: 194, h: 194, draw: (c) => safe(c, false) },
    broken: { w: 194, h: 194, draw: (c) => safe(c, true) },
    cracks: { w: 194, h: 194, draw: (c) => cracks(c, rim, 51, 174, 162) },
    ice: {
      w: 68,
      h: 116,
      draw: (c) => {
        shell(
          c,
          [[-29, 44], [-24, -9], [-16, -1], [-6, -52], [10, -26], [11, 5], [28, -16], [25, 33], [10, 51]],
          '#3071bc',
          frost,
          () => {
            poly(c, [[-6, -52], [-23, 38], [2, 19]], 1, '#e3ffff');
            poly(c, [[-6, -52], [2, 19], [11, 7]], 1, '#74dfff');
            poly(c, [[28, -16], [11, 9], [4, 46]], 1, frost);
            poly(c, [[-24, -9], [-29, 44], [-16, 27]], 1, '#87eaff');
          },
        );
      },
    },
    door: {
      w: 84,
      h: 146,
      draw: (c) => {
        const half = Array.from({ length: 17 }, (_, i) => [66 * Math.sin((i * Math.PI) / 16) - 33, -66 * Math.cos((i * Math.PI) / 16)] as const);
        shell(c, half, steel, frost, () => {
          disc(c, -33, 0, 59, deep);
          disc(c, -33, 0, 54, '#334769');
          for (let i = 0; i < 5; i++) {
            const t = (i - 2) * 0.6;
            stroke(c, [[-33, 0], [65 * Math.cos(t) - 33, 65 * Math.sin(t)]], 9, INK);
            stroke(c, [[-33, -2], [65 * Math.cos(t) - 33, 65 * Math.sin(t) - 2]], 4, frost);
          }
          disc(c, -33, 0, 34, INK);
          disc(c, -33, 0, 29, steel);
          disc(c, -33, 0, 25, deep);
          box(c, -33, -68, 5, 136, deep);
          rivets(c, [[8, 13], [8, -13], [-17, -41], [-17, 41]], 3.5, frost);
        });
      },
    },
    dial: {
      w: 60,
      h: 60,
      draw: (c) => {
        disc(c, 0, 0, 29, INK);
        disc(c, 0, 0, 25, steel);
        disc(c, 0, 0, 21, deep);
        for (let i = 0; i < 12; i++) {
          c.rotate(Math.PI / 6);
          box(c, -1, -24, 2, i % 3 === 0 ? 9 : 5, frost);
        }
        eye(c, 0, 0, 13, 13, '#18bfff', frost);
        disc(c, 0, -3, 5, INK);
        poly(c, [[-2, 0], [-5, 10], [5, 10], [2, 0]], 1, INK);
        poly(c, [[-5, -8], [0, -22], [5, -8]], 1, '#fff');
      },
    },
    bolt: {
      w: 100,
      h: 40,
      draw: (c) => {
        shell(
          c,
          [[-45, -15], [32, -15], [46, 0], [32, 15], [-45, 15]],
          steel,
          frost,
          () => {
            box(c, -46, -11, 89, 6, frost);
            box(c, -46, 6, 90, 9, deep);
            for (const x of [-30, -18, 18]) box(c, x, -18, 5, 36, INK);
          },
        );
      },
    },
  },
  (r, p, a) => {
    const cold = is(p, 'cold-door'),
      roll = is(p, 'tumblers'),
      shoot = is(p, 'ice-bolts'),
      lock = is(p, 'lockdown');
    const gap = (1 - lock) * (3 + 2 * Math.sin(p.t * 2) + p.second * 12 + cold * 24 + p.stun * 19),
      y = -p.strike * 9;
    for (const s of [-1, 1]) {
      r.put(a.ice, s * 64, y + 72, Math.PI - s * 0.14, 0.48, 0.98);
      r.put(a.ice, s * 81, y + 57, Math.PI + s * 0.1, 0.38, 0.78);
    }
    for (let i = 0; i < 9; i++) {
      const t = i * 0.698,
        k = i % 3 === 0 ? 1 : 0.87;
      r.put(a.ice, Math.sin(t) * 92, y - Math.cos(t) * 88, t + 0.18, k, k);
    }
    for (const s of [-1, 1]) {
      const x = s * p.flip;
      r.put(a.bolt, x * (97 + shoot * 14), y + 34, 0, x, 1);
      r.put(a.bolt, x * (84 + lock * 15), y + 10 + s * 48, 0.43 * p.flip, x, 0.8);
    }
    r.put(either(a.body, a.broken, p), 0, y);
    wear(r, a.cracks, 0, y, p);
    for (const s of [-1, 1]) {
      r.put(a.door, s * (34 + gap), y, s * p.second * 0.22, s, 1);
      r.put(a.dial, s * 112, y + 28, s * (p.t * 0.6 + roll * 11), 0.96, 0.96);
      r.light(r.atlas.glow, s * 119, y + 32, roll + shoot, roll + shoot, 0x51dfff, roll + shoot);
      r.light(r.atlas.glow, s * p.flip * 104, y + 10 + s * 50, lock, lock, 0x51dfff, lock);
    }
    r.put(a.dial, 0, y + roll * 26, p.t * 0.4 - roll * 13 - lock * 5, 1.17 - cold * 0.52, 1.17 - cold * 0.52);
    r.light(r.atlas.glow, 0, y + 16, 0.4 + cold + roll, 0.6 + cold + roll, 0x43dfff, 0.3 + cold * 0.7 + roll * 0.7);
  },
);
