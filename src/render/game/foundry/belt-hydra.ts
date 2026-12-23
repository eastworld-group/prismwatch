import { both, box, disc, eye, gear, poly, stroke, whole, type Ctx } from '../canvas';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { either, is, wear } from '../rig';
import { bossArt } from './kit';

const blue = '#65ceff',
  pale = '#dbfbff',
  metal = '#526790';
const chassis = whole([
  [0, -66],
  [-39, -62],
  [-66, -36],
  [-81, 18],
  [-60, 69],
  [0, 79],
]);
function mill(c: Ctx, broken: boolean) {
  shell(c, chassis, '#1f2a43', blue, () => {
    both(c, [[0, -66], [-42, -63], [-71, -29], [-48, 7], [0, -1]], 1, '#829bc1', metal);
    both(c, [[-72, -29], [-82, 21], [-63, 68], [-41, 65], [-53, 15]], 1, '#47719b', '#324562');
    poly(c, whole([[0, 14], [-53, 21], [-65, 55], [-38, 68], [0, 69]]), 1, INK);
    for (let x = -48; x <= 48; x += 16) box(c, x, 29, 8, 30, metal);
    rivets(c, twin([[-63, -10], [-70, 18], [-55, 57]]), 3, pale);
    if (broken) {
      poly(c, [[-69, -37], [-23, -24], [-35, 5], [-14, 12], [-64, 47], [-54, 14]], 1, INK);
      c.save();
      c.translate(-45, 1);
      gear(c, 20, 9, '#c67538', INK, pale);
      c.restore();
    }
  });
}
function belt(c: Ctx) {
  shell(
    c,
    [[-48, -12], [48, -12], [48, 12], [-48, 12]],
    '#12172a',
    '#919fc0',
    () => {
      for (let x = -47; x < 48; x += 12) {
        box(c, x, -11, 9, 22, metal);
        box(c, x, -11, 9, 5, '#b5d1e2');
        box(c, x, 6, 9, 5, '#394972');
        disc(c, x + 4, 0, 2.6, INK);
      }
    },
  );
}
function skull(c: Ctx, n: number) {
  if (n === 1)
    both(c, [[-13, -20], [-39, -44], [-37, -8], [-18, -4]], 1, pale, blue);
  if (n === 2) {
    c.save();
    c.translate(13, -24);
    gear(c, 19, 9, pale, INK, blue);
    c.restore();
  }
  const shape = whole([[0, n === 0 ? -47 : -35], [-22, n === 2 ? -18 : -31], [-33, -13], [-29, 15], [-13, 28], [0, 28]]);
  shell(c, shape, '#223454', pale, () => {
    both(c, [[0, -35], [-24, -32], [-34, -10], [0, -5]], 1, '#92b9d7', metal);
    both(c, [[-31, -8], [-26, 20], [-16, 25], [-19, 0]], 1, metal, '#425278');
    poly(c, whole([[0, -4], [-27, -12], [-19, 7], [0, 13]]), 1, INK);
    rivets(c, twin([[-18, -21]]), 3, pale);
    for (let i = -n; i <= n; i++) eye(c, i * 12, 2 - Math.abs(i) * 3, n === 0 ? 12 : 4, 5, blue, '#fff');
  });
  if (n === 1) {
    for (let x = -24; x <= 24; x += 12)
      poly(c, [[x - 5, 14], [x + 5, 14], [x, 31 + Math.abs(x) * 0.44]], 1, pale);
    stroke(c, [[-29, 13], [29, 13]], 4, blue);
  }
  if (n === 0) {
    shell(
      c,
      whole([[0, 14], [-20, 14], [0, 49]]),
      metal,
      pale,
      () => {
        for (let y = 13; y < 46; y += 9)
          stroke(c, [[-19, y + 9], [19, y - 4]], 4, blue);
      },
    );
  }
}
export const beltHydra = bossArt(
  0x7ad0ff,
  {
    base: { w: 174, h: 170, draw: (c) => mill(c, false) },
    wreck: { w: 174, h: 170, draw: (c) => mill(c, true) },
    scars: { w: 174, h: 170, draw: (c) => cracks(c, chassis, 77, 140, 112) },
    neck: { w: 106, h: 34, draw: belt },
    roller: { w: 42, h: 42, draw: (c) => gear(c, 18, 10, metal, INK, blue) },
    drill: { w: 78, h: 108, draw: (c) => skull(c, 0) },
    fang: { w: 86, h: 98, draw: (c) => skull(c, 1) },
    saw: { w: 78, h: 96, draw: (c) => skull(c, 2) },
    blade: { w: 60, h: 60, draw: (c) => gear(c, 26, 13, pale, INK, blue) },
  },
  (r, p, a) => {
    const bite = is(p, 'three-bites'),
      swap = is(p, 'which-head'),
      line = is(p, 'conveyor'),
      all = is(p, 'all-heads');
    r.put(either(a.base, a.wreck, p), 0, 0);
    wear(r, a.scars, 0, 0, p);
    if (line) {
      r.put(a.neck, 0, 60, 0, 2.65);
      r.put(a.roller, p.marks[0]?.x ?? 0, 60, p.t * 7, 1.4, 1.4);
    }
    for (let i = -1; i <= 1; i++) {
      const s = i * p.flip,
        wave = Math.sin(p.t * 2 + i * 2),
        pulse = all * Math.max(0, 1 - Math.abs(all * 3 - 1.5 - i) * 2);
      const x = s * (115 + 13 * bite + 16 * swap + 13 * all) + wave * 9;
      const y = (i ? 6 : 22) + wave * 8 + (i ? -10 : -3) * swap + 17 * bite - 31 * line + 21 * p.strike - 12 * pulse;
      const ex = i ? s * (101 + wave * 12) : wave * 24,
        ey = (i ? -57 : -65) + wave * 9 - p.second * 9;
      const dx = ex - s * 39,
        dy = ey + 13;
      r.put(a.roller, s * 39, -13, -p.t * 2, 1.22, 1.22);
      r.put(a.neck, ex - dx / 2, ey - dy / 2, Math.atan2(dy, dx), Math.hypot(dx, dy) / 96);
      r.put(a.neck, (x + ex) / 2, (y + ey) / 2, Math.atan2(y - ey, x - ex), Math.hypot(y - ey, x - ex) / 96);
      for (let j = 0; j < 3; j++) {
        const u = (p.t * 0.55 + j / 3 + bite + all) % 1;
        r.light(r.atlas.glow, ex + (x - ex) * u, ey + (y - ey) * u, 0.18, 0.18, 0x73cfff, 0.88);
      }
      r.put(a.roller, ex, ey, p.t * (i || 1) * 2 + p.wind * 5);
      const k = (i ? 1 : 1.19) + pulse * 0.24 + bite * 0.08,
        tilt = wave * 0.13 - s * 0.14;
      r.put(i < 0 ? a.drill : i > 0 ? a.saw : a.fang, x, y, tilt, k, k);
      if (i > 0) r.put(a.blade, x - 28 * Math.sin(tilt), y + 34, p.t * 4 + bite * 9, 0.88, 0.88);
      r.light(r.atlas.glow, x, y, 0.69 + swap, 0.44 + pulse, 0x56beff, 0.45 + swap * 0.5 + pulse * 0.5);
    }
  },
);
