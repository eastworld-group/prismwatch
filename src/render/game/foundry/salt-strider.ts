import { both, box, disc, eye, poly, stroke, whole, type Ctx } from '../canvas';
import { either, is, wear } from '../rig';
import { cracks, hazard, INK, rivets, shell, twin } from '../shell';
import { bossArt } from './kit';

const cab = whole([[0, -48], [-27, -48], [-40, -18], [-62, -10], [-55, 17], [-28, 30], [-18, 43], [0, 45]]);
const brass = '#ffbd55', salt = '#fffcef';
function crust(c: Ctx, x: number, y: number, k: number) {
  c.save(); c.translate(x, y); c.scale(k, k);
  for (const [a, b, d] of [[-11, 1, 6], [-5, -5, 8], [5, -2, 6], [12, 2, 4], [0, 4, 5]] as const) {
    c.save(); c.translate(a, b); c.rotate(a * 0.05);
    box(c, -d, -d, d * 2, d * 2, '#87b4c1'); box(c, -d, -d, d * 1.6, d * 1.5, salt);
    c.restore();
  }
  c.restore();
}
function cabin(c: Ctx, broken: boolean) {
  shell(c, cab, '#45323a', brass, () => {
    both(c, [[-26, -46], [0, -46], [0, -12], [-39, -14]], 1, '#e79936', '#aa592e');
    poly(c, whole([[0, -40], [-23, -40], [-30, -19], [0, -15]]), 1, INK);
    both(c, [[-22, -38], [-6, -38], [-14, -21], [-28, -22]], 1, '#89a3ae', '#476075');
    both(c, [[-61, -10], [0, -14], [0, 24], [-54, 16]], 1, '#dd8531', '#a75129');
    hazard(c, -59, 7, 118, 9);
    rivets(c, twin([[-49, -2], [-29, 21]]), 3, salt);
    if (broken) {
      poly(c, [[-35, -43], [-9, -32], [19, -45], [9, -14], [33, -8], [19, 20], [-9, 26], [-32, 8], [-18, -11]], 1, INK);
      for (let x = -14; x <= 14; x += 7) stroke(c, [[x, -27], [x + 6, -5], [x, 17]], 4, '#ff6026');
    }
  });
  crust(c, -17, -47, 1); crust(c, 44, -10, 0.8);
}
export const saltStrider = bossArt(0xffd9a0, {
  cab: { w: 136, h: 142, draw: c => cabin(c, false) },
  torn: { w: 136, h: 142, draw: c => cabin(c, true) },
  wear: { w: 136, h: 110, draw: c => cracks(c, cab, 117, 108, 80) },
  jib: {
    w: 240, h: 78, draw: c => {
      for (const y of [-9, 10]) box(c, -111, y - 4, 222, 8, INK);
      for (let x = -110; x < 110; x += 20) stroke(c, [[x, 9], [x + 10, -9], [x + 20, 9]], 4, '#db8436');
      box(c, -111, -11, 222, 4, brass); box(c, -111, 8, 222, 4, '#ab5832');
      for (const x of [-102, 102]) { disc(c, x, 0, 13, INK); disc(c, x, 0, 9, brass); disc(c, x, 0, 4, INK); }
      crust(c, 78, -12, 1); crust(c, -83, -12, 0.7);
    }
  },
  leg: {
    w: 86, h: 196, draw: c => {
      shell(c, [[-36, -61], [6, -87], [23, -74], [15, 0], [29, 61], [16, 80], [-15, 91], [-21, 72], [-12, 79], [5, 63], [-9, 6], [2, -56], [-34, -36]], '#57414a', brass, () => {
        poly(c, [[-36, -61], [6, -87], [23, -74], [4, -67], [-34, -45]], 1, brass);
        stroke(c, [[9, -60], [0, 3], [15, 65]], 8, '#c78146');
        stroke(c, [[7, -60], [-2, 3], [13, 65]], 3, salt);
        poly(c, [[0, 55], [30, 58], [-12, 90]], 1, '#c2d9dd');
      });
      disc(c, 10, -71, 12, INK); disc(c, 10, -71, 7, '#da8032');
      crust(c, 15, -69, 0.66);
      shell(c, [[-14, -11], [13, -13], [19, 14], [-10, 19]], '#af5626', brass, () => hazard(c, -18, -6, 40, 8));
      crust(c, 1, -13, 0.87); crust(c, 17, 54, 0.62);
      eye(c, 4, 10, 7, 4, '#ff6d22', salt);
    }
  },
  hammer: {
    w: 68, h: 142, draw: c => {
      box(c, -9, -68, 18, 112, INK); box(c, -6, -66, 8, 110, '#9aadb5');
      for (let y = -42; y < 25; y += 12) box(c, -11, y, 22, 5, '#765140');
      shell(c, whole([[0, 21], [-17, 21], [-29, 39], [-26, 60], [-17, 65], [0, 65]]), '#865332', brass, () => hazard(c, -30, 36, 60, 14));
    }
  },
  lens: {
    w: 66, h: 48, draw: c => {
      shell(c, whole([[0, -12], [-28, -19], [-22, 5], [0, 19]]), INK, brass, () => eye(c, 0, 0, 11, 9, '#ff521a', salt));
    }
  },
}, (r, p, a) => {
  const swing = is(p, 'hook-swing'), spray = is(p, 'salt-spray'), stomp = is(p, 'stomp'), run = is(p, 'gallop');
  const gait = p.t * 3.8 + run * 12, y = -26 + 4 * Math.cos(gait * 2) - p.strike * 9;
  for (let s = -1; s <= 1; s += 2) r.line(r.atlas.solid, 0, y - 63, s * 102, y - 20, 3, 0xffdf96, 1);
  r.put(a.jib, 0, y - 20, 0.025 * Math.sin(gait));
  for (let i = 0; i < 4; i++) {
    const s = i % 2 ? 1 : -1, back = i < 2, k = back ? 0.8 : 1, step = Math.sin(gait + i * 3.14 + (back ? 1.7 : 0));
    const lift = s === -p.flip && !back ? swing : 0, x = s * (back ? 65 : 97), h = y + 55 + step * 10 - 16 * lift;
    r.put(a.leg, x, h, step * 0.12 - s * (lift * 0.31 - p.strike * 0.15), s * k, k, back ? 0xa9a1a6 : 0xffffff);
    r.light(r.atlas.glow, x, h + 10, 0.8, 0.8, 0xffab51, back ? spray : lift);
  }
  const foot = 37 - 30 * stomp + 28 * p.strike;
  r.put(a.hammer, 0, foot);
  r.light(r.atlas.glow, 0, foot + 52, 1, 0.6, 0xff9334, stomp);
  r.put(either(a.cab, a.torn, p), 0, y); wear(r, a.wear, 0, y, p);
  r.put(a.lens, p.drift * 9, y + 3 + p.second * 13, 0, 1 + p.second * 0.15, 1 + p.wind * 0.3);
  if (spray) for (let i = 0; i < 10; i++) {
    const d = (p.t * 2 + i * 0.21) % 1;
    r.light(r.atlas.star, (i % 2 ? 1 : -1) * (67 + 13 * d), 30 + d * 40, 0.25, 0.25, 0xfffee6, spray * (1 - d), i + p.t);
  }
  if (run) r.light(r.atlas.flare, p.marks[0]?.x ?? 0, 40, 1.3, 1.3, 0xffda95, run, p.t * 5);
});
