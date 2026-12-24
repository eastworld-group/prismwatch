import type { Build, Suit, Tier } from '../contract';
import {
  band, box, disc, e, f, facet, g, hub, ink, line, p, patch, repeat, stud, trim, tube, xy,
  b, c, hot, is, l, ll, ls, m, ml, sun, w, wl
} from '../kit';
import { bell, cartridge, steam } from './nix';

const pine = '#123c39', green = '#207956', mint = '#75d993', spark = '#afff64';
const reach = (t: Tier) => 181 + 13 * t;
const scale = (v: number, s: string) => g('scale(' + v + ')', s);
const size = (t: Tier) => [.3, .33, .45, .52, .62, .78, .89, 1][t] ?? 1;
const wall = 'M-96 -134H-58V-108H-23V-151H22V-108H58V-134H96L90 81L0 156L-90 81Z';

function saw(t: Tier) {
  const point = (a: number, r: number) => [Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a))].join(' ');
  const teeth = Array.from({ length: 14 }, (_, i) => i * Math.PI / 7);
  const edge = 'M' + repeat(teeth, a => [point(a, 120), point(a + .18, 150), point(a + .32, 151), point(a + .29, 120)].join(' ') + ' ') + 'Z';
  const metal = trim(t);
  return p(edge, t === 7 ? w : '#b1bcc3', 8)
    + repeat(teeth, a => f('M' + point(a, 119) + ' ' + point(a + .18, 149) + ' ' + point(a + .08, 115) + 'Z', a > 2.9 ? wl : ml))
    + disc(0, 0, 111, m, 5) + disc(0, 0, 103, t >= 3 ? green : c, 5)
    + f('M-95 -28Q-48 74 86 46A98 98 0 0 1 -95 -28', t >= 3 ? pine : ls)
    + repeat([0, 45, 90, 135, 180, 225, 270, 315], a => xy(0, 0,
      p('M-29 -66Q-9 -95 28 -85L9 -67L-10 -60Z', t >= 5 ? spark : ink, 5)
      + f('M-22 -67Q-7 -84 21 -83L11 -78Z', t >= 6 ? wl : mint), a))
    + hub(0, 0, 51, 51, metal, 6) + hub(0, 0, 32, 32, is)
    + disc(0, 0, 16, t >= 6 ? spark : metal);
}

// Lancet windows in the heat shield. The same casting caps the boiler.
function windowAt(x: number, y: number, t: Tier) {
  return xy(x, y, p('M-10 19V-6Q-9 -15 0 -21Q9 -15 10 -6V19Z', hot, 5)
    + f('M-6 15V-7L0 -15L6 -7V15Z', t >= 6 ? wl : sun) + line('M-9 4H9', ls, 3));
}
function shield(t: Tier) {
  const metal = trim(t);
  return p(wall, m, 8)
    + f('M-92 -128H-68V67L-4 136L-4 149L-87 79Z', is)
    + f('M63 -129H91L86 79L69 89Z', ml)
    + p('M-58 -77L0 -89L58 -77V59L0 120L-58 59Z', pine, 5)
    + f('M0 -85L54 -73V58L0 113Z', green)
    + p('M-98 -101L0 -117L98 -101V-78L0 -93L-98 -78Z', metal, 6)
    + f('M1 -112L90 -98L90 -91L1 -104Z', wl)
    + repeat([-77, 77], x => windowAt(x, -36, t) + windowAt(x, 21, t) + stud(x, 64, metal, 7))
    + repeat([-33, 0, 33], x => windowAt(x, -49, t))
    + p('M-37 52V13Q0 -38 37 13V52L0 85Z', metal, 6)
    + p('M-27 47V18Q0 -18 27 18V47L0 71Z', hot)
    + f('M-18 43L-10 21L-4 33L7 10L18 41L1 60Z', wl)
    + line('M-54 74L0 128L54 74', metal, 8)
    + (t >= 6 ? line('M-93 -116H-64M-14 -136H14M65 -116H91', sun, 7) : '')
    + (t === 7 ? repeat([-45, 45], x => stud(x, 7, w, 6)) + line('M-77 80L0 144L77 80', w, 6) : '');
}

