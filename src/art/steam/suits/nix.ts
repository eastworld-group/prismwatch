import type { Build, Suit, Tier } from '../contract';
import {
  band, box, disc, e, f, facet, g, hub, line, p, patch, repeat, stud, trim, tube, xy,
  b, c, hot, is, l, ll, ls, m, ml, rim, sun, w, wl
} from '../kit';

const violet = '#7642ad', plum = '#392451', lilac = '#c791ff', light = '#f9eeff';
const reach = (t: Tier) => 184 + 12 * t;
const scale = (v: number, s: string) => g('scale(' + v + ')', s);
const spin = (n: number, art: string) => Array.from({ length: n }, (_, i) => xy(0, 0, art, i * 360 / n)).join('');

// Both workshops fit the same sealed cartridge between brass collars.
export function cartridge(t: Tier, fluid: string, flash: string) {
  const metal = trim(t);
  return box(-42, -22, 84, 44, 14, is, 6) + box(-35, -17, 70, 34, 11, fluid, 0)
    + f('M-32 8Q-18 -5 0 0T33 -4V9L25 15H-24Z', flash)
    + line('M-24 -10H5M12 -10H18', wl, 4) + disc(21, 3, 4, wl, 0)
    + repeat([-41, 29], x => box(x, -24, 12, 48, 4, metal) + line('M' + (x + 4) + ' -18v13', wl, 3))
    + (t >= 5 ? line('M-18 3H19', flash, 8) + line('M-13 4H15', wl, 3) : '')
    + (t >= 4 ? line('M-27 19H27', metal, 5) : '')
    + (t >= 6 ? line('M-22 10H17', wl, 4) + disc(-10, -2, 3, wl, 0) : '')
    + (t === 7 ? f('M19 -32L22 -23L31 -20L22 -17L19 -8L16 -17L7 -20L16 -23Z', wl) : '');
}

export function steam(x: number, y: number) {
  return xy(x, y, f('M0 0C-4 -14 -33 -18 -18 -38Q-6 -57 -19 -69C12 -58 -13 -37 -1 -26Q8 -14 0 0M9 -17Q2 -33 20 -44Q8 -27 9 -17', '#d6efee'));
}

export function bell(t: Tier, flying: boolean) {
  return (flying ? scale(t >= 5 ? 1 : .72, p('M-29 0Q-35 42 -12 81L-8 62L8 140L29 49L35 61L31 0Z', hot, 4)
    + f('M-21 0L3 89Q24 28 20 0Z', sun) + f('M-13 0L3 43L12 0Z', wl)) : '')
    + facet('M-23 -51H23L35 -5H-35Z', m, 'M-21 -49H-8L-11 -7H-33Z', 'M4 -50L11 -7H22L15 -50Z')
    + band(0, -12, 79, 17, trim(t), 6);
}

// A hollow centre keeps the suit readable inside the deployed blade ring.
const blade = 'M-19 0C-62 -78 -17 -140 65 -160Q25 -109 33 -62L18 0Z';
function prop(t: Tier) {
  return p(blade, t === 7 ? w : ml) + f('M-18 -4Q-47 -87 20 -138Q-13 -87 7 -47L3 -4Z', plum)
    + f('M-26 -55Q-35 -126 60 -157Q-15 -119 -26 -55', wl)
    + f('M9 -38L-2 -85L32 -122L16 -81L19 -62Z', violet)
    + (t >= 6 ? line('M-10 -48Q-24 -108 37 -138', lilac, 6) : '')
    + disc(0, 0, 36, is, 7) + disc(0, 0, 27, trim(t)) + disc(0, 0, 16, violet)
    + f('M-9 4L-1 -12L11 -4L2 12Z', t >= 6 ? light : lilac);
}

function halo(t: Tier) {
  const ring = tube('M-209 0a209 209 0 1 0 418 0a209 209 0 1 0 -418 0', trim(t), 20)
    + disc(0, 0, 208, 'none', 7);
  const fan = repeat(t === 5 ? [0, 66, 149, 214, 270, 315] : [0, 45, 86, 128, 184, 225, 270, 315],
    a => xy(0, 0, xy(0, -209, prop(t)), a));
  return xy(135, 0, scale(t === 7 ? .921 : t === 6 ? .85 : .77, ring + fan), -24);
}

