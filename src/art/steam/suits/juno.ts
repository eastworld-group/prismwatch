import type { Suit, Tier, Build } from '../contract';
import {
  ink, outer, inner, bs, b, bl, c, cl, l, ls, ll, m, is, ml, ts, t, tl, glass, w, wl, hot, sun, trim, shell,
  g, xy, p, f, box, e, disc, facet, hub, band, stud, patch, line, tube, mark, repeat, vents, vapour
} from '../kit';

const reach = (i: Tier) => [114, 146, 177, 190, 202, 211, 221, 231][i]!;
const butt = (i: Tier) => [0, 65, 94, 124, 175, 260, 324, 392][i]!;
const ember = '#ff5821';
const ring = (x: number, len: number, height: number, a: string, y = -39) => xy(x, y, band(0, 0, height, len, a), -90);

// The counterweight is a sliding rail. It carries most of the length behind the hand.
function rail(i: Tier) {
  const end = butt(i), metal = trim(i);
  return xy(-end, -39,
    box(0, -22, end, 45, 12, m, outer) + line('M10 -12H' + (end - 9), ml, 6) +
    (i >= 3 ? xy(end * .48, 0, g(i >= 5 ? 'scale(1 1.35)' : '', box(-end * .27, -31, end * .54, 66, 18, t, outer) +
      box(-end * .22, -22, end * .44, 43, 12, ts) + line('M' + (-end * .175) + ' -3h' + end * .35, i >= 5 ? glass : b, i >= 5 ? 24 : 7) + line('M' + (-end * .17) + ' -10h' + end * .24, wl, 4))) : '') +
    facet('M0 -43Q19 -44 50 -25L54 24L8 38L0 34Z', i >= 4 ? t : l,
      'M2 -9L51 14L52 24L6 37Z', 'M6 -39L44 -26L23 -21L4 -28Z') +
    ring(-5, 15, 94, metal, 0) +
    (i >= 5 ? p('M22 28L106 23L73 60L-7 72Z', t) + line('M16 59L67 48L88 30', metal, 6) +
      ring(53, 16, 86, metal, 0) +
      tube(`M82 34V56H${end - 65}L${end - 48} 28`, b, 12) +
      (i >= 6 ? box(end - 122, 44, 40, 22, 7, metal) + vents(end - 113, 48, 3, 6, 19) : '') + mark(30, 0, w) : '') +
    (i === 7 ? ring(80, 10, 58, b, 0) + ring(243, 18, 99, w, 0) + ring(266, 9, 60, b, 0) : ''));
}
function reservoir(x: number, len: number, h: number, i: Tier, fire: boolean) {
  const glow = fire ? ember : glass;
  return xy(x, -39, box(0, -h / 2, len, h, h / 4, fire ? bs : ts, outer) +
    box(4, -h * .42, len - 8, h * .68, 12, glow, 0) +
    box(6, -h * .31, len - 12, h * .34, 8, fire ? hot : '#b4fff8', 0) +
    line('M12 ' + (-h * .27) + 'h' + (len * .57), wl, 5) +
    (i >= 4 ? repeat([.26, .52, .78], k => xy(len * k, 0, line('M-6 ' + (-h * .44) + 'L6 ' + h * .43, fire ? sun : tl, 6))) : '') +
    repeat([0, len - 12], v => ring(v, 12, h + 9, trim(i), 0)));
}
function lance(i: Tier) {
  const n = reach(i), metal = trim(i), radius = 12 + i * 6;
  return rail(i) + ring(5, n - 6, 32 + i * 3, m) +
    (i >= 2 ? ring(5, 13, 47, metal, -75) + ring(-39, 96, 23, m, -96) + ring(-47, 16, 37, l, -96) +
      ring(31, 36, 42, metal, -96) + e(67, -96, 8, 20, is) + e(69, -96, 5, 13, glass, 0) : '') +
    reservoir(50, 42 + i * 7, 33 + i * 6, i, false) +
    (i >= 3 ? repeat(Array.from({ length: i - 2 }, (_, j) => j), j => {
      const x = 92 + i * 7 + j * 12;
      return e(x, -39, 10, 28 + i * 3 + j * 3, ts, outer) + e(x + 1, -39, 7, 26 + i * 3 + j * 3, j % 2 ? glass : metal, 0);
    }) : '') +
    ring(n - 29, 29, 2 * radius, metal) + e(n, -39, 12, radius, m, outer) + e(n + 2, -39, 9, radius - 6, glass) +
    e(n + 4, -39, 4, radius * .55, wl, 0);
}
function bell(i: Tier) {
  const n = reach(i);
  return ring(-192, 237, 65, m) + ring(-201, 32, 108, trim(i)) +
    reservoir(-174, 154, 104, i, true) +
    (i >= 6 ? xy(0, 64, reservoir(-177, 133, 39, i, true)) + tube('M-189 6V28H-170M-44 28H6V-15', c, 13) : '') +
    (i === 7 ? ring(-165, 21, 158, w, -10) + ring(-85, 13, 154, b, -10) +
      hub(-143, -32, 29, 29, m) + disc(-143, -32, 20, ember) + f('M-147 -15Q-165 -20 -149 -39L-146 -31L-137 -51Q-124 -15 -147 -15Z', sun) : '') +
    xy(n, -39, g('scale(' + (.65 + i * .05) + ')',
      facet('M-186 -39Q-74 -37 -18 -87L-13 -103L10 -91L-4 70L-29 77L-37 71Q-96 33 -186 39Z', c,
        'M-185 3Q-86 10 -8 49L-25 87Q-84 35 -185 38Z',
        'M-180 -32Q-68 -32 -24 -71L-37 -35L-163 -21Z') +
      p('M-160 -36Q-135 -98 -61 -111L-99 -75L-95 -61L-51 -84L-68 -41L-144 -13Z', m) +
      f('M-145 -42L-79 -97L-117 -53L-95 -55Z', bl) +
      p('M-168 38Q-126 95 -50 80L-93 51L-125 13Z', t) +
      line('M-120 46L-89 67', bl, 5) +
      ring(-180, 30, 104, trim(i), 0) + ring(-142, 14, 85, b, 0) +
      e(-10, 0, 29, 76, trim(i), outer) + e(-5, 0, 23, 68, is) + e(0, 0, 18, 58, ember) +
      e(3, 0, 12, 51, hot, 0) + e(5, 0, 6, 34, sun, 0) +
      (i >= 6 ? repeat([-1, 1], sign => g('scale(1 ' + sign + ')', p('M-93 -20Q-42 -33 -22 -72L-48 -19L-70 -8Z', i === 7 ? w : bl, inner))) : '') +
      hub(-107, 0, 26, 26, m) + disc(-107, 0, 17, ember) + mark(-107, 0, sun)));
}
function ray(i: Tier) {
  const n = reach(i), metal = trim(i), r = 22 + 3 * i;
  const fins = repeat(i >= 3 ? [-90, -73, -56] : [-73, -56], (x, j) =>
    ring(n + x, 11, 72 - j * 10, i >= 3 ? t : metal) + line('M' + (n + x + 5) + ' -63v37', i >= 3 ? glass : wl, 4));
  return rail(i) + ring(26, n - 43, 24, m) + line('M37 -40H' + (n - 23), glass, 10) +
    (i >= 2 ? reservoir(28, n - 118, 39, i, false) : '') + fins +
    ring(n - 32, 24, r * 2, metal) + e(n - 10, -39, 12, r, ts, 6) +
    e(n - 8, -39, 8, r - 5, glass, 0) + e(n - 6, -43, 4, r * .54, wl, 0) +
    (i >= 2 ? ring(0, 11, 37, metal, -77) + ring(-57, 110, 21, m, -93) +
      ring(-61, 16, 36, l, -93) + ring(28, 31, 38, metal, -93) + e(59, -93, 7, 17, glass) : '');
}