function bastion(t: Tier) {
  const metal = trim(t);
  const plate = p('M-180 -88H-150V-62H-128V-96H-98V-62H-76V-88H-46L-51 41L-113 93L-175 41Z', m, 8) +
    f('M-175 -82H-157V30L-115 82L-171 38Z', is) +
    f('M-71 -83H-51L-56 38L-72 52Z', ml) +
    p('M-158 -36L-113 -43L-68 -36V28L-113 71L-158 28Z', t >= 3 ? green : c, 5) +
    f('M-155 -33L-113 -39V65L-155 26Z', t >= 3 ? pine : ls) +
    p('M-181 -62L-113 -69L-45 -62V-41L-113 -49L-181 -41Z', metal, 5) +
    line('M-109 -63L-52 -57', wl, 5) +
    repeat([-166, -113, -60], (x, j) => xy(x, j === 1 ? -94 : -86,
      box(-13, 0, 26, 24, 2, t >= 3 ? b : ml) + line('M-8 5H8', wl, 4))) +
    (t === 1 ? xy(-113, 7, scale(1.44, windowAt(0, 0, t))) : windowAt(-113, 7, t)) +
    (t >= 2 ? windowAt(-140, -1, t) + windowAt(-86, -1, t) : '') +
    (t >= 3 ? line('M-163 32L-113 78L-63 32', metal, 7) : '') +
    (t === 4 ? repeat([-166, -60], x => hub(x, -51, 12, 12, b) + stud(x, -51, m, 5)) : '');
  return box(-232, -22, 232, 44, 5, m, 7) + line('M-219 -11H-11', ml, 6) +
    band(-15, -32, 28, 64, metal, 6) + e(-6, 0, 6, 21, hot) +
    xy(-149, 0, xy(113, 0, plate), 49);
}

// Stronghold's cutters ride a belt around the shield. Reverse the rake on
// the return run, so both sides travel round the point in the same direction.
function cutters(t: Tier, side: number) {
  const tooth = p('M-7 -25L42 2L45 26L-6 9Z', t === 7 ? w : '#bac8cf', 6)
    + f('M1 -16L39 4L41 20L28 4Z', wl) + f('M-3 -10L22 14L-1 7Z', ml);
  const rail = 'M101 -88V58L0 145';
  // A guard covers the return run beside Rusty's face.
  const guard = facet('M94 -79H118V53L96 79L89 48Z', trim(t),
    'M93 -74H104V54L96 71L92 48Z', 'M111 -75H116V48H111Z') +
    line('M104 -52V24', t >= 6 ? spark : green, 7);
  return g(`scale(${side} 1)`,
    (side > 0 ? repeat([-81, -38, 5, 48], y => xy(106, y, tooth)) : '') +
    repeat([0, 1], j => xy(84 - j * 40, 81 + j * 34, g(`scale(.87 ${side})`, tooth), 49)) +
    tube(rail, m, 28) + line(rail, pine, 18) +
    repeat([-79, -37, 5, 47], y => xy(101, y,
      p('M-5 -12L6 -5L5 13L-5 6Z', t >= 6 ? spark : mint, 2), side < 0 ? 180 : 0)) +
    line('M90 67L41 109M29 119L10 136', t >= 6 ? spark : mint, 8) +
    (side < 0 ? guard : ''));
}

