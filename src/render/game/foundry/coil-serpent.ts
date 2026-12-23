import { both, box, disc, eye, poly, stroke, whole, type Ctx } from '../canvas';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { either, is, wear } from '../rig';
import { bossArt } from './kit';

const mint = '#52ffad', copper = '#e28449', rim = '#ffe1a4';
const skull = whole([[0, -48], [-22, -37], [-57, -47], [-49, -8], [-31, 18], [-24, 35], [0, 43]]);
function head(c: Ctx, shed: boolean) {
  shell(c, skull, '#10343b', rim, () => {
    both(c, [[0, -47], [-24, -34], [-54, -44], [-34, -14], [0, 6]], 1, '#438284', '#235561');
    both(c, [[-56, -44], [-34, -16], [-41, -2], [-16, 20], [-27, 29], [-51, -4]], 1, copper, '#a14c2e');
    both(c, [[-48, -28], [-5, -4], [-14, 17], [-38, 0]], 1, INK, INK);
    both(c, [[0, -38], [-13, -11], [-6, 2], [-25, 24], [-21, 34], [0, 42]], 1, copper, '#9e4831');
    both(c, [[0, -38], [-6, -9], [0, 11]], 1, rim, '#bc6634');
    rivets(c, twin([[-36, -32], [-43, -34], [-19, 28]]), 2.6, rim);
    both(c, [[-13, 22], [-6, 25], [-5, 33]], 1, INK, INK);
    if (shed) {
      poly(c, [[-30, -42], [18, -48], [8, -24], [18, -10], [0, 18], [-15, -11], [-9, -27]], 1, INK);
      eye(c, 0, -13, 6, 19, mint, '#fff');
    }
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * 25, -4); c.rotate(-s * 0.53);
      eye(c, 0, 0, 14, 6, mint, '#fff'); box(c, -2, -7, 4, 14, INK); c.restore();
    }
  });
}

export const coilSerpent = bossArt(0x5affb0, {
  skull: { w: 124, h: 106, draw: c => head(c, false) },
  shed: { w: 124, h: 106, draw: c => head(c, true) },
  scars: { w: 124, h: 106, draw: c => cracks(c, skull, 103, 76, 64) },
  winding: {
    w: 64, h: 48, draw: c => {
      shell(c, whole([[0, -20], [-19, -20], [-26, -12], [-27, 9], [-18, 20], [0, 20]]), '#12444a', '#499697', () => {
        box(c, -16, -22, 13, 44, '#347275');
        for (const y of [-12, 0, 12]) {
          stroke(c, [[-27, y - 3], [-12, y + 1], [10, y + 2], [27, y - 2]], 10, INK);
          stroke(c, [[-27, y - 4], [-12, y], [10, y + 1], [27, y - 3]], 7, '#ac4927');
          stroke(c, [[-26, y - 5], [-12, y - 1], [10, y]], 4, copper);
          stroke(c, [[-17, y - 3], [-7, y - 2]], 3, rim);
        }
      });
    }
  },
  fang: {
    w: 36, h: 74, draw: c => {
      shell(c, [[-12, -30], [11, -32], [12, 0], [-4, 32], [-3, 5]], '#76c4ad', '#fff', () => {
        poly(c, [[-11, -31], [4, -30], [3, 1], [-4, 32]], 1, '#f0ffe8');
      });
    }
  },
  tongue: {
    w: 30, h: 54, draw: c => {
      poly(c, [[-4, -25], [4, -25], [3, 6], [12, 24], [0, 12], [-12, 24], [-3, 6]], 1, mint);
      box(c, -1, -24, 2, 32, '#ebfffc');
    }
  },
  cell: {
    w: 48, h: 48, draw: c => {
      disc(c, 0, 0, 22, INK); disc(c, 0, 0, 19, copper); disc(c, 0, 0, 15, INK);
      eye(c, 0, 0, 11, 11, mint, '#fff'); disc(c, -4, -5, 3, '#fff');
    }
  },
}, (r, p, b) => {
  const bite = is(p, 'fang'), squeeze = is(p, 'constrict'), zap = is(p, 'discharge'), shed = is(p, 'shed');
  const wave = p.t * 2 + p.second * Math.sin(p.t * 6), lunge = p.strike * 23;
  // A tapering loop curls back over itself into the raised neck.
  for (let i = 0; i < 27; i++) {
    const t = i / 26, angle = t * 7.85 - 0.15;
    const radius = 104 - squeeze * 17 + Math.sin(wave - angle) * 5;
    const x = radius * Math.cos(angle), y = -19 - 58 * Math.sin(angle) + t * 10 + 13 * Math.cos(angle * 2 + wave * 0.4);
    const scale = 0.48 + Math.min(0.46, t * 1.5);
    r.put(b.winding, x, y, -angle, scale, scale);
  }
  for (const s of [-1, 1]) {
    const x = s * (102 - squeeze * 17);
    r.put(b.cell, x, 10 + 5 * Math.cos(wave * 0.4));
    r.light(r.atlas.glow, x, 16, 1, 1, 0x42ffac, 0.25 + squeeze * 0.7);
  }
  const x = Math.sin(wave) * 9, y = 24 - bite * 21 + lunge;
  for (let i = 0; i < 3; i++) r.put(b.winding, x * i / 3, -53 + i * 22, 0, 1.12, 1);
  r.put(b.tongue, x, y + 58 + 12 * bite, 0.12 * Math.sin(wave * 6), 1, 0.85 + bite * 0.45);
  for (const s of [-1, 1]) r.put(b.fang, x + s * (26 + 6 * bite), y + 44 + 15 * bite, s * (0.1 + bite * 0.22), s, 1.2);
  r.put(either(b.skull, b.shed, p), x, y); wear(r, b.scars, x, y, p);
  r.light(r.atlas.glow, x, y + 46, 1, 1, 0x42ffac, bite);
  if (zap || shed) for (const m of p.marks) {
    if (!m.open) continue;
    r.line(r.atlas.soft, x, y, m.x, m.y, 9, 0x52ffad, 0.85, true);
    if (shed) r.put(b.winding, m.x, m.y, p.t * 4, 1 + shed * 0.3, 1, 0x96ffdc);
    else r.put(b.cell, m.x, m.y, p.t * 4, 1 + zap * 0.35, 1 + zap * 0.35);
    r.light(r.atlas.flare, m.x, m.y, 1.5, 1.5, 0x52ffad, 0.9, p.t * 5);
  }
});