// Split all three ellipses at the equator so the rear arcs pass behind the sphere.
function gravity(t: Tier, mini = false) {
  const angles = [-27, 33, 93];
  function arcs(front: boolean) {
    const d = front ? 'M-142 0A142 50 0 0 0 142 0' : 'M-142 0A142 50 0 0 1 142 0';
    return g('scale(.88 1)', repeat(angles, (a, i) => xy(0, 0, tube(d, front ? (i === 1 ? trim(t) : lilac) : violet, mini ? 15 : 11)
      + (front ? line(d, light, 3) + disc(142, 0, mini ? 16 : 10, trim(t), 4) + disc(142, 0, 5, light, 0) : ''), a)));
  }
  return arcs(false) + disc(0, 0, 102, violet, 6) + disc(0, 0, 96, light, 0) + disc(-3, 3, 90, '#120d24', 0)
    + f('M-88 8Q-65 81 48 62Q-38 125 -88 8', '#492383')
    + f('M-56 -59Q17 -122 76 -34Q13 -89 -56 -59', '#6c38b4')
    + f('M17 -79L23 -59L44 -52L23 -46L17 -24L11 -46L-9 -52L11 -58Z', light)
    + arcs(true);
}

function rotor(t: Tier) {
  return disc(0, 0, 65, is, 7) + disc(0, 0, 57, trim(t)) + disc(0, 0, 49, plum)
    + spin(4, p('M-9 -8Q-39 -46 6 -45L30 -34Q5 -34 9 -13Z', t >= 5 ? lilac : ml, 3))
    + hub(0, 0, 19, 19, trim(t)) + disc(0, 0, 10, t >= 6 ? light : violet);
}

// Three swept cutting edges slide out of the open end of the guide.
function cutter(t: Tier) {
  const vane = p('M-27 10Q-81 -57 8 -82Q-14 -53 22 -23L13 10Z', '#b7c8d7', 7) +
    f('M-36 -17Q-51 -56 3 -77Q-30 -53 -36 -17Z', light) +
    f('M-24 -5Q-40 -31 -8 -59Q-7 -39 17 -21Z', violet);
  return spin(3, vane) + disc(0, 0, 31, plum, 6) + disc(0, 0, 23, lilac) +
    hub(0, 0, 14, 14, trim(t)) + stud(0, 0, light, 6);
}

function emitter(t: Tier) {
  const ring = 'M-70 0A70 70 0 1 0 70 0A70 70 0 1 0 -70 0';
  return tube(ring, trim(t), 15) + line('M-67 -4A67 67 0 0 1 67 -4', lilac, 6) +
    disc(0, 0, 48, '#8922e2', 5) + disc(0, 0, 41, light, 0) + disc(-3, 3, 38, '#120d24', 0) +
    f('M-35 7Q-14 38 27 19Q-15 60 -35 7Z', '#492383') +
    f('M3 -29L8 -21L17 -19L9 -15L6 -8L2 -15L-6 -17L1 -21Z', light) +
    (t >= 2 ? xy(0, 0, tube('M-75 0Q0 39 75 0', lilac, 8) + line('M-65 5Q0 31 67 3', light, 3), -26) : '') +
    (t >= 3 ? repeat([-90, 90], a => xy(0, 0, hub(70, 0, 13, 13, violet) + stud(70, 0, light, 6), a)) : '') +
    (t === 4 ? xy(0, 0, tube('M-79 0Q0 53 79 0', trim(t), 7), 25) : '');
}

// Doomcaller. Split the orbit at the poles so the tilted track disappears
// behind the well. Keep a broad patch of black between the glint and the rim.
function well(t: Tier) {
  const orbit = (front: boolean) => xy(0, 0,
    tube(front ? 'M-94 0A94 30 0 0 0 94 0' : 'M-94 0A94 30 0 0 1 94 0', violet, 13) +
    (front ? line('M-94 0A94 30 0 0 0 94 0', light, 6) +
      disc(81, 15, 13, trim(t), 5) + disc(81, 15, 6, light, 0) : ''), -21);
  return orbit(false) + disc(0, 0, 77, '#8e27ed', 7) + disc(0, 0, 70, light, 0) +
    disc(-2, 3, 62, '#100b21', 0) +
    f('M-60 3Q-42 56 20 52Q-43 81 -60 3Z', '#51239c') +
    f('M-40 -39Q17 -86 57 -14Q20 -64 -40 -39Z', violet) +
    f('M10 -51L16 -34L34 -28L16 -23L10 -7L5 -23L-12 -28L5 -34Z', light) + orbit(true);
}