function keep(t: Tier) {
  const metal = trim(t);
  const port = p('M-55 41V-15Q-54 -52 0 -73Q54 -52 55 -15V41L0 90Z', metal, 7)
    + p('M-43 34V-13Q-41 -44 0 -58Q41 -44 43 -13V34L0 72Z', is, 5)
    + f('M-37 30V-10Q-37 -35 0 -50Q36 -35 37 -10V30L0 63Z', '#f45d18')
    + f('M-33 25L-23 -10L-16 3L0 -39L10 -7L23 -20L34 23L0 56Z', sun)
    + (t >= 6 ? f('M-19 24L-9 -4L-5 13L9 -15L20 21L0 45Z', wl)
      + disc(0, 6, 68, 'url(#amber)', 0) : '')
    + (t < 6 ? line('M-18 -46V47M0 -55V60M18 -46V47', is, 9) :
      line('M-20 -43V-26M0 -53V-35M20 -43V-26', is, 8));
  const high = t === 7 ? -163 : t === 4 ? -121 : -149;
  const wallTop = `M-107 -78V-138H-72V-104H-51V${high}H-7V-104H22V-118H60V-99H106V-78L0 -92Z`;
  const turret = band(0, -63, 25, 65, m, 6) + band(0, -65, 36, 19, metal, 6)
    + line('M5 -41V-21', t >= 6 ? sun : ml, 6) +
    hub(0, 0, 29, 26, m, 6) + hub(0, 0, 18, 16, metal) + stud(0, 0, t >= 6 ? hot : is, 9);
  const turrets = p(wallTop, m) + f(`M-99 -132H-82V-89H-99Z M-45 ${high + 8}H-32V-100H-45Z`, is)
    + repeat([-90, -29, 41], (x, j) => xy(x, [-138, high, -118][j]!,
      band(0, 0, j === 1 ? 53 : 43, 19, metal, 5) + (t >= 6 ? line('M-10 8H10', sun, 5) : '')))
    + (t === 7 ? xy(-29, -126, scale(.8, windowAt(0, 0, t))) + line('M-89 -112V-101', spark, 7) : '')
    + (t >= 5 ? xy(-90, -118, scale(t === 7 ? 1.18 : .91, turret), 9) : '')
    + e(41, -118, 19, 8, is, 5) + e(41, -119, 13, 4, t >= 6 ? sun : hot, 0)
    + p('M-111 -93L0 -109L111 -93V-69L0 -83L-111 -69Z', metal, 6)
    + line('M3 -102L97 -89', wl, 5);
  return cutters(t, -1) + cutters(t, 1) +
    p('M-91 -89H91V53L0 132L-91 53Z', green, 8) +
    f('M-86 -84H0V124L-86 51Z', pine) + f('M7 -81H83V36L67 19L65 -60Z', mint) +
    line('M-78 45L0 113L78 45', metal, 10) +
    (t >= 5 ? repeat([-72, 72], x => windowAt(x, -49, t) + windowAt(x, 1, t)) :
      repeat([-69, 69], x => band(x, -86, 23, 120, c, 6))) +
    turrets + port +
    repeat([-99, 99], x => repeat([-78, 53], y =>
      hub(x, y, 20, 20, metal, 6) + stud(x, y, t === 7 ? spark : m, 9))) +
    (t === 7 ? p('M-54 70L0 111L54 70L0 137Z', w, 5) + hub(0, 122, 17, 17, m) +
      disc(0, 122, 9, spark, 3) : '');
}

function stronghold(t: Tier) {
  const s = t === 4 ? .69 : t === 5 ? .81 : t === 6 ? .9 : 1;
  return box(0, -65, 137, 54, 9, m, 7) +
    xy(reach(t), -39, g(`scale(${s * .92} ${s})`, xy(-41, 118, keep(t))), 69) +
    xy(-14, -67, scale(.85, cartridge(t, green, t >= 6 ? spark : mint))) +
    hub(29, -46, 18, 18, trim(t), 6) + stud(29, -46, hot, 8);
}

