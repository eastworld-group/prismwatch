import { both, box, disc, eye, gear, poly, stroke, whole, type Ctx } from '../canvas';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { either, is, wear } from '../rig';
import { bossArt } from './kit';

const gold = '#e9ab4d',
  ivory = '#fff0c7',
  bronze = '#855125',
  iron = '#414354',
  fire = '#ff8025';
const mask = whole([
  [0, -88],
  [-27, -75],
  [-53, -72],
  [-70, -46],
  [-65, -5],
  [-75, 9],
  [-53, 56],
  [-32, 76],
  [0, 88],
]);
function face(c: Ctx, broken: boolean) {
  shell(c, mask, '#191622', gold, () => {
    // Basalt temples and the stepped gold ridges of the brow.
    both(c, [[0, -88], [-27, -75], [-54, -72], [-70, -46], [-61, -23], [0, -5]], 1, '#68616a', '#373445');
    both(c, [[-24, -74], [-54, -72], [-70, -46], [-60, -37], [-50, -62]], 1, ivory, bronze);
    both(c, [[0, -14], [-69, -46], [-65, -28], [-16, -3], [0, -6]], 1, gold, bronze);
    both(c, [[0, -14], [-69, -46], [-64, -39], [0, -9]], 1, ivory, gold);
    both(c, [[-61, -23], [-11, 1], [-24, 21], [-60, 8]], 1, INK, INK);
    both(c, [[-58, -17], [-16, 3], [-29, 11], [-49, 5]], 1, fire, fire);
    both(c, [[-50, -10], [-20, 4], [-31, 7], [-43, 3]], 1, ivory, ivory);
    both(c, [[0, -87], [-20, -64], [-11, -9], [0, 6]], 1, gold, bronze);
    both(c, [[0, -83], [-7, -61], [0, -21]], 1, ivory, '#ffcf71');
    // A second set of small watching eyes.
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = s * (24 + i * 11),
          y = -40 - i * 5;
        disc(c, x, y, 5, INK);
        eye(c, x, y, 3, 3, fire, ivory);
      }
    both(c, [[-66, -5], [-73, 10], [-53, 55], [-29, 73], [-34, 34], [-55, 12]], 1, '#999094', iron);
    both(c, [[-73, 9], [-54, 17], [-37, 37], [-39, 57]], 1, gold, bronze);
    both(c, [[0, -6], [-10, 4], [-16, 27], [0, 34]], 1, '#e4bb7d', '#885c3d');
    both(c, [[-63, 1], [-48, 10], [-24, 14], [-37, 24]], 1, ivory, bronze);
    rivets(c, twin([[-60, 20], [-49, 36], [-44, -61]]), 3, ivory);
    if (broken) {
      poly(c, [[-70, -48], [-24, -70], [-33, -43], [-2, -25], [-23, -5], [-10, 25], [-42, 16], [-63, 29], [-52, -6]], 1, INK);
      c.save();
      c.translate(-38, -15);
      gear(c, 30, 10, bronze, INK, gold);
      c.restore();
      eye(c, -38, -15, 14, 14, fire, ivory);
      stroke(c, [[-27, -70], [-33, -43], [-2, -25], [-23, -5], [-10, 25]], 3, ivory);
    }
  });
}
function jaw(c: Ctx) {
  shell(
    c,
    whole([[0, -18], [-29, -29], [-34, -11], [-27, 20], [0, 34]]),
    iron,
    gold,
    () => {
      both(c, [[0, 21], [-33, 5], [-27, 20], [0, 34]], 1, gold, bronze);
      for (let i = -2; i <= 2; i++) {
        const h = Math.abs(i) * 4;
        box(c, i * 11 - 4, -20 - h, 8, 34 - h, INK);
        box(c, i * 11 - 1.5, -16 - h, 3, 24 - h, fire);
      }
      poly(c, whole([[0, 17], [-6, 22], [0, 30]]), 1, ivory);
    },
  );
}
function calendar(c: Ctx) {
  for (let i = 0; i < 36; i++) {
    const high = i % 3 === 0;
    shell(
      c,
      whole([[0, high ? -116 : -102], [-7, -98], [-6, -68], [0, -61]]),
      bronze,
      gold,
      () => {
        both(c, [[0, -115], [-6, -97], [-5, -80], [0, -89]], 1, ivory, gold);
        box(c, -6, -82, 12, 10, INK);
        if (high) eye(c, 0, -78, 3, 3, fire, ivory);
      },
    );
    c.rotate(Math.PI / 18);
  }
}
function palm(c: Ctx) {
  shell(
    c,
    whole([[0, -42], [-28, -37], [-37, -14], [-34, 27], [-23, 37], [0, 41]]),
    '#272735',
    '#bcc3cd',
    () => {
      both(c, [[0, -40], [-29, -37], [-37, -14], [-26, 2], [0, -9]], 1, '#9f9ea5', '#606174');
      both(c, [[-36, -12], [-23, 2], [-21, 37], [-36, 29]], 1, iron, '#64606b');
      box(c, -31, -31, 62, 6, gold);
      for (let x = -21; x <= 21; x += 14) box(c, x - 2, -37, 4, 11, INK);
      rivets(c, twin([[-27, -15], [-28, 19]]), 3, ivory);
      disc(c, 0, 2, 22, INK);
      disc(c, 0, 2, 18, bronze);
      disc(c, 0, 2, 14, INK);
      poly(c, whole([[0, -12], [-10, 2], [0, 16]]), 1, gold);
      eye(c, 0, 2, 5, 7, fire, ivory);
    },
  );
}
function finger(c: Ctx) {
  shell(
    c,
    whole([[0, -25], [-8, -22], [-9, -4], [-7, 16], [0, 25]]),
    iron,
    '#b2acac',
    () => {
      box(c, -8, -22, 9, 37, '#888895');
      box(c, -9, -9, 18, 4, INK);
      box(c, -9, 4, 18, 4, INK);
      box(c, -9, -16, 18, 4, gold);
      rivets(c, [[0, -1]], 2.5, ivory);
      poly(c, [[-7, 13], [5, 14], [0, 25]], 1, ivory);
    },
  );
}
function mantle(c: Ctx) {
  shell(
    c,
    [[0, -45], [47, -36], [65, -8], [53, 31], [33, 50], [-54, 25], [-64, -14]],
    '#302b38',
    gold,
    () => {
      poly(c, [[-63, -14], [0, -45], [47, -36], [63, -10], [-26, -3]], 1, '#766459');
      for (let x = -43; x < 54; x += 18)
        stroke(c, [[x, -41], [x + 14, -6], [x - 6, 45]], 6, bronze);
      stroke(c, [[-64, -14], [12, -23], [63, -10]], 5, ivory);
      // Inlaid copies of the face's downturned eyes on the shoulder yoke.
      poly(c, [[-8, -16], [20, -5], [46, -11], [36, 6], [19, 14], [-3, 2]], 1, INK);
      poly(c, [[0, -9], [15, -3], [16, 4], [7, 0]], 1, gold);
      poly(c, [[24, -3], [39, -7], [34, 1], [22, 5]], 1, gold);
      rivets(c, [[3, -12], [27, -9], [49, -4]], 4, gold);
    },
  );
}
export const firstMachine = bossArt(
  0xffe9b0,
  {
    mask: { w: 162, h: 188, draw: (c) => face(c, false) },
    ruin: { w: 162, h: 188, draw: (c) => face(c, true) },
    scars: { w: 162, h: 188, draw: (c) => cracks(c, mask, 56, 134, 152) },
    wheel: { w: 244, h: 244, draw: calendar },
    jaw: { w: 78, h: 78, draw: jaw },
    palm: { w: 86, h: 94, draw: palm },
    finger: { w: 26, h: 58, draw: finger },
    shoulder: { w: 142, h: 112, draw: mantle },
    seal: {
      w: 58,
      h: 58,
      draw: (c) => {
        gear(c, 26, 12, gold, INK, fire);
        eye(c, 0, 0, 9, 9, fire, ivory);
      },
    },
  },
  (r, p, a) => {
    const plan = is(p, 'blueprint'),
      slam = is(p, 'hands-of-iron'),
      line = is(p, 'assembly-line'),
      dawn = is(p, 'day-one'),
      end = is(p, 'last-order');
    const bob = Math.sin(p.t * 1.6),
      hit = p.strike * p.strike,
      y = bob * 3 - 8 * end + hit * 8;
    const turn = (p.t * Math.PI) / 36 + dawn * 2 + end * 4;
    // The twelve long teeth count down one revolution at a time.
    r.put(a.wheel, 0, -6, turn, 1 + p.second * 0.07, 1 + p.second * 0.07);
    for (let i = 0; i < 12; i++) {
      const a0 = turn + (i * Math.PI) / 6,
        distance = 105 * (1 + p.second * 0.07);
      const lit = (i + Math.floor(p.t)) % 12 === 0;
      r.light(r.atlas.glow, Math.sin(a0) * distance, -6 - Math.cos(a0) * distance, 0.48, 0.48, 0xffb542, lit ? 0.95 : 0.13 + end * 0.5);
    }
    for (const s of [-1, 1]) r.put(a.shoulder, s * 85, -19 - slam * 12, s * (0.2 + bob * 0.04), s);
    r.put(either(a.mask, a.ruin, p), 0, y);
    wear(r, a.scars, 0, y, p);
    r.put(a.seal, 0, y + 38, turn * 2, 0.75 + end * 0.5, 0.75 + end * 0.5);
    r.put(a.jaw, 0, y + 51 + end * 26 + dawn * 10 + plan * 6 + bob * 2);
    r.light(r.atlas.glow, 0, y + 50, 1 + end, 1 + end, 0xff8d25, 0.16 + end * 0.84);
    for (const s of [-1, 1]) {
      const beat = Math.sin(p.t * 2 + s),
        active = dawn * Math.max(0, 1 - Math.abs(dawn * 3 - 1.5 - s * p.flip) * 2);
      const x = s * (119 + plan * 31 + slam * 42 + active * 34 + line * 25 - end * 27);
      const h = 26 + beat * 5 + slam * 20 + hit * 31 - line * 43 - active * 16 + end * 39;
      r.put(a.seal, x, h - 33, s * turn * 2, 1.13, 1.13);
      r.put(a.palm, x, h, 0, s);
      for (let i = 0; i < 4; i++) {
        const spread = i - 1.5,
          curl = slam * 0.55 + hit * 0.32,
          k = 1.24 - Math.abs(spread) * 0.24 - curl * 0.65;
        r.put(a.finger, x + s * spread * (18 + plan * 3), h + 28 + k * 12, spread * -0.21 * s + beat * 0.09, 1, k);
      }
      r.put(a.finger, x - s * 36, h + 15, s * 0.57, 1.32, 1.1);
      const power = plan + slam + active + end;
      r.light(r.atlas.glow, x, h, 0.6 + power, 0.6 + power, 0xff922d, 0.33 + power * 0.65);
      r.light(r.atlas.glow, s * 37, y, 1, 0.43, 0xff701c, 0.32 + p.second * 0.22);
      if (plan || end) r.line(r.atlas.soft, x, h, 0, y + 49, 7, 0xffdc84, 0.7 * (plan + end), true);
    }
    if (line) {
      const x = p.marks[0]?.x ?? 0;
      r.line(r.atlas.soft, -150, -20, 150, -20, 10, 0xffdb72, line, true);
      r.put(a.seal, x, -20, p.t * 3);
    }
    if (end) {
      for (let i = 0; i < 12; i++) {
        const angle = turn + (i * Math.PI) / 6;
        r.line(r.atlas.soft, Math.sin(angle) * 111, -6 - Math.cos(angle) * 111, 0, y + 46, 5, 0xffca68, end * 0.7, true);
      }
    }
    if (end) r.light(r.atlas.flare, 0, y + 51, end * 2, end * 2, 0xffedab, end, p.t * 2);
  },
);
