import type { Build, Stance, Suit, Tier } from './contract';
import type { Point, PartName } from '../../contracts/art';
import type { ItemSlot } from '../../contracts/ids';
import {
  amber, on, pt, dist, angle, rad, at, along, xy, box, disc, e, p, f, g, facet, hub, band, mark, repeat, stud, tube, line, vents, shade, trim,
  outer, inner, fine, ink, bs, b, bl, c, ls, l, ll, is, m, ml, t, glass, rs, r, rl, w, wl, ws, hot, sun
} from './kit';

export type Tiers = Readonly<Record<ItemSlot, Tier>>;
export interface OutfitArt {
  suit: Suit | null;
  tiers: Tiers;
  build: Build;
  /** The weapon can specialize before the rest of the suit. */
  gunBuild?: Build;
  flying: boolean;
  wingTier?: Tier;
  side?: string;
  mate?: boolean;
}
const bare: Tiers = { gun: 0, pack: 0, armour: 0, core: 0, helmet: 0, glove: 0 };
const scrap: Stance = { hip: 257, lean: 0, look: -6, feet: [146, 377], hand: [174, 387], aim: -51 };
const bones = { spine: 169, headOffset: 109, thigh: 126, shin: 132, upper: 94, fore: 83, hand: 26 };
const sole = 684 - outer / 2;
const muzzle = pt(519, 66);
function check(ok: boolean, why: string) {
  if (!ok) throw Error('Rusty: ' + why);
}
// Intersection of the two fixed-length bones. The sign chooses the bend.
function hinge(a: Point, b: Point, l: number, m: number, side: number) {
  const d = dist(a, b);
  check(d <= l + m && d > Math.abs(l - m), 'impossible reach ' + d + ' from ' + a.x + ',' + a.y);
  const x = (l * l - m * m + d * d) / (2 * d);
  return on(a, angle(a, b), x, side * Math.sqrt(Math.max(0, l * l - x * x)));
}
export function skeleton({ suit, tiers, flying }: OutfitArt) {
  const stance = suit ? (flying ? suit.fly : suit.stand) : scrap;
  const { hip: x, lean, look, feet, hand } = stance;
  const flight = typeof feet[0] !== 'number';
  const [thigh, shin, boot] = typeof feet[0] === 'number' ? [0, 0, 0] : feet[0];
  const y = flight ? sole - bones.thigh * Math.cos(rad(thigh)) - bones.shin * Math.cos(rad(shin)) - on(pt(0, 0), boot, 74, 36).y : 404;
  const hip = pt(x, y), chest = on(hip, lean, 0, -bones.spine), head = on(chest, lean * .45, 0, -bones.headOffset);
  const neck = on(chest, lean, 0, -40);
  const reach = suit && tiers.gun ? suit.reach(tiers.gun) : 114;
  let aim = suit && tiers.gun ? stance.aim : scrap.aim;
  const shoulder = on(chest, lean - 6, 57, 0);
  // Short barrels on a wide stance can put the grip beyond the arm.
  // Swing the gun about its fixed muzzle just enough to bend the elbow.
  const direct = angle(shoulder, muzzle) + Math.atan2(39, reach) * 180 / Math.PI;
  const span = dist(shoulder, muzzle), radius = Math.hypot(reach, 39), arm = bones.upper + bones.fore + bones.hand - 1;
  const cosine = (span * span + radius * radius - arm * arm) / (2 * span * radius);
  const swing = Math.acos(Math.max(-1, Math.min(1, cosine))) * 180 / Math.PI;
  aim = Math.max(direct - swing, Math.min(direct + swing, aim));
  const grip = on(muzzle, aim, -reach, 39);
  function side(near: boolean) {
    const h = on(hip, 0, near ? -34 : 32, 0), foot = feet[near ? 0 : 1];
    const knee = typeof foot === 'number' ? hinge(h, pt(foot, sole - 36), bones.thigh, bones.shin, -1) : on(h, foot[0], 0, bones.thigh);
    const ankle = typeof foot === 'number' ? pt(foot, sole - 36) : on(knee, foot[1], 0, bones.shin);
    const tilt = typeof foot === 'number' ? 0 : foot[2];
    const shoulder = on(chest, lean - 6, near ? -65 : 57, 0), palm = near ? pt(...hand) : grip;
    const elbow = hinge(shoulder, palm, bones.upper, bones.fore + bones.hand, 1);
    const wrist = on(elbow, angle(elbow, palm), bones.fore, 0);
    for (const [u, v, d] of [[h, knee, bones.thigh], [knee, ankle, bones.shin], [shoulder, elbow, bones.upper], [elbow, wrist, bones.fore], [wrist, palm, bones.hand]] as const)
      check(Math.abs(dist(u, v) - d) < 1e-6, 'bone length');
    const toe = on(ankle, tilt, 74, 36), heel = on(ankle, tilt, -34, 36);
    if (near || !flight) check(Math.abs(toe.y - sole) < 1e-6, 'sole');
    if (!flight) check(heel.y === toe.y, 'heel');
    check(toe.y <= sole + 0.01, 'lower foot');
    return { near, h, knee, ankle, tilt, shoulder, elbow, wrist, palm, toe, heel };
  }
  const near = side(true), far = side(false);
  check(dist(on(far.palm, aim, reach, -39), muzzle) < 1e-6, 'muzzle');
  return { hip, chest, neck, head, lean, look, near, far, aim, reach, packTilt: lean + 9, pack: on(chest, lean + 4, flight ? -132 : -147, 45) };
}
type Rig = ReturnType<typeof skeleton>;
type Limb = Rig['near'];
function boot(i: Tier, j: Limb, t: string) {
  const spur = i >= 3 ? p('M-15 7L-36 9L-55 -21L-21 -11Z', t, inner) +
    line('M-43 -12L-33 2', trim(i), 4) : '';
  return at(j.ankle, j.tilt, spur +
    facet('M-34 36L-33 9L-24 -22L15 -21Q29 -7 46 -7Q74 -6 74 25V36H27L18 29H1L-5 36Z', l,
      'M-33 21L-25 -21L14 -18L16 -10L-9 -8L-15 11L29 16L24 24Z',
      'M8 -9L23 -10L34 0L12 9L20 2Z', 'M-31 17L-25 -12L-24 13Z') +
    facet('M13 21Q21 -12 45 -8Q74 -6 74 23Z', b,
      'M13 21Q17 3 34 -5L27 9L71 16L74 23Z', 'M35 6L43 -7Q65 -6 69 10Z', '', inner) +
    p('M-34 17L74 21V36H27L18 29H1L-5 36H-34Z', is, inner) +
    line('M-27 22L13 24M32 26H68', ml, 3) +
    hub(-9, 0, 14, 14, i >= 3 ? trim(i) : m) + disc(-9, 0, 6, i >= 3 ? t : l, fine) +
    line('M37 -2Q48 -5 57 1', wl, 3) + stud(29, 12, b, 3) +
    repeat([36, 51], x => line(`M${x} 32l2 -5`, ink, 3)));
}
function leg(suit: Suit | null, i: Tier, j: Limb, accent?: string) {
  const t = suit?.coat[1] ?? m, plate = l, flag = trim(i), light = suit?.coat[2] ?? glass;
  return along(j.h, j.knee, facet('M-24 0Q-37 41 -20 76L-16 124H16L23 73Q32 41 24 0Z', m,
    'M-24 0L23 2L26 35L2 49L-8 43L1 58L-11 58L-2 83L-20 74L-27 51Z',
    'M21 31L22 58L10 73L13 61L2 64Z', 'M-24 26L-20 55L-14 70L-22 62Z') +
    (i >= 2 ? facet('M-26 24Q-33 43 -22 72L12 83L25 73L28 25Z', i >= 3 ? is : l,
      'M-26 24L26 26L25 39L-10 46L-4 74L-21 70Z', 'M11 47L25 39L23 71L11 77Z', 'M-24 37L-18 68L-23 64Z', inner) : '') +
    (i >= 4 ? line('M-13 52L2 54L13 45M-13 61L2 63L13 54', w, 3.5) :
      i === 0 && j.near ? xy(-8, 55, box(-11, -13, 24, 23, 4, l, 3) + line('M-14 -5H-7M-14 3H-7M9 1H16', w, 2.5), -16) : '') +
    band(0, 82, 46, 17, accent ?? flag)) +
    hub(j.h.x, j.h.y, 26, 26, m, outer) +
    along(j.knee, j.ankle, facet('M-21 0L-30 40Q-32 77 -21 111L-22 132H20L19 107L29 43L21 0Z', plate,
      'M-29 31L25 36L25 55L-6 65L1 104L-21 113L-28 84Z',
      'M11 44L27 43L18 98L10 100Z', 'M-26 47L-17 100L-24 85Z') +
      facet('M-30 35L-23 14L21 12L31 35L13 50Z', flag,
        'M-29 35L-24 14L-6 21L-10 28L11 38L13 49Z', 'M12 30L25 22L28 32L14 44Z', '', inner) +
      (i >= 3 ? p('M-29 34L-16 40L-11 90L-21 105L-29 73Z', m, inner) +
        line('M-22 52L-18 85', light, 4) +
        f('M14 57L24 50L15 85Z', wl) : line('M-18 46L-10 94', shade(plate), 3)) +
      band(0, 101, 50, 18, i >= 3 ? b : l) + stud(-7, 110) + (i && suit ? suit.greave(i, j.near) : '')) +
    hub(j.knee.x, j.knee.y, 24, 24, m, outer) + hub(j.knee.x + 3, j.knee.y - 2, 17, 17, i ? b : c) +
    (i >= 3 ? disc(j.knee.x + 4, j.knee.y - 2, 7, i >= 6 ? light : t, 3) :
      xy(j.knee.x, j.knee.y, line('M-2 -1L7 -5', bs, 3))) + boot(i, j, t);
}
function arm(suit: Suit | null, i: Tier, j: Limb, accent?: string) {
  return along(j.shoulder, j.elbow, p('M-20 0L-25 39L-16 88H17L24 38L20 0Z', ls) +
    f('M-12 24L20 15L20 41L3 72L-3 48L-16 46Z', l) + band(0, 49, 47, 16, accent ?? trim(i))) +
    hub(j.shoulder.x, j.shoulder.y, 32, 32, m, outer) +
    (suit && i ? at(j.shoulder, 0, suit.shoulder(i, j.near)) : xy(j.shoulder.x, j.shoulder.y, facet('M-38 7Q-42 -36 -5 -38Q29 -40 36 -4L14 20L-36 21Z', l,
      'M-37 10Q-41 -23 -17 -31Q-27 -12 -13 -5L12 -2L24 -7L11 12L-31 19Z',
      'M-15 -32Q17 -44 32 -10L16 -4L12 -18L3 -23L8 -23Z', 'M-34 5Q-39 -15 -22 -25L-29 -13L-28 5Z') +
      line('M-24 -9L-22 -4M-16 -8L-14 -3M1 -32Q17 -30 23 -20', ll, 3) +
      facet('M-37 8L14 6L34 -10L38 1L17 20L-36 21Z', trim(i),
        'M-36 9H-16L-14 20L-35 20Z', 'M14 6L34 -10L37 0L17 19Z', '', inner) + stud(-22, 14, b, 3), j.near ? -18 : 15)) +
    along(j.elbow, j.wrist, band(0, 2, 30, 63, m, outer) +
      tube('M-15 9L-23 19L-21 61', ml, 7) + line('M-22 21L-21 39', wl, 3) +
      facet('M-26 35L-10 29H27L21 76L-20 77Z', i ? l : c,
        'M-23 36L-11 31L-7 71L-19 72Z', 'M8 31H21L16 71L9 70Z', 'M-20 36L-15 64L-19 60Z') +
      (i >= 3 ? band(-13, 36, 22, 28, m, 3) + line('M-13 40V59', suit?.coat[2] ?? glass, 5) :
        line('M-11 35L-7 62', ink, 2.5)) +
      band(0, 68, 52, 20, i >= 3 ? b : l, outer) + stud(-5, 78) + (suit && i ? suit.bracer(i, j.near) : '')) +
    hub(j.elbow.x, j.elbow.y, 21, 21, m, outer) + hub(j.elbow.x, j.elbow.y, 13, 13, c) +
    xy(j.elbow.x, j.elbow.y, line('M-5 5L5 -4', ink, 3));
}
function mitten(i: Tier) {
  return xy(0, bones.hand, facet('M-21 -22L16 -23Q33 -21 33 0L28 20L14 31L-13 32Q-31 25 -30 4Z', r,
    'M-25 -12L-20 -21L18 -22L22 -8L-10 -11L-17 5L-10 17L8 22L26 16L13 31L-11 31L-29 19Z',
    'M-12 -6L3 -6L-2 3L4 11L-13 7Z', 'M-26 1L-18 22L-25 17Z') +
    line('M-15 28L-15 17M-3 30L-3 18M10 29L10 19', ink, 3) +
    line('M-18 14L-12 15M-6 15H0M6 15H10', rl, 3) +
    (i >= 3 ? xy(-7, -4, box(-13, -8, 26, 17, 5, rs, 3) + line('M-7 -2L6 -2', rl, 3), 8) : '') +
    p('M12 -19Q27 -23 33 -11L36 1L30 10Q18 15 13 6L8 -2', r, inner) + f('M16 -15L25 -15L31 -6L28 3Z', rl));
}