function gun(t: Tier, build: Build) {
  const len = reach(t), metal = trim(t), fort = build === 1;
  const axle = len - 132 * size(t);
  const handle = box(-18, -40, 36, 86, 5, l, 7) + box(-23, 32, 46, 17, 6, metal)
    + box(-49, -65, 126, 48, 10, m, 7) + box(-50, -68, 19, 54, 4, metal)
    + tube('M0 33L89 12L98 -32', b, 11);
  if (build === 2 && t >= 4) return handle + stronghold(t);
  if (t < 5) {
    const s = .36 + t * .07, x = len - 147 * s;
    const head = fort ? xy(len, 0, scale(.54 + t * .09, bastion(t))) : xy(x, 0, scale(s, saw(t))) +
      tube('M34 0H' + x, m, 40) + line('M42 -12H' + x, ml, 6) +
      line('M45 9H' + x, metal, 6) + hub(x, 0, 20, 20, metal, 6) + stud(x, 0, spark, 9) +
      (t >= 3 ? xy(x, 0, scale(s, tube('M-143 -40Q-118 -158 19 -144', green, 21) +
        line('M-135 -56Q-115 -128 -36 -137', mint, 6))) : '');
    return handle + xy(0, -39,
      (t === 4 ? tube('M44 7L60 36L91 28', c, 12) : '') + head +
      (t === 1 ? patch(7, -3) : xy(8, -29, scale(.59 + .085 * t, cartridge(t, fort ? hot : green, fort ? sun : spark)))) +
      (t === 4 ? hub(47, 0, 16, 16, b) + stud(47, 0, m, 6) : ''));
  }
  const head = fort ? xy(axle, -39, scale(size(t), shield(t)), 69) :
    xy(axle, -39, g('scale(' + size(t) * .82 + ' ' + size(t) + ')', saw(t)), 69);
  const drive = fort ? '' : xy(axle, -39, scale(size(t),
    p('M-127 -42Q-94 -149 34 -127L23 -101Q-68 -113 -83 -35Z', metal, 8)
    + p('M-124 -41Q-88 -141 32 -125L12 -111Q-79 -117 -99 -45Z', t >= 3 ? green : c, 4)
    + line('M-92 -84Q-47 -124 10 -118', t >= 6 ? spark : wl, 5)))
    + tube('M43 -45L' + axle + ' -39', m, 33)
    + line('M44 -55L' + axle + ' -48M44 -35L' + axle + ' -30', metal, 5)
    + hub(axle, -39, 21, 21, metal, 5) + stud(axle, -39, t >= 5 ? spark : is, 10);
  // Recoil cradle rides above the shield's inner shoulder.
  const turret = fort ? xy(axle, -39, scale(size(t), xy(-62, -85, scale(.73,
    box(-13, -112, 26, 96, 5, m, 6) + band(0, -116, 39, 30, metal, 6)
    + band(0, -84, 31, 46, hot) + line('M4 -74V-45', sun, 7)
    + hub(0, 0, 37, 44, green, 7) + band(0, 1, 77, 20, metal) + stud(0, 10, m, 7)), 21)), 69) : '';
  return handle + head + turret + drive
    + xy(24, -70, scale(.72 + .075 * t, cartridge(t, fort ? hot : green, fort ? sun : spark)))
    + (t >= 4 ? stud(-32, -44, metal, 7) : '') + (t >= 6 ? line('M-10 -22H32', fort ? sun : spark, 4) : '');
}

// Armoured shutters slide out on a common toothed quadrant.
function mill(t: Tier) {
  const metal = trim(t);
  const gate = p('M-35 -133H35L19 -39L0 -22L-19 -39Z', m, 6)
    + f('M-30 -127H-14L-8 -43L-16 -48Z', is) + f('M15 -127H29L18 -67Z', ml)
    + band(0, -135, 74, 22, metal, 5) + windowAt(0, -86, t)
    + band(0, -60, 51, 14, metal);
  const wheel = repeat([-146, -122, -98, -74, -50, -26], a => xy(0, 0,
    p('M-31 -137L11 -190L37 -188L20 -136Z', t === 7 ? w : ml, 7)
    + f('M-12 -147L13 -184H29Z', wl), a))
    + p('M-56 -144A154 154 0 0 0 -56 144L24 73V-73Z', pine, 8)
    + line('M-66 -126A142 142 0 0 0 -66 126', t >= 6 ? spark : mint, 8)
    + repeat([-144, -108, -72, -36], a => xy(0, 0, gate, a))
    + tube('M-118 0L-21 59L59 56', ml, 13) + tube('M-118 0L-67 31', metal, 22)
    + hub(-118, 0, 16, 16, b) + stud(-118, 0, m, 7)
    + hub(0, 0, 39, 39, metal, 7) + hub(0, 0, 25, 25, m) + stud(0, 0, spark, 13);
  const x = t === 7 ? -55 : -38;
  return xy(0, 0, tube(`M12 12L${x} -106L-18 -103`, m, 32) +
    xy(x, -106, scale(size(t), wheel), 10), -24);
}