function torch(i: Tier) {
  const n = reach(i), metal = trim(i), x = 23 - butt(i);
  const fuel = band(0, -35, 29, 37, metal, 6) + box(-28, -6, 56, 106, 26, m, 7) +
    box(-22, 4, 44, 89, 20, ember, 0) + f('M-17 76L-13 38L-4 54L5 20Q31 82 -4 88Z', hot) +
    line('M10 8L15 16V31', wl, 5) + band(0, 50, 59, 15, metal) + band(0, 87, 54, 13, metal);
  const pilot = tube('M-83 -16L-70 -55H-55', b, 9) +
    p('M-60 -53Q-63 -84 -23 -99L-33 -81L0 -89Q-4 -52 -31 -48L-25 -42Q-47 -36 -60 -53Z', ember, 5) +
    f('M-55 -54L-38 -75L-40 -61L-12 -78Q-30 -45 -55 -54Z', sun);
  return tube('M' + x + ' -96H0V-50', c, 14) +
    ring(x, n - x - 55, 35, m) + xy(x, -69, fuel) +
    (i >= 3 ? xy(x + 52, -54, g('scale(.78)', fuel)) : '') +
    (i >= 2 ? tube('M32 -32V-76H72L84 -56', metal, 9) + hub(35, -76, 10, 10, c) : '') +
    xy(n, -39, g('scale(' + (.68 + i * .09) + ')',
      facet('M-128 -23Q-50 -21 -21 -61V61Q-59 23 -128 23Z', c,
        'M-125 3Q-57 8 -26 31V53Q-57 21 -125 20Z', 'M-121 -18Q-61 -16 -29 -43L-41 -23L-117 -9Z') +
      ring(-118, 22, 61, metal, 0) + e(-21, 0, 21, 63, metal, 7) +
      e(-17, 0, 15, 53, is) + e(-13, 0, 10, 43, ember, 0) + e(-9, 0, 5, 29, sun, 0) + pilot)) +
    (i === 4 ? hub(x + 27, -86, 20, 20, b) + disc(x + 27, -86, 14, w) +
      xy(x + 27, -86, line('M-5 5L7 -5', ink, 4)) : '');
}

