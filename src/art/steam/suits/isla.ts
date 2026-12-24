import type { Suit, Tier, Build } from '../contract';
import {
  outer, inner, ink, b, bl, c, l, ls, ll, m, is, ml, w, wl, trim, glass, hot, sun,
  g, xy, p, f, box, e, disc, facet, hub, band, stud, patch, line, tube, mark, repeat, vapour
} from '../kit';

const reach = (i: Tier) => [114, 142, 166, 180, 203, 226, 246, 263][i]!;
const navy = '#193754', blue = '#7ccce5', ice = '#e4ffff', sea = '#285980', cold = '#49ceff';
const paint = (i: Tier) => i >= 3 ? blue : i === 2 ? c : m;
const prism = ['#ff8272', '#ffcf61', '#6bf5aa', '#6fdcff', '#b38fff'];
const radius = (i: Tier) => [0, 33, 46, 54, 69, 90, 105, 122][i]!;

function jewel(i: Tier) {
  const metal = trim(i);
  const rays = repeat(prism, (a, n) => xy(0, 0, f('M-64 -8L92 -19L98 0L93 14Z', a), -39 + n * 19));
  const fan = repeat(prism, (a, n) => xy(0, 0,
    p('M-79 -13L-145 -18L-164 -5L-147 12L-82 13Z', metal, inner) +
    f('M-95 -6L-142 -13L-157 -3L-144 7L-91 7Z', a) + line('M-104 -2L-137 -4', wl, 3), -44 + n * 21));
  return (i >= 5 ? fan : '') + disc(0, 0, 110, metal, outer) + disc(0, 0, 94, navy, 6) +
    disc(0, 0, 84, sea, 0) +
    (i >= 5 ? rays : disc(0, 0, 75, blue, 0)) +
    (i === 7 ? repeat(prism, (colour, n) => xy(0, 0, line('M101 -15Q104 0 101 15', colour, 10), -41 + n * 20)) : '') +
    p('M-77 0L-38 -58L18 -68L83 0L14 69L-36 52Z', ice, 6) +
    f('M-74 0L-24 -11L-36 -55L1 -32L17 -62L22 -21L78 0L24 2L11 65L-12 24L-34 48Z', cold) +
    f('M-67 0L-22 9L-34 48L-11 19L13 60L21 12L64 1L0 33Z', i >= 5 ? '#b493ff' : sea) +
    f('M-24 -11L1 -32L22 -21L30 4L-9 25Z', '#fff') +
    (i >= 4 ? repeat([-1, 1], v => xy(0, v * 96, hub(0, 0, 18, 16, b) + stud(0, 0, m, 7))) : '') +
    (i >= 6 ? e(0, 0, 37, 108, 'none', 5) + line('M-34 -33Q-43 34 -16 95', w, 7) : '') +
    (i === 7 ? mark(6, -4, wl, 2.4) + mark(-46, -30, wl, 1.2) : '');
}
function lamp(i: Tier) {
  return p('M-80 -91L18 -91A91 91 0 0 1 18 91H-80Z', navy) +
    f('M-69 -83H18A84 84 0 0 1 18 85H-69Z', blue) +
    f('M-60 -70H28Q83 -63 94 -22L55 -33L-59 -24Z', ice) +
    f('M-72 26Q0 54 96 9Q79 84 11 84H-72Z', sea) +
    line('M-58 -65H22Q60 -62 76 -37', wl, 9) +
    p('M-67 -41L-18 -33L26 -58L72 0L23 48L-62 42Z', cold, inner) +
    repeat([0, 60, 120], a => xy(0, 0, line('M-43 0H43M-20 -12L-31 0L-20 12M20 -12L31 0L20 12', ice, 6), a)) +
    xy(-88, 0, band(0, 0, 211, 32, trim(i), outer), -90) +
    xy(-52, 0, band(0, 0, 192, 12, b), -90) +
    (i >= 6 ? repeat([-1, 1], v => xy(0, 0, g('scale(1 ' + v + ')',
      p('M-71 91L-15 85L-53 116L-58 101L-97 123Z', ice, inner)))) : '') +
    (i >= 6 ? repeat([40, 72], v => xy(-88, v, p('M0 -13L-73 26L-19 21L-44 40L9 14Z', ice, inner) +
      f('M-4 0L-58 23L-16 13Z', cold))) : '') +
    (i === 7 ? line('M-27 -88Q44 -71 44 0T-27 89', w, 9) + mark(-1, 0, wl, 1.7) : '');
}
function splitter(i: Tier) {
  const claw = facet('M-147 6L-137 -52L-116 -81L-76 -77L-103 -57L-109 -20L-118 6Z',
    b, 'M-144 4L-133 -48L-115 -75L-125 -24L-119 4Z', 'M-109 -77L-85 -75L-109 -65Z') +
    (i >= 2 ? hub(-123, -43, 12, 12, trim(i)) + stud(-123, -43, m) : '');
  return (i === 4 ? tube('M-82 -98A53 98 0 0 0 -82 98', b, 12) : '') +
    p('M-118 -78L0 0L-118 78Z', ice, 8) +
    f('M-111 -66L-70 -16L-12 0Z', cold) + f('M-112 67L-70 16L-12 0Z', '#ae82ff') +
    f('M-113 -62L-84 -10V16L-113 66Z', '#ff9c91') +
    f('M-83 -19L-12 0L-83 19Z', '#fff') +
    f('M-111 -54L-84 -16L-84 16L-111 54L-99 0Z', '#8c75e1') +
    f('M-95 -3L-74 -18L-44 0L-74 18Z', '#c0f9ff') +
    (i >= 3 ? line('M-96 -48L-27 -5', w, 6) + line('M-93 48L-27 5', '#6bf5aa', 6) : '') +
    claw + g('scale(1 -1)', claw) +
    (i === 4 ? tube('M-82 -98Q-14 0 -82 98', b, 11) +
      line('M-80 -98Q-51 -56 -50 -22', w, 5) + hub(-49, 0, 12, 12, b) + stud(-49, 0, ice, 6) : '');
}