function wings(t: Tier, build: Build) {
  if (t < 4) return '';
  if (build === 2 && t >= 5) return mill(t);
  if (t >= 5 && build === 1) {
    const shutter = band(0, -126, 66, 214, m, 7) + band(0, -138, 69, 21, trim(t), 6) + windowAt(0, -97, t) + band(0, -75, 69, 15, trim(t))
      + band(0, 24, 69, 15, trim(t)) + windowAt(0, -27, t) + stud(0, 31, b, 6);
    return xy(-55, -67, scale(size(t),
      xy(-37, 2, shutter, -13) + shutter + tube('M-61 34H32', trim(t), 10) + hub(-51, 35, 16, 16, m)), -25);
  }
  const half = scale(size(t) * .78, saw(t) + p('M-146 0H146L118 54L51 101H-46L-126 56Z', m)
    + line('M-119 19H116', trim(t), 12) + hub(0, 0, 33, 33, b));
  return tube('M0 0L-66 -103L-1 -33', m, 22) + tube('M-16 26L-66 -103', c, 12)
    + xy(-64, -108, half, -49) + (t >= 5 ? xy(-54, 5, scale(.7, half), -101) : '');
}

function pack(t: Tier, build: Build, flying: boolean) {
  const metal = trim(t), fort = t >= 5 && build === 1;
  const stack = band(0, -141, 88, 114, m, 7) + band(0, -126, 91, 21, metal)
    + p('M-50 -126V-159H-26V-141H-10V-165H10V-141H26V-159H50V-126Z', metal)
    + windowAt(-18, -80, t) + windowAt(18, -80, t);
  const gauge = hub(-7, -20, 38, 38, metal, 7) + disc(-7, -20, 29, wl)
    + line('M-29 -23L-22 -22M-8 -43V-37M12 -32L7 -29', ink, 4)
    + line('M-15 -11L8 -37', l, 5) + stud(-7, -20, t === 6 ? hot : c, 6);
  return xy(0, 106, bell(t, flying)) + hub(0, -51, 46, 46, c, 7)
    + band(0, -60, 96, 127, t >= 3 ? green : m, 7) + band(0, 44, 108, 20, metal, 6)
    + tube('M-26 -61H-50Q-70 -60 -65 -35V23H-28', c, 12)
    + (t >= 2 ? gauge : band(0, -24, 98, 21, metal))
    + (t >= 3 ? band(0, -96, 62, 17, metal, 6) : '')
    + (build === 2 && t >= 5 ? xy(-32, -38, stack + band(0, -128, 106, 17, green, 6)
      + tube('M-29 -56L-38 19M28 -56L37 19', is, 10) +
      xy(0, -42, scale(.35, saw(t))) + hub(0, 26, 34, 34, metal, 6) + windowAt(0, 24, t), -24) :
      fort ? xy(-30, -42, stack, -24) : t >= 4 ? xy(0, -90, scale(.31, saw(t))) + tube('M-30 -88L-42 -18M28 -87L25 -13', is, 9) : '')
    + (t >= 5 ? band(0, 19, 90, 16, metal) : '')
    + (!fort && t >= 4 ? repeat([-66, -53, -40], y => xy(-38, y, box(-6, -8, 12, 17, 5, is, 2) + stud(0, 1, metal, 3), 6)) : '')
    + (t >= 6 ? steam(-56, -47) : '') + (t === 7 ? line('M-26 28H27', fort ? sun : spark, 6) : '');
}
function glove(t: Tier) {
  const metal = trim(t);
  const ram = band(0, -114, 21, 107, ml) + band(0, -104, 34, 66, m, 6)
    + band(0, -54, 39, 20, metal) + hub(0, -96, 16, 16, metal) + stud(0, -96, is, 7);
  const forge = facet('M-69 -88L-46 -127H44L71 -88V-5L43 12H-47L-69 -12Z', m,
    'M-66 -83L-45 -123L-27 -122L-39 -76L-26 8L-62 -9Z', 'M4 -122H41L65 -89L59 -35L34 -93Z', 'M-62 -72L-56 -17L-62 -27Z')
    + band(0, -118, 130, 23, metal, 6)
    + p('M-51 -20V-70Q0 -121 51 -70V-20Z', t >= 3 ? green : l)
    + p('M-39 -23V-64Q0 -104 39 -64V-23Z', hot, 6)
    + f('M-33 -26Q-36 -48 -18 -57L-16 -41L3 -71L12 -44L24 -55L32 -26Z', sun)
    + (t >= 6 ? f('M-16 -27L2 -54L18 -27Z', wl) + e(0, -50, 64, 61, 'url(#amber)', 0) : '')
    + (t < 5 ? line('M-18 -71V-23M0 -79V-23M18 -71V-23', is, 8) :
      xy(-68, 0, ram) + xy(68, 0, ram))
    + band(0, -24, 145, 26, metal, 6) + stud(-39, -11, m, 6) + stud(39, -11, m, 6)
    + (t >= 5 ? repeat([-1, 1], s => g('scale(' + s + ' 1)',
      p('M37 -19L63 -14L57 20L38 36L32 11Z', metal, 5)
      + line('M43 19L48 2', is, 4) + stud(51, -8, m, 5))) : '')
    + (t === 7 ? line('M-26 -10H24', sun, 6) + band(0, -140, 77, 22, w, 6) : '');
  return t < 2 ? band(0, -30, 65, 38, m, 7) + stud(-14, -9) :
    scale(.33 + size(t) * .78, forge) + (t >= 4 ? xy(-48, -21, hub(0, 0, 17, 17, metal) + stud(0, 0, ink, 7)) : '');
}

