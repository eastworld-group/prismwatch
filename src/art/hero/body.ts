import type { Point } from '../../contracts/art';
import { flanges, type Piece } from './sets';
import { BONES as B, GROUND, direction, on, tailored, type Rig, type Side } from './rig';
import { along, at, box, bolt, cut, e, glint, ink, jet, l, light, many, n, p, pos, scuffs, snow, star } from './materials';

const pt = (q: Point) => n(q.x) + ' ' + n(q.y);
const local = (q: Point, o: Point, a: number) => on({ x: 0, y: 0 }, -a, q.x - o.x, q.y - o.y);
function patch(x: number, y: number, angle: number, s = 1) {
  return at(x, y, box('leather', -20, -14, 40, 28, 4) +
    l('#edaf69', 1.6, 'M-18 -11H17V11H-17Z', 1, 'stroke-dasharray="3 3"') +
    p('shade', 'M-14 5L4 -7 -3 1 12 -5 0 5Z'), angle, s);
}

export const coreScale = (tier: number) => tier < 3 ? .9 : .96 + (tier - 3) * .05;
export function core(g: Piece) {
  const { trim, tier, shell, edge } = g;
  const flange = tier ? at(0, 0,
    p(edge, flanges[g.set]) + at(0, 0, p(shell, flanges[g.set]), 0, .89) +
    (tier >= 4 ? many(4, i => at(0, 0, e(ink, 0, -33, 3) + e(light, 0, -34, 2), i * 90)) : ''), 0, coreScale(tier)) : '';
  return flange + e(ink, 0, 3, 36) + e(trim + 'D', 0, 0, 35) + e('navy', 0, 0, 29) + e(shell, 0, 0, 26) + e('heart', 0, 0, 22) +
    p('#ffae00', 'M-5 22Q-24 12 -14 -7Q-14 4 -8 3Q3 -7 -3 -22Q10 -17 10 0L15 -8Q24 12 5 22Z') +
    p(light, 'M-3 21Q-15 15 -10 5L-6 12Q4 3 4 -8Q17 17 2 21Z') +
    p(snow, 'M0 20Q-8 15 2 5Q12 20 0 20') + e('halo', 0, 0, 39, 39, .46) +
    (tier >= 5 ? p(edge, 'M-27 -10L-42 -22 -27 -19 -19 -8Z M27 -10L42 -22 27 -19 19 -8Z') : '') +
    (tier < 2 ? scuffs(-15, -24, .5) : '');
}
function strap(x: number, y: number, a: number, length: number) {
  return at(x, y,
    box('leather', -10, 0, 20, length, 6) + l('#ffce76', 1, `M-7 3v${n(length - 9)}M7 3v${n(length - 9)}`, .7, 'stroke-dasharray="3 3"') +
    box('gold', -13, 29, 26, 26, 4) + box('leather', -9, 33, 18, 18, 2) + box('gold', -9, 39, 18, 4) +
    many(3, i => bolt(0, 64 + i * 9, 1.7)), a);
}

function holster() {
  return at(-14, 12, box('leather', -7, -33, 28, 52, 4) +
    p('leather', 'M-24 5Q-6 23 29 2L21 63Q-9 80 -17 62Z') +
    l('#ffc485', 1.4, 'M-20 14L-14 59Q-3 73 17 60L23 14', .76, 'stroke-dasharray="3 3"') +
    p('gold', 'M-25 5Q-7 20 29 1V7Q0 24 -24 10Z') +
    p('leather', 'M-23 10L1 32 27 10 24 25 2 43 -21 31Z') + bolt(1, 35, 4), 0, .84);
}