function torso(suit: Suit | null, i: Tier, core: Tier, mate = false) {
  const plate = mate ? m : i >= 3 && suit ? suit.coat[0] : l;
  return band(0, -58, 54, 62, m, outer) +
    band(0, -50, 56, 17, b) +
    p('M-46 171L-42 113L-61 44H63L48 114L48 174L23 193H-13Z', m) +
    f('M-44 149H50L42 170L10 173L-18 184L-45 171Z', is) +
    p('M-8 155L0 177L26 183L44 172L47 153Z', i >= 3 ? plate : ls, inner) +
    hub(-33, 171, 21, 21, m, inner) + hub(-34, 172, 13, 13, i ? b : c, inner) +
    band(0, 78, 94, 49, m, outer) + line("M-44 107Q6 118 45 107", ink, 4) +
    facet('M-44 87Q-77 61 -73 21Q-72 -19 -23 -21H29Q87 -18 71 54L52 93Q6 117 -44 87Z', plate,
      'M-47 83L-68 28L-39 -9L31 8L-4 43Q-1 83 44 92Q8 109 -47 83Z',
      'M43 8L64 3Q79 27 63 61Z') +
    p('M-54 -9L-33 -17L-14 56L-24 103L-47 94L-36 56Z', l, inner) +
    line('M-33 57L-39 91M-24 63L-29 84', ll, 2.5) + stud(-31, 76) +
    xy(-32, 39, box(-16, -14, 32, 28, 4, b) + box(-9, -7, 18, 14, 1, l) + line("M-12 1H2", b, 4), -14) +
    p('M43 -18L60 -11L57 58L37 59Z', l, inner) +
    (i >= 3 ? p('M-15 61L-2 76L26 86L53 74L62 65L54 89Q12 113 -16 86Z', trim(i), inner) : '') +
    (suit && i ? suit.chest(i) : '') +
    (mate ? p('M-62 -21L-29 -12L-35 22L-21 34L-37 106L-54 79Z', m, inner) +
      line('M-52 -9L-42 23L-28 36L-37 84', ml, 5) + stud(-42, 54) : '') +
    (suit && core ? xy(22, 49, suit.core(core)) :
      hub(22, 49, 38, 40, i ? trim(i) : c, outer) + e(24, 49, 29, 31, is) + e(26, 49, 20, 22, hot) +
      f('M12 55Q15 49 21 44L25 49L31 33Q47 53 33 65L20 66Z', sun) +
      e(26, 49, 34, 35, 'url(#amber)', 0) +
      (i >= 3 ? line('M13 34V65M38 33V65', is, 3.5) + line('M-8 43Q-7 28 6 22', wl, 3) : '')) +
    band(0, 120, 117, 34, l, outer) + band(28, 117, 44, 40, i ? trim(i) : b) + box(15, 126, 26, 22, 3, ls) + line("M15 137H30", b, 5) + stud(-8, 136) +
    xy(-43, 142, band(0, -22, 48, 49, l, outer) + p('M-24 -15V1L0 10L24 1V-15Z', ll, inner) + band(0, 0, 14, 18, l, 3) + stud(0, 9), 8);
}