// Comet. The same blue flame runs through the sight, fuel cell and burners.
function plume() {
  return p('M-7 -18Q22 -34 43 -19L32 -14L75 -9L51 5L61 11Q23 28 -7 16Z', ember, 5) +
    f('M-4 -13L26 -16L16 -8L55 -6L29 6L42 8L-4 13Z', sun) +
    f('M-4 -8L30 -2L-4 8Z', wl);
}

function comet(i: Tier) {
  const metal = trim(i), end = butt(i), n = reach(i), open = i === 7;
  // A tapered glass stock with a flame wrapped round the central light guide.
  const cell = g('scale(' + ((end - 54) / 320) + ' ' + (i === 4 ? .69 : 1) + ')',
    facet('M0 -26L72 -53H261L320 -22V22L260 53H72L0 26Z', t,
      'M4 4L89 30H276L316 15L257 51H72L3 24Z', 'M17 -30L74 -50H253L214 -37H85Z') +
    box(57, -37, 216, 74, 34, ts, 7) + box(63, -31, 203, 62, 30, ember, 0) +
    f('M68 -6L133 -26L115 -14L181 -22L166 -11L245 -19L257 7L184 22L197 11L109 20L128 10Z', sun) +
    f('M85 0L208 -12Q260 -27 254 0Q251 25 209 13Z', glass) +
    line('M137 0H243M85 -22H122', wl, 6) +
    repeat([64, 259], x => ring(x, 15, 100, metal, 0)) +
    (i >= 6 ? tube('M77 37L108 68H250L278 38', c, 15) + line('M114 68H238', hot, 7) : ''));
  const stock = xy(-end, -39, ring(0, end + 15, 46, m, 0) + xy(6, 0, cell) +
    (i >= 5 ? repeat([-1, 1], sign => g('scale(1 ' + sign + ')',
      facet('M105 37L53 67L1 89L22 22L56 19Z', t, 'M7 83L26 27L44 24L33 55Z', 'M33 32L54 24L94 38Z') +
      line('M17 72L70 45', metal, 8))) : '') + ring(0, 19, 75, metal, 0));

  // The outer pair of jets rides on the lens collar. At full power the
  // horns swing apart, exposing a second, concentric burner.
  const horn = facet('M-151 25Q-92 29 -62 79L-81 93Q-112 57 -158 53Z', c,
    'M-144 40L-95 60L-79 88Q-109 57 -151 51Z', 'M-129 33Q-89 41 -73 76L-103 51Z') +
    xy(-78, 79, p('M-29 -11L6 -24L19 26L-19 13Z', t, 6) +
      xy(14, 0, g('scale(' + (open ? 1.13 : i >= 6 ? .95 : .56) + ' .94)', plume())) +
      ring(3, 14, 53, metal, 0) + line('M17 -17V17', hot, 6), open ? -15 : -5);
  const head = xy(n, -39, g('scale(' + (i === 4 ? .72 : i === 5 ? .85 : i === 6 ? .93 : 1) + ')',
    (i >= 5 ? repeat([1, -.91], sign => g('scale(1 ' + sign + ')', xy(-144, 33, xy(144, -33, horn), open ? 5 : -6))) : '') +
    ring(-176, 161, 53, ts, 0) + box(-167, -19, 150, 38, 15, glass, 0) +
    line('M-155 -8H-25', wl, 10) +
    repeat(i === 4 ? [-121, -80] : [-143, -109, -75], (x, k) => {
      const h = 38 + k * 9;
      return xy(x, 0, e(0, 0, 14, h, bs, 7) + e(3, 0, 10, h - 3, ember, 0) +
        line('M5 ' + (8 - h) + 'Q-5 0 5 ' + (h - 8), i >= 6 ? sun : hot, 8) +
        (i >= 6 ? line('M4 -24Q0 0 4 24', wl, 4) : ''), -6);
    }) +
    facet('M-66 -24L-34 -53V53L-66 24Z', t, 'M-63 3L-36 19V45L-63 20Z', 'M-62 -23L-37 -46V-29Z') +
    ring(-43, 25, 114, metal, 0) + e(-19, 0, 27, 58, is, 7) +
    e(-15, 0, 23, 51, ember, 0) + e(-12, 0, 20, 44, sun, 0) +
    e(-5, 0, 21, 41, ts, 5) + e(-2, 0, 16, 35, glass, 0) + e(2, -2, 7, 23, wl, 0) +
    (open ? repeat([-1, 1], sign => xy(-43, 45 * sign, g('scale(.64 .42)', plume()), -sign * 9)) : '')));
  return stock + ring(-8, n - 30, 38, m) + ring(38, 70, 48, ts) +
    box(40, -56, 65, 34, 9, glass, 0) + line('M50 -48H98', wl, 7) + head +
    tube('M18 -22Q47 34 83 -19', metal, 10) +
    facet('M-63 -55L-37 -79H39L69 -53L41 -12H-36Z', t,
      'M-57 -53L-34 -33H50L39 -15H-34Z', 'M-42 -65L-34 -76H37L57 -56L17 -64Z') +
    line('M-39 -55H40', glass, 7) + hub(0, -46, 29, 29, metal, 6) + disc(0, -46, 19, ts) +
    mark(0, -46, wl, 1.23);
}

