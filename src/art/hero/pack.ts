import type { Piece } from './sets';
import { at, box, e, ink, jet, l, many, p, scuffs, snow } from './materials';

function ropes() {
  const twine = (d: string) => l('#381622', 8, d) + l('#cd8842', 6, d) + l('#ffde92', 5, d, .86, 'stroke-dasharray="2 3"');
  return twine('M-35 69Q12 79 133 69') + twine('M-35 76Q17 90 133 75') +
    twine('M-34 145Q6 150 58 120') + twine('M-34 151Q13 154 62 127') +
    twine('M-4 80L40 136M38 75L-20 147') +
    e('leatherB', 12, 106, 9) + twine('M6 100L19 111');
}

function bottle(g: Piece, flying: boolean) {
  const { tier, trim, shell, edge } = g;
  const nose = !tier ? p('tinB', 'M-33 46V17L-23 8 -24 -3 4 -7 27 -3 33 10V46Z') +
    p('navyD', 'M-32 17L-13 21 -5 12 20 -1 -5 19 -8 25Z') + scuffs(9, 35, .65) + scuffs(-7, 65) :
    p(shell, g.set === 'rook' ? 'M-33 46V3L-20 -13H20L33 3V46Z' : 'M-33 46Q-33 4 0 -16Q34 5 33 46Z') +
    p(snow, 'M-23 30Q-23 11 -3 -10Q-15 6 -16 27Z', .84) +
    many(3, i => box('navy', -32, 26 + 6 * i, 64, 4, 2));
  return jet(0, 224, 42, flying ? 213 : tier ? 105 : 54) +
    p('navy', 'M-19 176H19L26 224Q0 233 -26 224Z') +
    many(4, i => box(trim, -21 - i, 190 + i * 9, 42 + i * 2, 6, 2)) +
    (tier >= 3 ? at(0, 201, p(shell, 'M-22 -19L-32 27 -15 12H15L32 27 22 -19Z') +
      box(edge, -28, 3, 56, 6, 2) + (tier >= 5 ? box(edge, -29, 13, 58, 6, 2) : ''),
      0, .7 + (tier - 3) * .08, 1) : '') +
    p(trim, 'M-33 39H33V162Q32 184 9 193H-9Q-33 184 -33 162Z') +
    nose + box(edge, -34, 45, 68, 7, 3) + p('shade', 'M-33 52H33V95H-33Z') +
    p(snow, 'M-22 53L-14 53 -18 131 -22 147Z', .55) +
    many(2, i => at(0, i ? 149 : 75, box('leather', -34, 0, 68, 17, 2) + box(edge, -35, 0, 70, 4, 1) + box(edge, -35, 13, 70, 4, 1))) +
    (!tier ? at(0, 116, box('brass', -24, -18, 48, 42, 3) + scuffs(4, 4, .65), -7) + ropes() :
      p(shell, 'M-32 92L-6 109 31 92 0 140 -9 148 -15 139Z') +
      e(trim, -4, 114, 15) + e(ink, -4, 114, 10) + e('amber', -4, 114, 6) +
      (tier >= 3 ? box(shell, -33, 54, 66, 14) : tier === 1 ? scuffs(4, 62) : ''));
}

// Relative to the left shoulder, in the spine frame.
export function tanks(g: Piece, flying: boolean) {
  const { tier, trim } = g;
  const x = tier ? -107 - 6 * tier : -105, y = tier ? -47 - 8 * tier : -50;
  const size = tier ? .67 + tier * .066 : .8;
  const bar = (cy: number) => box('navy', x, cy, -x + 46, 18, 6) + box(trim, x, cy + 2, -x + 46, 6, 2);
  const tank = bottle(g, flying);
  const pair = tier ? at(x + size * 68, y + 12, tank + p('#141834', 'M-31 42H32V161H-31Z', .29), 0, .94 * size) : '';
  // A salvaged pipe doubles as the second pickup rail on the single bottle.
  const rail = tier ? '' : box('tin', -130, -62, 75, 10, 4) + box('tin', -66, -58, 10, 62, 3) +
    box('brass', -73, -61, 23, 9, 2) + box('brass', -130, -65, 23, 9, 2);
  const mount = p('hide', 'M-27 -3H59V130L-22 92Z') + bar(-2) + bar(86) + rail;
  return { x, y, size, mount, bottles: pair + at(x, y, tank + engine(g), 0, size) };
}

function engine(g: Piece) {
  const { trim, shell, edge } = g;
  if (!g.tier) return '';
  switch (g.set) {
    case 'rook':
      return p(shell, 'M-34 94L-10 120 -34 149 -43 139V101Z') +
        p(trim, 'M-43 100H-36V141H-43Z');
    case 'juno':
      return p(shell, 'M-22 157Q-37 31 -72 -19Q-28 -3 -8 91L9 139Z') +
        p(trim, 'M-72 -19Q-28 -3 -8 91L-19 78Q-46 4 -72 -19Z') +
        p(snow, 'M-72 -19L-31 99 -48 70Z');
    case 'nix':
      return at(4, 91, e(trim, 0, 0, 67) + e(ink, 0, 0, 61) +
        many(9, i => at(0, 0, p(shell, 'M-8 -9Q-33 -48 14 -59L-1 -18Z') +
          p(trim, 'M-9 -9Q-33 -48 14 -59L-14 -33Z'), i * 40)) +
        e(trim, 0, 0, 24) + e('navy', 0, 0, 19) + e('amber', 0, 0, 12), -12, .85, 1);
    case 'hive':
      return box(ink, -36, 49, 74, 108, 13) +
        many(7, i => at(i > 2 ? (i % 2 ? 14 : -14) : 26 * (i - 1), i > 4 ? 124 : i > 2 ? 78 : 101,
          p(shell, 'M-13 -7L0 -14 13 -7V7L0 14 -13 7Z') + e(ink, 0, 0, 9) + e(trim, 0, 0, 5))) +
        p(shell, 'M-35 51H-18L-29 67H-37Z M-10 51H8L-3 67H-21Z M16 51H34L23 67H5Z');
    case 'isla':
      return box('navy', -36, 46, 76, 109, 19) +
        many(5, i => box(i % 2 ? trim : shell, -44, 48 + i * 21, 90, 15, 6)) +
        p(edge, 'M-7 129L-14 70 0 48 14 70 7 129 0 148Z') + p(snow, 'M0 55L5 128 0 141Z');
    case 'bram':
      return e(trim, 0, 96, 47, 81) + box(shell, -46, 53, 92, 93, 21) +
        many(2, i => box(trim, -49, 54 + i * 76, 98, 15, 5) + many(5, j => e(ink, -39 + j * 19, 61 + i * 76, 3))) +
        e('navy', 0, 98, 30) + e(trim, 0, 98, 25) + e(ink, 0, 98, 19) +
        p('#ff8c1e', 'M-13 108V92H-8V110Z M-3 114V81H3V114Z M8 110V89H13V108Z');
  }
}