function skull(i: Tier, t: string) {
  const cap = i >= 2 ? t : l, visor = i >= 4 ? w : i >= 2 ? b : c;
  const key = 'M0 -61C-21 -100 -43 -47 -12 -51Q-6 -51 0 -61C21 -100 43 -47 12 -51Q6 -51 0 -61';
  const lens = (x: number, y: number, rx: number, ry: number) => hub(x, y, rx, ry, i >= 4 ? w : b, inner) +
    e(x + 2, y, rx - 6, ry - 6, is, inner) + e(x + 3, y + 1, rx - 10, ry - 10, hot, 0) +
    e(x + 4, y + 2, rx - 13, ry - 13, sun, 0) +
    e(x + 3, y + 1, rx + 5, ry + 5, 'url(#amber)', 0) +
    xy(x + 3, y + 1, g(`scale(${(rx - 10) / 18} ${(ry - 10) / 18})`,
      f('M-1 -13Q11 -16 15 -4L8 -5L4 3L2 -5L-5 -6Z', wl) + f('M-13 3L-7 10L-11 9Z', w)));
  return xy(-53, 1, box(-7, -57, 14, 56, 4, bs, outer) + line('M3 -55V-14', bl, 5) + line(key, ink, 15) + line(key, b, 7) +
    line('M4 -66Q13 -82 23 -66M-20 -69Q-16 -74 -11 -72', wl, 3), -37) +
    facet('M-60 4Q-79 -68 -8 -73Q57 -79 69 -10L64 38Q61 65 41 68L13 72Q0 74 -12 67L-44 49Z', b,
      'M-38 20L63 25L62 37Q42 35 6 47L16 63L50 62L40 68L9 72L-13 67L-42 48Z',
      'M27 43L63 35Q59 59 46 60L36 61Z') +
    line('M-14 49L7 61Q12 64 19 63L48 59', bs, 2.5) +
    stud(-7, 46, b, 3.6) + stud(49, 51, w, 3.3) +
    f('M54 40L61 37L58 48Z', wl) +
    f('M-58 -8Q-62 -54 -16 -68Q-41 -41 -28 -7Z', bs) +
    f('M-24 -66Q29 -80 53 -37L31 -42L9 -59Z', bl) +
    line('M-41 -8Q-39 -54 0 -70', bs, 3) +
    line('M9 -63L24 -58', wl, 4) + stud(-25, -50) +
    p('M-68 -1L-23 -11L18 -11L9 18L-70 33Z', ls, inner) +
    p('M-25 5L-19 -16L48 -24L68 -17Q84 -5 78 19L64 30L-4 38L-24 23Z', m) +
    lens(57, 7, 21, 24) + lens(9, 10, 28, 28) +
    f('M-20 -14L35 -12L74 -17L72 -6L35 6L-17 -4Z', ink) +
    facet('M-26 -11Q-20 -37 20 -35L54 -36L81 -26L71 -15L35 -3L12 -11Z', visor,
      'M-22 -14L12 -23L35 -16L76 -25L71 -15L35 -3L12 -11Z',
      'M-14 -24Q1 -34 19 -34L51 -35L78 -27L45 -27L27 -20L15 -25Z') +
    f('M27 -28L50 -33L67 -28L46 -28L36 -24Z', wl) + stud(-10, -19, b, 3) +
    e(-49, 15, 28, 32, ls, outer) + hub(-53, 15, 23, 27, visor) + hub(-56, 15, 13, 16, cap) +
    (i >= 2 ? mark(-56, 15, i >= 4 ? wl : bl, .82) : line('M-61 20L-51 10', ink, 3)) +
    line('M-69 0Q-65 -5 -58 -7', wl, 3) +
    (i >= 3 ? stud(-36, 30, visor, 5) + stud(-44, 38, visor, 4) : '') +
    (i >= 6 ? xy(-66, 26, band(0, 0, 18, 21, visor) + disc(0, 21, 9, t) + disc(1, 20, 5, wl, 0), 24) : '') +
    (i === 0 ? xy(-40, -40, box(-15, -11, 30, 23, 4, ll) +
      line('M-8 -14V-7M1 -14V-7M10 -14V-7M-8 8V14M2 8V14M10 8V14', w, 2.5), -24) + line('M8 -6L4 4L14 9L9 15L14 24M14 9L20 8') : '');
}
function scarf(s: Rig, i: Tier) {
  return at(s.chest, s.lean, facet('M-28 -13C-111 -40 -124 -128 -220 -94L-182 -83L-207 -51C-141 -91 -126 3 -37 -2Z', r,
    'M-182 -83Q-143 -88 -111 -45L-136 -60Q-108 -22 -49 -23L-32 -6C-132 2 -143 -89 -206 -52Z',
    'M-208 -94Q-165 -112 -126 -80L-156 -89L-150 -84Z') +
    facet('M-53 -42Q-13 -18 52 -34L55 -9Q14 21 -50 -12Z', r,
      'M-50 -35Q-22 -14 23 -19L-12 -11Q16 -4 50 -10Q15 13 -50 -12Z',
      'M10 -23L50 -32L50 -21L22 -11L35 -21Z') +
    line('M-44 -15Q-8 -1 20 -8', rs, 3) +
    xy(-48, -24, band(0, -14, 37, 29, r), -20) +
    (i >= 3 ? line('M-166 -95L-176 -69M-159 -93L-170 -67', w, 3) : ''));
}