function helmet(t: Tier, build: Build) {
  const metal = trim(t);
  const crown = facet('M-73 -12Q-76 -85 -9 -83Q50 -83 63 -34L-21 -32Z', b,
    'M-71 -16Q-75 -60 -38 -73Q-57 -52 -28 -33Z', 'M-19 -77Q33 -79 51 -45L30 -52Z');
  if (t < 2) return crown + line('M-42 -48L-28 -51L-18 -62', ls, 3);
  const mask = facet('M-48 -93L10 -107L68 -93L78 -50L48 -31L-12 -35L-43 -55Z', t >= 3 ? green : m,
    'M-43 -89L-13 -97L-14 -54L43 -33L-12 -37L-42 -57Z', 'M-9 -99L10 -104L65 -90L68 -81Z')
    + box(-23, -84, 86, 36, 6, metal, 5) + box(-16, -78, 72, 23, 3, is)
    + f('M-12 -74H16L2 -59H-11ZM24 -74H33L19 -59H9Z', t >= 6 ? spark : mint)
    + (t >= 3 ? p('M-38 -86L-24 -91L-29 -56L-38 -63Z', mint, 3) : '')
    + (t >= 4 ? line('M-31 -87L-27 -51M65 -48L51 -39', metal, 5) : '')
    + (t >= 5 ? band(14, -111, 76, 15, metal) : '')
    + (t >= 6 ? line('M39 -63L52 -74', mint, 4) + box(61, -83, 10, 30, 3, metal, 3) : '')
    + (t === 7 ? line('M-2 -103H30', wl, 5) : '');
  return crown + tube('M-54 12L-59 -46L-26 -74', metal, 14)
    + hub(-55, 13, 21, 22, m) + stud(-55, 13, metal, 10) + xy(0, -16, scale(t < 4 ? .84 : t >= 5 ? 1.045 : 1, xy(0, 16, mask)), 6)
    + (build === 2 && t >= 5 ? xy(-53, -49, scale(.21, saw(t)) + hub(0, 0, 14, 14, metal) + stud(0, 0, hot, 7)) +
      xy(14, -91, p('M-54 0V-24H-31V-12H-13V-26H13V-12H31V-24H54V0Z', metal, 6) +
        line('M-45 -5H45', t >= 6 ? sun : green, 4), 6) : '');
}

