import { flanges, type Piece } from './sets';
import { at, box, e, ink, l, light, many, n, p, scuffs, snow, star } from './materials';

function hand(c: string, shaft: string) {
  const palm = p(c + 'B', 'M-22 -10Q-16 -23 3 -18Q17 -16 19 1L13 14Q-2 26 -17 14Z');
  const digits = many(4, i => at(-9, -13 + i * 8.3,
    p(c + 'Y', 'M-3 -3Q0 -6 6 -5L21 -4Q27 -1 21 5L3 5Q-4 5 -3 -3Z') +
    p(c + 'B', 'M13 -4Q20 -6 23 -1Q24 6 15 4Z') +
    p('rim', 'M-1 -2Q3 -7 17 -4L10 -2Z', .82) +
    p(ink, 'M11 -3L14 3 13 -3Z', .76),
    -6 + i * 4, 1.1 - i * .054, 1));
  const thumb = p(c + 'B', 'M-19 3Q-24 -8 -13 -17L1 -19Q9 -18 11 -11Q10 -7 4 -7L-5 -10 -10 2Z') +
    p('rim', 'M-18 -8Q-10 -25 7 -16Q-7 -18 -18 -8Z') +
    p(c + 'B', 'M-2 -18Q7 -19 10 -12Q11 -7 4 -8L-4 -12Z');

  return palm + shaft + digits + thumb;
}

// A single clean mitten silhouette against the harness. The thumb hooks over
// the strap, leaving the back of the glove free for the squadron star.
export function glove(g: Piece) {
  const { tier, shell, trim, edge, side } = g;
  const c = g.mate ? 'navy' : 'red';
  const dial = at(0, 0, p(edge, flanges[g.set]), 0, .44) + e(ink, 0, 1, 16) + e(trim + 'D', 0, 0, 15) + e('navyB', 0, 0, 11) +
    e(tier >= 5 ? 'amber' : 'woolB', 0, 0, 9) + p('#870925', 'M-5 5L7 -9 0 5Z');
  const band = at(0, 0, box(tier ? shell + 'Y' : 'leatherY', -73, -19, 52, 38, 5) +
    box(edge, -73, -20, 8, 40, 2) + box(side || trim + 'Y', -36, -20, 13, 40, 2) +
    (tier ? at(-51, 0, dial, 0, g.size) : '') + (tier < 2 ? scuffs(-56, 8, .55) : ''), 14);
  return band + at(0, 0,
    p(ink, 'M-32 15V-15Q-24 -33 3 -28Q33 -30 30 -7L27 15Q24 29 -4 26L-26 21Z') +
    p(c + 'B', 'M-28 13L-28 -14Q-20 -28 -3 -24L17 -23Q28 -23 26 -10L24 13Q18 25 -4 22L-22 18Z') +
    p('rim', 'M-27 -10Q-20 -29 20 -21L3 -17Q-12 -19 -27 -10Z') +
    p(c + 'B', 'M-18 -19Q-9 -34 6 -25L15 -18Q16 -9 4 -13L-3 -17Z') +
    p(ink, 'M14 -7L27 -10V-5Z M12 4L26 1V6Z M14 13L25 10V14Z') +
    star(-6, 2, 13), -7);
}

function grip(g: Piece) {
  return l(g.trim, 4, 'M9 1Q26 6 26 -24') +
    p('hide', 'M-13 -46H13L9 -4 12 24 -10 24 -8 -7Z') +
    box(g.trim + 'Y', -12, 20, 25, 7, 2) + p(g.trim, 'M-8 -30H-4L-6 20H-10Z');
}

function launcher(g: Piece) {
  const { trim, tier, shell, shape } = g;
  const tube = box('navy', -16, -86, 32, 59, 5) + box(trim, -16, -83, 32, 25) +
    box(trim, -18, -90, 36, 10, 3) + e(ink, 0, -87, 16, 5) +
    p('red', 'M-13 -88Q-13 -107 0 -129Q13 -108 13 -88Z') + p(light, 'M-9 -94L-1 -121 -5 -94Z');
  return (shape === 2 ? at(0, 0, tube, 0, 1.58, 1) : tube) +
    (tier >= 3 && shape !== 2 ? [-1, 1].map(s => at(s * 24, -14, tube, 0, .79, .79)).join('') : '') +
    at(0, 0, p(shell, 'M-33 -20V-66L-21 -75H21L33 -66V-20Z') +
      box(trim, -35, -28, 70, 10, 3) + many(3, i => box(trim, -35, -68 + i * 7, 70, 4)) +
      e(trim + 'D', 0, -43, 20) + e('navyB', 0, -43, 15) + e(shell + 'B', 0, -43, 12) + star(0, -43, 10), 0, g.size, 1);
}

export function gun(g: Piece, held: boolean) {
  const body = g.tier ? receiver(g) : box('tin', -24, -61, 48, 39, 7) + box('chrome', -12, -86, 24, 27) +
    many(3, i => box('brass', -16, -83 + 8 * i, 32, 5, 2)) +
    box('brass', -21, -91, 42, 13, 4) + e(ink, 0, -86, 19, 7) + e('heart', 0, -85, 12, 5) +
    e('chromeD', 0, -41, 15) + e('navy', 0, -41, 11) + e('tinB', 0, -41, 7) + scuffs(-15, -51, .46);
  const wear = g.tier === 1 ? scuffs(3, -39, .68) : '';
  return (held ? p('leatherB', 'M-14 20Q-43 15 -44 -15Q-44 -30 -28 -30L10 -7 12 14Z') + hand('leather', grip(g)) : grip(g)) + body + wear;
}