function bottle() {
  return band(0, -100, 34, 30, b, outer) +
    facet('M-33 56V4L-24 -5L-33 -22V-49Q-33 -84 0 -85Q33 -84 33 -49V56L15 73H-15Z', m,
      'M-30 50V9L-23 -8L-31 -30Q-34 -73 -5 -79L-14 -55V32L23 49L16 71H-12Z',
      'M8 -75Q27 -68 27 -48L20 34L9 42Z', 'M-28 -26L-30 -43Q-32 -61 -18 -68Z') +
    f('M-23 -5L-8 -15L-14 -7L-2 -2L-26 3Z', ml) +
    repeat([-36, 40], y => xy(0, y, tube('M-35 0H35', ws, 14) +
      repeat([-27, -15, -3, 9, 21], x => line(`M${x} -6l-6 12`, ls, 2.5) + line(`M${x + 3} -5l-3 6`, w, 3)), y / 5)) +
    p('M-16 62H16L29 98H-29Z', m) + band(0, 61, 42, 13, b) + band(0, 91, 63, 14, m, outer);
}
function popgun() {
  const ring = (x: number, y: number, len: number, width: number, a: string, weight = inner) => xy(x, y, band(0, 0, width, len, a, weight), -90);
  const pop = ring(-35, -38, 19, 25, m) + ring(-24, -38, 60, 43, c, outer) + ring(33, -39, 68, 29, m, outer) +
    box(41, -57, 46, 36, 10, hot) + box(46, -52, 35, 19, 7, sun, 0) + line('M51 -48H67', wl, 4) +
    ring(35, -39, 10, 38, c) + ring(82, -39, 10, 38, c) +
    ring(96, -39, 18, 42, b, outer) + e(114, -39, 7, 18, is) +
    hub(-8, -38, 11, 11, b) + line('M-11 -35L-5 -41', ink, 3) + vents(12, -45, 3, 7, 13) +
    p('M10 -60L18 -69H26V-60Z', b, inner);

  return pop + box(-12, -26, 24, 60, 5, l) + band(0, 25, 32, 12, c);
}
function fingers() {
  return box(-26, -15, 52, 44, 12, ls, outer) +
    repeat([-13, 1, 14], y => band(6, y, 37, 14, l, 3)) +
    facet('M-25 6Q-33 -13 -16 -19L6 -18Q16 -15 11 -6L-5 1L-10 12Z', l,
      'M-25 5L-13 -3L10 -9L-5 1L-10 12Z', 'M-18 -14L5 -15L4 -10L-15 -9Z', '', inner);
}
export function armour(suit: Suit, tier: Tier) {
  // Fold the train under the waist so the lapels still read in a square slot.
  const coat = xy(0, 164, g('scale(.67 .55)', suit.tails(tier, true) + suit.tails(tier, false)));
  const jacket = xy(57, -4, suit.shoulder(tier, false)) + torso(suit, tier, 0) + xy(-65, 4, suit.shoulder(tier, true));
  return g('translate(10 -18) scale(.79)', coat + jacket);
}
export function helmet(suit: Suit | null, i: Tier, build: Build = null) {
  return skull(i, suit?.coat[1] ?? t) + (i && suit ? suit.helmet(i, build) : '');
}
export function glove(suit: Suit | null, i: Tier) {
  return band(0, -16, 52, 21, l) + mitten(i) + (i && suit ? suit.glove(i) : '');
}

