import { both, box, disc, eye, poly, radial, stroke, whole, type Ctx } from '../canvas';
import { cracks, hazard, INK, rivets, shell, twin } from '../shell';
import { either, is, wear } from '../rig';
import { bossArt } from './kit';

const mint = '#67ffce',
  ice = '#ddfff6',
  steel = '#607c84';
const vault = whole([
  [0, -101],
  [-34, -97],
  [-40, -83],
  [-66, -72],
  [-71, 58],
  [-51, 76],
  [-28, 80],
  [-19, 100],
  [0, 108],
]);
function vessel(c: Ctx, torn: boolean) {
  shell(c, vault, '#263d4b', '#aed2ce', () => {
    both(c, [[0, -100], [-42, -98], [-70, -66], [-46, -54], [0, -68]], 1, '#aec9c5', steel);
    both(c, [[0, 65], [-70, 46], [-55, 81], [-18, 103], [0, 108]], 1, steel, '#395561');
    for (let i = -3; i <= 3; i++) box(c, i * 8 - 2, -94, 4, 19, INK);
    poly(c, whole([[0, -72], [-53, -51], [-53, 51], [0, 83]]), 1, INK);
    for (let y = -51; y <= 51; y += 13) box(c, -46, y, 92, 4, '#195858');
    rivets(c, twin([[-37, -77], [-52, -67], [-42, 64], [-15, 91]]), 3, ice);
    if (torn) {
      poly(c, [[-51, -85], [-17, -68], [7, -94], [38, -74], [27, -50], [-32, -32]], 1, INK);
      stroke(c, [[-40, -81], [-18, -56], [7, -81], [22, -55]], 5, mint);
    }
  });
  eye(c, 0, 75, 10, 9, mint, ice);
}
function door(c: Ctx) {
  shell(
    c,
    [[-28, -68], [13, -68], [28, -45], [28, 49], [10, 69], [-28, 69]],
    '#304658',
    ice,
    () => {
      poly(c, [[-26, -67], [12, -67], [22, -43], [-8, -26], [-8, 34], [19, 46], [7, 64], [-26, 64]], 1, '#92afae');
      box(c, -24, -67, 7, 136, '#d7e2d6');
      box(c, -15, -68, 5, 136, INK);
      box(c, -7, -30, 33, 65, INK);
      for (let y = -23; y <= 23; y += 11) box(c, -3, y, 28, 6, steel);
      poly(c, [[-28, -21], [-11, -21], [3, -8], [3, 8], [-11, 21], [-28, 21]], 1, '#0c202b');
      poly(c, [[-28, -15], [-13, -15], [-3, 0], [-13, 15], [-28, 15]], 1, '#6d9293');
      box(c, -26, -4, 17, 8, mint);
      for (const y of [-56, 45]) hazard(c, -9, y, 34, 11);
      rivets(c, [[-20, -61], [-20, 60], [15, -36], [15, 38]], 3, ice);
      stroke(c, [[-28, -38], [-22, -30], [-22, 30], [-28, 38]], 4, mint);
    },
  );
}
function probe(c: Ctx) {
  poly(c, [[-7, 0], [7, 0], [0, 54]], 1, INK);
  poly(c, [[-4, 0], [4, 0], [0, 50]], 1, ice);
  shell(
    c,
    whole([[0, -42], [-10, -35], [-10, -8], [-5, 9], [0, 13]]),
    steel,
    ice,
    () => {
      box(c, -7, -33, 14, 24, INK);
      box(c, -4, -29, 6, 18, mint);
      box(c, -9, -4, 18, 6, '#223344');
    },
  );
  disc(c, 0, -34, 11, INK);
  eye(c, 0, -34, 6, 6, mint, ice);
}
export const coreKeeper = bossArt(
  0x7affe0,
  {
    vault: { w: 154, h: 226, draw: (c) => vessel(c, false) },
    breach: { w: 154, h: 226, draw: (c) => vessel(c, true) },
    cracks: { w: 154, h: 226, draw: (c) => cracks(c, vault, 287, 89, 194) },
    door: { w: 66, h: 148, draw: door },
    probe: { w: 36, h: 118, draw: probe },
    split: {
      w: 66,
      h: 148,
      draw: (c) => {
        door(c);
        poly(c, [[-29, -42], [21, -49], [6, -32], [18, -12], [-9, -21], [-28, -11]], 1, INK);
        stroke(c, [[-26, -38], [10, -44], [-3, -32], [9, -20], [-20, -26]], 3, mint);
        rivets(c, [[18, -5], [12, 12]], 3, ice);
      },
    },
    atom: {
      w: 98,
      h: 98,
      draw: (c) => {
        radial(c, 42, [[0, ice], [0.31, mint], [0.57, '#049b83'], [0.79, '#103535'], [0.9, mint], [1, INK]]);
        for (let i = 0; i < 3; i++) {
          c.rotate((2 * Math.PI) / 3);
          poly(c, [[-9, -12], [9, -12], [20, -28], [0, -35], [-20, -28]], 1, INK);
          eye(c, 0, -26, 4, 3, mint, ice);
        }
      },
    },
  },
  (r, p, a) => {
    const lock = is(p, 'containment'),
      leak = is(p, 'core-leak'),
      purge = is(p, 'purge'),
      mass = is(p, 'critical-mass');
    const wave = Math.sin(p.t * 2),
      y = leak * 52 + purge * 14 + mass * 25 + wave * 4 - p.strike * 15;
    const gap = (38 + wave * 6 + leak * 11 + purge * 9 + p.second * 6) * (1 - lock);
    r.put(either(a.vault, a.breach, p), 0, 0);
    const k = 1 + wave * 0.05 + leak * 0.24 + mass * 0.22;
    r.put(a.atom, 0, y, p.t * 0.62 + mass * 5 + leak * 2, k, k);
    wear(r, a.cracks, 0, 0, p);
    r.light(r.atlas.glow, 0, y, 1.1 + leak, 1.2 + mass, 0x35ffc0, (0.33 + leak * 0.55 + mass * 0.56) * (1 - lock));
    for (const s of [-1, 1]) {
      r.put(s < 0 ? either(a.door, a.split, p) : a.door, s * (gap + 28), 0, s * (p.second * 0.08 * (1 - lock) + p.strike * 0.23), s);
      r.light(r.atlas.glow, s * (gap + 10), 0, 0.4, 0.45, 0x55ffbd, lock * 0.7);
      for (let i = 0; i < 2; i++) {
        const side = s * p.flip,
          scan = Math.sin(p.t * 3 + i * 3 + s);
        const m = mass && i === 0 ? p.marks[s < 0 ? 0 : 1] : undefined;
        const x = m?.x ?? side * (105 + scan * 7 + lock * 25 + purge * 15 - i * 4);
        const h = m?.y ?? (i ? 68 : -19) + scan * 7 + lock * (i ? 3 : 39);
        const angle = side * (0.14 + scan * 0.19 + purge * 0.3 + i * 0.75) + p.aim * 0.23;
        const px = x + 34 * Math.sin(angle),
          py = h - 34 * Math.cos(angle);
        r.line(r.atlas.solid, side * 48, i ? 52 : -54, px, py, 12, 0x111624, 1);
        r.line(r.atlas.solid, side * 48, i ? 52 : -54, px, py, 5, 0x9bbdbd, 1);
        r.put(a.probe, x, h, angle);
        r.light(r.atlas.glow, px, py, 0.48, 0.48, 0x55ffbd, 0.68);
        if (!i) r.line(r.atlas.soft, x - 45 * Math.sin(angle), h + 45 * Math.cos(angle), 0, 95 + scan * 18, 4, 0x7affe0, 0.25 + purge * 0.7, true);
      }
    }
  },
);
