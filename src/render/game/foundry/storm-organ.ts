import { both, box, disc, eye, poly, stroke, whole, type Ctx } from '../canvas';
import { either, is, wear } from '../rig';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { bossArt } from './kit';

const silver = '#ece2ff',
  plum = '#302042',
  lilac = '#ae81ff';
const chest = whole([[0, -47], [-29, -18], [-94, -2], [-102, 34], [-78, 59], [-38, 63], [0, 83]]);
function consoleCase(c: Ctx, broken: boolean) {
  shell(c, chest, plum, lilac, () => {
    both(c, [[0, -48], [-30, -17], [-94, -2], [-98, 17], [-38, 5], [0, -20]], 1, '#9875c0', '#694890');
    both(c, [[-99, 28], [-67, 46], [0, 58], [0, 80], [-79, 62]], 1, '#7855a1', '#53346c');
    for (const x of [-84, -72, -60, 60, 72, 84]) box(c, x - 3, 10, 6, 26, INK);
    rivets(
      c,
      twin([[-82, 2], [-55, -4], [-68, 51], [-28, 60]]),
      3,
      silver,
    );
    if (broken) {
      const hole = whole([[0, -40], [-23, -14], [-63, -5], [-45, 14], [-80, 31], [-32, 43], [-21, 68], [0, 60]]);
      poly(c, hole, 1, INK);
      poly(c, hole, 0.83, lilac);
      for (let x = -44; x <= 44; x += 11)
        stroke(c, [[x, -9], [x + 6, 15], [x - 2, 42]], 5, plum);
    }
  });
}
export const stormOrgan = bossArt(
  0xc9a0ff,
  {
    body: { w: 216, h: 176, draw: (c) => consoleCase(c, false) },
    ruined: { w: 216, h: 176, draw: (c) => consoleCase(c, true) },
    damage: { w: 216, h: 176, draw: (c) => cracks(c, chest, 78, 179, 87) },
    pipe: {
      w: 36,
      h: 152,
      draw: (c) => {
        shell(
          c,
          [[-13, -59], [13, -71], [13, 54], [6, 71], [-6, 71], [-13, 54]],
          '#675a85',
          silver,
          () => {
            box(c, -10, -70, 12, 136, '#b3a3cf');
            box(c, -8, -70, 4, 134, silver);
            box(c, 7, -70, 4, 135, plum);
            poly(c, [[-14, -58], [14, -71], [14, -57], [-14, -48]], 1, INK);
            for (const y of [-43, 35, 50]) {
              box(c, -14, y, 28, 6, plum);
              box(c, -14, y, 28, 2, '#ffe1a3');
            }
            poly(c, [[-10, 27], [0, 10], [10, 27]], 1, INK);
            box(c, -9, 27, 18, 6, lilac);
          },
        );
      },
    },
    coil: {
      w: 60,
      h: 108,
      draw: (c) => {
        box(c, -15, -27, 30, 74, INK);
        box(c, -9, -27, 18, 74, lilac);
        for (let y = -13; y <= 41; y += 11) {
          box(c, -21, y, 42, 8, INK);
          box(c, -19, y, 38, 4, '#d69361');
          box(c, -15, y, 14, 2, '#ffe1a3');
        }
        disc(c, 0, -29, 23, INK);
        disc(c, 0, -29, 19, '#7858ab');
        eye(c, 0, -29, 14, 14, lilac, silver);
        disc(c, -6, -36, 5, '#fff');
      },
    },
    mask: {
      w: 90,
      h: 94,
      draw: (c) => {
        shell(
          c,
          whole([[0, -41], [-18, -17], [-40, -26], [-32, 6], [-18, 17], [-13, 31], [0, 41]]),
          plum,
          silver,
          () => {
            both(c, [[0, -41], [-23, -12], [0, 2]], 1, '#dec8ff', '#976acf');
            both(c, [[-40, -26], [-6, -1], [-8, 9], [-30, 5]], 1, INK, INK);
            both(c, [[-32, -15], [-10, 0], [-11, 5], [-25, 0]], 1, silver, silver);
            for (const x of [-10, 0, 10]) box(c, x - 2, 14, 4, 23, silver);
          },
        );
      },
    },
    key: {
      w: 18,
      h: 40,
      draw: (c) => {
        box(c, -7, -19, 14, 38, INK);
        box(c, -6, -17, 12, 32, '#9583bd');
        box(c, -6, -17, 12, 27, silver);
      },
    },
    sharp: {
      w: 10,
      h: 24,
      draw: (c) => {
        box(c, -4, -11, 8, 22, INK);
        box(c, -3, -10, 3, 15, plum);
      },
    },
  },
  (r, p, a) => {
    const low = is(p, 'low-pipes'),
      high = is(p, 'high-pipes'),
      chord = is(p, 'chord'),
      run = is(p, 'crescendo');
    const beat = p.t * (3 + 4 * p.second) + p.wind * 8,
      y = p.strike * 11;
    for (let i = -4; i <= 4; i++) {
      const torn = p.second && (i === -2 || i === 1 || i === 4);
      const k = torn ? 0.42 : 1.17 - Math.abs(i) * 0.16,
        wave = Math.sin(beat + i * 1.5);
      r.put(a.pipe, i * 22, y + 24 - 63 * k + wave * 4 - chord * 13, torn ? i * 0.08 : 0, 0.84, k);
    }
    for (const s of [-1, 1]) {
      const x = s * 115 * p.flip,
        charge = (s < 0 ? low : high) + chord + (run && p.marks[s + 1]?.open ? 1 : 0);
      const cy = y + (s < 0 ? 36 : -19 + (chord + run) * 50) + Math.sin(beat + s) * 4 - charge * 8;
      r.line(r.atlas.solid, 0, y + 22, x, cy + 24, 22, 0x271737, 1);
      r.line(r.atlas.solid, 0, y + 18, x, cy + 20, 6, 0xb998dc, 1);
      r.put(a.pipe, x * 1.08, cy + 5, 0, 0.97, s < 0 ? 0.67 : 1.13);
      r.put(a.coil, x, cy, 0, 1, 1);
      if (charge) r.light(r.atlas.flare, x, cy + 18, charge, charge, 0xefcbff, charge, p.t * 4);
      r.light(r.atlas.glow, x, cy - 29, 0.6 + charge, 0.6 + charge, 0xbb70ff, 0.35 + 0.65 * charge);
      let px = x,
        py = cy - 29;
      for (let i = 1; i <= 5; i++) {
        const tx = x * (1 - i / 5),
          ty = cy - 29 + ((y - cy) * i) / 5 + Math.sin(p.t * 38 + i * 5) * 12;
        r.line(r.atlas.soft, px, py, tx, ty, 4 + charge * 7, 0xb772ff, 0.48 + charge * 0.52, true);
        px = tx;
        py = ty;
      }
    }
    r.put(either(a.body, a.ruined, p), 0, y);
    wear(r, a.damage, 0, y, p);
    for (let i = -5; i <= 5; i++) {
      const press = Math.max(0, Math.sin(beat + i * 2));
      r.put(a.key, i * 13, y + 39 - i * i * 0.38 + press * (4 + chord * 9), -i * 0.055, 1, 1, press > 0.85 ? 0xd496ff : 0xffffff);
    }
    for (let i = -5; i < 5; i++) {
      if (i === -3 || i === 0 || i === 4) continue;
      const n = i + 0.5;
      r.put(a.sharp, n * 13, y + 30 - n * n * 0.38, -n * 0.055);
    }
    r.put(a.mask, 0, y - 9 + Math.sin(beat) * 3 - p.second * 14, p.second * 0.16, 1, 1);
    r.light(r.atlas.glow, 0, y + 30, 1.4, 0.8, 0xab64ff, chord + run);
  },
);
