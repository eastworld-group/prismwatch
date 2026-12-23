import { both, box, disc, eye, gear, poly, stroke, whole, type Ctx } from '../canvas';
import { either, is, wear } from '../rig';
import { cracks, hazard, INK, rivets, shell, twin } from '../shell';
import { bossArt } from './kit';

const hull = whole([[0, -33], [-97, -47], [-87, 1], [-62, 44], [-34, 49], [0, 61]]);
const sea = '#58fff3', steel = '#b1ced2', rust = '#b24b31';
function ship(c: Ctx, wreck: boolean) {
  shell(c, hull, '#352939', steel, () => {
    both(c, [[0, -32], [-96, -46], [-84, 3], [0, 20]], 1, '#456b79', '#2a4358');
    both(c, [[0, 23], [-86, 6], [-60, 44], [0, 55]], 1, rust, '#732d31');
    both(c, [[0, -25], [-94, -38], [-91, -29], [0, -12]], 1, steel, '#7097a0');
    for (const x of [-72, -62, -55, 42, 58, 62]) box(c, x, -23, 3, 15 + 8 * Math.sin(x), rust);
    for (const x of [-68, -38, 38, 68]) {
      const y = -Math.abs(x) * 0.17;
      disc(c, x, y, 12, '#8d7f66'); disc(c, x, y, 9, INK); eye(c, x, y, 5, 5, sea, '#fff');
    }
    rivets(c, twin([[-80, 3], [-54, 9], [-24, 15], [-85, -39]]), 3, steel);
    if (wreck) {
      poly(c, [[-67, -43], [-18, -28], [46, -45], [31, -17], [56, 12], [21, 9], [4, 40], [-36, 26], [-20, -3]], 1, INK);
      for (let x = -24; x <= 24; x += 12) stroke(c, [[x, -32], [x - 8, -4], [x + 4, 21]], 5, sea);
    }
  });
  for (const [x, y, k] of [[-69, 25, 9], [-59, 20, 6], [-54, 33, 12], [-42, 31, 6], [71, 26, 8], [77, 14, 6], [58, 36, 10], [48, 41, 6]] as const) {
    disc(c, x, y, k + 2, INK); disc(c, x, y, k, '#aa8778'); disc(c, x - 1, y - 2, k * 0.75, '#ffe2b0'); disc(c, x, y - 2, k * 0.46, '#433345');
  }
}
export const dredger = bossArt(0x5ac8d8, {
  hull: { w: 208, h: 134, draw: c => ship(c, false) },
  torn: { w: 208, h: 134, draw: c => ship(c, true) },
  wear: { w: 208, h: 134, draw: c => cracks(c, hull, 133, 162, 77) },
  bridge: {
    w: 154, h: 142, draw: c => {
      for (const x of [-54, 54]) {
        box(c, x - 12, -65, 24, 110, INK); box(c, x - 9, -61, 18, 102, rust);
        box(c, x - 7, -59, 5, 90, '#e0986c'); box(c, x - 12, -51, 24, 9, INK);
      }
      shell(c, whole([[0, -45], [-44, -41], [-37, 7], [-60, 22], [-56, 49], [0, 65]]), '#385364', steel, () => {
        both(c, [[0, -43], [-44, -40], [-41, -30], [0, -32]], 1, steel, '#678693');
        both(c, [[0, -17], [-39, -29], [-32, 0], [0, 9]], 1, INK, INK);
        both(c, [[-5, -10], [-33, -20], [-28, -7], [-5, 2]], 1, sea, sea);
        for (let x = -32; x <= 32; x += 8) box(c, x, 16, 5, 20, INK);
      });
    }
  },
  winch: {
    w: 44, h: 44, draw: c => {
      disc(c, 0, 0, 20, INK); gear(c, 16, 8, rust, '#ffca84', INK);
    }
  },
  chain: {
    w: 22, h: 206, draw: c => {
      for (let i = -90; i <= 90; i += 20) {
        box(c, -4, i - 10, 8, 20, INK); box(c, -2, i - 10, 3, 20, steel);
        c.beginPath(); c.ellipse(0, i, 5, 8, 0, 0, 7);
        c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#80979f'; c.stroke();
      }
    }
  },
  anchor: {
    w: 90, h: 122, draw: c => {
      shell(c, whole([[0, -54], [-8, -43], [-6, -26], [-23, -26], [-23, -17], [-6, -17], [-6, 30], [-23, 18], [-16, 15], [-39, -5], [-34, 27], [-29, 24], [0, 54]]), '#99bac8', steel, () => {
        box(c, -6, -42, 5, 95, steel);
        both(c, [[-39, -5], [-23, 18], [0, 42], [0, 54], [-34, 27]], 1, steel, '#34465a');
      });
      disc(c, 0, -44, 13, INK); disc(c, 0, -44, 10, steel); disc(c, 0, -44, 6, INK);
    }
  },
  bucket: {
    w: 56, h: 44, draw: c => {
      shell(c, [[-23, -14], [15, -17], [23, 3], [10, 17], [-17, 13]], rust, '#ffb572', () => {
        box(c, -24, -13, 44, 10, INK); for (let i = -15; i < 17; i += 10) box(c, i, -17, 5, 8, steel); hazard(c, -22, 2, 44, 7);
      });
    }
  },
  pump: {
    w: 80, h: 76, draw: c => {
      gear(c, 33, 12, '#587380', steel, INK);
      disc(c, 0, 0, 23, INK); eye(c, 0, 0, 17, 17, sea, '#fff');
      for (let x = -10; x <= 10; x += 10) box(c, x - 2, -18, 4, 36, INK);
    }
  },
}, (r, p, a) => {
  const drop = is(p, 'anchor-drop'), pump = is(p, 'bilge'), dig = is(p, 'bucket-chain'), bothSides = is(p, 'scuttle');
  const f = p.flip, y = 3 * Math.sin(p.t * 2) - 10 * p.strike;
  for (let s = -1; s <= 1; s += 2) {
    // Use long strips so lowering the ship costs no extra draws.
    for (let i = 0; i < 4; i++) r.put(a.chain, 76 * s, y - 116 - i * 200);
    r.line(r.atlas.solid, 0, y - 23, s * 126, y - 52, 20, 0x11121f, 1);
    r.line(r.atlas.solid, 0, y - 25, s * 126, y - 54, 11, 0x6c8791, 1);
  }
  for (let s = -1; s <= 1; s += 2) r.put(a.winch, s * 123, y - 53, s * (p.t + dig * 5 + drop * 2));
  const h = 65 - 16 * drop + 32 * p.strike + 6 * Math.sin(p.t * 2), x = -122 * f;
  r.put(a.chain, x, (h - 96 + y) / 2, 0, 0.85, (h + 8 - y) / 200);
  r.put(a.anchor, x, h, Math.sin(p.t * 2) * 0.13 + f * bothSides * 0.4, 1.19, 1.16);
  r.light(r.atlas.glow, x, h + 12, 1, 1, 0x62fff8, drop + bothSides);
  r.put(a.chain, -x, 14, 0, 1, 0.74);
  for (let i = 0; i < 4; i++) {
    const at = -39 + (p.t * 26 + dig * 260 + i * 32) % 128;
    r.put(a.bucket, -x, at, f * (0.15 + bothSides * 0.48), f);
  }
  r.light(r.atlas.glow, -x, p.marks[0]?.y ?? 40, 1, 1, 0xffba45, dig + bothSides);
  r.put(a.bridge, 0, y - 48);
  r.put(either(a.hull, a.torn, p), 0, y + 7); wear(r, a.wear, 0, y + 7, p);
  r.put(a.pump, 0, y + 59 - pump * 8, p.t * 0.5 + pump * 7, 1 + pump * 0.24, 1 + pump * 0.24);
  r.light(r.atlas.glow, 0, y + 61, 1.2, 1.2, 0x47fff6, 0.2 + pump * 0.8);
});