function freezer(i: Tier) {
  const icicle = p('M-19 -5L17 0L-31 69Z', ice, 5) + f('M-15 -1H-2L-27 55Z', cold);
  return facet('M-145 -28L-76 -75V75L-145 28Z', paint(i),
    'M-143 4L-78 30V70L-143 26Z', 'M-141 -25L-81 -64V-49Z') +
    e(-74, 0, 23, 81, trim(i), 7) +
    p('M-68 -69A68 69 0 0 1 -68 69Q-91 0 -68 -69Z', blue, 7) +
    f('M-67 16Q-40 47 -5 1Q-14 61 -65 65Z', sea) +
    f('M-64 -63Q-23 -62 -9 -23L-36 -32L-66 -25Z', ice) +
    line('M-51 -52Q-32 -48 -22 -34', wl, 6) +
    disc(-44, 2, 33, '#2189cc', 4) +
    repeat([0, 60, 120], a => xy(-44, 2, line('M-27 0H27M-14 -8L-21 0L-14 8M14 -8L21 0L14 8', ice, 5), a)) +
    xy(-76, 58, icicle) + xy(-39, 53, g('scale(.74)', icicle)) +
    (i >= 2 ? xy(-112, 39, g('scale(.85)', icicle)) : '') +
    (i >= 3 ? tube('M-128 -20L-125 -54L-93 -72', b, 8) + hub(-125, -51, 11, 11, trim(i)) : '') +
    (i === 4 ? line('M-62 -64Q-89 0 -62 66', w, 6) + mark(-20, -40, wl) +
      band(-155, -34, 18, 68, b) + band(-177, -29, 15, 58, blue) : '');
}

// Aurora's cut glass is the lamp lens. The same cut catches the light in the
// keeper's cap and on the cooling tower. The long point faces down the bore.
function crystal() {
  return p('M-82 0L-50 -66L-8 -77L92 0L-8 77L-50 66Z', ice, 7) +
    f('M-78 0L-49 -61L-39 -21L-9 -72L-6 -38L83 0L12 -9L-4 40L-46 59Z', cold) +
    f('M-78 0L-40 21L-49 60Z M-46 60L-6 37L-9 71Z M-9 71L16 11L83 0Z', '#8761df') +
    f('M16 -17L-3 -68L7 -59L29 -13Z', '#ff9e83') + f('M19 -4L78 0L19 5Z', glass) +
    f('M17 16L-3 68L8 59L31 11Z', '#b38fff') +
    f('M-46 -62L-11 -72L-38 -20Z M-37 22L-8 38L-45 59Z', glass) +
    f('M-78 0L-38 -21L-40 21Z M-5 -69L76 -5L17 -17Z', '#fff') +
    f('M-6 37L13 12L65 6L-7 66Z', '#c4acff') +
    f('M-42 0L-8 -38L23 0L-8 38Z', '#fff') + line('M-34 -37L-10 -70L45 -27', ice, 5);
}