function tails(t: Tier, back: boolean) {
  const metal = trim(t);
  if (back) return t < 3 ? '' : scale(.67 + t * .05,
    p('M-39 -36Q-79 57 -161 74L-123 81L-142 99Q-78 100 -2 52L28 -16Z', ls)
    + f('M-121 90L-17 5L-48 59Z', l)
    + line('M-128 93Q-77 89 -26 60', t >= 6 ? hot : ll, 5));
  const hide = facet('M-45 -38L43 -31Q48 44 71 95L49 115L-20 135L-85 105Q-50 59 -45 -38Z', l,
    'M-42 -30L42 -20L43 28L8 47L24 34L-16 43L-48 103L-17 129L-81 104Q-48 51 -42 -30Z',
    'M34 31L43 24L64 92L50 105L45 69L29 80L40 54Z', 'M-71 101L-40 61L-61 99Z');
  const wrench = xy(56, 50, p('M-9 29V-9Q-30 -24 -9 -46V-26L6 -24L11 -43Q31 -24 6 -8V29Z', ml, 4)
    + line('M0 -8V17', wl, 3), 16);
  return scale(t < 2 ? .63 : t < 4 ? .78 : t < 5 ? .92 : 1, hide
    + (t === 1 ? xy(-21, 80, box(-21, -18, 44, 35, 4, ll) + line('M-13 -23V-11M0 -22V-11M13 -22V-11', w, 3), 18) : '')
    + (t >= 2 ? wrench + xy(9, 57, band(0, -19, 13, 51, b) + box(-19, -26, 38, 18, 3, m), -9)
      + p('M-28 58L51 51L45 85L8 100L-33 88Z', ls, 5)
      + line('M-25 64L45 57', ll, 5) + stud(-19, 68) + stud(39, 62) : '')
    + (t >= 3 ? p('M-86 102L-57 69L-39 91L-13 109L-20 132Z', green, 5) + f('M-72 101L-55 80L-61 99L-28 121Z', mint) : '')
    + (t >= 4 ? line('M-71 104L-20 125L44 107L60 94', metal, 6) : '')
    + (t >= 5 ? band(3, 71, 57, 17, metal) + stud(3, 79, is, 5) : '')
    + (t >= 6 ? line('M-10 111L42 96', sun, 4) + steam(-60, 87) : '')
    + (t === 7 ? line('M-53 92L-28 107', wl, 5) : ''));
}

