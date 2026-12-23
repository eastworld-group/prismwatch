import { both, box, disc, eye, poly, stroke, whole, type Ctx } from '../canvas';
import { either, is, wear } from '../rig';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { bossArt } from './kit';

const gold = '#ffc643',
  light = '#fff1ae',
  iron = '#46516d',
  pale = '#9eaac4';
const helm = whole([[0, -76], [-46, -60], [-64, -26], [-70, 18], [-62, 76], [-39, 89], [-39, 33], [0, 14]]);
function helmet(c: Ctx, split: boolean) {
  shell(c, helm, '#222538', pale, () => {
    both(c, [[0, -76], [-60, -55], [-63, -24], [0, -5]], 1, pale, iron);
    both(c, [[0, -6], [-64, -28], [-58, 0], [0, 19]], 1, INK, INK);
    both(c, [[-52, -16], [-11, -3], [-14, 6], [-40, -2]], 1, gold, gold);
    both(c, [[-44, -12], [-16, -3], [-18, 1]], 1, light, light);
    both(c, [[0, 14], [-62, -5], [-59, 64], [-38, 81], [-36, 31]], 1, iron, '#333a56');
    both(c, [[-64, -4], [-57, 2], [-52, 64], [-39, 75], [-39, 85], [-62, 74]], 1, gold, '#ad6722');
    both(c, [[0, -49], [-11, -31], [-8, 9], [0, 24]], 1, light, '#ac7023');
    rivets(
      c,
      twin([[-51, 14], [-49, 34], [-47, 55], [-45, -31]]),
      3,
      light,
    );
    if (split) {
      const torn = whole([[0, -55], [-18, -29], [-48, -39], [-34, -12], [-58, 10], [-36, 10], [-40, 32], [0, 19]]);
      poly(c, torn, 1, INK);
      poly(c, torn, 0.82, '#b75717');
      eye(c, 0, -8, 27, 17, gold, light);
      poly(c, [[0, -23], [6, -9], [0, 7], [-6, -9]], 1, INK);
    }
  });
}
export const ironRegent = bossArt(
  0xffd45a,
  {
    helm: { w: 154, h: 190, draw: (c) => helmet(c, false) },
    exposed: { w: 154, h: 190, draw: (c) => helmet(c, true) },
    wear: { w: 154, h: 190, draw: (c) => cracks(c, helm, 84, 125, 138) },
    crown: {
      w: 140,
      h: 94,
      draw: (c) => {
        shell(
          c,
          whole([[0, -42], [-16, -5], [-31, -31], [-36, 1], [-64, -23], [-51, 27], [0, 39]]),
          '#89501e',
          light,
          () => {
            both(c, [[0, -42], [-16, -5], [-31, -31], [-36, 1], [-64, -23], [-53, 12], [0, 21]], 1, light, gold);
            both(c, [[0, -42], [-10, 5], [0, 21]], 1, gold, '#b96d22');
            both(c, [[0, 25], [-56, 15], [-51, 27], [0, 39]], 1, gold, '#cf8427');
            for (const x of [-37, -19, 0, 19, 37]) {
              const y = 22 - Math.abs(x) * 0.18;
              disc(c, x, y, 7, INK);
              eye(c, x, y, 4, 5, gold, light);
              disc(c, x, y + 1, 2, INK);
            }
          },
        );
      },
    },
    gate: {
      w: 90,
      h: 92,
      draw: (c) => {
        for (let x = -32; x <= 32; x += 16) {
          shell(
            c,
            [[x - 4, -41], [x + 4, -41], [x + 4, 20], [x + 7, 20], [x, 40], [x - 7, 20], [x - 4, 20]],
            iron,
            pale,
            () => {
              box(c, x - 4, -42, 4, 80, light);
            },
          );
        }
        for (const y of [-23, 7]) {
          box(c, -41, y - 6, 82, 12, INK);
          box(c, -40, y - 4, 80, 8, '#af6d21');
          box(c, -40, y - 4, 80, 2, light);
          for (let x = -32; x <= 32; x += 16) rivets(c, [[x, y]], 2.4, gold);
        }
      },
    },
    keep: {
      w: 76,
      h: 138,
      draw: (c) => {
        shell(
          c,
          whole([[0, -64], [-7, -64], [-7, -50], [-18, -50], [-18, -64], [-33, -64], [-33, -26], [-26, -18], [-31, 45], [0, 64]]),
          '#262940',
          pale,
          () => {
            box(c, -34, -65, 68, 28, iron);
            box(c, -33, -39, 66, 7, gold);
            poly(c, [[-28, -29], [-9, -26], [-9, 52], [-31, 41]], 1, iron);
            poly(
              c,
              whole([[0, -19], [-11, -4], [-11, 18], [0, 29]]),
              1,
              INK,
            );
            eye(c, 0, 5, 5, 14, gold, light);
            both(c, [[0, 40], [-31, 23], [-31, 33], [0, 50]], 1, light, gold);
            rivets(
              c,
              twin([[-23, -44], [-19, 10]]),
              2.8,
              light,
            );
          },
        );
      },
    },
    sceptre: {
      w: 64,
      h: 168,
      draw: (c) => {
        stroke(c, [[-25, 8], [-14, 8], [-11, 21]], 14, INK);
        stroke(c, [[-25, 8], [-14, 8], [-11, 21]], 9, iron);
        box(c, -8, -35, 16, 115, INK);
        box(c, -5, -35, 10, 112, '#b16f23');
        box(c, -5, -35, 4, 112, light);
        for (const y of [-12, 6, 14, 22, 57, 70]) box(c, -10, y, 20, 6, gold);
        shell(
          c,
          whole([[0, -79], [-13, -56], [-27, -65], [-22, -36], [0, -16]]),
          '#a9611a',
          light,
          () => {
            both(c, [[0, -79], [-13, -56], [-27, -65], [-19, -44], [0, -24]], 1, light, gold);
            disc(c, 0, -47, 16, INK);
            eye(c, 0, -47, 11, 13, gold, light);
          },
        );
      },
    },
  },
  (r, p, a) => {
    const staff = is(p, 'sceptre'),
      gate = is(p, 'portcullis'),
      guard = is(p, 'kings-guard'),
      decree = is(p, 'royal-decree');
    const y = 3 * Math.sin(p.t * 2) - p.strike * 8,
      x = 129 * p.flip;
    const sy = y + 33 + staff * 20 + p.strike * 14;
    r.put(a.sceptre, x, sy, p.flip * (0.08 + Math.sin(p.t * 2) * 0.04 - staff * 0.08), 1.17, 0.94);
    r.light(r.atlas.glow, x, sy - 47, 0.4 + staff, 0.4 + staff, 0xffbc36, 0.4 + staff * 0.6);
    for (const s of [-1, 1]) {
      const k = s * (81 + guard * 21 + decree * 24);
      r.line(r.atlas.solid, 0, y, k, y + 24, 54, 0x232538, 1);
      r.put(a.keep, k, y + 13 + 15 * guard, s * (0.1 + guard * 0.1));
      r.light(r.atlas.glow, k, y + 29, guard + decree, guard + decree, 0xffbf28, guard + decree);
    }
    r.line(r.atlas.solid, 0, y, 0, y + 69, 78, 0x230f17, 1);
    r.put(a.gate, 0, y + 48 - gate * 24 + p.strike * 31);
    r.put(either(a.helm, a.exposed, p), 0, y);
    wear(r, a.wear, 0, y, p);
    const tilt = p.second * 0.12,
      top = y - 57 - 12 * decree;
    r.put(a.crown, 0, top, tilt);
    // Sweep a focus light through the five lenses on the circlet.
    const focus = Math.round(Math.sin(p.t * 2) * 2) * 19;
    r.light(r.atlas.flare, focus - tilt * 21, top + 22 - Math.abs(focus) * 0.18 + tilt * focus, 0.47, 0.47, 0xffdf78, 0.85, p.t);
    r.light(r.atlas.glow, 0, y + 64, 1.2, 0.8, 0xffad20, gate);
    if (decree) {
      for (const m of p.marks)
        if (m.open) {
          r.line(r.atlas.soft, 0, y - 45, m.x, m.y, 9, 0xffce47, 0.8, true);
          r.light(r.atlas.flare, m.x, m.y, 1.3, 1.3, 0xffdd73, 1, p.t * 3);
        }
    }
  },
);