interface Layer { name: PartName; pivot: Point; svg: string; }
export function layers(opts: OutfitArt) {
  const { suit, build, gunBuild = build, flying, side, mate } = opts;
  const tiers = suit ? opts.tiers : bare;
  const rig = skeleton(opts);
  const { far, near, chest, hip, head, neck, aim, lean, look, pack, packTilt } = rig;
  const parts: Layer[] = [];
  function add(name: PartName, pivot: Point, svg: string) {
    parts.push({ name, pivot, svg });
  }
  const wings = opts.wingTier ?? tiers.pack;
  if (suit && wings >= 4) add('wings', pack, at(pack, packTilt, suit.wings(wings, build)));
  add('back', chest, at(pack, packTilt, box(16, -15, 110, 40, 9, m, outer) +
    (suit && tiers.pack ? suit.pack(tiers.pack, build, flying) : bottle())));
  const tails = (back: boolean) => {
    if (!suit || !tiers.armour) return '';
    const cloth = suit.tails(tiers.armour, back);
    return at(hip, 0, mate ? cloth.replaceAll(suit.coat[0], ls).replaceAll(suit.coat[1], m) : cloth);
  };
  add('legs', hip, tails(true) + leg(suit, tiers.armour, far, side) + leg(suit, tiers.armour, near, side));
  add('prop', far.palm, at(far.palm, aim, suit && tiers.gun ? suit.gun(tiers.gun, gunBuild) : popgun()) + at(far.palm, aim, fingers()));
  add('armFront', far.shoulder, arm(suit, tiers.armour, far, side));
  add('body', chest, tails(false) + at(chest, lean, torso(suit, tiers.armour, tiers.core, mate)));
  // Wingmates wear a folded side cap with a brass cockade.
  const hat = mate ? skull(tiers.helmet, suit?.coat[1] ?? m) +
    facet('M-74 -10L-87 -39L-54 -84L34 -72L70 -32L-15 -28L-37 -14Z', m,
      'M-71 -11L-83 -38L-51 -78L-49 -44L-24 -22Z', 'M-39 -78L32 -68L49 -50Z') +
    p('M-84 -42L-31 -37L56 -50L71 -35L-14 -27L-68 -12Z', ls, inner) +
    line('M-72 -31L-38 -27L52 -43', trim(tiers.helmet), 5) + hub(-46, -38, 16, 16, b) + mark(-46, -38, wl) :
    helmet(suit, tiers.helmet, build);
  add('head', neck, scarf(rig, tiers.helmet) + at(head, look, hat +
    (side ? line('M-22 -12L12 -16L33 -11L66 -20', side, 5) : '')));
  const fist = glove(suit, tiers.glove);
  add('armBack', near.shoulder, arm(suit, tiers.armour, near, side) + along(near.wrist, near.palm,
    mate ? fist.replaceAll(r, l).replaceAll(rs, ls).replaceAll(rl, ll) : fist));
  return { rig, parts };
}
export function figure(opts: OutfitArt): string {
  return amber + '<g stroke-linecap="round" stroke-linejoin="round">' + layers(opts).parts.map(part => part.svg).join('') + '</g>';
}
