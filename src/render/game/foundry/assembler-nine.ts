import { both, box, disc, eye, gear, poly, stroke, whole, type Ctx } from '../canvas';
import { cracks, hazard, INK, rivets, shell, twin } from '../shell';
import { either, is, wear } from '../rig';
import { bossArt } from './kit';

const frame = whole([
  [0, -82],
  [-43, -82],
  [-48, -65],
  [-74, -56],
  [-82, -24],
  [-72, 55],
  [-49, 76],
  [0, 76],
]);
const gold = '#ffc341',
  pale = '#fff0ac',
  iron = '#394054';
function bay(c: Ctx, torn: boolean) {
  shell(c, frame, iron, pale, () => {
    both(c, [[0, -82], [-44, -82], [-47, -60], [-76, -51], [-52, -21], [0, -12]], 1, gold, '#bd681b');
    hazard(c, -44, -77, 88, 10);
    both(c, [[-76, -45], [-52, -24], [-49, 58], [-70, 62]], 1, '#929dad', '#646980');
    for (let y = -20; y < 53; y += 13) for (const s of [-1, 1]) box(c, s * 62 - 7, y, 14, 6, INK);
    poly(c, whole([[0, -22], [-40, -22], [-52, -8], [-52, 52], [-34, 69], [0, 69]]), 1, INK);
    for (let y = -5; y < 65; y += 12) box(c, -44, y, 88, 3, '#664324');
    rivets(c, twin([[-36, -58], [-63, -46], [-64, 51], [-46, 65]]), 3, pale);
    if (torn) {
      poly(c, [[-75, -68], [-14, -71], [-32, -48], [-12, -34], [-64, -25], [-55, -46]], 1, INK);
      c.save();
      c.translate(-49, -49);
      gear(c, 18, 9, '#9c6635', INK, gold);
      c.restore();
      stroke(c, [[-65, -52], [-36, -55], [-48, -39], [-26, -29]], 4, '#ff7043');
    }
  });
  poly(c, whole([[0, -55], [-40, -61], [-30, -32], [0, -28]]), 1, INK);
  both(c, [[0, -55], [-40, -61], [-36, -55], [0, -48]], 1, pale, gold);
  eye(c, 0, -40, 22, 5, gold, '#fff');
}
function torch(c: Ctx) {
  shell(
    c,
    whole([[0, -31], [-12, -26], [-13, 4], [-7, 11], [-4, 28], [0, 31]]),
    iron,
    '#bccce1',
    () => {
      box(c, -12, -25, 24, 24, gold);
      box(c, 3, -25, 9, 24, '#b36516');
      hazard(c, -13, -12, 26, 8);
      box(c, -6, 11, 12, 12, '#d18b58');
      box(c, -4, 12, 3, 12, pale);
    },
  );
  eye(c, 0, 29, 4, 4, '#6defff', '#fff');
}
function link(c: Ctx) {
  shell(
    c,
    [[-37, -7], [28, -12], [38, 0], [28, 12], [-37, 7]],
    '#94451e',
    gold,
    () => {
      box(c, -37, -10, 74, 9, gold);
      box(c, -24, 0, 44, 4, INK);
    },
  );
  disc(c, 29, 0, 12, INK);
  disc(c, 29, 0, 9, '#838ea4');
  rivets(c, [[29, 0]], 5, pale);
}
function unit(c: Ctx) {
  shell(
    c,
    whole([[0, 6], [-28, 5], [-37, 14], [-36, 29], [-24, 29], [-20, 23], [0, 29]]),
    iron,
    '#94a1ba',
    () => {
      box(c, -36, 8, 72, 9, gold);
      hazard(c, -36, 19, 72, 6);
    },
  );
  shell(
    c,
    whole([[0, -23], [-16, -21], [-23, -9], [-21, 13], [-11, 21], [0, 21]]),
    iron,
    '#c6d5ea',
    () => {
      both(c, [[0, -23], [-16, -21], [-22, -9], [0, -6]], 1, '#c5cbdb', '#818da5');
      box(c, -21, -6, 42, 14, INK);
      eye(c, 0, 1, 12, 4, '#ff4726', pale);
      for (let x = -8; x <= 8; x += 8) box(c, x - 2, 11, 4, 8, INK);
    },
  );
}
export const assemblerNine = bossArt(
  0xffc84a,
  {
    bay: { w: 174, h: 174, draw: (c) => bay(c, false) },
    wreck: { w: 174, h: 174, draw: (c) => bay(c, true) },
    scars: { w: 174, h: 174, draw: (c) => cracks(c, frame, 94, 158, 142) },
    arm: { w: 90, h: 34, draw: link },
    torch: { w: 42, h: 78, draw: torch },
    robot: { w: 86, h: 72, draw: unit },
    shutter: {
      w: 102,
      h: 46,
      draw: (c) => {
        shell(
          c,
          whole([[0, -17], [-44, -17], [-44, 5], [-34, 16], [0, 16]]),
          iron,
          '#adbbce',
          () => {
            box(c, -44, -15, 88, 8, '#747e94');
            hazard(c, -44, -2, 88, 10);
          },
        );
      },
    },
  },
  (r, p, a) => {
    const shift = is(p, 'night-shift'),
      hot = is(p, 'hot-rivets'),
      check = is(p, 'quality-check'),
      extra = is(p, 'overtime');
    const lift = shift * 17 + extra * 10 + p.second * 5,
      bob = Math.sin(p.t * 3);
    r.put(either(a.bay, a.wreck, p), 0, 0);
    wear(r, a.scars, 0, 0, p);
    r.put(a.robot, 0, 19 + 5 * bob + lift * 0.8 + 16 * p.strike, 0, 1 + check * 0.45, 1 + check * 0.45);
    r.put(a.shutter, 0, -6 - lift - bob * 3);
    r.light(r.atlas.glow, 0, 24, 0.7 + check, 1, 0xffaf39, 0.23 + check * 0.7);
    for (let i = 0; i < 4; i++) {
      const s = (i % 2 ? 1 : -1) * p.flip,
        upper = i < 2,
        wave = Math.sin(p.t * 2.6 + i * 2);
      const x = s * (upper ? 102 + wave * 8 : 115 + hot * 20 + extra * 9 + shift * 9);
      const y = upper ? -55 + wave * 8 + check * 35 : 19 + wave * 5 - hot * 21 + 14 * p.strike;
      const elbow = s * (upper ? 128 : 101),
        top = upper ? -69 : -24;
      const dx = elbow - s * 51,
        dy = top - (upper ? -45 : 5);
      r.put(a.arm, elbow - dx * 0.45, top - dy * 0.45, Math.atan2(dy, dx), Math.hypot(dx, dy) / 64);
      r.line(r.atlas.solid, elbow, top, x, y, 14, 0x10121d, 1);
      r.line(r.atlas.solid, elbow, top, x, y, 8, 0xacbace, 1);
      const angle = s * (upper ? 1.04 + wave * 0.24 : 0.16 + wave * 0.17 - hot * 0.2);
      r.put(a.torch, x, y, angle);
      const tx = x - 29 * Math.sin(angle),
        ty = y + 29 * Math.cos(angle);
      const heat = upper ? check : hot + shift + extra;
      r.light(r.atlas.flare, tx, ty, 0.48 + heat, 0.48 + heat, 0x86eeff, 0.74 + wave * 0.22, p.t * 6);
      if (!upper) {
        r.light(r.atlas.glow, tx, ty, 0.5 + heat * 0.35, 0.6, 0x69ddff, 0.7);
        for (let j = -1; j <= 1; j++) {
          const u = (p.t * 4 + i * 0.37 + j * 0.26) % 1;
          r.line(r.atlas.solid, tx + j * u * 17, ty + u * 24, tx + j * (u + 0.21) * 17, ty + u * 24 + 6, 2, 0xffdf81, 1 - u, true);
        }
      }
      if (upper || heat > 0)
        r.line(
          r.atlas.soft,
          tx,
          ty,
          upper ? s * (check ? 15 : 49) : x + wave * 11,
          upper ? -26 + wave * 12 + check * 42 : ty + 12 + heat * 18,
          4,
          0x94efff,
          0.7,
          true,
        );
    }
  },
);