export function jacket(rig: Rig, g: Piece, fire?: Piece) {
  const { chest, near, far, pelvis, pose } = rig;
  const { tier, trim, shell } = g;
  const c = (q: Point) => local(q, chest, pose.lean), m = c(near.shoulder), f = c(far.shoulder);
  const h = c(near.hip), j = c(far.hip), height = B.spine;
  const jacket = 'M' + pt(on(m, 0, -3, -18)) + 'Q0 -34 ' + pt(on(f, 0, 8, -16)) +
    'Q' + pt(on(f, 0, 29, 36)) + ' ' + pt(on(j, 0, 22, -55)) +
    'L' + pt(on(j, 0, 29, 3)) + 'Q0 ' + (height + 18) + ' ' + pt(on(h, 0, -27, 4)) +
    'L' + pt(on(h, 0, -19, -55)) + 'Q' + pt(on(m, 0, -17, 45)) + ' ' + pt(on(m, 0, -3, -18)) + 'Z';

  const strapOver = (start: Point, end: Point) => strap(start.x, start.y, direction(start, end), Math.hypot(start.x - end.x, start.y - end.y));
  const facing = tier ? p(shell, 'M-58 -6L9 15 57 -11 59 39 13 90 -47 41Z') +
    many(tier >= 4 ? 3 : 1, i => at(11, 45 + i * 10, p(trim, 'M-55 -32L0 3 45 -31 36 -15 0 12 -52 -17Z'))) : '';
  const coat = p('coat', jacket) + cut('tailoring', jacket,
    p('coatD', 'M-80 -28H73V34Q12 64 -65 48Z') +
    p('shade', 'M-66 12Q-24 57 57 37L28 74 -65 64Z') +
    p('coatD', 'M-64 45Q-24 81 44 52L18 69 39 64Q-17 94 -50 68Z') +
    p('coatD', 'M-62 76L-8 94 57 68 18 95 44 89 -20 112Z') +
    p('shade', 'M-51 90L-5 107 56 80 37 121 -43 128Z') +
    p('coatD', 'M-67 99L-33 99 -3 121 49 101 64 128 -55 144Z') +
    l(ink, 7, 'M34 -6L-20 142') + l('gold', 3, 'M34 -6L-20 142', 1, 'stroke-dasharray="1.5 1"') +
    at(-13, 118, box('gold', -3, -6, 6, 16, 2), 23) + facing +
    strapOver(on(m, 0, 18, -19), on(h, 0, 1, -19)) +
    strapOver(on(f, 0, -5, -18), on(j, 0, 10, -18)) +
    (tier < 2 ? patch(-11, 85, -12, .72) : '') +
    p('shade', 'M-64 -8H64L20 42 -53 19Z'));
  const belt = p('leather', 'M-54 -32Q-2 -21 52 -32L56 -4Q8 8 -55 -4Z') +
    p(trim, 'M-54 -32Q-2 -21 52 -32V-29Q3 -18 -54 -29Z') +
    many(3, i => bolt(-37 + i * 12, -17, 2.5)) + box(trim + 'D', -3, -29, 40, 29, 4) +
    box('navy', 2, -24, 30, 19, 2) + star(17, -15, 8);
  return pos(chest, coat + (fire ? at(14, 39, core(fire), 0, .72 * fire.size) : ''), pose.lean) + pos(pelvis, belt, pose.hips) +
    (fire ? pos(near.hip, holster(), direction(near.hip, near.knee)) : '');
}

