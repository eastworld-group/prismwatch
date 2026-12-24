import type { Build, Stance, Suit, Tier } from './contract';
import type { Point, PartName } from '../../contracts/art';
import type { ItemSlot } from '../../contracts/ids';
import {
  amber, on, pt, dist, angle, rad, at, along, xy, box, disc, e, p, f, g, facet, hub, band, mark, repeat, stud, tube, line, shade, trim,
  outer, inner, fine, ink, bs, b, bl, c, ls, l, ll, is, m, ml, t, rs, r, rl, w, wl, ws, rim, hot, sun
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
  mate?: boolean;
}
const bare: Tiers = { gun: 0, pack: 0, armour: 0, core: 0, helmet: 0, glove: 0 };
const scrap: Stance = { hip: 257, lean: 4, look: 0, feet: [146, 377], hand: [174, 387], aim: -51 };
const tarnish = '#b18a4e', patina = '#76543b', rust = '#903c22';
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
// The exposed piston runs the full distance between two bearings.
function piston(length: number, sleeve: number, width: number) {
  return band(0, 0, 15, length, ml, outer) +
    band(0, 5, width, sleeve, m, outer) + band(0, sleeve, width + 4, 12, c) +
    line(`M${4 - width / 2} 18v${sleeve - 20}`, rim, 2.5);
}
function bearing(joint: Point, size: number) {
  return hub(joint.x, joint.y, size, size, m, outer) + disc(joint.x, joint.y, size * .53, c, 3) +
    at(joint, 0, line('M-4 3L4 -3', ink, 3));
}
const tape = p('M-16 -16L15 -12L13 14L-16 11Z', ws, inner) +
  p('M-16 -6L17 -13V0L-15 8Z', w, 3) + line('M6 -7L12 -8', wl, 3);

function bareLeg(j: Limb) {
  const foot = j.near ?
    p('M-12 23L-8 -4H8L22 23Z', m) +
    p('M-24 23H48L60 16L65 27L52 36H-24Z', ml) + line('M-19 31H31', m, 4) :
    p('M-21 -2Q10 -13 41 -3V32Q10 40 -21 32Z', '#737179') +
    f('M-18 1L-2 5L-6 17L4 27L-18 30Z', m) +
    line('M-21 0Q10 9 41 0M-22 31Q10 36 42 31', ink, 6) +
    line('M9 13L36 10M9 22L36 19', m, 4);
  return along(j.h, j.knee, piston(bones.thigh, 57, 23)) +
    along(j.knee, j.ankle, piston(bones.shin, 76, 21) + (j.near ? xy(0, 59, tape, 8) : '')) +
    bearing(j.h, 17) + bearing(j.knee, 18) +
    at(j.ankle, j.tilt, foot + disc(0, 1, 12, patina, 5));
}
function leg(suit: Suit | null, i: Tier, j: Limb) {
  if (!i || !suit) return bareLeg(j);
  const [, t, light] = suit.coat, plate = l, flag = trim(i);
  return along(j.h, j.knee, facet('M-24 0Q-37 41 -20 76L-16 124H16L23 73Q32 41 24 0Z', m,
    'M-24 0L23 2L26 35L2 49L-8 43L1 58L-11 58L-2 83L-20 74L-27 51Z',
    'M21 31L22 58L10 73L13 61L2 64Z', 'M-24 26L-20 55L-14 70L-22 62Z') +
    (i >= 2 ? facet('M-26 24Q-33 43 -22 72L12 83L25 73L28 25Z', i >= 3 ? is : l,
      'M-26 24L26 26L25 39L-10 46L-4 74L-21 70Z', 'M11 47L25 39L23 71L11 77Z', 'M-24 37L-18 68L-23 64Z', inner) : '') +
    (i >= 4 ? line('M-13 52L2 54L13 45M-13 61L2 63L13 54', w, 3.5) : '') +
    band(0, 82, 46, 17, flag)) +
    hub(j.h.x, j.h.y, 26, 26, m, outer) +
    along(j.knee, j.ankle, facet('M-21 0L-30 40Q-32 77 -21 111L-22 132H20L19 107L29 43L21 0Z', plate,
      'M-29 31L25 36L25 55L-6 65L1 104L-21 113L-28 84Z',
      'M11 44L27 43L18 98L10 100Z', 'M-26 47L-17 100L-24 85Z') +
      facet('M-30 35L-23 14L21 12L31 35L13 50Z', flag,
        'M-29 35L-24 14L-6 21L-10 28L11 38L13 49Z', 'M12 30L25 22L28 32L14 44Z', '', inner) +
      (i >= 3 ? p('M-29 34L-16 40L-11 90L-21 105L-29 73Z', m, inner) +
        line('M-22 52L-18 85', light, 4) +
        f('M14 57L24 50L15 85Z', wl) : line('M-18 46L-10 94', shade(plate), 3)) +
      band(0, 101, 50, 18, i >= 3 ? b : l) + stud(-7, 110) + suit.greave(i, j.near)) +
    hub(j.knee.x, j.knee.y, 24, 24, m, outer) + hub(j.knee.x + 3, j.knee.y - 2, 17, 17, b) +
    (i >= 3 ? disc(j.knee.x + 4, j.knee.y - 2, 7, i >= 6 ? light : t, 3) :
      xy(j.knee.x, j.knee.y, line('M-2 -1L7 -5', bs, 3))) + boot(i, j, t);
}

