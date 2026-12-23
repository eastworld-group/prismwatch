import { both, box, disc, eye, poly, stroke, whole, type Ctx, type Pts } from '../canvas';
import { either, is, wear } from '../rig';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { bossArt } from './kit';

const cabinet = whole([[0, -63], [-52, -60], [-68, -43], [-72, 28], [-61, 55], [-19, 64], [0, 70]]);
const ice = '#c9d6ff', trim = '#8084a3';
function receiver(c: Ctx, broken: boolean) {
  shell(c, cabinet, '#2c2842', ice, () => {
    both(c, [[0, -63], [-52, -60], [-67, -42], [0, -48]], 1, '#acaac9', '#666688');
    both(c, [[-67, -42], [-54, -34], [-51, 35], [-71, 47]], 1, trim, '#4d4b66');
    poly(c, whole([[0, -48], [-49, -45], [-58, -29], [-56, 29], [-45, 40], [0, 45]]), 1, INK);
    rivets(c, twin([[-53, -51], [-63, 31], [-23, 53]]), 3, ice);
    for (let i = -4; i <= 4; i++) box(c, i * 4 - 1, 50, 2, 10, INK);
    if (broken) {
      poly(c, [[-68, 9], [-48, -56], [-21, -61], [-28, -41], [24, -56], [62, -34], [49, 6], [67, 42], [17, 56], [-36, 41]], 1, INK);
      for (let x = -48; x <= 48; x += 12) stroke(c, [[x, -54], [x + 5, -25], [x - 7, 24], [x, 50]], 3, '#ba63fe');
    }
  });
}
function monitor(c: Ctx, bars: boolean) {
  shell(c, whole([[0, -29], [-34, -28], [-39, -21], [-39, 22], [-31, 29], [0, 29]]), '#39374c', trim, () => {
    box(c, -38, -28, 76, 6, trim);
    c.beginPath(); c.roundRect(-34, -21, 58, 43, 8); c.fillStyle = INK; c.fill(); c.save(); c.clip();
    if (bars) {
      ['#cedfff', '#84e6ff', '#8a9cef', '#d585ff', '#7a4ad6'].forEach((col, i) => box(c, i * 11 - 32, -19, 11, 29, col));
      box(c, -32, 13, 27, 6, ice);
    } else {
      box(c, -34, -21, 58, 43, '#3a486c');
      poly(c, [[-33, -20], [-7, -20], [-29, 13]], 1, '#8194b6');
      stroke(c, [[-27, -23], [-9, -7], [-16, -1], [2, 6], [12, 25]], 3, INK);
      stroke(c, [[-11, -6], [1, -11], [15, -7], [28, -21]], 2.5, ice);
    }
    for (let y = -20; y < 21; y += 4) box(c, -34, y, 60, 1.6, '#10103088');
    c.restore();
    for (const y of [-12, 2]) { disc(c, 31, y, 6, INK); disc(c, 30, y - 1, 3, trim); }
    disc(c, 31, 16, 2, '#f89cff');
  });
}
export const deadChannel = bossArt(0x9fb0ff, {
  body: { w: 154, h: 150, draw: c => receiver(c, false) },
  torn: { w: 154, h: 150, draw: c => receiver(c, true) },
  wear: { w: 154, h: 150, draw: c => cracks(c, cabinet, 95, 134, 120) },
  screen: { w: 88, h: 68, draw: c => monitor(c, false) },
  bars: { w: 88, h: 68, draw: c => monitor(c, true) },
  aerial: {
    w: 68, h: 110, draw: c => {
      stroke(c, [[-28, 50], [24, -47]], 7, INK);
      stroke(c, [[-29, 50], [23, -47]], 3, ice);
      for (let i = 0; i < 3; i++) stroke(c, [[-6 - i * 9, -40 + i * 17], [29 - i * 9, -20 + i * 17]], 3, trim);
      eye(c, 24, -47, 4, 4, '#b09aff', '#fff');
    }
  },
  cable: {
    w: 66, h: 102, draw: c => {
      const path: Pts = [[-22, -46], [-16, -15], [12, -7], [22, 9], [6, 31], [8, 43]];
      stroke(c, path, 9, INK); stroke(c, path, 3, ice);
      box(c, 3, 36, 12, 9, INK); box(c, 5, 43, 3, 6, ice); box(c, 12, 43, 3, 6, ice);
    }
  },
  face: {
    w: 116, h: 90, draw: c => {
      c.save(); c.beginPath(); c.roundRect(-53, -41, 106, 80, 15); c.fillStyle = '#131433'; c.fill(); c.clip();
      let seed = 55;
      for (let y = -40; y < 40; y += 2) for (let x = -52; x < 53; x += 3) {
        seed = seed * 16807 % 2147483647;
        const u = Math.abs(x), brow = y > -7 - u * 0.42 && y < 4 - u * 0.22 && u > 6 && u < 43;
        const teeth = u < 31 && y > 17 - u * 0.21 && y < 32 - u * 0.31 && u % 9 > 1;
        box(c, x, y, 3, 2, brow || teeth ? (seed % 5 ? '#fff' : '#98bfff') : seed % 3 ? '#181938' : '#555da4');
      }
      c.restore();
    }
  },
}, (r, p, a) => {
  const snow = is(p, 'static'), card = is(p, 'test-card'), echo = is(p, 'feedback'), last = is(p, 'last-broadcast');
  const y = -4 + Math.sin(p.t * 2) * 4 - p.strike * 13, glitch = Math.sin(p.t * 53) * (snow * 6 + p.second * 2);
  for (let s = -1; s <= 1; s += 2) {
    r.put(a.cable, 56 * s, 72 + y, s * 0.16 + Math.sin(p.t * 3 + s) * 0.12, s);
    r.put(a.cable, 89 * s, 68 + y, -s * 0.35, s * 0.72, 0.72);
    r.put(a.aerial, s * 46, y - 80, s * (card * 0.32 - echo * 0.25), s);
    for (let j = -1; j <= 1; j++) {
      const x = s * (j === -1 ? 70 : j === 1 ? 94 : 107) + glitch * j, h = y + j * 52;
      const test = card > 0 && j === 0, active = last && Math.abs((p.marks[0]?.x ?? 0) - x) < 40;
      r.put(test || active || (j === -1 && s === -p.flip) ? a.bars : a.screen, x, h, s * (j * 0.24 + echo * 0.23), s * (1 + card * 0.14), 1);
      if (echo && j === 1) r.light(r.atlas.ring, x, h, echo, echo, 0xb195ff, echo);
    }
  }
  r.put(either(a.body, a.torn, p), 0, y); wear(r, a.wear, 0, y, p);
  if (p.second > 0.5) for (let s = -1; s <= 1; s += 2) r.put(a.cable, 35 * s, y + 58, s * 0.35 + Math.sin(p.t * 4) * 0.15, s * 0.65, 0.8);
  r.put(a.face, glitch, y, 0, 1 - p.second * 0.13, 1 + snow * 0.1 - p.second * 0.15);
  if (last) {
    const x = p.marks[0]?.x ?? -104 * p.flip;
    r.line(r.atlas.solid, x, y - 28, x, y + 45, 5, 0xe0eaff, 0.9, true);
    r.light(r.atlas.flare, x, 30, 1, 1, 0xdadfff, last, p.t);
  }
  if (card) r.put(a.bars, 0, y + 32, 0, card, card);
  for (let i = 0; i < 4; i++) {
    const h = y - 35 + (p.t * 50 + i * 23) % 72;
    r.line(r.atlas.solid, -46 + glitch, h, 46 + glitch, h, 1 + snow * 4, 0xabcfff, 0.32, true);
  }
  r.light(r.atlas.glow, last ? p.marks[0]?.x ?? 0 : 0, y + 21, 1.2, 1, 0x9080ff, snow + last);
});