export function collar(g: Piece) {
  const collar = 'M-47 -45Q-18 -27 11 -24L46 -43 43 -7 16 6 -37 -12Z';
  return p('leather', collar) + p('hide', 'M-44 -41Q-3 -64 45 -42L26 -13 0 -10Z') +
    p(g.tier >= 3 ? 'woolD' : 'coatD', 'M-48 -45Q-29 -24 6 -21L15 3 -4 7 -36 -9Z M45 -42L44 -12 21 4 17 -22Z') +
    p(g.trim, 'M-48 -45Q-32 -31 6 -23L9 -17 -42 -34Z M17 -22L45 -43 44 -35 17 -16Z') +
    l('#fbc687', 1.1, 'M-41 -30L-31 -11 -5 3 10 1M23 -1L39 -14 42 -29', .86, 'stroke-dasharray="3 2"') + bolt(-21, -11);

}
function foot(a: Side, near: boolean, g: Piece) {
  const { tier, trim, shell } = g, final = tier >= 3, rank = tier;
  const path = 'M-16 -16Q1 -23 15 -16Q24 3 42 7Q57 10 53 28Q26 34 2 28H-20Q-23 15 -16 -16Z';

  const depth = near ? 1.07 : 1.1;
  const resting = !a.sole;
  const jetLength = near ? 85 : 114;
  const shadow = resting ? e('contact', a.ankle.x + 16, GROUND[near ? 'near' : 'far'], 59, 11) : '';
  const art = (!resting ? jet(-8, 29, 23, jetLength) : '') +
    p('hide', path) + p('leather', 'M-19 13Q13 12 20 -5L29 2Q19 16 5 27L-21 28Z') +
    p(near ? 'leather' : 'navy', 'M-13 -16Q-4 -6 17 -15L15 -9 21 0 -4 -2 11 1 -9 4Z') +
    p(trim, 'M4 23Q15 6 29 2L35 5 13 26Z') +
    p(final ? shell + 'B' : rank === 2 ? 'chromeB' : 'leatherB', 'M12 26Q20 5 36 6Q56 9 53 26Z') +
    p('rim', 'M21 14Q36 -2 50 15Q36 5 21 14') +
    e(trim + 'D', -7, 5, 13) + e('navy', -7, 5, 9) + e('amber', -7, 5, 4.5) +
    p('navy', 'M-21 22Q23 28 54 23L53 34H6L1 31 -2 34H-21Z') +
    p(trim, 'M-21 23Q18 27 54 22V26Q17 31 -21 26Z') +
    (!near ? p('#141d38', path, .22) : '') +

    (!resting ? e('halo', -10, 29, 26, 14) + e(light, -10, 28, 9, 2) : '');
  return shadow + pos(a.ankle, art, a.sole, depth, 1);
}
function laces() {
  const cross = many(6, i => 'M-9 ' + (27 + 14 * i) + 'l18 13m0 -13l-18 13');
  return box('hide', -12, 24, 24, 90) + l('#281629', 5, cross) + l('#dda16a', 2.7, cross);
}
function bootShaft(near: boolean, g: Piece) {
  const { tier: rank, trim, shell: guard } = g, scrap = rank < 2;
  return p('hide', 'M-33 14Q1 4 34 15V166H-33Z') +
    p('leather', 'M-32 14Q2 3 31 13L28 30Q-4 20 -29 31Z') +
    p(trim, 'M-32 13Q-3 2 32 13V16Q0 7 -32 17Z') +
    p('shade', 'M-27 28Q-6 20 24 28L14 97 -18 94Z') +
    pos({ x: near ? 3 : 7, y: 6 }, laces(), 0, near ? .85 : .69, 1.02) +
    (rank >= 2 ? p(trim, 'M-28 1L0 -13 26 1 22 47 13 78 12 24 -12 24 -16 74 -27 55Z') +
      p(guard, 'M-26 4L1 -10 26 5 21 31 16 45 12 19 -10 19 -18 42Z') +
      p('shade', 'M-22 3Q-2 13 18 3L11 19 -10 19Z', .65) +
      many(3, i => at(0, i * 4, p(trim, 'M-14 3L2 7 17 2 2 10Z'))) +
      p(guard, 'M-24 32L-16 90 -18 121 -27 108Z') : '') +
    p('rim', 'M-23 10L-19 11 -23 68 -14 127 -28 82Z', .72) +
    box('leather', -22, 118, 44, 14, 3) + box(trim, -21, 120, 12, 10, 2) + box('hide', -18, 122, 7, 6, 1) +
    p('leather', 'M-20 132L18 136 22 145 -12 141 18 150 -18 150Z') +
    (scrap ? p(near ? 'tin' : 'brass', 'M-26 2L20 -3 29 29 -28 47Z') + scuffs(-2, 18, .54) + bolt(-15, 11) + bolt(14, 24) : '');
}

function suitLeg(a: Side, near: boolean, g: Piece) {
  const d = tailored(a.hip, a.knee, a.ankle, true);
  const scrap = g.tier < 2;
  const upper = along(a.hip, a.knee,
    box(near ? 'wool' : 'cool', -41, -43, 82, 239) +
    p('shade', 'M-45 -9H41V34L13 65 -32 78Z', .78) +
    p('woolD', 'M-37 24Q-9 25 31 9Q14 27 -16 40L9 43 -28 52Z', .82) +
    p('shade', 'M-25 39Q2 44 38 11L35 35 7 60 23 39 -18 51Z', .76) +
    p('rim', 'M-36 27L-25 40Q-33 61 -21 94L-37 77Z', .52) +
    l('#76504a', 1.5, 'M-24 -8Q-33 65 -18 119', .65) +
    l('#ffe0a0', 1.5, 'M-26 -8Q-35 65 -20 119', .8) +
    p('woolD', 'M-37 69Q-5 107 29 89Q17 102 -2 104L26 116 -15 123 -30 105Z') +
    p('shade', 'M-30 89Q-9 106 29 97L6 112 -13 104Z') +
    p('woolD', 'M-32 113Q-4 131 25 113L12 130 21 138 -18 151 -28 132Z') +
    p('shade', 'M-26 119Q5 133 25 116L9 135 -21 129Z') +
    p('rim', 'M-28 100Q-21 112 -5 116L-22 113Z M-15 138L16 130 -12 143Z', .62) +
    (scrap && !near ? patch(4, 79, 12, .78) : ''));
  const lower = along(a.knee, a.ankle,
    p(near ? 'wool' : 'cool', 'M-25 -14Q-6 -21 24 -8L33 29 -32 32Z') +
    p('shade', 'M-33 -17L4 -1 24 -5 17 11 -27 17Z', .72) + bootShaft(near, g));
  return p(near ? 'wool' : 'cool', d) + cut(near ? 'nearTrouser' : 'farTrouser', d, upper + lower) +
    (!near ? p('#112044', d, .21) : '') +

    (g.side ? along(a.knee, a.ankle, p(g.side, 'M-21 22L-12 29 -13 98 -21 87Z M-18 102H18V112H-18Z')) : '') +
    foot(a, near, g);
}