// All receivers end at the same tang. The centre of the muzzle is 85 above the palm.
function hive(g: Piece) {
  const { shape, trim, shell, size, tier } = g;
  const cells = shape === 2 ? 5 : tier > 2 ? 7 : 3;
  const hex = 'M-12 -7L0 -14 12 -7V7L0 14 -12 7Z';
  return at(0, -56,
    p(trim, 'M-41 -25L0 -40 41 -25V20L21 38H-21L-41 20Z') +
    many(cells, i => {
      const x = i - (cells - 1) / 2;
      return at(x * 13, -29 + Math.abs(x) * (shape === 2 ? 10 : 4),
        p('red', 'M-6 3Q-8 -17 0 -34Q8 -17 6 3Z') + box(light, -3, -21, 2, 12));
    }) +
    box(trim, -45, -28, 90, 17, 4) + p(ink, 'M-43 -24H43V15L21 31H-21L-43 15Z') +
    many(7, i => at(i > 2 ? (i % 2 ? 12 : -12) : 24 * (i - 1), i > 4 ? 20 : i > 2 ? -20 : 0,
      p(shell, hex) + e(ink, 0, 0, 9) + e(trim + 'B', 0, 0, 6))) +
    p(shell, 'M-39 21L-24 22 -13 35H-26Z M-16 25H0L7 35H-7Z M9 25H23L31 33H17Z'),
    0, size, 1);
}

function ray(g: Piece) {
  const { shape, trim, shell, edge, size, tier } = g;
  const cold = g.set === 'isla';
  const rings = cold ? 5 : 3;
  const vane = cold ? 'M13 -34L39 -116 44 -64 29 -29Z' : 'M9 -32Q19 -73 50 -101L31 -41Z';
  const lens = cold ? e('islaB', 0, -84, 32, 25) + p(snow, 'M-25 -86Q-14 -111 13 -101L0 -97Z') :
    e('redB', 0, -86, 13) + p(light, 'M-5 -89L0 -124 5 -89Z');
  return at(0, 0,
    box(shell, -16, -81, 32, 63, 8) + lens +
    many(rings, i => {
      const w = cold ? 37 - i : 29 - i * 7;
      return box(trim, -w, -44 - i * (cold ? 10 : 20), 2 * w, cold ? 7 : 11, 4) +
        box(ink, -w, -39 - i * (cold ? 10 : 20), 2 * w, 3);
    }) +
    (tier >= 3 ? [-1, 1].map(sign => at(0, 0, p(shell, vane) +
      p(edge, cold ? 'M13 -34L39 -116 32 -58Z' : 'M9 -32Q19 -73 50 -101L25 -54Z'),
      sign * (shape === 1 ? -12 : shape === 2 ? 12 : 0), sign, 1)).join('') : '') +
    box(shell, -24, -39, 48, 22, 5) + box(trim, -25, -26, 50, 7, 2) +
    box(edge, -6, -84, 12, 54, 5) + box(snow, -2, -90, 4, 54, 2) +
    (shape === 2 ? e(trim + 'D', 0, -33, 17) + e(shell + 'B', 0, -33, 12) + star(0, -33, 8) : ''),
    0, (cold ? .94 : .83) * size, 1);
}

function cutter(g: Piece) {
  const { shape, trim, shell, edge, size } = g;
  const count = shape === 1 ? 4 : 3;
  const rotor = () => many(count, i => at(0, 0,
    p(shell + 'D', 'M-6 5Q-39 -36 17 -65Q5 -36 13 -14L4 8Z') +
    p(trim + 'D', 'M-6 5Q-39 -36 17 -65Q-12 -36 1 -3Z') +
    p(edge, 'M13 -14Q5 -36 17 -65Q-2 -38 6 -15Z') +
    p(snow, 'M-15 -18Q-22 -45 17 -65Q-15 -40 -15 -18Z'),
    i * 360 / count));
  const saw = () => {
    const teeth = shape === 2 ? 9 : 14;
    const point = (i: number, r: number) => n(Math.sin(i * 2 * Math.PI / teeth) * r) + ' ' + n(-Math.cos(i * 2 * Math.PI / teeth) * r);
    return p(trim + 'D', 'M' + many(teeth, i => point(i, 65) + ' ' + point(i + .24, 49) + ' ') + 'Z') +
      e(ink, 0, 0, 46) + e(shell + 'B', 0, 0, 41) +
      many(6, i => at(0, 0, p(ink, 'M-8 -35L6 -30 11 -22 -3 -25Z'), i * 60));
  };
  return box(trim, -14, -80, 28, 60, 5) + box(ink, -20, -26, 40, 8, 3) +
    at(0, -85, (g.set === 'nix' ? rotor() : saw()) +
      e(trim + 'D', 0, 0, 21) + e(ink, 0, 0, 16) + e(shell + 'B', 0, 0, 12) + e('amber', 0, 0, 7), 0, .79 * size);
}

function receiver(g: Piece) {
  switch (g.set) {
    case 'rook': return launcher(g);
    case 'hive': return hive(g);
    case 'juno': case 'isla': return ray(g);
    case 'bram': case 'nix': return cutter(g);
  }
}
