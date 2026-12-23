import { flanges, type Piece } from './sets';
import { at, box, e, glint, ink, l, light, many, p, scuffs } from './materials';

function comb(g: Piece) {
  const { trim, edge, shape, size, shell, mate } = g;
  // Squadron lamp sits astride the brow. Rusty's heavy build has two
  // short, vented cooling blocks instead of the stepped racing comb.
  if (mate) return box('navy', -29, -51, 54, 24, 7) + box(trim, -27, -55, 50, 21, 6) +
    box(shell, -20, -51, 39, 14, 4) + e(ink, 10, -44, 12) + e('amber', 10, -44, 9) +
    p(light, 'M-19 -49H-1V-46H-19Z M-19 -43H-4V-40H-19Z');
  if (shape === 2) return p(edge, 'M-40 -17L-29 -48H22L36 -26 -9 -30Z') +
    many(2, i => at(i * 29 - 12, -44, box(trim, -15, -12, 23, 23, 4) + box(shell, -12, -10, 17, 18, 2) +
      p(ink, 'M-10 -7H4V-3H-10Z M-10 0H4V4H-10Z'), -10));
  const sweep = shape === 1 ? 1.55 : 1;
  const fins = many(3, j => {
    const i = 2 - j;
    return at(-18 + i * 12, -33 - i * 8,
      p(ink, 'M-19 14Q-8 -3 21 -7L16 4 12 7 -6 12Z') +
      p(trim, 'M-19 11Q-9 -5 21 -7L16 0Q-7 1 -19 11Z') +
      p(light, 'M-18 10Q-10 -5 21 -7L20 -4Q-5 -4 -18 10Z'), 0, sweep, size);
  });
  return fins;
}

export function helmet(g: Piece) {
  const { trim: jaw, shell: crown, side, tier, mate } = g;
  const scrap = !tier;
  const filter = (tier ? at(-30, 16, p(g.edge, flanges[g.set]), 0, .42 * g.size) : '') + e(ink, -28, 17, 17, 16) + e(jaw + 'D', -30, 16, 15) + e('navyB', -31, 16, 11) +
    e(side || jaw, -32, 16, 8) + e(ink, -32, 16, 5) + e('amber', -32, 16, 3);
  return (
    p(jaw, 'M-40 -5Q-36 -39 4 -40Q45 -39 44 -4L42 23 30 41 4 44 -32 28Z') +
    p('navyD', 'M-36 13L-11 19 8 40 30 40 23 45 2 44 -31 29Z') +
    p(jaw, 'M-20 9L43 6 43 25Q38 39 28 41L11 41Q2 39 -20 9Z') +
    p('shade', 'M-15 10H43L40 21 13 29 -1 24Z') +
    p('rim', 'M0 27Q15 35 42 24L37 30Q12 37 0 27Z', .65) +
    p('navy', 'M-35 -17Q2 -26 43 -16L47 -6 45 15Q24 27 -17 17L-34 4Z') +
    p('visor', 'M-31 -15Q10 -27 42 -15Q47 -9 43 11Q27 20 -15 13L-31 1Z') +
    p('#93b7ea', 'M-24 -12Q5 -19 43 -13L43 -6Q26 -2 16 -3L12 1 -5 -2Z', .33) +
    p('#ffdb98', 'M-16 -12L-4 -14 -11 5 -20 0Z M1 -14L5 -14 -2 5 -5 4Z', .44) +
    e('halo', 12, 12, 36, 13, .78) +
    p('edge', 'M-28 1Q7 20 44 7L43 14Q13 27 -17 13Z') +
    p(light, 'M-14 12Q19 20 42 11Q21 22 -14 12Z') +
    (scrap ? l('#ffdbb2', 2.2, 'M8 -15L11 -7 2 -3 7 4 4 10M2 -3L-4 -6M7 4L14 2') : '') +
    p(crown + 'B', 'M-43 9Q-45 -37 -10 -43Q27 -49 45 -15Q-3 -19 -25 -9L-29 8Z') +
    p('rim', 'M-43 2Q-42 -40 -10 -43Q20 -48 38 -24Q-6 -60 -31 -16L-39 4Z') +
    p(jaw, 'M-39 -9Q-5 -29 45 -18L48 -11Q11 -19 -30 -6L-38 8Z') +
    p(light, 'M-33 -12Q-6 -26 45 -18L46 -16Q6 -22 -33 -12Z') +
    (tier < 2 ? scuffs(-12, -26, .52) + p('navyD', 'M-37 -20L-25 -14 -14 -20 -26 -18Z') :
      many(3, i => at(-25 + i * 8, -19, p(jaw, 'M-5 0L8 -15 12 -14 2 0Z')))) +
    comb(g) + filter + (tier >= 5 ? glint(-33, -24, .65) : '') +
    (side ? p(side, 'M-42 -11Q-34 -34 -8 -43L-14 -25 -30 -17 -22 -30Z') : '') +
    (mate ? p(jaw, 'M-8 10L45 0 42 26 25 50 -1 33Z') + p(ink, 'M1 17L40 9 28 33Z') : ''));
}