export function legs(rig: Rig, g: Piece) {
  return pos(rig.pelvis, p('cool', 'M-43 -20H42L36 3Q11 6 6 17Q-2 8 -30 6Z'), rig.pose.hips) +
    suitLeg(rig.far, false, g) + suitLeg(rig.near, true, g);
}

export function cap(g: Piece) {
  const path = g.tier ? {
    rook: 'M-36 18L-34 -15 -21 -30 17 -30 33 -17 36 16Q0 2 -36 18Z',
    hive: 'M-32 21V-14L1 -33 31 -13V20L1 11Z',
    juno: 'M-37 23L-29 -34 -7 -27Q20 -31 29 17Q-10 0 -37 23Z',
    isla: 'M-31 18V-14H-20V-26H-8V-34H10V-26H20V-14H31V18Z',
    nix: 'M-32 21Q-32 -26 -3 -30L-9 -21Q12 -34 33 12Q-10 -1 -32 21Z',
    bram: 'M-34 22L-33 -21 -14 -22 -14 -31H15V-22H31L34 18Z',
  }[g.set] : 'M-28 18Q-32 -25 -4 -29Q27 -33 29 16Q-1 -1 -28 18Z';
  return at(0, 0, p(g.tier ? g.shell + 'B' : 'coatD', path) +
    p('rim', 'M-28 16Q-33 -20 -5 -29Q-29 -15 -28 16Z') +
    p(g.tier ? g.trim : 'leather', 'M-28 16Q0 -1 29 14V20Q2 6 -28 22Z') +
    (g.tier > 2 ? many(3, i => p(g.trim, `M-22 ${6 - i * 5}q17 -12 ${42 - i * 6} -3q-20 -5 -40 6`)) + glint(-21, -14, .49) : bolt(-8, 0, 3)), 0, .9 * g.size);
}

export function sleeve(a: Side, near: boolean, g: Piece) {
  const d = tailored(a.shoulder, a.elbow, a.wrist, false), rank = g.tier;
  const inside = Math.sign(Math.sin((direction(a.elbow, a.wrist) - direction(a.shoulder, a.elbow)) * Math.PI / 180));
  const upper = along(a.shoulder, a.elbow,
    box('coat', -26, -28, 52, 157) +
    p('shade', 'M-29 12Q-3 -3 30 15V52L-28 66Z') +
    p('rim', 'M-19 20Q-18 49 -10 74L-20 57Z', .54) +
    l('#fcaf63', 1.1, 'M-13 9Q-12 38 -8 61', .58, 'stroke-dasharray="3 2"') +
    at(0, 68, p('coatD', 'M-21 -12Q1 -3 21 -7L17 9 -10 17 8 21 -20 30Z') +
      p('shade', 'M-20 3Q-9 13 18 8L-12 19Z'), 0, inside, 1) +
    (rank < 2 ? patch(-6, 34, 17, .64) : ''));
  const forearm = along(a.elbow, a.wrist,
    p('coat', 'M-21 9Q-15 -18 -3 -19Q11 -18 20 8V115H-21Z') +
    p('rim', 'M-15 -7Q-4 -18 7 -11Q-6 -12 -15 -1Z', .46) +
    p('coatD', 'M-18 1Q-5 12 18 8L-5 20 16 22Q5 34 -19 28Z') +
    p('shade', 'M-19 9Q4 17 18 11L-1 23 -14 19Z') +
    p('leather', 'M-24 36Q0 49 24 36V114H-22Z') +
    p(g.trim, 'M-24 37Q0 49 24 37V42Q0 55 -24 42Z') +

    box('navy', -22, 90, 44, 13, 2) + box(g.trim, -21, 92, 42, 4));
  return p('coat', d) + cut(near ? 'sleeveNear' : 'sleeveFar', d, upper + forearm) +
    along(a.shoulder, a.elbow, cap(g)) + (!near ? p('#121b3b', d, .28) : '');
}