function scythe(t: Tier) {
  const metal = trim(t);
  return p('M-68 -53Q-86 -139 55.55 -144.71Q-16 -116 0 -74L-24 -49Z', t === 7 ? w : ml, 8) +
    f('M-64 -55Q-76 -112 2 -132Q-27 -110 -18 -81L-32 -62Z', plum) +
    f('M-58 -74Q-59 -106 -16 -121L-35 -78Z', violet) +
    f('M-64 -83Q-57 -131 37 -140Q-43 -123 -64 -83Z', wl) +
    (t >= 6 ? line('M-51 -73Q-52 -115 6 -128', lilac, 8) + line('M-51 -83Q-47 -104 -24 -114', light, 4) : '') +
    hub(-31, -76, 16, 16, metal, 5) + stud(-31, -76, violet, 7);
}

function doomcaller(t: Tier) {
  const size = t === 4 ? .68 : t === 5 ? .83 : t === 6 ? .92 : 1;
  const metal = trim(t), x = reach(t) - 155 * size;
  const wheel = disc(0, 0, 89, m, 8) + disc(0, 0, 82, metal) +
    spin(t === 4 ? 3 : t === 7 ? 5 : 4, scythe(t)) +
    (t >= 6 ? spin(t === 7 ? 5 : 4,
      line('M-62 -79Q-88 -54 -99 -25', violet, 15) + line('M-65 -76Q-85 -55 -94 -35', light, 7) +
      line('M-5 -80Q-19 -77 -26 -66', light, 6)) : '') +
    scale(.94, well(t));
  return box(-49, -28, x + 53, 56, 9, m, 7) + band(-39, -35, 19, 70, metal, 5) +
    facet('M-31 17L43 6L86 46L134 60L108 91L32 68Z', m,
      'M-18 21L46 48L102 74L106 88L33 65Z', 'M41 12L85 50L38 31Z') +
    tube('M-14 21L41 56L104 75', metal, 13) +
    xy(x, 0, scale(size, wheel), 69) +
    xy(-4, -18, scale(t === 4 ? .78 : .94, cartridge(t, violet, lilac))) +
    hub(24, 34, 18, 18, metal, 6) + stud(24, 34, plum, 8);
}