function gun(i: Tier, build: Build) {
  const fire = build === 1;
  const grip = box(-14, -55, 28, 92, 7, l, outer) + band(0, 26, 35, 15, trim(i));
  if (i >= 4 && build === 2) return grip + comet(i);
  if (i < 5) return grip +
    (fire ? torch(i) : ray(i)) +
    facet('M-34 -62L-22 -73H31L49 -47L33 -17H-28Z', shell(i),
      'M-30 -50L-12 -34H39L30 -21H-25Z', 'M-27 -62L-17 -69H28L37 -56Z') +
    (i === 1 ? patch(5, -44) : hub(5, -44, 19, 19, trim(i)) + disc(5, -44, 11, fire ? ember : glass)) +
    (i === 4 ? tube('M27 -22Q50 25 76 -18', b, 9) : '');
  return grip +
    (fire ? bell(i) : lance(i)) +
    facet('M-55 -54L-29 -77H42L60 -56L45 -12H-33Z', shell(i),
      'M-52 -54L-15 -30H49L43 -13H-32Z', 'M-38 -62L-22 -74H39L55 -57L24 -62Z') +
    vents(-21, -61, 3, 9, 22) + hub(24, -43, 17, 17, trim(i)) + disc(24, -43, 9, fire ? ember : glass) +
    (i >= 4 ? tube('M35 -16Q44 19 73 12Q90 10 90 -8', b, 9) : '');
}
function pack(i: Tier, build: Build, flying: boolean) {
  const fire = i >= 5 && build === 1, metal = trim(i), paint = shell(i), h = 58 + i * 9;
  if (i >= 5 && build === 2) {
    return tube('M-12 -85Q-61 -89 -61 -46V49Q-61 87 -15 87', c, 17) +
      box(-43, -119, 89, 224, 44, t, outer) + band(0, -109, 65, 28, metal) +
      box(-39, -75, 69, 150, 31, ts, 7) + box(-34, -70, 59, 140, 29, ember, 0) +
      f('M-25 58L-28 -13L-15 9L-4 -61L6 -9L16 -21L18 44Z', sun) +
      tube('M-8 -40V67', glass, 15) + line('M-10 -27V50', wl, 5) +
      repeat([-81, 64], y => band(0, y, 98, 21, metal, 6)) +
      (flying ? xy(0, 111, g('scale(1.7 1.5)', plume()), 90) + f('M-16 119L0 191L15 119Z', glass) : '') +
      p('M-25 85H25L47 127H-47Z', m) + band(0, 109, 97, 17, metal, 6) +
      (i >= 6 ? line('M-37 118H37', glass, 6) : '');
  }
  const jet = (x: number, y: number, scale: number) => xy(x, y, g('scale(' + scale + ')',
    (flying ? p('M-21 5L-14 76L-8 62L1 122L18 52L22 62L20 3Z', fire ? ember : tl, inner) +
      f('M-12 8L0 92L13 8Z', fire ? sun : wl) : '') +
    p('M-14 -37H14L27 13H-27Z', m) + band(0, -9, 55, 15, metal) + line('M-13 -25H13', fire ? hot : glass, 5)));
  const tank = (x: number, y: number) => xy(x, y,
    box(-41, -h, 82, h * 2, 39, paint, outer) +
    f(`M-35 -${h - 31}L-11 -${h - 48}V${h - 12}L-34 ${h - 23}Z`, i >= 3 ? ts : ls) +
    f(`M0 -${h - 7}Q27 -${h - 1} 34 -${h - 37}H14Z`, i >= 3 ? tl : cl) +
    (i >= 2 ? band(0, -h - 8, 31, 19, metal) + stud(-21, -h + 22) : '') +
    (i >= 3 ? box(-29, -h + 42, 49, h * 2 - 82, 22, fire ? ember : ts, outer) +
      (fire ? f('M-16 58Q-32 41 -15 1L-12 17L3 -51Q29 5 9 51Z', sun) :
        line(`M-9 -${h - 58}V${h - 58}`, glass, 9)) + line('M-19 -26V12', wl, 3) : vents(-21, -26, 5, 12, 32)) +
    repeat([-h + 26, h - 39], v => band(0, v, 87, 16, metal)) +
    (i >= 4 ? hub(-3, 4, 24, 24, b) + hub(-3, 4, 16, 16, m) + mark(-3, 4, fire ? sun : glass) : '') +
    (i >= 6 ? band(0, 47, 82, 9, metal) + band(0, -62, 82, 9, metal) : '') +
    (i >= 5 ? p('M-31 32L-67 76L-57 109L-29 78Z', metal, inner) : '') + jet(0, h + 7, .85));
  return (fire ? tank(-53, 9) : '') +
    (i >= 2 ? tube(`M-21 -${h - 18}Q-56 -${h - 18} -56 -32V32Q-56 61 -26 61`, c, 11) : '') +
    tank(fire ? 16 : 0, 0) + (i === 7 ? xy(fire ? 16 : 0, -h - 17, disc(0, 0, 12, m) + disc(0, 0, 7, fire ? hot : glass, 0)) : '');
}
function wings(i: Tier, build: Build) {
  const fire = build === 1, metal = trim(i);
  if (i >= 5 && build === 2) {
    const fin = facet('M0 19L-168 13L-296 -56L-195 -65L-106 -42L-8 -27Z', t,
      'M-7 15L-166 10L-276 -49L-151 -21L-109 -3Z', 'M-278 -55L-196 -62L-133 -45L-198 -49Z') +
      line('M-257 -47L-163 -2L-63 4', metal, 10) + tube('M-208 -39L-89 -17', glass, 9) +
      tube('M-10 28L-131 -9', m, 19) + tube('M-66 11L-131 -9', metal, 10) +
      hub(-131, -9, 19, 19, metal, 6) + stud(-131, -9, m, 9) +
      (i === 7 ? mark(-208, -40, wl, 1.18) : '');
    const jet = xy(-162, 19, xy(-25, 0, g('scale(1.15 1)', plume()), 180) + ring(-26, 90, 46, m, 0) +
      ring(-33, 19, 61, metal, 0) + line('M-6 0H49', hot, 14) + line('M-4 -2H41', sun, 5) +
      ring(39, 15, 51, metal, 0) + hub(63, 0, 23, 23, t, 6) + disc(63, 0, 12, glass), -14);
    return g('scale(' + (i === 7 ? 1 : i === 6 ? .9 : .8) + ')', xy(0, 0, fin, 21) +
      xy(0, 14, g('scale(.82 -1)', fin), -43) +
      tube('M-119 -55L-100 4L-73 93', m, 23) + tube('M-119 -55L-100 4L-73 93', metal, 9) +
      stud(-119, -55, m, 9) + stud(-73, 93, m, 8) +
      tube('M0 0L-162 20', m, 24) + jet);
  }
  const blade = (turn: number, len: number) => xy(0, 0,
    facet(`M-19 13L-35 -${len - 79}Q-32 -${len - 37} 12 -${len}L24 -${len - 40}L18 -12Z`, fire ? c : t,
      `M-17 4L-32 -${len - 68}L-10 -${len - 105}L7 -13Z`,
      `M-23 -${len - 68}L10 -${len - 95}L12 -${len - 3}Z`) +
    p(`M5 -10L9 -${len - 22}L21 -${len - 39}L21 -30Z`, metal, inner) +
    tube(`M-11 -23L-17 -${len - 85}`, fire ? hot : glass, 8) +
    tube('M-20 20L-44 -49L-32 -100', ml, 12) + hub(-30, -96, 14, 14, b) +
    (i >= 6 ? xy(-21, 62 - len, mark(11, 0, wl) + line('M-4 23L22 8', w, 4)) : '') +
    (i === 7 || fire ? xy(-41, -len * .54, band(0, -35, 34, 66, m) + band(0, 11, 46, 17, b) +
      p('M-17 29L-5 71L1 57L7 88L19 29Z', fire ? ember : tl, inner) + f('M-9 30L6 57L9 30Z', fire ? sun : wl)) : ''),
    turn);
  return i < 4 ? '' : i === 4 ? blade(-55, 157) : fire ? blade(-71, 151 + i * 12) + blade(-119, 154 + i * 12) :
    blade(-51, 150 + i * 19) + blade(-93, 130 + i * 15);
}

