import { both, box, disc, eye, gear, poly, stroke, whole, type Ctx } from '../canvas';
import { cracks, hazard, INK, rivets, shell, twin } from '../shell';
import { either, is, wear } from '../rig';
import { bossArt } from './kit';

const hull = whole([[0, -54], [-86, -54], [-122, -34], [-116, -4], [-82, 48], [-28, 62], [0, 62]]);
const hot = '#ff6424', pale = '#fff2a2';
function hold(c: Ctx, broken: boolean) {
  shell(c, hull, '#282337', '#ffbf76', () => {
    both(c, [[0, -30], [-122, -34], [-82, 42], [0, 58]], 1, '#934539', '#632d32');
    both(c, [[0, 35], [-104, 16], [-82, 43], [0, 58]], 1, '#523242', '#3c2638');
    poly(c, whole([[0, -53], [-85, -53], [-119, -32], [-83, -13], [0, -7]]), 1, hot);
    poly(c, whole([[0, -48], [-78, -46], [-108, -33], [-70, -21], [0, -15]]), 1, '#ffbb32');
    for (let i = 0; i < 17; i++) {
      const x = i * 11 - 88, y = -32 + Math.sin(i * 17) * 7;
      stroke(c, [[x - 6, y], [x + 2, y - 2], [x + 9, y + 1]], 2 + i % 4, i % 3 ? pale : hot);
      if (i % 4 === 0) disc(c, x, y - 4, 2, pale);
    }
    for (const s of [-1, 1]) {
      stroke(c, [[s * 120, -31], [s * 83, -13], [0, -7]], 9, INK);
      stroke(c, [[s * 120, -34], [s * 83, -16], [0, -10]], 3, '#ffcf82');
      for (const x of [38, 74]) {
        disc(c, s * x, 11, 16, INK); disc(c, s * x, 11, 13, '#c7693c'); disc(c, s * x, 12, 11, INK);
        eye(c, s * x, 14, 6, 3, hot, pale);
      }
    }
    rivets(c, twin([[-94, -6], [-56, 0], [-54, 29], [-76, 32]]), 2.6, '#ffcc8f');
    both(c, [[-29, -8], [-18, -8], [-10, 27], [-20, 31]], 1, '#d47a4b', '#a44b2c');
    both(c, [[-88, -16], [-75, -15], [-71, -8], [-57, -6], [-60, 17], [-64, -3], [-82, -6]], 1, hot, hot);
    if (broken) {
      poly(c, [[-56, -20], [-15, -10], [32, -15], [23, 4], [41, 26], [4, 62], [-18, 29], [-42, 32], [-30, 8]], 1, hot);
      stroke(c, [[-24, -21], [-8, 5], [9, 18], [4, 54]], 10, pale);
    } else hazard(c, -25, 31, 50, 9);
  });
}

export const slagBarge = bossArt(0xff9a4a, {
  body: { w: 254, h: 134, draw: c => hold(c, false) },
  split: { w: 254, h: 134, draw: c => hold(c, true) },
  scars: { w: 254, h: 134, draw: c => cracks(c, hull, 83, 185, 84) },
  winch: {
    w: 64, h: 64, draw: c => {
      gear(c, 29, 12, INK, '#c27543', '#ff9026');
      rivets(c, twin([[-10, -6], [-10, 6]]), 2, pale);
    }
  },
  horn: {
    w: 70, h: 86, draw: c => {
      shell(c, whole([[0, -37], [-18, -36], [-30, -22], [-18, 4], [-14, 36], [0, 38]]), '#63353a', '#ffd996', () => {
        both(c, [[0, -20], [-25, -18], [-14, 7], [-14, 36], [0, 36]], 1, '#d88c4c', '#86423c');
        box(c, -20, 9, 40, 6, INK);
      });
      disc(c, 0, -15, 23, INK); disc(c, 0, -15, 19, '#d08543'); disc(c, 0, -14, 16, INK);
      eye(c, 0, -11, 9, 6, hot, pale);
    }
  },
  tank: {
    w: 58, h: 102, draw: c => {
      shell(c, whole([[0, -46], [-15, -45], [-24, -31], [-22, 31], [-13, 44], [0, 44]]), '#423345', '#ffbd75', () => {
        box(c, -19, -44, 24, 86, '#985047'); box(c, -16, -40, 5, 80, '#df8960');
        for (const y of [-29, 23]) box(c, -26, y, 52, 9, INK);
        hazard(c, -23, -23, 46, 8);
      });
      disc(c, 0, 5, 16, INK); eye(c, 0, 6, 10, 7, hot, pale);
    }
  },
  drain: {
    w: 54, h: 48, draw: c => {
      shell(c, whole([[0, -19], [-22, -16], [-18, 12], [0, 19]]), '#834238', '#ffba77', () => hazard(c, -24, -16, 48, 8));
      eye(c, 0, 6, 13, 5, hot, pale);
    }
  },
}, (r, p, b) => {
  const a = r.atlas, tip = is(p, 'tip-over'), drop = is(p, 'ballast'), horn = is(p, 'foghorn'), fire = is(p, 'broadside');
  const roll = Math.sin(p.t * 2) * 0.03 - tip * 0.24 * p.flip, y = 4 - p.strike * 12;
  for (const s of [-1, 1]) {
    r.hang(s * 95, -14 + s * 95 * roll, 0, 0x171522, 0xffbf78);
    const x = s * (111 + fire * 19), h = 28 + drop * 26 + y;
    r.line(a.solid, s * 78, 0, x, h, 24, 0x251d29, 1);
    r.put(b.tank, x, h, s * drop * 0.15);
    r.light(a.glow, x, h + 6, 1, 1, 0xff5a1a, drop + fire);
    r.light(a.flame, x, h + 54, 0.8, 0.7 + 0.2 * Math.sin(p.t * 22 + s), 0xff842a, 0.8, Math.PI);
  }
  r.put(b.horn, 0, y - 49, Math.sin(p.t * 32) * horn * 0.08);
  r.put(either(b.body, b.split, p), 0, y, roll); wear(r, b.scars, 0, y, p, roll);
  for (const s of [-1, 1]) r.put(b.winch, s * 108, y + 24 + s * 98 * roll, s * (p.t * 0.5 + tip * 6));
  r.put(b.drain, 0, y + 51 + fire * 10);
  r.light(a.glow, 0, y - 29, 2.6, 0.7, 0xff6214, 0.5 + 0.15 * Math.sin(p.t * 6));
  r.light(a.glow, 0, y + 56, 1, 1, 0xff7222, fire + p.second * 0.4);
  for (let i = 0; i < 4; i++) {
    const fall = (p.t * 1.5 + i * 0.25) % 1;
    const x = i % 2 === 0 ? -62 : 62;
    r.light(a.glow, x, y + 16 + fall * 56 + x * roll, 0.11, 0.24, 0xff7314, 1 - fall);
  }
  if (horn) {
    const wave = (p.t * 2) % 1;
    r.light(a.ring, 0, y - 64 + wave * 32, wave * 2, wave, 0xffcc66, (1 - wave) * horn);
    r.light(a.flare, 0, y - 60, horn * 1.6, horn, 0xffe295, horn);
  }
});