function gun(t: Tier, build: Build) {
  const len = reach(t), metal = trim(t), mass = build === 1;
  const grip = box(-17, -36, 33, 83, 5, l, 6) + box(-22, 32, 44, 16, 4, metal);
  if (t >= 4 && build === 2) return grip + xy(0, -39, doomcaller(t));
  if (t < 5) {
    const s = .66 + t * .1, x = len - (mass ? 78 : 82) * s;
    const guide = mass ? '' : facet('M-125 -31L-92 -43L-50 -17L-29 32L-5 54L47 58L11 76L-70 65L-112 21Z',
      m, 'M-121 -25L-76 17L-57 53L10 71L-68 61L-108 19Z', 'M-94 -38L-58 -17L-80 -17Z') +
      line('M-93 -5L-53 46L14 62', t >= 3 ? lilac : light, 9) +
      (t >= 3 ? p('M-114 -28L-100 -62L-48 -75L-64 -53Z', violet, 6) + line('M-100 -56L-65 -65', lilac, 5) : '') +
      (t === 4 ? p('M-84 19L-60 58L-118 87Z', violet, 6) + line('M-104 72L-81 52', light, 4) : '');
    return grip + xy(0, -39,
      box(-43, -25, x + 43 - 61 * s, 50, 10, m, 7) + line('M-33 -15H' + (x - 64 * s), ml, 6) +
      band(-34, -29, 18, 58, metal) +
      (t >= 2 ? tube('M-28 10L18 37L55 9', t >= 3 ? violet : c, 9) : '') +
      (t === 1 ? patch(19, 0) : xy(-5, -24, scale(.61 + t * .06, cartridge(t, mass ? '#5516b7' : violet, lilac)))) +
      xy(x, 0, scale(s, mass ? emitter(t) : guide + xy(0, 0, cutter(t), -36))));
  }
  const receiver = grip
    + box(-45, -64, 132, 48, 12, m, 7) + box(-45, -66, 19, 52, 4, metal)
    + line('M-17 -28H20', rim, 3)
    + box(46, -54, len - 47, 30, 6, is, 6) + line('M66 -40H' + (len - 8), metal, 10);
  const launcher = mass ? '' : box(len - 56, -71, 58, 63, 9, m, 7) + box(len - 19, -77, 19, 76, 6, metal)
    + line('M' + (len - 9) + ' -63v45', t >= 5 ? light : ml, 5)
    + xy(len - 89, -40, scale(.43 + t * .086, rotor(t)))
    + (t >= 3 ? xy(len - 87, -39, p('M-54 -35Q-7 -90 70 -47L38 -43Q-4 -58 -54 -12Z', metal, 5)) : '')
    + (t >= 5 ? xy(len - 85, -36, p('M-6 54L-101 91L-71 44L-40 29Z', violet, 6)
      + f('M-69 54L-91 84L-47 58Z', lilac) + line('M-77 74L-19 52', metal, 5)) : '');
  const cradle = mass ? xy(len - 120, -47, scale(t === 7 ? 1 : t === 6 ? .92 : .81,
    p('M-91 24Q0 192 95 23L87 105L32 146H-34L-96 99Z', metal)
    + line('M-72 86Q0 169 75 82', plum, 10) + gravity(t)), 69) : '';
  return receiver + cradle + launcher
    + xy(33, -76, scale(.68 + .08 * t, cartridge(t, mass ? '#5516b7' : violet, t >= 5 ? light : lilac)))
    + (t >= 2 ? xy(-17, -46, scale(.31, rotor(t))) : '')
    + (t === 7 && !mass ? tube('M100 -44L125 -68L162 -78', metal, 15) + line('M119 -65L157 -75', light, 5) : '');
}
function wings(t: Tier, build: Build) {
  if (t < 4) return '';
  const spar = tube('M0 0L-47 -118', m, 26) + tube('M-23 20L-46 -82', b, 10);
  if (t === 4) return spar + xy(-47, -118, rotor(t));
  if (build === 2) {
    // A hinged half-ring feeds the cutters from the turbine on his back.
    const track = 'M-93 -210A230 230 0 0 0 -157 168';
    const arm = tube('M-98 4L-211 82L-223 -53', m, 30) +
      tube('M-98 4L-211 82', ml, 13) + tube('M-98 4L-160 47', c, 21) +
      hub(-211, 82, 21, 21, trim(t), 6) + stud(-211, 82, m, 9);
    const bladeArm = xy(0, -230, scale(1.11, scythe(t)) +
      tube('M-34 -85L0 0', m, 21) + line('M-28 -72L-2 -2', lilac, 7) +
      hub(0, 0, 28, 28, trim(t), 6) + disc(0, 0, 17, plum) + disc(0, 0, 9, light, 0));
    return xy(118, -28, scale(t === 7 ? .9 : t === 6 ? .8 : .71,
      arm + tube(track, trim(t), 24) + line(track, violet, 12) + line(track, light, 5) +
      repeat([-24, -62, -99, -137], a => xy(0, 0, bladeArm, a))), -23);
  }
  if (build === 1) return xy(-4, -16, scale(.71 + .04 * t,
    repeat([-33, 88, 206], a => xy(0, 0, tube('M-98 -132Q0 -222 98 -132', trim(t), 26)
      + line('M-91 -130Q0 -208 91 -130', lilac, 9) + disc(0, -173, 17, plum) + disc(0, -173, 9, light, 0), a))));
  return tube('M-20 29L-96 -38L-70 -116', m, 23) + tube('M-28 32L-84 -82', b, 10)
    + halo(t) + xy(-82, -64, scale(.62, rotor(t)));
}

