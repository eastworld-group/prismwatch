import { both, disc, eye, poly, stroke, whole, type Ctx } from '../canvas';
import { either, is, wear } from '../rig';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { bossArt } from './kit';

const crown = whole([[0, -40], [-16, -67], [-26, -37], [-57, -57], [-45, -25], [-73, -28], [-65, 7], [-38, 34], [-12, 45], [0, 59]]);
const rust = '#ad482d', rim = '#ffb967', acid = '#caff52';
function orchard(c: Ctx, split: boolean) {
  shell(c, crown, '#472334', rim, () => {
    both(c, [[0, -39], [-18, -66], [-25, -35], [-57, -57], [-42, -13], [0, 12]], 1, '#db7034', rust);
    both(c, [[-72, -27], [-6, 6], [-13, 41], [-57, 10]], 1, rust, '#7a332c');
    both(c, [[-72, -27], [-6, 6], [-13, 15], [-62, -9]], 1, rim, '#d67837');
    rivets(c, twin([[-47, 6], [-18, 26], [-16, -38], [-39, -31]]), 3, rim);
    if (split) {
      poly(c, [[-42, -42], [-10, -28], [18, -52], [10, -26], [48, -33], [24, 4], [5, 36], [-26, 9]], 1, INK);
      for (let i = -1; i <= 1; i++) eye(c, i * 17, -14, 6, 15, acid, '#fff');
    }
  });
}
export const podmother = bossArt(0xa8e05a, {
  crown: { w: 158, h: 146, draw: c => orchard(c, false) },
  torn: { w: 158, h: 146, draw: c => orchard(c, true) },
  wear: { w: 158, h: 146, draw: c => cracks(c, crown, 42, 125, 86) },
  branch: {
    w: 154, h: 110, draw: c => {
      shell(c, [[-70, 14], [-16, -22], [-4, -50], [6, -26], [44, -24], [67, -39], [57, -9], [68, 25], [53, 15], [37, -5], [2, -4], [-43, 41]], '#602831', rim, () => {
        stroke(c, [[-65, 23], [-10, -14], [45, -15], [65, 13]], 11, rust);
        stroke(c, [[-65, 16], [-10, -21], [45, -22]], 4, rim);
        rivets(c, [[-13, -12], [44, -14]], 5, acid);
      });
    }
  },
  leaf: {
    w: 64, h: 60, draw: c => {
      shell(c, [[-27, 19], [-12, -6], [3, -8], [1, -14], [26, -25], [21, 1], [14, 0], [14, 6]], '#485225', '#e5c977', () => {
        poly(c, [[-27, 19], [-12, -6], [26, -25]], 1, '#9f9b31');
        stroke(c, [[-27, 19], [19, -18]], 2.6, '#ffdc79');
      });
    }
  },
  seeds: {
    w: 48, h: 78, draw: c => {
      poly(c, whole([[0, -35], [-16, -12], [-15, 13], [0, 34]]), 1, INK);
      for (const [x, y] of [[0, -15], [-8, 0], [8, 0], [0, 16]] as const) {
        disc(c, x, y, 8, INK); eye(c, x, y, 5, 7, '#92cb1a', '#ffff93');
      }
    }
  },
  husk: {
    w: 62, h: 106, draw: c => {
      shell(c, [[0, -44], [17, -30], [26, -6], [22, 15], [0, 46], [5, 20], [1, 5], [6, -13]], '#653129', rim, () => {
        poly(c, [[0, -44], [17, -30], [26, -6], [22, 15], [0, 46], [13, 8], [12, -13]], 1, rust);
        stroke(c, [[1, -36], [14, -21], [17, -5]], 4, '#ed8539');
        stroke(c, [[5, -19], [9, -8], [5, 6], [8, 20]], 3, acid);
        rivets(c, [[18, 9], [11, -23]], 2.5, rim);
      });
    }
  },
  mask: {
    w: 84, h: 60, draw: c => {
      shell(c, whole([[0, 0], [-37, -21], [-30, 5], [0, 26]]), INK, rim, () => {
        both(c, [[-29, -10], [-5, 5], [-9, 11], [-24, 4]], 1, acid, acid);
      });
    }
  },
}, (r, p, a) => {
  const spores = is(p, 'spores'), ripe = is(p, 'ripe-pod'), lash = is(p, 'vine-lash'), bloom = is(p, 'full-bloom');
  const y = -24 + 4 * Math.sin(p.t * 2) - p.strike * 11;
  for (let s = -1; s <= 1; s += 2) r.put(a.branch, s * 60, y, -s * bloom * 0.12, s);
  for (let i = -2; i <= 2; i++) {
    const side = Math.sign(i), outer = Math.abs(i) === 2, v = side === p.flip && outer ? lash : 0;
    const x = i * 60 + Math.sin(p.t * 2 + i) * 5 + v * side * 14 - side * bloom * 18;
    const h = (outer ? 32 : i ? 62 : 48) + Math.sin(p.t * 3 + i) * 4 - v * 25 + p.strike * 16;
    const k = outer ? 1 : i ? 0.79 : 1.17, charge = Math.max(i && !outer ? 0 : spores, outer && side === -p.flip ? ripe : 0, bloom, v);
    // Each wound leaves another husk split, even between warnings.
    const open = 0.12 + 0.04 * Math.sin(p.t * 3 + i) + Math.min(1, Math.max(0, (1 - p.health) * 8 - (i + 2))) * 0.24 + charge * 0.41;
    r.line(r.atlas.solid, i * 55, y - 14, x, h - 19 * k, 9, 0x291926, 1);
    r.line(r.atlas.solid, i * 55 - 2, y - 14, x - 2, h - 19 * k, 3, 0xb47536, 1);
    if (i) r.put(a.leaf, x + side * 14, h - 42 * k, side * (0.25 - open), side * 0.72, 0.72);
    if (v) {
      let ax = x, ay = h;
      for (let j = 1; j <= 9; j++) {
        const bx = x + side * Math.sin(j * 0.65 + p.t * 4) * j * 3 * v, by = h + j * 12 * v;
        r.line(r.atlas.solid, ax, ay, bx, by, 10 - j, 0xc2e853, 1);
        if (j % 3 === 0) r.put(a.leaf, bx, by, j, v * 0.4, v * 0.4);
        ax = bx; ay = by;
      }
    }
    r.put(a.seeds, x, h, 0, k, k);
    for (let s = -1; s <= 1; s += 2) r.put(a.husk, x + s * 32 * k * open, h, -s * open, s * k, k, s === 1 ? 0xcdadab : 0xffffff);
    if (bloom && (outer || i === 0) && p.marks.some(m => m.open && Math.sign(m.x) === side)) r.light(r.atlas.flare, x, h, 1.25, 1.25, 0xe2ff86, 1, p.t * 3);
    r.light(r.atlas.glow, x, h, 0.65 * k, k, 0xbaff30, open * 0.43);
  }
  r.put(either(a.crown, a.torn, p), 0, y); wear(r, a.wear, 0, y, p);
  for (let s = -1; s <= 1; s += 2) r.put(a.leaf, s * 42, y - 21, s * 0.15, s * 0.8, 0.8);
  r.put(a.mask, 0, y + 4 + p.second * 14);
});