const spectrum = (length: number, pitch: number) => repeat(prism, (colour, j) =>
  box(0, (j - 2.5) * pitch, length, pitch + .5, 0, colour, 0));

function aurora(i: Tier) {
  const metal = trim(i), s = i === 4 ? .7 : i === 5 ? .83 : i === 6 ? .92 : 1;
  const frost = p('M-12 0L37 -5L-8 86L-6 44L-27 65Z', ice, 5) +
    f('M-8 5L9 2L-22 55Z M15 4L28 0L-4 69Z', cold);
  const glasshouse = p('M-178 -106H-115A100 106 0 0 1 -115 106H-178Z', navy) +
    f('M-169 -95H-110A86 95 0 0 1 -110 95H-169Z', sea) +
    f('M-163 -91H-111Q-47 -89 -29 -26L-95 -48L-161 -32Z', blue) +
    line('M-148 -84H-103Q-71 -82 -51 -56', ice, 8) +
    xy(-153, 0, spectrum(42, 31)) +
    (i >= 5 ? repeat([-1, 1], sign => g(`scale(1 ${sign})`,
      tube('M-171 105Q-81 144 -36 70', metal, 13) +
      line('M-149 106Q-89 122 -46 75', ice, 4) +
      (i >= 6 ? p('M-87 95L-32 115L-39 92L-13 93L-45 53Z', cold, 6) +
        f('M-79 93L-37 107L-47 83L-21 88L-46 58Z', ice) : '') +
      (i === 7 ? p('M-78 91L-12 105L-36 69L6 69L-46 44Z', metal, 6) +
        f('M-64 85L-24 96L-48 66Z', '#b38fff') + line('M-41 55L-9 65', glass, 7) : ''))) : '') +
    xy(-92, 0, crystal()) +
    (i >= 5 ? repeat([0, 60, 120], a => xy(-102, 0,
      line('M-24 0H24M-13 -7L-20 0L-13 7M13 -7L20 0L13 7', sea, 4), a)) : '') +
    (i >= 6 ? mark(-61, -29, '#fff', 1.6) + mark(-126, 39, ice) +
      line('M-153 91Q-92 100 -55 62', glass, 7) : '') +
    (i === 7 ? repeat([-1, 1], v => g(`scale(1 ${v})`,
      p('M-85 13L-4 63L-26 36Z', v === 1 ? '#b38fff' : '#ff9e83', 3) +
      f('M-85 13L-8 59L-27 43Z', ice))) + f('M-80 -6L0 0L-80 6Z', ice) : '');
  const base = facet('M-236 -41L-179 -113H-155V113H-179L-236 41Z', blue,
    'M-235 3L-186 20L-170 101L-179 108L-234 40Z', 'M-227 -43L-182 -98L-198 -51Z') +
    xy(-194, 0, band(0, 0, 249, 30, metal, outer) + band(0, 28, 216, 15, navy, 5), -90) +
    box(-191, -88, 24, 176, 5, navy, 4) + xy(-188, 0, spectrum(18, 34)) +
    line('M-184 -78V76', ice, 3) +
    repeat([-1, 1], sign => xy(-180, 103 * sign, hub(0, 0, 17, 17, metal, 5) + stud(0, 0, sea, 7))) +
    xy(-181, 88, frost, 58) + xy(-207, 67, g('scale(.62)', frost), 57) +
    (i >= 6 ? xy(-138, 110, g('scale(.86)', frost), 69) + xy(-182, -81, g('scale(.68)', frost), 69) : '');
  const len = 64 + i * 13;
  return box(-len, -32, len + 87, 64, 12, navy, 7) +
    xy(-len + 12, 0, spectrum(len - 19, 9) + line('M17 -23L2 14M34 -22L25 1', ice, 6)) +
    repeat([-len + 5, -18], x => band(x, -39, 20, 78, metal, 6)) +
    tube('M-38 -32V-57H49L85 -22', metal, 10) +
    xy(reach(i), 0, g(`scale(${s})`, glasshouse + base)) +
    hub(13, 0, 29, 29, metal, 6) + hub(13, 0, 19, 19, sea) + mark(13, 0, ice, 1.1);
}