function upperArm(suit: Suit | null, i: Tier, j: Limb) {
  if (!i || !suit) return along(j.shoulder, j.elbow, piston(bones.upper, 37, 20)) + bearing(j.shoulder, 21);
  return along(j.shoulder, j.elbow, p('M-20 0L-25 39L-16 88H17L24 38L20 0Z', ls) +
    f('M-12 24L20 15L20 41L3 72L-3 48L-16 46Z', l) + band(0, 49, 47, 16, trim(i))) +
    hub(j.shoulder.x, j.shoulder.y, 32, 32, m, outer) +
    at(j.shoulder, 0, suit.shoulder(i, j.near));
}

function forearm(suit: Suit | null, i: Tier, j: Limb) {
  if (!i || !suit) return along(j.elbow, j.wrist, piston(bones.fore + 12, 31, 19)) + bearing(j.elbow, 16);
  return along(j.elbow, j.wrist, band(0, 2, 30, 63, m, outer) +
    tube('M-15 9L-23 19L-21 61', ml, 7) + line('M-22 21L-21 39', wl, 3) +
    facet('M-26 35L-10 29H27L21 76L-20 77Z', l,
      'M-23 36L-11 31L-7 71L-19 72Z', 'M8 31H21L16 71L9 70Z', 'M-20 36L-15 64L-19 60Z') +
    (i >= 3 ? band(-13, 36, 22, 28, m, 3) + line('M-13 40V59', suit.coat[2], 5) :
      line('M-11 35L-7 62', ink, 2.5)) +
    band(0, 68, 52, 20, i >= 3 ? b : l, outer) + stud(-5, 78) + suit.bracer(i, j.near)) +
    hub(j.elbow.x, j.elbow.y, 21, 21, m, outer) + hub(j.elbow.x, j.elbow.y, 13, 13, c) +
    xy(j.elbow.x, j.elbow.y, line('M-5 5L5 -4', ink, 3));
}
function arm(suit: Suit | null, tiers: Tiers, j: Limb) {
  return upperArm(suit, tiers.armour, j) + forearm(suit, tiers.glove, j);
}
function mitten(i: Tier) {
  if (!i) return xy(0, bones.hand,
    p('M-17 -21L16 -19Q31 -14 28 6L22 23L10 29L-12 28L-24 20L-27 2Z', r) +
    f('M-16 -18L-12 -12L-19 4L-10 20L20 17L9 26L-10 25L-21 18L-24 1Z', rs) +
    line('M-10 26V19M2 27V20M13 24V19', ink, 3) +
    p('M10 -17Q29 -22 31 0L24 9L14 6L10 -3', r, inner) +
    p('M-18 -7L1 -13L8 5L-12 12Z', '#b5744b', inner) +
    line('M-13 -11L-10 -5M-3 4L-1 10', w, 3));
  return xy(0, bones.hand, facet('M-21 -22L16 -23Q33 -21 33 0L28 20L14 31L-13 32Q-31 25 -30 4Z', r,
    'M-25 -12L-20 -21L18 -22L22 -8L-10 -11L-17 5L-10 17L8 22L26 16L13 31L-11 31L-29 19Z',
    'M-12 -6L3 -6L-2 3L4 11L-13 7Z', 'M-26 1L-18 22L-25 17Z') +
    line('M-15 28L-15 17M-3 30L-3 18M10 29L10 19', ink, 3) +
    line('M-18 14L-12 15M-6 15H0M6 15H10', rl, 3) +
    (i >= 3 ? xy(-7, -4, box(-13, -8, 26, 17, 5, rs, 3) + line('M-7 -2L6 -2', rl, 3), 8) : '') +
    p('M12 -19Q27 -23 33 -11L36 1L30 10Q18 15 13 6L8 -2', r, inner) + f('M16 -15L25 -15L31 -6L28 3Z', rl));
}

