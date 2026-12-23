import { both, disc, eye, poly, stroke, whole, type Ctx } from '../canvas';
import { either, is, wear } from '../rig';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { bossArt } from './kit';

const steel = '#cbd9ee', lilac = '#a385ff';
const frame = whole([[0, -73], [-54, -45], [-76, -77], [-93, -55], [-74, 24], [-49, 53], [-37, 40], [0, 76]]);
function cage(c: Ctx, broken: boolean) {
  shell(c, frame, '#21213e', steel, () => {
    both(c, [[0, -72], [-55, -43], [-65, 20], [0, 69]], 1, '#696f96', '#414666');
    both(c, [[-51, -40], [-76, -77], [-93, -55], [-77, 15], [-67, 24]], 1, steel, '#878bb3');
    both(c, [[-74, -56], [-82, -49], [-69, 11], [-60, 12]], 1, '#555577', '#343753');
    rivets(c, twin([[-76, -49], [-71, -24], [-66, 0], [-50, 34]]), 3, '#ffffff');
    if (broken) {
      both(c, [[-3, -66], [-85, -38], [-69, -26], [-91, 4], [-56, 0], [-30, 42]], 1, INK, INK);
      for (const x of [-65, 65]) stroke(c, [[x, -42], [x * 0.7, -26], [x, -5]], 4, lilac);
    }
  });
}
function pane(c: Ctx) {
  shell(c, whole([[0, -32], [-62, -15], [-48, 15], [0, 32]]), '#523599', '#ecffff', () => {
    both(c, [[0, -32], [-62, -15], [0, 1]], 1, '#e1fcff', '#65cff6');
    both(c, [[0, 1], [-62, -15], [-48, 15], [0, 32]], 1, '#8c7afc', '#4838ae');
    both(c, [[0, 1], [-36, -9], [-18, 12], [0, 32]], 1, '#84e8ff', '#6685ef');
    both(c, [[0, -32], [-34, -8], [0, 1]], 1, '#fff', '#c4edff');
    poly(c, [[-53, -21], [-42, -23], [-10, 32], [-21, 30]], 1, '#ffffff88');
    stroke(c, [[-61, -15], [0, 1], [62, -15]], 2.5, '#fff');
  });
}
export const prismIdol = bossArt(0xe6f4ff, {
  frame: { w: 200, h: 166, draw: c => cage(c, false) },
  torn: { w: 200, h: 166, draw: c => cage(c, true) },
  wear: { w: 200, h: 166, draw: c => cracks(c, frame, 98, 176, 130) },
  pane: { w: 136, h: 74, draw: pane },
  lens: {
    w: 92, h: 86, draw: c => {
      shell(c, whole([[0, -37], [-39, 0], [0, 37]]), '#38245c', steel, () => {
        both(c, [[0, -37], [-39, 0], [0, -12]], 1, steel, '#928bb8');
        both(c, [[0, 37], [-39, 0], [0, 14]], 1, '#7973a2', '#534988');
        poly(c, whole([[0, -19], [-32, 0], [0, 19]]), 1, INK);
        eye(c, 0, 0, 11, 16, lilac, '#fff');
      });
    }
  },
  shard: {
    w: 54, h: 108, draw: c => {
      shell(c, [[0, -49], [22, -7], [4, 50], [-20, 5]], lilac, '#fff', () => {
        poly(c, [[0, -49], [-20, 5], [1, -5]], 1, '#efffff');
        poly(c, [[0, -49], [22, -7], [1, -5]], 1, '#77dfff');
        poly(c, [[1, -5], [22, -7], [4, 50]], 1, '#49319c');
        stroke(c, [[0, -49], [1, -5], [4, 50]], 2, '#fff');
      });
    }
  },
  clamp: {
    w: 56, h: 66, draw: c => {
      shell(c, whole([[0, -28], [-21, -12], [-15, 10], [0, 28]]), '#393752', steel, () => {
        both(c, [[0, -28], [-21, -12], [0, 3]], 1, steel, '#8586a7');
        disc(c, 0, -3, 12, INK); eye(c, 0, -3, 7, 7, lilac, '#fff');
      });
    }
  },
}, (r, p, a) => {
  const bend = is(p, 'refract'), beam = is(p, 'white-beam'), polish = is(p, 'polish'), split = is(p, 'spectrum');
  const y = Math.sin(p.t * 2) * 4 - p.strike * 12;
  r.put(either(a.frame, a.torn, p), 0, y);
  wear(r, a.wear, 0, y, p);
  for (let s = -1; s <= 1; s += 2) {
    const focus = s === p.flip ? bend : 0, x = s * (113 + 21 * focus + 10 * split), h = y + 19 + Math.sin(p.t * 2 + s) * 6;
    r.line(r.atlas.solid, s * 77, y - 29, x, h, 14, 0x171931, 1);
    r.line(r.atlas.solid, s * 77, y - 31, x, h - 2, 6, 0xaab4cd, 1);
    r.put(a.shard, x, h, s * (0.17 + focus * 0.33 + split * 0.25), 1.32, 1 + p.second * 0.18);
    if (p.second > 0.5) r.put(a.shard, s * 84, y + 54 + Math.sin(p.t * 3 + s) * 6, s * 0.46, 0.44, 0.58);
    r.put(a.clamp, s * 83, y - 43 - polish * 10, 0, 1 + polish * 0.35, 1 + polish * 0.35);
    r.light(r.atlas.flare, s * 83, y - 46 - polish * 10, 1.5, 1.5, 0xe6f4ff, polish, p.t * 3);
    r.light(r.atlas.glow, x, h, 1, 1, 0x977aff, focus + split);
    if (split && p.marks.some(m => m.open && m.x * s > 0)) r.light(r.atlas.flare, x, h, 1.7, 1.7, 0xfbfeff, 1, p.t * 4);
    if (focus || split) r.line(r.atlas.soft, 0, y, x, h, 7, 0xb8eaff, focus + split, true);
  }
  for (let i = -1; i <= 1; i++) {
    const h = y + i * (44 + 4 * Math.sin(p.t * 2) + 9 * p.second + 9 * polish);
    const scale = 1 - Math.abs(i) * 0.13;
    r.put(a.pane, i * p.second * 8, h, i * p.second * 0.12, scale, 1);
    const gleam = 0.5 + 0.5 * Math.sin(p.t * 3 + i * 2);
    r.light(r.atlas.flare, -39 * scale + i * p.second * 8, h - 14, 0.76, 0.76, 0xefffff, gleam, p.t);
    if (i === 1 && split) r.light(r.atlas.glow, 0, h, 1.3, 0.6, 0xcd9cff, split);
  }
  r.put(a.shard, 0, y + 70 - beam * 12, 0, 0.86 + beam * 0.42, 0.86);
  r.put(a.shard, 0, y - 78, 0, 0.73, 0.78);
  r.put(a.lens, 0, y - 8, p.second * Math.PI / 2, 1 + split * 0.3, 1 + split * 0.3);
  r.light(r.atlas.glow, 0, y + 83, 1.3, 1.4, 0xe6f4ff, beam);
  r.light(r.atlas.flare, 0, y + 100, beam * 2, beam * 2, 0xffffff, beam, p.t);
});