function pack(t: Tier, build: Build, flying: boolean) {
  const metal = trim(t);
  if (t >= 5 && build === 2) {
    return xy(0, 103, bell(t, flying)) + band(0, -89, 84, 154, m, 7) +
      band(0, -95, 97, 21, metal, 6) + band(0, 43, 97, 21, metal, 6) +
      tube('M-12 -78L-61 -100L-74 -47', c, 14) +
      xy(-26, -16, scale(.55, spin(3, scythe(t)) + well(t))) +
      (t >= 6 ? steam(-57, -97) : '');
  }
  return xy(0, 103, bell(t, flying)) + tube('M-23 -61Q-69 -67 -58 6L-28 36', c, 12)
    + hub(0, -57, 41, 49, m, 7) + band(0, -65, 84, 131, t < 3 ? m : l, 7)
    + band(0, 39, 95, 22, metal, 6) + band(0, -73, 94, 19, metal, 6)
    + (t >= 2 ? xy(-6, -7, scale(.54 + .055 * t, rotor(t))) : line('M-29 -36L21 24M18 -36L-29 24', ll, 10))
    + (t >= 3 ? band(0, -111, 48, 21, metal, 6) : '')
    + (t >= 4 ? xy(-18, -96, scale(.48, p(blade, violet) + line('M-17 -91L48 -143', lilac, 6)), -18) : '')
    + (t >= 5 && build === 1 ? xy(-36, -56, scale(.52, gravity(t, true))) : '')
    + (t >= 5 ? band(0, -118, 62, 15, metal) + line('M-34 12L-24 34H15', metal, 6) : '')
    + (t >= 6 ? steam(-41, -59) : '') + (t === 7 ? line('M-32 48H32', light, 5) : '');
}

// Low crown, sharpened in overlapping sectors. The far edge sits just above the brow.
function helmet(t: Tier, build: Build) {
  if (t < 2) return xy(-24, -53, box(-17, -13, 34, 26, 4, l) + line('M-9 -16V-8M5 -16V-8M-6 9V17', w, 3), -17);
  const metal = trim(t), wide = t < 4 ? .76 : t < 6 ? .92 : 1;
  return facet('M-72 -34L-59 -80Q-41 -97 -4 -86Q28 -98 50 -80L63 -40Z', l,
    'M-71 -36L-58 -79L-35 -82L-42 -58L47 -67L61 -42Z', 'M-28 -85L-4 -79L25 -86L43 -79L-6 -73Z')
    + p('M-66 -60L56 -66L63 -40L-71 -31Z', t >= 3 ? violet : ls, 4)
    + line('M-61 -53L54 -59', t >= 6 ? lilac : ll, 4)
    + g('scale(' + wide + ' 1)', facet('M-130 -32L-65 -45L55 -50L113 -35L79 -19L-32 -21L-97 -13Z',
      metal, 'M-126 -32L-13 -32L97 -29L72 -20L-33 -22L-97 -14Z', 'M-58 -42L53 -48L99 -34L-22 -39Z')
      + p('M-118 -21L-53 -34L-13 -33L-57 -15Z', m, 4)
      + line('M-82 -19L-29 -30M28 -34L76 -30', t === 7 ? light : wl, 4))
    + (t >= 3 ? g('scale(' + wide + ' 1)',
      p('M-102 -23L-45 -29L-56 -18L-130 -8Z', metal, 4)
      + p('M22 -25L72 -34L111 -29L65 -15Z', metal, 4)
      + f('M41 -24L90 -28L65 -20Z', wl)) : '')
    + (t >= 5 && build === 2 ? xy(-38, -54, scale(.31, well(t))) +
      tube('M-124 -22Q-89 -43 -62 -47', lilac, 8) + line('M-119 -22Q-93 -38 -62 -46', light, 3)
      : t >= 4 ? xy(-38, -54, scale(.34, rotor(t))) : '')
    + (t >= 5 ? xy(-57, 11, p('M0 -9L-62 -33L-50 -8L-15 13Z', metal, 5)
      + hub(0, 0, 20, 21, m) + disc(0, 0, 12, build === 1 ? plum : violet)
      + line('M-6 4L5 -5', light, 4)) : '')
    + (t >= 6 ? xy(-89, -29,
      p('M-32 -10L-2 -14L22 -8L4 -1L-59 7Z', metal, 4)
      + line('M-29 -3L-5 -9', light, 3) + stud(3, -8, plum, 5)) : '')
    + (t === 7 ? line('M6 -49L42 -51', w, 5) + line('M-9 -77L28 -80', wl, 3) : '');
}