function chest(t: Tier) {
  return p('M-14 -9L8 12L54 0L58 83L46 120H-41L-49 85L-14 74Z', l, 5)
    + f('M-42 90L-8 80L37 110L-37 115Z', ls) + line('M-30 103L44 107', ll, 4)
    + (t >= 2 ? line('M-17 -9L45 91', ls, 14) + stud(-22, 90) : '')
    + (t >= 4 ? band(7, 105, 92, 14, trim(t)) : '');
}
function shoulder(t: Tier, near: boolean) {
  const metal = trim(t);
  const sleeve = facet('M-48 6Q-40 -55 1 -49Q41 -50 47 3L31 30L-38 37Z', l,
    'M-46 7Q-40 -33 -19 -37L-22 -11L22 -16L8 2L37 0L28 27L-34 34Z', 'M-10 -42Q27 -49 39 -12L22 -9L18 -20Z')
    + p('M-45 16L-4 17L33 2L45 15L33 31L-12 43L-48 36Z', w, 5)
    + f('M-39 21L-2 24L-19 30L13 30L-13 40L-44 33Z', '#b37754');
  return xy(0, 0, sleeve
    + (t === 1 ? xy(-14, -9, box(-16, -12, 32, 23, 4, ll) + line('M-11 -16V-8M1 -16V-8M10 -16V-8', w, 3), -13) : '')
    + (t >= 2 ? facet('M-51 0Q-42 -54 0 -53Q37 -53 47 -17L21 1L-48 12Z', t >= 3 ? green : c,
      'M-50 2Q-42 -39 -12 -46L-18 -23L24 -14L17 -1L-44 8Z',
      'M-9 -47Q22 -50 38 -21L16 -22Z', 'M-45 3L-36 -18L-38 1Z') : '')
    + (t >= 3 ? stud(-28, -10, metal, 6) : '')
    + (t >= 4 ? p('M-51 0L20 -9L48 -26L49 -11L22 4L-50 14Z', metal, 5) : '')
    + (t >= 5 ? line('M-8 -36L-1 -17M5 -37L12 -18M18 -35L24 -21', ink, 6) : '')
    + (t >= 6 ? line('M-8 -35L-2 -19M5 -35L11 -20', hot, 3) : '')
    + (t === 7 ? line('M-16 -45Q14 -52 32 -32', wl, 4) : ''), near ? -15 : 20);
}

function core(t: Tier) {
  const metal = trim(t);
  return scale(.79 + .035 * t, hub(0, 0, 42, 44, metal, 6) + disc(0, 0, 33, is)
    + p('M-24 19V-10Q0 -42 24 -10V19Z', hot, 4)
    + f('M-20 17L-16 -5L-6 3L6 -18L19 17Z', sun)
    + (t >= 2 ? line('M-24 19H24', c, 7) : '')
    + (t >= 3 ? band(0, 17, 55, 11, green) : '')
    + (t >= 4 ? repeat([-1, 1], a => g('scale(' + a + ' 1)', p('M25 -12L43 -21V17L25 21Z', t >= 5 ? l : m, 4)
      + line('M31 -6V12', metal, 4))) : '')
    + (t >= 5 ? stud(0, -35, wl, 5) + line('M-14 24H12', metal, 4) : '')
    + (t >= 6 ? f('M-9 14L3 -5L10 14Z', wl) + disc(0, 0, 48, 'url(#amber)', 0) : '')
    + (t === 7 ? line('M-16 -19L0 -29L17 -19', wl, 4) : ''));
}

export const bram: Suit = {
  set: 'bram', coat: [pine, green, mint],
  stand: { hip: 218, lean: 14, look: -6, feet: [106, 326], hand: [158, 407], aim: -69 },
  fly: { hip: 221, lean: 15, look: -6, feet: [[15, 46, 38], [-54, 22, 17]], hand: [164, 391], aim: -69 },
  reach, gun, wings, pack, glove, helmet,
  tails, chest, shoulder, core,
  bracer(t, near) {
    return near ? '' : tube('M-24 14L-28 65', ml, 11) + band(0, 57, 62, 20, trim(t), 5)
      + (t >= 3 ? band(0, 35, 57, 21, green) : '') + (t >= 5 ? line('M-15 43H14', spark, 4) : '');
  },
  greave(t) {
    return t < 3 ? '' : p('M-22 53L13 59L29 44L22 79L6 96L-22 81Z', l, 4)
      + line('M-17 72L8 81L22 65', trim(t), 5) + stud(-13, 67);
  },
  crop(slot, t) {
    switch (slot) {
      case 'gun': return { x: reach(t) / 2 - 15, y: -35, span: reach(t) + 101 };
      case 'pack': return { x: -14, y: t >= 5 ? -48 : 0, span: t >= 5 ? 365 : 303 };
      case 'helmet': return { x: -9, y: -19, span: 232 };
      case 'armour': return { x: 0, y: 50, span: 250 };
      case 'core': return { x: 0, y: 0, span: 119 };
      case 'glove': return { x: 0, y: 24 - 60 * size(t), span: 113 + 140 * size(t) };
    }
  },
}