function tails(i: Tier, back: boolean) {
  const cloth = i < 3 ? l : ts, lining = i === 7 ? w : i >= 3 ? t : ls;
  const len = [0, 54, 88, 117, 153, 189, 209, 224][i]!;
  if (back) return p(`M-48 -36H39Q37 ${len * .6} -71 ${len}L-64 ${len - 40}Q-91 ${len - 5} -149 ${len - 19}L-82 27Z`, is) +
    f(`M23 5Q5 ${len * .58} -59 ${len - 13}L-35 28Z`, lining);
  const x = 61 + i * 26;
  if (i < 3) return p(`M-55 -29L-80 ${len - 22}L-33 ${len}L6 -17Z`, l) + line('M-45 9L-54 29', ll, 4);
  return facet(`M-57 -40H9C-10 ${len * .65} -${x * .4} ${len - 6} -${x} ${len}L-${x - 35} ${len - 43}L-${x - 26} ${len - 69}Q-99 38 -57 -40Z`, cloth,
    `M-44 -13Q-61 ${len * .5} -${x - 31} ${len - 11}L-${x - 45} ${len - 46}Z`,
    `M-4 -9Q-24 ${len * .56} -${x - 31} ${len - 14}Q-57 ${len * .56} -29 -7Z`) +
    line(`M-4 2Q-38 ${len - 25} -${x - 17} ${len - 9}`, lining, i === 7 ? 10 : 5) +
    line(`M-42 17Q-63 ${len * .54} -${x - 66} ${len - 53}`, t, 6) +
    (i >= 4 ? xy(-x + 68, len - 42, mark(0, 0, trim(i), 1.25) + line('M-16 17L33 0', trim(i), 4)) : '') +
    (i >= 6 ? line(`M-66 30L-${x - 55} ${len - 72}`, glass, 5) + vapour(-x + 61, len - 79, -11) : '');
}
function helmet(i: Tier, build: Build) {
  const metal = trim(i), lens = i >= 5 && build === 1 ? hot : glass, length = build === 1 ? 13 + i * 3 : 8 + i * 7;
  return facet('M-72 5Q-86 -60 -27 -77Q31 -94 66 -37L20 -36Q-15 -36 -25 -10L-36 1Q-56 -19 -72 5Z', l,
    'M-71 -4Q-80 -53 -32 -68L-39 -51Q-58 -35 -47 -14Z',
    'M-21 -77Q29 -86 59 -42L33 -50L36 -45Z', 'M-68 -12Q-69 -54 -30 -64Q-57 -44 -60 -15Z') +
    (i === 1 ? xy(-35, -42, box(-15, -12, 32, 24, 5, ll) + line('M-8 -16V-7M4 -16V-7M-8 7V15M4 7V15', w, 3), -30) :
      p('M-55 -16Q-44 -72 10 -78L27 -70Q-10 -62 -28 -20Z', i >= 3 ? t : c, inner) +
      line('M-45 -22Q-31 -62 7 -72', metal, 4)) +
    (i >= 4 ? hub(-42, -32, 15, 15, metal) + mark(-42, -32, wl, .75) : '') +
    (i >= 5 ? line('M15 -60L40 -44M32 -58L46 -47', metal, 4) : '') +
    (i >= 6 ? band(-55, 4, 38, 22, metal) + stud(-62, 14, lens) : '') +
    (i >= 5 && build === 2 ? xy(57, 8, ring(0, 32, 30, t, 0) +
      ring(2, 15, 40, ember, 0) + line('M10 -13v22', sun, 5) +
      ring(15, 14, 53, metal, 0) + e(29, 0, 12, 25, ember) + e(32, 0, 10, 18, glass) +
      e(34, -3, 4, 10, wl, 0), -9) :
    xy(57, 8, ring(0, length, 31, i >= 3 ? t : m, 0) + ring(length - 9, 16, 41, metal, 0) +
      e(length + 7, 0, 9, 19, is) + e(length + 9, 0, 6, 14, lens, 0) + line(`M${length + 10} -9v6`, wl, 3) +
      (i === 7 ? ring(12, 6, 38, w, 0) + ring(23, 6, 38, w, 0) : ''), -9));
}
function shoulder(i: Tier, near: boolean) {
  const size = near ? .95 + i * .045 : .85;
  return g('scale(' + size + ')', facet('M-44 24Q-48 -32 -11 -39Q27 -45 40 -6L14 19Z', i >= 4 ? b : shell(i),
    'M-42 19Q-45 -17 -19 -31L-18 -10L0 13Z', 'M-12 -33Q20 -39 34 -11L15 -15Z') +
    p('M-45 11L9 3L36 -12L40 2L16 19L-45 28Z', i >= 3 ? t : ls, inner) + stud(-28, 15) +
    (i >= 6 ? p('M-37 -2L-58 -43L-30 -27L-15 0Z', trim(i), inner) + line('M-46 -30L-34 -13', glass, 4) : '') +
    (i >= 3 ? mark(-3, -12, i === 7 ? wl : w) : '') + (i >= 5 ? line('M-39 22L13 14L34 0', trim(i), 5) : ''));
}