function tails(t: Tier, back: boolean) {
  const metal = trim(t);
  if (!back) {
    const discCase = p('M-18 -16L12 -18L20 22L-10 28Z', ls, 4)
      + disc(0, 1, 16, metal, 4) + disc(0, 1, 10, plum, 3)
      + f('M-5 7L0 -7L6 -5L3 7Z', t >= 6 ? light : lilac) + line('M-9 19L14 15', ll, 4);
    return p('M-37 -34L31 -38L82 19L60 62L6 61L-33 77L-63 44Z', t >= 3 ? plum : ls)
      + f('M-45 42L9 -15L-13 36L-32 50Z', t >= 3 ? violet : l)
      + (t >= 2 ? repeat(t < 4 ? [26] : t === 4 ? [9, 39] : [-10, 22, 54], x => xy(x, 43 - x * .15, discCase, x * .46)) : '');
  }
  return xy(-17, -161, g('scale(' + (t < 2 ? .69 : t < 4 ? .9 : t < 5 ? .98 : 1.04) + ' ' + (t < 2 ? .82 : t < 4 ? 1 : 1.13) + ')',
    p('M-9 -14Q-66 -4 -77 66Q-95 123 -180 179L-126 175L-166 223L-98 196L-108 222Q-58 212 -17 168L36 76Z', t >= 3 ? plum : ls)
    + f('M-17 11Q-59 88 -46 134L-110 188Q-48 159 7 109L21 63Z', t >= 3 ? violet : l)
    + f('M-54 96Q-97 156 -159 174L-104 164L-132 199Q-67 165 -54 96Z', t >= 3 ? '#54326b' : ll)
    + (t === 1 ? xy(-80, 160, box(-21, -14, 45, 26, 3, l) + line('M-12 -19V-7M5 -18V-6', w, 4), -30) : '')
    + (t >= 4 ? line('M-132 201Q-54 165 -19 114M-87 204L-35 175', metal, 6) : '')
    + (t >= 6 ? line('M-149 172Q-100 158 -76 127', lilac, 5) + steam(-113, 163) : '')
    + (t === 7 ? line('M-98 176Q-69 159 -55 138', light, 5) : '')));
}

function shoulder(t: Tier, near: boolean) {
  const metal = trim(t);
  const cape = facet('M-59 -9Q-37 -64 17 -36Q47 -24 37 23L-25 75L-22 54L-72 67Q-46 40 -59 -9Z',
    t >= 3 ? plum : l, 'M-55 -7L-30 -31L-33 27L8 16L-32 43L-60 59Q-48 32 -55 -7Z',
    'M-18 -33L13 -32L32 7L-15 42L4 5Z')
    + f('M-52 7L-28 -15L-22 29L-49 49Z', t >= 3 ? violet : ls)
    + (t === 1 ? xy(-31, 23, box(-14, -9, 29, 20, 3, ll) + line('M-7 -13V-6M3 -13V-6', w, 3), -13) : '')
    + (t >= 2 ? line('M-55 50Q-4 33 24 2', t >= 6 ? lilac : ll, 6) : '');
  return xy(0, 0, (near ? cape : hub(0, 0, 35, 35, l, 7))
    + (t >= 3 ? p('M-44 -7Q-26 -53 11 -44Q40 -35 42 -6L5 13L-42 15Z', violet, 6)
      + f('M-39 1L-19 -29L-24 -4L22 -3L8 8L-38 11Z', plum)
      + f('M-6 -39Q29 -45 36 -12L15 -16L14 -25Z', lilac) : '')
    + (t >= 4 ? line('M-41 8L4 5L39 -12', metal, 8) + stud(-25, -9, metal, 5) : '')
    + (t >= 5 ? line('M-10 -26L-2 -9M2 -30L10 -13', w, 5) : '')
    + (t >= 6 ? line('M15 -32L25 -18', light, 5) : '')
    + (t === 7 ? line('M-25 -36Q-2 -55 16 -41', w, 5) : ''), near ? -13 : 16);
}

