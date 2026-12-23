import { both, box, disc, eye, gear, poly, radial, stroke, whole, type Ctx } from '../canvas';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { either, is, wear } from '../rig';
import { bossArt } from './kit';

const white = '#f8ffff', blue = '#92b0c9', shadow = '#405671', ice = '#60efff';
const cab = whole([[0, -66], [-69, -59], [-91, -43], [-81, -34], [-81, 24], [-98, 31], [-98, 51], [-79, 62], [0, 62]]);
function armour(c: Ctx, broken: boolean) {
  shell(c, cab, shadow, white, () => {
    both(c, [[0, -66], [-70, -58], [-90, -44], [-80, -35], [0, -39]], 1, white, blue);
    both(c, [[0, -35], [-79, -32], [-80, 26], [0, 30]], 1, '#dcecf7', blue);
    both(c, [[-34, -26], [-72, -24], [-72, 2], [-42, 10]], 1, INK, INK);
    both(c, [[-42, -23], [-68, -21], [-68, -6], [-49, 0]], 1, ice, '#008eaa');
    for (const s of [-1, 1]) box(c, s * 60 - 2, -26, 4, 29, INK);
    poly(c, [[-63, -49], [-30, -58], [-38, -49], [-51, -45]], 1, blue);
    box(c, -100, 33, 200, 13, white); box(c, -100, 48, 200, 10, blue);
    rivets(c, twin([[-75, 17], [-62, 17], [-66, -46], [-43, -48]]), 3, shadow);
    if (broken) {
      both(c, [[-32, -46], [-60, -62], [-50, -32], [-85, -16], [-60, -10], [-81, 25], [-31, 0]], 1, INK, INK);
      for (const x of [-62, 62]) for (let i = 0; i < 3; i++) stroke(c, [[x - 8, -17 + i * 10], [x + 9, -23 + i * 10]], 5, ice);
    }
  });
}

export const whiteEngine = bossArt(0xdff4ff, {
  cab: { w: 206, h: 142, draw: c => armour(c, false) },
  wreck: { w: 206, h: 142, draw: c => armour(c, true) },
  scars: { w: 206, h: 142, draw: c => cracks(c, cab, 712, 196, 120) },
  door: {
    w: 120, h: 120, draw: c => {
      disc(c, 0, 0, 57, INK);
      radial(c, 53, [[0, shadow], [0.74, INK], [0.76, blue], [0.9, white], [1, blue]]);
      for (let i = 0; i < 12; i++) {
        c.save(); c.rotate(i * Math.PI / 6); rivets(c, [[0, 46]], 2.8, shadow); c.restore();
      }
      for (const s of [-1, 1]) {
        box(c, s * 33 - 7, -6, 14, 12, blue);
        rivets(c, [[s * 34, 0]], 3, white);
      }
      both(c, [[-30, -21], [-21, -29], [-12, -29], [-26, -17]], 1, white, blue);
    }
  },
  lock: {
    w: 62, h: 62, draw: c => {
      gear(c, 27, 8, shadow, white, INK);
      eye(c, 0, 0, 11, 11, ice, white);
    }
  },
  stack: {
    w: 70, h: 90, draw: c => {
      shell(c, whole([[0, -40], [-30, -40], [-29, -24], [-15, -10], [-15, 24], [-25, 39], [0, 39]]), shadow, white, () => {
        box(c, -32, -40, 64, 10, white); box(c, -11, -29, 12, 65, blue);
        box(c, -17, 9, 34, 7, INK); box(c, -17, 17, 34, 6, white);
      });
    }
  },
  plough: {
    w: 202, h: 76, draw: c => {
      shell(c, whole([[0, -24], [-75, -32], [-96, 10], [0, 33]]), INK, blue, () => {
        both(c, [[0, -25], [-76, -33], [-80, -24], [0, -14]], 1, white, blue);
        for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
          stroke(c, [[s * i * 12, -18 - i], [s * i * 15, 30 - i * 3]], 7, s < 0 ? white : blue);
        }
        both(c, [[0, 20], [-96, 1], [-96, 11], [0, 34]], 1, '#cbdfee', shadow);
      });
    }
  },
  buffer: {
    w: 50, h: 50, draw: c => {
      disc(c, 0, 0, 23, INK); disc(c, -1, -1, 19, white); disc(c, 0, 0, 15, shadow);
      disc(c, 0, 1, 11, INK); eye(c, 0, 1, 6, 5, ice, white);
    }
  },
  puff: {
    w: 90, h: 76, draw: c => {
      disc(c, 0, 0, 31, '#a7dcff70'); disc(c, -19, 5, 21, '#e4faff95');
      disc(c, 21, 8, 19, '#d7efff88'); disc(c, 0, -13, 21, '#ffffffaa');
    }
  },
}, (r, p, b) => {
  const plough = is(p, 'cowcatcher'), cold = is(p, 'cold-steam'), link = is(p, 'couplings'), full = is(p, 'full-steam');
  const y = 3 * Math.sin(p.t * 7) + p.strike * 14 - full * 8, a = r.atlas;
  for (let i = 0; i < 4; i++) {
    const t = (p.t * 1.4 + i / 4) % 1, k = (0.24 + 0.65 * t) * (1 + full * 0.45);
    r.put(b.puff, Math.sin(i * 5 + p.t) * t * 29, y - 96 - t * 29, 0, k, k);
  }
  r.put(b.stack, 0, y - 70, 0, 1.2, 1);
  for (const s of [-1, 1]) {
    r.hang(s * 63, y - 41, 0, 0x223248, 0xe4faff);
    r.put(b.stack, s * 92, y + 5, -s * 1.57, 0.64, 0.9);
    for (let i = 0; i < 3; i++) {
      const t = (p.t * 2 + i / 3) % 1, k = (0.42 + cold * 0.48 + full * 0.39) * (1 - t * 0.6);
      r.put(b.puff, s * (118 + t * 35), y + 5 - t * 29, 0, k, k);
    }
    r.light(a.glow, s * 124, y + 4, 1, 1, 0x71eaff, cold + full);
  }
  r.put(either(b.cab, b.wreck, p), 0, y); wear(r, b.scars, 0, y, p);
  r.put(b.plough, 0, y + 78 + plough * 14, 0, 1 + plough * 0.12, 1);
  r.put(b.door, 0, y + 3);
  r.put(b.lock, 0, y + 3, p.t + p.second * Math.sin(p.t * 3) + full * 5);
  if (p.second > 0.5) {
    wear(r, b.scars, 0, y + 3, p, 0.45, 0.48, 0.56);
    r.light(a.glow, 0, y + 3, 1.1, 1.1, 0xff5a2a, 0.55);
  }
  for (const s of [-1, 1]) {
    const x = s * (81 + full * 42 + link * 38);
    r.line(a.solid, s * 70, y + 48, x, y + 48, 18, 0x273249, 1);
    r.put(b.buffer, x, y + 48);
  }
  if (link) r.put(b.buffer, p.marks[0]?.x ?? 0, y + 61, 0, 0.8, 0.8);
  r.light(a.glow, 0, y + 3, 1, 1, 0x65faff, 0.25 + full * 0.75);
  r.light(a.glow, 0, y + 85, 2, 0.8, 0xa5edff, plough);
});