export const juno: Suit = {

  set: 'juno', coat: [ts, t, tl],
  stand: { hip: 273, lean: 3, look: -10, feet: [165, 390], hand: [182, 392], aim: -83 },
  fly: { hip: 287, lean: 5, look: -9, feet: [[4, 37, 32], [-47, 37, 15]], hand: [168, 375], aim: -83 },
  reach,

  gun, pack, wings, tails, helmet, shoulder,
  chest(i) {
    return p('M-53 -8L-69 59L-47 116L-15 102L-23 58Z', i >= 3 ? ts : ls, inner) +
      line('M-43 19L-27 88L-41 101', trim(i), 7) +
      (i >= 4 ? repeat([0, 1, 2], n => stud(-44 + n * 3, 50 + n * 15, b)) : '');
  },
  greave(i) { return p(`M-28 32L14 48L29 36L15 ${55 + 6 * i}L-13 78Z`, i >= 3 ? ts : l, inner) + line('M-17 49L9 60L20 51', trim(i), 5); },
  bracer(i) { return band(0, 32, 53, 18 + i * 2, shell(i)) + line('M-17 42H8', trim(i), 4); },
  core(i) {
    const radius = 30 + i * 2;
    return (i >= 2 ? xy(0, 0, band(0, -radius - 5, 16 + i * 2, 11, trim(i)), i * 18) : '') +
      hub(0, 0, radius, radius, trim(i), outer) + disc(0, 0, radius - 8, ts) + disc(0, 0, radius - 15, tl, 0) +
      f('M0 21Q-24 14 -11 -12L-5 -4L7 -22L14 5Q14 17 0 21Z', wl) +
      (i >= 3 ? line('M-22 -8L-14 -17', wl, 4) : '') +
      (i >= 4 ? repeat([-1, 1], v => hub(v * (radius - 5), 0, 7, 9, b)) : '') +
      (i >= 5 ? mark(2, 6, t) + line('M-14 -21L0 -27L16 -22', wl, 3) : '') +
      (i >= 6 ? line('M-15 24Q0 35 17 23', glass, 4) : '');
  },
  glove(i) {
    const size = 12 + i * 2;
    return band(0, -28, 52 + i * 3, 34, shell(i), outer) + band(0, -30, 53 + i * 3, 9, trim(i)) +
      hub(-9, -8, size, size, trim(i)) + disc(-9, -8, size - 5, i >= 5 ? glass : w) + line('M-14 -8L-9 -5L-3 -15', ink, 3) +
      (i >= 3 ? stud(21, -10) : '') + (i >= 4 ? tube('M-23 -17L-40 -31V-12', b, 7) : '') +
      (i >= 6 ? box(14, -40, 18, 31, 6, glass) + line('M21 -33V-24', wl, 3) : '');
  },
  crop(slot, i) {
    switch (slot) {
      case 'gun': return { x: (reach(i) - butt(i)) / 2, y: -36, span: Math.max(199, reach(i) + butt(i) + 25) };
      case 'helmet': return { x: -4, y: -4, span: 254 };
      case 'glove': return { x: -4, y: 8, span: 115 };
      case 'core': return { x: 0, y: 0, span: 78 + i * 5 };
      case 'pack': return { x: -7, y: 0, span: 185 + 18 * i };
      case 'armour': return { x: 0, y: 68, span: 279 };
    }
  }
};
