import { both, box, disc, eye, poly, stroke, whole, type Ctx } from '../canvas';
import { cracks, hazard, INK, rivets, shell, twin } from '../shell';
import { either, is, wear } from '../rig';
import { bossArt } from './kit';

const crown = whole([[0, -38], [-47, -38], [-59, -25], [-89, -25], [-98, -13], [-98, 16], [-81, 26], [-53, 26], [-44, 36], [0, 36]]);
const edge = '#ffe0a5', red = '#ff3822', steel = '#8492ae';
function beam(c: Ctx, torn: boolean) {
  shell(c, crown, '#67352b', edge, () => {
    both(c, [[0, -36], [-47, -36], [-60, -22], [-91, -22], [-98, -12], [0, -12]], 1, '#ffce62', '#ce7929');
    both(c, [[0, -10], [-97, -10], [-96, 12], [-50, 21], [-42, 31], [0, 31]], 1, '#dc7320', '#a6481c');
    hazard(c, -44, -33, 88, 10);
    both(c, [[-8, 5], [-55, -9], [-48, 10], [-8, 19]], 1, INK, INK);
    for (const s of [-1, 1]) eye(c, s * 29, 7, 11, 4, red, edge);
    rivets(c, twin([[-84, 5], [-66, 6], [-46, 20]]), 3, edge);
    if (torn) {
      poly(c, [[-35, -38], [26, -38], [14, -23], [26, -9], [0, 24], [-22, -6], [-11, -20]], 1, INK);
      for (const x of [-9, 0, 9]) stroke(c, [[x - 5, -36], [x + 4, -16], [x, 3]], 4, red);
    }
  });
}

export const thePress = bossArt(0xffb060, {
  top: { w: 206, h: 86, draw: c => beam(c, false) },
  torn: { w: 206, h: 86, draw: c => beam(c, true) },
  scars: { w: 206, h: 86, draw: c => cracks(c, crown, 73, 160, 62) },
  column: {
    w: 44, h: 176, draw: c => {
      box(c, -17, -83, 34, 166, INK); box(c, -13, -82, 26, 164, steel);
      box(c, -9, -82, 6, 164, '#fff'); box(c, 6, -82, 7, 164, '#3b455e');
      for (const y of [-65, -54, 46, 57]) box(c, -19, y, 38, 7, INK);
    }
  },
  die: {
    w: 146, h: 60, draw: c => {
      shell(c, whole([[0, -25], [-46, -25], [-67, -12], [-67, 18], [-59, 24], [0, 24]]), '#394053', '#d8eaff', () => {
        both(c, [[0, -24], [-44, -24], [-65, -11], [0, -11]], 1, '#b6c6e1', steel);
        hazard(c, -68, -7, 136, 15); box(c, -67, 14, 134, 6, steel);
        for (let x = -52; x <= 52; x += 13) poly(c, [[x, 14], [x + 5, 14], [x - 1, 21]], 1, '#d8eaff');
        rivets(c, twin([[-39, -17], [-21, -17]]), 2, edge);
      });
    }
  },
  bed: {
    w: 212, h: 56, draw: c => {
      shell(c, whole([[0, -22], [-100, -22], [-100, 6], [-90, 18], [-39, 18], [-30, 23], [0, 23]]), '#753626', edge, () => {
        box(c, -100, -22, 200, 10, steel); box(c, -100, -10, 200, 18, '#d97320');
        poly(c, whole([[0, -11], [-53, -11], [-37, 16], [0, 21]]), 1, INK);
        for (let x = -32; x <= 32; x += 8) box(c, x - 2, -5, 4, 14, red);
        rivets(c, twin([[-81, 0], [-66, 0]]), 3, edge);
      });
    }
  },
  ram: {
    w: 52, h: 108, draw: c => {
      box(c, -13, -42, 26, 88, INK); box(c, -9, -42, 18, 88, steel); box(c, -7, -42, 5, 88, '#fff');
      for (const y of [-30, 32]) {
        shell(c, whole([[0, y - 16], [-16, y - 16], [-21, y - 8], [-21, y + 16], [0, y + 16]]), '#8c381a', edge, () => {
          box(c, -19, y - 14, 25, 28, '#e68926'); box(c, -15, y - 14, 6, 28, edge);
          if (y > 0) hazard(c, -21, y + 2, 42, 9);
          else rivets(c, [[-9, y], [9, y]], 3, edge);
        });
      }
    }
  },
  dial: {
    w: 48, h: 48, draw: c => {
      disc(c, 0, 0, 22, INK); disc(c, 0, 0, 19, steel); disc(c, 0, 0, 16, edge);
      for (let i = 0; i < 9; i++) { c.save(); c.rotate(i * 0.55 - 2.2); box(c, -1, -15, 2, 5, i > 5 ? red : INK); c.restore(); }
      disc(c, 0, 0, 4, INK);
    }
  },
}, (r, p, b) => {
  const stamp = is(p, 'stamp'), side = is(p, 'side-rams'), oil = is(p, 'oil-bath'), twice = is(p, 'double-stroke');
  const lift = stamp + twice * (0.5 + 0.5 * Math.sin(twice * 12.56)), jolt = p.strike * p.strike;
  const gap = Math.max(0, 17 + Math.sin(p.t * 2) * 19 + lift * 22 - jolt * 66), y = 36 - gap;
  for (const s of [-1, 1]) {
    const x = s * (117 + side * 20), h = side * -16 + jolt * 21 + Math.sin(p.t * 3 + s) * 4;
    r.put(b.column, s * 79, 4);
    r.line(r.atlas.solid, s * 80, -32, x, h - 27, 19, 0x222639, 1);
    r.line(r.atlas.solid, s * 89, 63, x, h + 31, 12, 0x131522, 1);
    r.line(r.atlas.solid, s * 89, 60, x, h + 28, 4, 0xab5b28, 1);
    r.put(b.ram, x, h);
    r.light(r.atlas.glow, x, h + 38, 0.85, 0.7, 0xff5222, side);
  }
  r.put(b.column, 0, -20, 0, 2.3, 0.59);
  r.put(b.die, 0, y);
  r.put(b.bed, 0, 82 + jolt * 6);
  r.put(either(b.top, b.torn, p), 0, -54 + jolt * 5);
  wear(r, b.scars, 0, -54 + jolt * 5, p);
  const x = 115 * p.flip;
  r.put(b.dial, x, -41);
  const angle = 1.6 * Math.sin(p.t * 1.3) * (1 - oil) + oil * 2.1 + p.second * 0.4;
  r.line(r.atlas.solid, x, -41, x + 12 * Math.sin(angle), -41 - 12 * Math.cos(angle), 3, 0xd82212, 1);
  r.light(r.atlas.glow, x, -41, 1, 1, 0xff4a12, oil);
  r.light(r.atlas.glow, 0, 59, 1.8, 0.35 + lift, 0xff5322, 0.2 + lift * 0.8);
  if (twice) r.light(r.atlas.flare, 0, p.marks[0]?.y ?? y, 1.5, 1.5, 0xffc04a, twice, p.t * 5);
});