// The small pilot fire sits inside the cage. A fitted core bolts onto its front.
function fire() {
  return hub(0, 0, 23, 26, m, 6) + e(2, 1, 16, 19, hot) +
    f('M-10 8Q-13 1 -6 -5L-2 1L5 -13Q6 -6 12 1Q15 12 3 14Q-6 15 -10 8Z', sun) +
    e(2, 0, 39, 39, 'url(#amber)', 0);
}

function ribs(port: string) {
  const rib = tube('M-47 0Q-3 24 51 0', tarnish, 10) + line('M-46 2L-14 13', patina, 4);
  return band(0, -64, 29, 74, m, outer) +
    tube('M-64 7L-11 -10L40 -6', m, 16) +
    band(-7, 0, 23, 168, ml, outer) +
    repeat([24, 55, 86, 118, 138], y => band(-7, y, 34, 13, m)) +
    hub(-3, 165, 14, 14, ml) + disc(-3, 165, 6, is, 3) +
    tube('M-35 -2Q-72 46 -32 88L-7 105L37 82Q70 58 38 -3', m, 11) +
    (port ? '' : xy(22, 49, fire())) +
    xy(0, 8, rib) +
    tube('M-49 42Q-20 59 2 65Q34 81 54 48', tarnish, 10) +
    f('M-48 37L-30 47L-31 51L-22 52L-18 60L-44 49Z', rust) +
    xy(2, 82, g('scale(.83 1)', rib)) +
    (port ? xy(22, 49, port) : '');
}

function torso(suit: Suit | null, i: Tier, core: Tier, mate = false) {
  const port = suit && core ? suit.core(core) : '';
  if (!suit || !i) return ribs(port);
  const plate = mate ? m : i >= 3 ? suit.coat[0] : l;
  return band(0, -58, 54, 62, m, outer) +
    band(0, -50, 56, 17, b) +
    p('M-46 171L-42 113L-61 44H63L48 114L48 174L23 193H-13Z', m) +
    f('M-44 149H50L42 170L10 173L-18 184L-45 171Z', is) +
    p('M-8 155L0 177L26 183L44 172L47 153Z', i >= 3 ? plate : ls, inner) +
    hub(-33, 171, 21, 21, m, inner) + hub(-34, 172, 13, 13, b, inner) +
    band(0, 78, 94, 49, m, outer) + line("M-44 107Q6 118 45 107", ink, 4) +
    facet('M-44 87Q-77 61 -73 21Q-72 -19 -23 -21H29Q87 -18 71 54L52 93Q6 117 -44 87Z', plate,
      'M-47 83L-68 28L-39 -9L31 8L-4 43Q-1 83 44 92Q8 109 -47 83Z',
      'M43 8L64 3Q79 27 63 61Z') +
    p('M-54 -9L-33 -17L-14 56L-24 103L-47 94L-36 56Z', l, inner) +
    line('M-33 57L-39 91M-24 63L-29 84', ll, 2.5) + stud(-31, 76) +
    xy(-32, 39, box(-16, -14, 32, 28, 4, b) + box(-9, -7, 18, 14, 1, l) + line("M-12 1H2", b, 4), -14) +
    p('M43 -18L60 -11L57 58L37 59Z', l, inner) +
    (i >= 3 ? p('M-15 61L-2 76L26 86L53 74L62 65L54 89Q12 113 -16 86Z', trim(i), inner) : '') +
    suit.chest(i) +
    (mate ? p('M-62 -21L-29 -12L-35 22L-21 34L-37 106L-54 79Z', m, inner) +
      line('M-52 -9L-42 23L-28 36L-37 84', ml, 5) + stud(-42, 54) : '') +
    xy(22, 49, port || e(0, 0, 31, 34, is, 5) + fire()) +
    band(0, 120, 117, 34, l, outer) + band(28, 117, 44, 40, trim(i)) + box(15, 126, 26, 22, 3, ls) + line("M15 137H30", b, 5) + stud(-8, 136) +
    xy(-43, 142, band(0, -22, 48, 49, l, outer) + p('M-24 -15V1L0 10L24 1V-15Z', ll, inner) + band(0, 0, 14, 18, l, 3) + stud(0, 9), 8);
}