function gun(i: Tier, build: Build) {
  const frost = build === 1, n = reach(i), tubeLength = 64 + i * 13;
  const grip = box(-15, -55, 30, 100, 6, l, outer) + band(0, 28, 38, 16, trim(i));
  if (build === 2 && i >= 4) return grip + xy(0, -39, aurora(i));
  if (i < 5) {
    const length = tubeLength;
    const tank = box(-length, -30, length, 60, 14, navy, outer) +
      (frost ? box(7 - length, -21, length - 14, 42, 9, cold) :
        repeat(prism, (colour, j) => line('M' + (9 - length) + ' ' + (j * 8 - 16) + 'H-9', colour, 8))) +
      line('M' + (17 - length) + ' -13h29', ice, 6) + band(8 - length, -32, 16, 64, trim(i));
    return grip + xy(0, -39, box(-24, -21, n - 65, 42, 6, m, 7) +
      (i >= 3 ? tube('M-50 -18V-46H46L76 -15', b, 10) : '') +
      tank + (i >= 2 ? line('M' + (31 - length) + ' -17l-12 31m27 -31l-12 31', ice, 4) : '') +
      band(0, -32, 19, 64, paint(i)) +
      (i === 1 ? patch(-23, 0) : hub(0, 0, 18, 18, b) + disc(0, 0, 10, frost ? cold : ice)) +
      xy(n, 0, g('scale(' + (.62 + i * .08) + ')', frost ? freezer(i) : splitter(i))));
  }
  const size = radius(i), center = n - size;
  return grip +
    box(-tubeLength, -66, tubeLength + center, 55, 9, m, outer) +
    xy(-tubeLength, -39,
      box(0, -35, tubeLength, 72, 18, navy, outer) +
      box(4, -28, tubeLength - 8, 49, 15, frost ? cold : blue, 0) +
      (frost ? line(`M9 -3H${tubeLength - 10}`, ice, 12) :
        repeat(prism, (a, j) => line(`M9 ${-18 + j * 7}H${tubeLength - 10}`, i >= 5 ? a : glass, 7))) +
      line(`M12 -17h${tubeLength * .57}`, wl, 5) +
      (i >= 5 ? line('M61 -21L42 15M77 -21L61 12', ice, 4) : '') +
      repeat([0, tubeLength - 13], x => xy(x, 0, band(0, 0, 76, 13, trim(i)), -90))) +
    (i >= 4 ? xy(-tubeLength + 24, -39, band(0, 0, 83, 13, trim(i)), -90) : '') +
    (i >= 2 ? tube(`M-28 -63V-86H${center - 23}V-52`, b, 10) : '') +
    xy(center, -39, g(`scale(${size / 110})`, frost ? lamp(i) : jewel(i))) +
    p('M-27 -73L30 -83L56 -39L28 -10H-25Z', paint(i)) +
    hub(15, -45, 19, 19, trim(i)) + disc(15, -45, 10, frost ? cold : ice);
}
function pack(i: Tier, build: Build, flying: boolean) {
  const h = 55 + 9 * i, frost = i >= 5 && build === 1, metal = trim(i);
  return (flying ? p(`M-30 ${h}l8 67 12 -21 9 53 22 -73 8 14 4 -54Z`, cold, inner) + xy(0, h, f('M-19 -1L-3 68L21 -4Z', ice)) : '') +
    band(0, h - 18, 82, 34, m, outer) + band(0, h, 90, 14, metal) +
    band(0, -h, 96, 2 * h - 16, paint(i), outer) +
    hub(0, -h, 49, 19, metal, outer) + e(0, -h, 35, 11, navy) +
    (i >= 2 ? band(0, -h + 26, 107, 19, metal) + band(0, h - 40, 107, 18, metal) : '') +
    (i >= 3 ? repeat([-30, -8, 14], v => box(v - 7, 49 - h, 16, 2 * h - 96, 6, navy) + line(`M${v} ${55 - h}V${h - 55}`, ice, 5)) :
      repeat([-15, 0, 15], y => line(`M-25 ${y}h43`, ink, 6))) +
    (i >= 4 ? hub(-8, 2, 32, 32, b) + hub(-8, 2, 23, 23, navy) + mark(-8, 2, ice) : '') +
    (i >= 5 ? repeat([-1, 1], v => xy(28 * v, -h, band(0, -36, 33, 46, m) + band(0, -42, 42, 15, metal) +
      (i >= 6 ? p('M-12 -44Q-26 -57 -7 -65Q-7 -88 11 -78Q31 -71 15 -56L8 -44Z', ice, inner) : ''))) : '') +
    (build === 2 && i >= 5 ? xy(-26, 0, band(0, -82, 87, 166, navy, 7) +
      xy(0, -68, spectrum(135, 13), 90) +
      repeat([-83, 60], y => band(0, y, 96, 22, metal, 6)) +
      hub(0, 0, 43, 50, sea, 6) + g('rotate(-90) scale(.48)', crystal())) :
      frost ? repeat([-1, 1], v => band(-4, v * 51, 120, 12, navy)) : '') +
    (i === 7 ? line('M-40 -66V-32M-40 28V66', wl, 5) : '');
}
function radiator(i: Tier) {
  const metal = trim(i), s = i === 7 ? 1 : i === 6 ? .84 : .7;
  const fin = tube('M0 -16V-151', ml, 21) + line('M4 -33V-87', ice, 5) +
    facet('M-34 -182L0 -250L34 -182L24 -81L0 -64L-24 -81Z', blue,
      'M-30 -182L0 -240L-10 -170L-1 -75L-22 -86Z', 'M1 -241L31 -181L11 -165Z') +
    p('M-28 -177L0 -200L28 -177L21 -89L0 -79L-21 -89Z', navy, 5) +
    xy(0, -171, spectrum(78, 7), 90) + line('M12 -177L-12 -128M14 -159L4 -138', ice, 4) +
    band(0, -104, 55, 18, metal, 5) + band(0, -183, 69, 14, metal, 5) +
    (i >= 6 ? f('M-20 -189L0 -237L-6 -195Z', ice) : '');
  return xy(0, -19, g(`scale(${s})`,
    tube('M-80 -158A177 177 0 0 0 -80 158', metal, 13) +
    line('M-80 -158A177 177 0 0 0 -80 158', ice, 4) +
    repeat([-27, -59, -90, -121, -153], (a, j) => xy(0, 0,
      g(j % 2 ? 'scale(.82)' : '', fin), a)) +
    tube('M-151 8L-78 66L5 41', ml, 13) + tube('M-151 8L-110 41', metal, 21) +
    hub(-151, 8, 18, 18, b) + stud(-151, 8, navy, 7) +
    hub(0, 0, 44, 44, metal, 7) + hub(0, 0, 32, 32, navy)), -10);
}