function glove(t: Tier) {
  const metal = trim(t);
  return band(0, -30, 71, 35, l, 6)
    + (t >= 2 ? band(0, -51, 81, 26, metal, 6) + tube('M-25 -35V0', m, 10) : stud(-19, -12))
    + (t >= 3 ? xy(-16, -28, scale(t >= 5 ? .54 : .37, rotor(t))) : '')
    + (t >= 4 ? xy(21, -39, p('M-6 -10L20 -34L17 -7L-1 26Z', metal, 5) + stud(4, -6, m)) : '')
    + (t >= 5 ? band(-3, -4, 79, 13, metal, 5) + line('M8 -15L39 -35', plum, 8) : '')
    + (t >= 6 ? line('M12 -15L39 -35', lilac, 5) + steam(-37, -33) : '')
    + (t === 7 ? xy(-42, -23, p('M-8 -15L-30 21L7 9Z', w, 5) + stud(-5, 1, violet, 6)) : '');
}
function core(t: Tier) {
  const metal = trim(t);
  return hub(0, 0, 35 + t, 38 + t, metal, 6) + e(0, 0, 30, 32, is)
    + disc(0, 0, 25, t >= 3 ? plum : c, 3)
    + (t >= 2 ? spin(t >= 4 ? 5 : 3, p('M-8 -12Q-32 -33 4 -28L16 -22Q1 -22 6 -14Z', t >= 6 ? light : t >= 3 ? lilac : metal, 3)) : '')
    + disc(0, 0, t >= 5 ? 17 : 14, hot, 3) + f('M-8 8L-6 -3L-2 1L4 -10L10 5L3 10Z', sun)
    + (t >= 6 ? line('M-22 29Q0 42 22 29', light, 4) : '')
    + (t >= 5 ? repeat([-37, 37], x => stud(x, 0, metal, 6)) : '')
    + (t === 7 ? line('M-17 -31Q2 -43 19 -30', w, 5) : '');
}

export const nix: Suit = {
  set: 'nix', coat: [plum, violet, lilac],
  stand: { hip: 214, lean: 11, look: -7, feet: [106, 326], hand: [133, 393], aim: -69 },
  fly: { hip: 215, lean: 14, look: -7, feet: [[10, 41, 38], [-59, 28, 13]], hand: [136, 379], aim: -69 },
  reach, gun, wings, pack, helmet,
  tails, glove, shoulder, core,
  chest(t) {
    return p('M-64 -3L-20 -10L-23 48L-9 86L-47 122Z', t >= 3 ? plum : ls, 4)
      + line('M-47 28L-33 87M-38 23L-26 71', t >= 4 ? trim(t) : ll, 5)
      + (t >= 2 ? stud(-33, 90, trim(t), 7) : '');
  },
  bracer(t, near) {
    return band(0, 49, 56, 24, l, 5) + (t >= 3 ? line('M-17 55H16M-17 65H16', trim(t), 4) : '')
      + (near && t >= 4 ? tube('M-21 8L-26 46', ml, 8) : '');
  },
  greave(t) {
    return t < 2 ? '' : band(0, 66, 54, 28, ls, 4) + line('M-21 69L8 81L23 69', trim(t), 5)
      + (t >= 4 ? p('M-22 67L-43 39L-30 86L-17 84Z', violet, 4) + stud(-22, 76) : '');
  },
  crop(slot, t) {
    switch (slot) {
      case 'gun': return { x: reach(t) / 2 - 12, y: -27, span: reach(t) + 110 };
      case 'pack': return { x: 0, y: t >= 4 ? -34 : 0, span: t >= 4 ? 342 : 254 };
      case 'helmet': return { x: t >= 6 ? -17 : -10, y: -10, span: t < 4 ? 228 : 284 };
      case 'armour': return { x: 0, y: 51, span: 265 };
      case 'core': return { x: 0, y: 0, span: 114 };
      case 'glove': return { x: 0, y: t >= 6 ? -24 : -4, span: t >= 6 ? 198 : 157 };
    }
  },
}