function bareSkull() {
  const stem = 'M-84 -40L-72 -20L-59 -23L-42 -6';
  const key = 'M0 0C-8 -22 -32 -8 -18 4Q-10 10 0 0C8 -22 32 -8 18 4Q10 10 0 0';
  const lens = (x: number, radius: number, cracked: boolean) =>
    xy(x, cracked ? 0 : -6, e(0, 0, radius, 21, patina, 5) +
      e(1, 0, radius - 5, 16, cracked ? '#162026' : '#ebffff', inner) +
      (cracked ? line('M-6 -14L2 -5L-4 3L5 14M2 -5L9 -4L13 -8', '#b6cace', 5) :
        f('M-7 1Q0 8 10 0Q7 13 1 13Q-4 13 -7 1Z', rim)));
  return line(stem, ink, 16) + xy(-84, -40, line(key, ink, 14), -31) +
    line(stem, tarnish, 9) + xy(-84, -40, line(key, tarnish, 7), -31) +
    p('M-48 30L-55 -5Q-54 -31 -39 -44Q-21 -39 -16 -58Q45 -75 60 -13L57 32L43 57L10 64L-20 55Z', tarnish) +
    f('M-17 -53Q-40 -9 -9 28L-16 52L-45 28L-52 -6Q-50 -31 -39 -40L-24 -36Z', patina) +
    f('M-39 -41Q-23 -38 -16 -55L-19 -38L-10 -36L-26 -31Z', ls) +
    f('M-5 -57L16 -57L14 -50L22 -48L18 -39L9 -40L5 -32L-3 -37L-8 -34L-12 -46Z', rust) +
    line('M26 -48L38 -40', w, 5) +
    p('M-30 28L5 29L57 16L56 43L43 56L14 63L-9 56Z', tarnish, 5) +
    f('M-24 31H-3L12 53L48 48L42 54L15 60L-8 54Z', patina) +
    f('M26 26L54 20L53 37L43 44L35 37L28 40L31 32Z', rust) +
    disc(-5, 43, 4, patina, 3) + disc(43, 34, 4, tarnish, 3) +
    lens(44, 17, false) + lens(2, 21, true) + disc(-33, 9, 4, tarnish, 3);
}
function skull(i: Tier, t: string) {
  if (!i) return bareSkull();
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
    (i >= 6 ? xy(-66, 26, band(0, 0, 18, 21, visor) + disc(0, 21, 9, t) + disc(1, 20, 5, wl, 0), 24) : '');
}
function scarf(s: Rig, i: Tier) {
  if (!i) return at(s.chest, s.lean,
    p('M-23 -23C-69 -13 -79 -60 -129 -47L-109 -39L-127 -29L-100 -31L-110 -19C-81 -33 -70 5 -29 -7Z', '#b03b38') +
    f('M-102 -34Q-78 -32 -70 -25L-82 -26L-57 -12Q-73 -16 -89 -26L-101 -25Z', rs) +
    p('M-35 -35Q-4 -24 34 -36L37 -16Q5 -1 -34 -14Z', '#b03b38') +
    f('M-31 -30Q-8 -20 12 -24L-8 -16L20 -14Q-5 -10 -31 -17Z', rs) +
    line('M12 -25L30 -31', r, 4));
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

function popgun() {
  // The handle and elbow are crooked, but the lip still meets the bore at (114, -39).
  return p('M-15 -29L8 -48L36 -40L27 -19L12 -14L15 42L-12 48Z', '#a16037') +
    line('M-5 39L-6 16M-6 -25L18 -38', ls, 4) +
    p('M13 -51L49 -65L74 -51L114 -54V-24L68 -23L46 -36L22 -24Z', m) +
    f('M22 -50L48 -60L72 -46L109 -50V-41L70 -39L46 -51L25 -42Z', ml) +
    xy(33, -46, tape, -21) +
    box(101, -58, 13, 38, 3, ml, 5) + e(114, -39, 6, 18, ink, 3) +
    tube('M128 -30C112 24 42 54 47 -35', '#ceb48b', 5) +
    p('M113 -50L143 -57L143 -21L113 -28Z', '#c3854d', 5) +
    e(143, -39, 6, 18, '#e5b97a', 4) + disc(128, -36, 3, l, 0);
}
function fingers(i: Tier) {
  if (!i) return box(-20, -11, 38, 36, 7, m, 6) +
    repeat([-11, 1, 13], y => band(6, y, 31, 12, ml, 3)) +
    p('M-20 6Q-28 -16 -11 -18L6 -16L4 -6L-8 -4L-9 7Z', c, inner);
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
  return (i ? band(0, -16, 52, 21, l) : band(0, -5, 31, 17, rs)) + mitten(i) + (i && suit ? suit.glove(i) : '');
}

interface Layer { name: PartName; pivot: Point; svg: string; }
export function layers(opts: OutfitArt) {
  const { suit, build, gunBuild = build, flying, mate } = opts;
  const tiers = suit ? opts.tiers : bare;
  const rig = skeleton(opts);
  const { far, near, chest, hip, head, neck, aim, lean, look, pack, packTilt } = rig;
  const parts: Layer[] = [];
  function add(name: PartName, pivot: Point, svg: string) {
    parts.push({ name, pivot, svg });
  }
  const wings = opts.wingTier ?? tiers.pack;
  if (suit && wings >= 4) add('wings', pack, at(pack, packTilt, suit.wings(wings, build)));
  // Wings follow the form. If the pack is gone, hinge them directly to the spine.
  let rack = '';
  if (suit && tiers.pack) {
    rack = box(16, -15, tiers.armour ? 110 : 139, 40, 9, m, outer) + suit.pack(tiers.pack, build, flying);
  } else if (suit && wings >= 4) {
    rack = tube('M-29 -31L0 0H150', m, 18) + hub(0, 0, 25, 25, c, outer);
  }
  add('back', chest, rack ? at(pack, packTilt, rack) : '');
  const tails = (back: boolean) => {
    if (!suit || !tiers.armour) return '';
    const cloth = suit.tails(tiers.armour, back);
    return at(hip, 0, mate ? cloth.replaceAll(suit.coat[0], ls).replaceAll(suit.coat[1], m) : cloth);
  };
  const axle = tiers.armour ? '' : at(hip, 0, tube('M-34 0H32', m, 18));
  add('legs', hip, tails(true) + axle + leg(suit, tiers.armour, far) + leg(suit, tiers.armour, near));
  add('prop', far.palm, at(far.palm, aim, suit && tiers.gun ? suit.gun(tiers.gun, gunBuild) : popgun()) + at(far.palm, aim, fingers(tiers.glove)));
  add('armFront', far.shoulder, arm(suit, tiers, far));
  add('body', chest, tails(false) + at(chest, lean, torso(suit, tiers.armour, tiers.core, mate)));
  // Wingmates wear a folded side cap with a brass cockade.
  const hat = mate ? skull(tiers.helmet, suit?.coat[1] ?? m) +
    facet('M-74 -10L-87 -39L-54 -84L34 -72L70 -32L-15 -28L-37 -14Z', m,
      'M-71 -11L-83 -38L-51 -78L-49 -44L-24 -22Z', 'M-39 -78L32 -68L49 -50Z') +
    p('M-84 -42L-31 -37L56 -50L71 -35L-14 -27L-68 -12Z', ls, inner) +
    line('M-72 -31L-38 -27L52 -43', trim(tiers.helmet), 5) + hub(-46, -38, 16, 16, b) + mark(-46, -38, wl) :
    helmet(suit, tiers.helmet, build);
  add('head', neck, scarf(rig, tiers.helmet) + at(head, look, hat));
  const fist = glove(suit, tiers.glove);
  add('armBack', near.shoulder, arm(suit, tiers, near) + along(near.wrist, near.palm,
    mate ? fist.replaceAll(r, l).replaceAll(rs, ls).replaceAll(rl, ll) : fist));
  return { rig, parts };
}
export function figure(opts: OutfitArt): string {
  return amber + '<g stroke-linecap="round" stroke-linejoin="round">' + layers(opts).parts.map(part => part.svg).join('') + '</g>';
}