function wings(i: Tier, build: Build) {
  if (i < 4) return '';
  if (build === 2 && i >= 5) return radiator(i);
  const frost = i >= 5 && build === 1, metal = trim(i), n = i === 4 ? 3 : i - 1;
  const ray = (j: number) => {
    const len = [0, 0, 0, 0, 117, 181, 205, 228][i]! - (j % 2 ? 32 : 0) - (frost ? 30 : 0);
    return xy(0, 0,
      tube(`M0 0V-${len - 10}`, b, 22) +
      (frost ? box(-33, -len, 66, len - 33, 12, navy, outer) +
        repeat([-19, 0, 19], x => line(`M${x} -${len - 15}V-51`, blue, 9) + line(`M${x + 2} -${len - 15}V-56`, ice, 3)) +
        band(0, -len - 3, 72, 16, metal) + p(`M-22 -${len}l4 -37 15 37Z`, ice, inner) :
        box(-19, -len, 38, len - 38, 19, sea, outer) +
        box(-13, -len + 6, 26, len - 61, 12, i < 5 ? blue : prism[j % 5]!, 0) +
        line(`M6 -${len - 17}V-68`, ice, 7) + band(0, -len + 19, 44, 13, metal)) +
      band(0, -74, frost ? 68 : 45, 18, metal) +
      (i >= 6 ? hub(0, -63, 10, 10, c) : ''),
      -59 - j * (i === 4 ? 20 : 110 / (n - 1)));
  };
  return repeat(Array.from({ length: n }, (_, j) => j), ray) +
    tube('M0 46L-69 11L-110 -41', ml, 15) + hub(-69, 11, 17, 17, b);
}
function helmet(i: Tier, build: Build) {
  const metal = trim(i), y = -37 - i * 5;
  return facet(`M-69 -4L-84 ${y + 10}Q-62 ${y - 36} 32 ${y - 20}L78 ${y - 7}L64 -21L-15 -25L-32 -9Z`, i >= 3 ? navy : l,
    `M-67 -7L-80 ${y + 10}L-42 ${y - 10}L-58 -24L-24 -32L-36 -14Z`,
    `M-22 ${y - 17}L22 ${y - 19}L68 ${y - 6}L42 ${y + 3}Z`, 'M-75 -37L-51 -62L-76 -51Z') +
    p('M-66 -22Q-24 -47 66 -38L65 -21L-27 -14L-60 -5Z', is, inner) +
    line('M-56 -18Q-26 -34 53 -32', metal, 5) +
    p('M-24 -13Q21 -33 71 -32L98 -23L80 -13L38 -9L11 -15Z', m) +
    line('M28 -15L79 -19L90 -23', metal, 4) +
    (i === 1 ? xy(-29, -50, box(-15, -10, 30, 20, 3, ll) + line('M-7 -13V-6M4 -13V-6M0 7V13', w, 3), -18) :
      hub(23, -50, 15 + i, 16 + i, metal) + disc(24, -51, 9 + i, build === 1 ? cold : sun) + disc(26, -54, 4 + i * .6, wl, 0)) +
    (i >= 3 ? line('M-61 -37Q-31 -56 -3 -53', blue, 4) : '') +
    (i >= 4 ? stud(-49, -24) + tube('M-52 -15Q-39 -1 -22 -12', b, 4) : '') +
    (i >= 5 ? band(22, y - 17, 27, 23, metal) + line('M11 -51H37', ice, 4) : '') +
    (i >= 6 ? mark(-32, -53, ice, .9) + line('M57 -62L67 -60', wl, 3) : '') +
    (i === 7 ? line('M-62 -43Q-39 -63 -11 -62', w, 5) + hub(-54, 13, 17, 17, w) + mark(-54, 13, navy) : '') +
    (build === 2 && i >= 5 ? xy(-59, -57, spectrum(80, 4), -7) +
      xy(24, -61, hub(0, 0, 33, 33, metal, 6) + disc(0, 0, 26, navy) +
        g('scale(.31)', crystal()), -90) : '');
}
function lantern(i: Tier) {
  return xy(63, 44, tube('M-17 -52L-2 -32V-20', b, 5) +
    box(-17, -18, 34, 46, 9, hot) + box(-10, -11, 20, 32, 8, sun, 0) +
    p('M-24 -14L-10 -31H9L24 -14Z', trim(i), inner) + band(0, 21, 41, 11, b) + line('M0 -12V20', wl, 5), -9);
}
function tails(i: Tier, back: boolean) {
  const h = 27 + i * 21, cloth = i >= 3 ? navy : l, metal = trim(i);
  if (back) return p(`M-51 -43L45 -29L52 ${h - 16}Q-49 ${h + 13} -162 ${h - 10}Q-69 54 -51 -43Z`, is) +
    line(`M-131 ${h - 16}L19 ${h - 18}`, i >= 5 ? metal : ls, 6);
  const x = 73 + i * 12;
  return p(`M-46 -42H38Q65 9 43 ${h - 12}L-4 ${h}L-21 46L-50 ${h - 6}Q-104 ${h - 18} -${x} ${h + 12}Q-71 46 -46 -42Z`, cloth) +
    f(`M-32 -16L-104 ${h - 7}L-61 ${h - 31}L-48 ${h - 9}L-17 22L15 ${h - 14}L33 ${h - 31}L11 8Z`, i >= 3 ? sea : ls) +
    line(`M-20 28L-2 ${h - 7}L36 ${h - 19}`, i === 7 ? w : metal, 5) +
    repeat(Array.from({ length: 1 + Math.floor(i / 2) }, (_, n) => n), n => stud(21, 30 + n * 29, b, 6) + stud(-43 - n * 6, 30 + n * 29, b, 6)) +
    (i >= 4 ? line(`M-54 ${h - 20}Q-93 ${h - 26} -${x - 20} ${h - 6}`, metal, 6) : '') +
    (i >= 5 ? lantern(i) : '') +
    (i >= 6 ? vapour(-114, h - 24, -12) + xy(-110, h - 6, p('M-32 2L-23 16L-10 0L-4 21L3 -3L15 10L24 -8L40 -8Q10 -22 -32 2Z', ice, 3)) +
      line(`M-98 ${h - 38}L-64 ${h - 34}`, glass, 4) : '') +
    (i === 7 ? p('M-16 33L-59 170L-89 161L-56 143Z', w, inner) + mark(-83, 101, wl, 1.3) + line('M-91 72L-60 28', w, 4) : '');
}
export const isla: Suit = {
  set: 'isla', coat: ['#193754', '#7ccce5', '#e4ffff'],
  stand: { hip: 251, lean: 0, look: -5, feet: [143, 368], hand: [154, 382], aim: -69 },
  fly: { hip: 257, lean: 1, look: -6, feet: [[2, 33, 26], [-33, 16, 18]], hand: [143, 370], aim: -69 },
  reach,
  gun, pack, wings, tails, helmet,
  chest(i) {
    return p('M-66 -19L-23 1L-31 25L-14 39L-31 117L-59 103Z', i >= 3 ? navy : ls, inner) +
      line('M-55 -7L-38 25L-22 40L-34 105', paint(i), 9) +
      repeat([53, 82], v => stud(-43, v, trim(i), 6)) +
      (i >= 4 ? p('M-60 -18L-69 -36L-27 -16L33 -18L65 -35L71 -12Q16 27 -60 -18Z', trim(i), inner) : '');
  },
  shoulder(i, near) {
    return g('scale(' + (near ? 1 : .84) + ')',
      hub(0, -5, 36 + i, 33, navy, outer) +
      p('M-43 -4Q-38 -46 2 -44Q33 -41 41 -8L15 0Z', paint(i), inner) +
      line('M-39 2L18 7L41 -4', trim(i), 7) +
      (i >= 3 ? mark(0, -21, wl, 1) : '') +
      (i >= 4 ? repeat([-21, -7, 7], x => line(`M${x} 10v${i * 3}`, trim(i), 5)) : ''));
  },
  bracer(i) { return band(0, 27, 55, 12 + i * 3, navy) + band(0, 52, 58, 12, paint(i)); },
  greave(i) { return band(0, 32, 59, 16 + i * 3, paint(i)) + band(0, 66, 53, 12, navy) + stud(0, 70); },
  core(i) {
    const size = 27 + i * 2;
    return (i >= 2 ? xy(0, 0, band(0, -size - 5, 21, 12, trim(i)), 55) : '') +
      hub(0, 0, size, size, trim(i), outer) + disc(0, 0, size - 7, navy) + disc(0, 0, size - 13, cold, 0) +
      repeat([0, 60, 120], a => xy(0, 0, line('M-18 0H18M-9 -5L-14 0L-9 5M9 -5L14 0L9 5', ice, 3), a)) +
      (i >= 3 ? xy(13, 21, disc(0, 0, 9 + i, bl) + disc(0, 0, 6 + i, wl, 2) + line('M-6 3L5 -6', ink, 3)) : '') +
      (i >= 4 ? band(-15, -size - 3, 23, 12, m) : '') +
      (i >= 5 ? line('M-23 11Q-32 -9 -14 -18', ice, 4) : '') +
      (i >= 6 ? line('M-25 23L-18 29L-9 31', ice, 5) : '') +
      (i === 7 ? mark(0, 0, wl) : '');
  },
  glove(i) {
    const rad = 13 + 2 * i;
    return band(0, -27, 55 + i * 3, 34, navy, outer) + band(0, -32, 62 + i * 3, 14, paint(i)) +
      xy(-12, -5, disc(0, 0, rad, trim(i)) + disc(0, 0, rad - 6, sea, 3) +
        repeat([0, 90], a => xy(0, 0, line(`M-${rad} 0H${rad}`, trim(i), 5), a)) + stud(0, 0, ice, 6), i * 9) +
      (i >= 4 ? band(25, -39, 18, 32, trim(i)) + disc(25, -38, 9, i >= 6 ? glass : ice) : '') +
      (i === 7 ? tube('M-22 -21V-44H24', w, 6) : '');
  },
  crop(slot, i) {
    switch (slot) {
      case 'gun': return { x: (reach(i) - 64 - i * 13) / 2, y: -34, span: reach(i) + 87 + i * 13 };
      case 'helmet': return { x: -8, y: -6, span: 246 };
      case 'glove': return { x: 0, y: 6, span: 121 };
      case 'armour': return { x: 0, y: 68, span: 277 };
      case 'pack': return { x: 0, y: i >= 5 ? -23 : 0, span: 175 + i * 18 + (i >= 5 ? 65 : 0) };
      case 'core': return { x: 0, y: 0, span: 75 + i * 5 };
    }
  }
};
