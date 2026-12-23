import { both, box, disc, poly, radial, stroke, whole, type Ctx } from '../canvas';
import { cracks, INK, rivets, shell, twin } from '../shell';
import { either, is, wear } from '../rig';
import { bossArt } from './kit';

const lilac = '#d0a8ff', bright = '#fff4ff';
const mask = whole([[0, -68], [-27, -53], [-53, -58], [-76, -25], [-65, 22], [-46, 45], [0, 68]]);
function frame(c: Ctx, broken: boolean) {
  shell(c, mask, '#26233f', lilac, () => {
    both(c, [[0, -68], [-26, -51], [-53, -57], [-73, -26], [-48, 2], [0, -22]], 1, '#9985bf', '#5d538a');
    both(c, [[0, 67], [-45, 44], [-64, 18], [-24, 24]], 1, '#746498', '#463964');
    rivets(c, twin([[-46, -45], [-55, -35], [-24, 47]]), 3, bright);
    if (broken) {
      both(c, [[-8, -46], [-50, -61], [-33, -27], [-80, -1], [-42, 10], [-60, 46], [-20, 28]], 1, INK, INK);
      for (const x of [-54, 54]) for (let i = 0; i < 5; i++) disc(c, x, 12 * i - 26, 4, '#ff68d8');
    }
  });
  disc(c, 0, 0, 51, INK); disc(c, -1, -1, 47, lilac); disc(c, 0, 0, 44, INK);
}

function lens(c: Ctx, broken = false) {
  radial(c, 40, [[0, '#fff'], [0.35, '#ffcaff'], [0.62, broken ? '#ff3679' : '#be62ff'], [0.89, '#4c197f'], [1, '#ffbeff']]);
  for (let i = 0; i < 36; i++) {
    c.save(); c.rotate(i * Math.PI / 18); box(c, -0.8, 21, 1.6, 9 + i % 5, '#ffffff68'); c.restore();
  }
  poly(c, whole([[0, -32], [-11, -8], [-10, 11], [0, 34]]), 1, INK);
  disc(c, -14, -18, 7, bright); disc(c, -23, -10, 3, bright);
}
export const thousandEyes = bossArt(0xd0a8ff, {
  mask: { w: 162, h: 146, draw: c => frame(c, false) },
  broken: { w: 162, h: 146, draw: c => frame(c, true) },
  scars: { w: 162, h: 146, draw: c => cracks(c, mask, 27, 124, 96) },
  iris: { w: 88, h: 88, draw: lens },
  exposed: { w: 88, h: 88, draw: c => lens(c, true) },
  orb: {
    w: 54, h: 54, draw: c => {
      disc(c, 0, 0, 25, INK); disc(c, -1, -1, 22, '#9172bd'); disc(c, 0, 0, 19, INK);
      c.save(); c.scale(0.4, 0.4); lens(c); c.restore();
    }
  },
  pane: {
    w: 66, h: 146, draw: c => {
      shell(c, whole([[0, -68], [-27, -28], [-21, 38], [0, 68]]), '#35277399', lilac, () => {
        both(c, [[0, -67], [-26, -28], [-20, 36], [0, 66]], 1, '#a4cbffba', '#6261c396');
        poly(c, [[-29, 4], [23, -42], [26, -27], [-23, 20]], 1, '#ffffff7a');
        stroke(c, [[-21, 35], [-26, -28], [0, -66]], 3, bright);
        rivets(c, twin([[-16, 32], [-21, -24]]), 2, bright);
      });
    }
  },
}, (r, p, b) => {
  const stare = is(p, 'stare'), glare = is(p, 'glare'), tears = is(p, 'tears'), all = is(p, 'all-seeing');
  const blink = 1 - Math.pow(Math.max(0, Math.cos(p.t * 1.4)), 60) * 0.93;
  const open = Math.max(0.1, blink, p.wind), spread = all * 14 + p.second * 6 - p.strike * 17;
  for (let i = -4; i <= 4; i++) {
    const angle = i * 0.60 + Math.sin(p.t * 2 + i) * 0.05;
    const reach = 73 + spread + Math.sin(p.t * 3 + i) * 5;
    if (p.second > 0.5 && (i === -3 || i === 2)) continue;
    r.put(b.pane, Math.sin(angle) * reach, -Math.cos(angle) * reach, angle, 0.86, 0.86);
  }
  r.put(either(b.mask, b.broken, p), 0, 0); wear(r, b.scars, 0, 0, p);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const angle = i * 0.44 + 0.23, x = s * Math.sin(angle) * (77 + spread), y = -Math.cos(angle) * 68;
      const size = 0.6 + 0.19 * Math.sin(i * 4 + p.t) + all * 0.28;
      r.put(b.orb, x, y, 0, size, size * open);
    }
    const x = s * (101 + spread + stare * 10 + (s === p.flip ? glare * 21 : 0)), y = 20 + Math.sin(p.t * 3 + s) * 4;
    r.put(b.orb, x, y, 0, 1, open);
    r.put(b.orb, s * 88, 53 + tears * 13, 0, 0.78, 0.78 * open);
    r.light(r.atlas.glow, s * 93, 58, 0.9, 1.4, 0xc471ff, tears);
    r.light(r.atlas.glow, x, y, 1, 1, 0xd870ff, stare + (s === p.flip ? glare : 0));
  }
  const size = 1 + stare * 0.25 - p.strike * 0.2;
  r.put(either(b.iris, b.exposed, p), Math.sin(p.t) * 4, 4 + stare * 9, 0, size, open * size);
  if (all) for (const m of p.marks) if (m.open) r.light(r.atlas.flare, m.x, m.y, 2, 2, 0xf999ff, 1, p.t * 3);
});
