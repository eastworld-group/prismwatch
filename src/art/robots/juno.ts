import type { Choice } from '../kit';
import { bolts, BONE, both, DAWN, disc, flare, flat, flats, INK, line, mass, mirror, nums, plate, prism, seam, SOCKETS, tierId, tongue, type DrawRobot, type Energy, type Ramp } from '../kit';

const RED: Ramp = { lo: '#7d1f33', mid: '#c9303c', hi: '#ec5148', rim: '#ffb09a' };
const DARK: Ramp = { lo: '#232c40', mid: '#3d4a63', hi: '#5a6a85', rim: '#a3b9cf' };
const DARK_RIM: Ramp = { lo: '#3d4a63', mid: '#7687a3', hi: '#9db0c8', rim: '#e3eef7' };
const HOT: Energy = { deep: '#a33a12', main: '#ff8a2e', core: '#fff0b8' };
const EDGE = '#6a7c98';

/** Rusty's red oven mitt with the star, about 12 units. She was him once, and never threw it away. */
export const keepsake = (x: number, y: number, turn = 0, size = 1): string =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${mass('-5 -7 4 -7 4 -3 8 -5 9 -1 5 5 2 8 -4 8 -7 4', INK, '#c9413d')}${flats('-5 -7 4 -7 4 -4 -5 -4', BONE.rim)}${flat('-1 -3 0.200 -0.600 2.800 -0.400 0.800 1.300 1.500 4 -1 2.600 -3.500 4 -2.800 1.300 -4.800 -0.400 -2.200 -0.600', '#fff3d2')}</g>`;

function wheel(x: number, y: number, r: number, tier: number) {
  const spokes = [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a} ${x} ${y})" d="M${x - 3} ${y}L${x - 5} ${y - r * 0.58}H${x + 5}L${x + 3} ${y}Z"/>`).join('');
  const treads = Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} ${x} ${y})" d="M${x - 2.5} ${y - r + 1}h5v4h-5Z"/>`).join('');
  return `${disc(x, y, r - 1, INK, EDGE)}<g fill="#51617c">${treads}</g>${disc(x, y, r * 0.68, tier >= 2 ? HOT.deep : DARK.lo, tier >= 2 ? HOT.main : tier ? RED.hi : DARK.rim, tier ? 4 : 2.5)}<g fill="${tier >= 2 ? HOT.core : BONE.mid}">${spokes}</g>${disc(x, y, r * 0.24, RED.mid, INK)}`;
}

const legs = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${up(3, afterburn)}${up(2, nitro)}${mass('80 138 102 142 84 170 66 178 58 204 40 210 34 194 44 160', EDGE)}${mass('98 142 122 136 154 160 172 196 160 210 144 202 132 176 112 168', EDGE)}
  ${wheel(40, 202, 26, tier)}${wheel(159, 202, 26, tier)}
  ${plate('78 142 98 146 80 168 56 172 50 160', RED, 5)}${plate('104 146 122 140 150 158 142 172 120 166', RED, 5)}
  ${plate('46 160 64 158 72 172 54 206 42 208 38 196', DARK, 4)}${plate('136 160 154 158 164 194 160 208 148 206', DARK, 4)}
  ${plate('42 150 60 146 72 160 64 176 48 174', BONE, 4)}${plate('132 150 148 146 160 158 156 174 140 174', BONE, 4)}
  ${disc(42, 202, 6, DARK.mid, INK, 3)}${disc(158, 202, 6, DARK.mid, INK, 3)}
  ${up(1, plate('6 196 10 176 28 164 50 170 60 184 44 180 26 184 14 198', RED, 4) + plate('194 196 190 176 172 164 152 170 142 184 158 180 174 184 186 198', RED, 4)
    + plate('36 152 44 132 62 146 72 160 62 172 46 170', BONE, 4) + plate('130 150 144 132 164 152 156 172 140 172', BONE, 4))}`;
};
/** Two nitro bottles under the hips, always lit. */
const nitro = both((m) => flat(m('86 176 98 176 97 196 91 216 84 198'), HOT.main) + flat(m('88 176 96 176 94 190 91 202 88 192'), HOT.core)
  + plate(m('80 146 99 150 99 174 96 182 86 182 82 172'), DARK_RIM, 4) + flat(m('82 158 98 160 98 166 82 164'), RED.mid), 101);

/** Where a side weapon is strapped to the thigh. */
const holster = both((m) => plate(m('56 166 78 162 80 172 60 177'), DARK, 3), 100);

/** At the third look they burn down to the road. */
const afterburn = both((m) => flat(m('84 176 100 176 99 204 90 230 81 200'), HOT.deep), 101);

const torso = (tier: number, stripped: boolean) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${holster}${mass('62 88 82 78 122 78 142 88 134 116 116 140 120 152 80 152 84 138 68 116', EDGE)}
  ${plate('82 134 116 134 120 150 100 158 78 150', DARK, 4)}${flats('86 140 112 140 110 144 88 144', INK)}
  ${plate('60 90 82 80 98 92 96 132 84 132 68 114', RED, 5)}${plate('142 90 122 80 104 92 106 132 116 132 134 114', RED, 5)}
  ${flats('74 84 81 81 92 128 86 130', BONE.mid)}${flats('74 84 77 82.500 88 129 86 130', BONE.rim)}
  ${flat('90 86 101 98 112 86 110 126 101 138 92 126', INK)}${stripped ? '' : `${flats('95 96 101 102 107 96 106 102 101 108 96 102|96 107 101 112 106 107 105 112 101 117 97 112|97 117 101 122 105 117 104 122 101 127 98 122', HOT.main)}${flats('97 98 101 102 105 98 101 105|98 109 101 112 104 109 101 114', HOT.core)}`}
  ${up(1, plate('72 76 84 64 92 78 100 92 84 92', DARK, 4) + plate('130 76 118 64 112 78 104 92 118 92', DARK, 4) + plate('74 138 96 144 88 168 72 164', RED, 4) + plate('126 138 106 144 114 168 130 164', RED, 4))}
  ${up(2, seam('66 104 78 124 84 134|136 104 124 124 118 134', HOT))}`;
};

const head = (tier: number, stripped: boolean) => {
  const fin = tier === 4 ? wingsOnHelm : tier === 3
    ? plate('92 54 60 34 66 7 84 25 92 5 104 24 118 4 122 30 126 54', RED, 5) + flats('90 46 72 32 74 18 86 32 94 14 102 32 112 14 114 46', HOT.main) + flats('92 48 80 36 88 40 95 26 102 40 109 26 110 48', HOT.core)
    : tier >= 1 ? plate('122 54 90 62 56 38 58 3 78 22 98 30', RED, 5) + flats('92 52 64 34 63 16 74 27 102 42', BONE.mid) : plate('112 54 92 58 66 38 68 20 92 38', RED, 4);
  return `${flat('88 78 114 78 112 96 92 96', INK)}${fin}
  ${plate('78 70 82 54 98 46 118 48 130 60 128 74 116 86 100 92 86 84', DARK, 4)}
  ${plate('78 66 82 52 98 44 118 46 131 59 128 66 104 72', RED, 5)}${flats('96 45 106 45 110 70 104 72', BONE.mid)}${flat('96 45 100 45 106 71 104 72', BONE.rim)}
  ${flat('78 66 104 72 131 64 129 80 106 87 82 81', INK)}${stripped ? '' : `${flat('81 70 104 76 128 68 126 77 106 83 84 78', HOT.main)}${flat('81 70 104 76 128 68 127 71 104 79.500 82 73', HOT.core)}${flat('112 73.500 117 72 113 81 108 82.500', RED.mid)}`}
  ${plate('86 82 106 88 122 82 117 95 107 101 94 96', RED, 4)}${flats('97 91 100 92 100 96 97 95|103 93 106 94 106 97 103 96|109 93 112 92 111 96 109 96', INK)}
  ${tier >= 1 ? plate('76 60 82 72 88 88 76 82 70 68', BONE, 3) + plate('132 58 126 72 120 86 132 78 136 66', BONE, 3) : ''}`;
};

const armBack = (tier: number, stripped: boolean) => `${mass('40 92 60 94 54 118 44 128 58 146 50 160 36 160 22 132 30 112', EDGE)}
  ${plate('22 128 40 122 60 148 50 158 38 156', DARK, 4)}${plate('18 134 28 126 46 154 36 160 14 172', RED, 4)}
  ${plate('40 150 54 144 64 154 60 168 48 172 38 164', DARK, 4)}${line('48 158 46 168|54 156 53 168', INK)}
  ${plate('26 106 32 88 52 80 68 88 64 108 44 116', RED, 6)}${flats('40 86 48 83 46 113 38 113', BONE.mid)}
  ${tier >= 1 ? plate('8 104 20 80 48 70 70 82 68 94 44 90 26 100', tier === 4 ? DAWN : BONE, 5) + (tier === 4 ? '' : flats('30 84 38 80 36 88 28 92', RED.mid)) : ''}
  ${plate('15 137 31 129 42 149 34 160 19 158', BONE, 3)}${stripped ? '' : keepsake(28, 146, -14)}`;

const armFront = (tier: number) => `${mass('130 90 150 84 164 104 166 128 178 136 166 154 146 148 140 120', EDGE)}
  ${plate('142 118 160 112 172 134 160 150 146 142', DARK, 4)}${plate('128 104 130 86 146 80 162 90 164 108 146 118', RED, 6)}${flats('142 82 150 82 154 112 147 116', BONE.mid)}
  ${tier >= 1 ? plate('124 92 130 74 150 68 166 80 170 98 150 88 134 98', tier === 4 ? DAWN : BONE, 5) : ''}`;

// The beam projector. Everything stands on one axis, which ends at the muzzle after the turn of 4 degrees.
const AX = 165;
/** Points given around the axis. */
const ax = (points: string) => nums(points).map((v, i) => (i % 2 ? v : v + AX)).join(' ');
const lens = (x: number, y: number, r: number, c: Ramp) =>
  disc(AX + x, y, r + 3.5, INK) + disc(AX + x, y, r + 2, c.mid) + disc(AX + x, y, r, INK) + disc(AX + x, y, r - 1.2, HOT.main) + disc(AX + x, y, r * 0.55, HOT.core) + disc(AX + x - r * 0.35, y - r * 0.4, r * 0.18, '#ffffff');
/** A focusing ring, seen from the side. */
const ring = (y: number, w: number, c: Ramp) => plate(ax(`${-w} ${y} ${w} ${y} ${w - 2} ${y + 6.5} ${2 - w} ${y + 6.5}`), c, 3);
/** The light inside, from one point to another. */
const core = (points: string, w: number) => `<g stroke-linejoin="round">${line(ax(points), INK, w + 7)}${line(ax(points), DARK.rim, w + 3.5)}${line(ax(points), HOT.main, w)}${line(ax(points), HOT.core, w * 0.42)}</g>`;
const FRONT = [
  // One big lens, fed by a rod of light through ever wider rings.
  (tier: number, a: Ramp, b: Ramp) => `${core('0 50 0 104', 9)}${tier >= 2 ? both((m) => plate(m(ax('-9 104 -19 92 -19 70 -14 62 -13 88')), RED, 4), AX) : ''}
  ${ring(90, 11, a)}${ring(76, 14, a)}${tier ? ring(62, tier >= 3 ? 19 : 17, a) : ''}
  ${plate(ax('-9 63 -18 48 -18 34 18 34 18 48 9 63'), b, 5)}${tier === 3 ? both((m) => plate(m(ax('-14 54 -23 42 -21 22 -14 34')), b, 3), AX) : ''}${lens(0, 39.500, tier === 4 ? 15 : tier >= 2 ? 14 : 13, a)}`,
  // One point.
  (tier: number, a: Ramp, b: Ramp) => `${plate(ax('0 21 4.5 62 6.500 104 -6.500 104 -4.500 62'), a, 2)}${flat(ax('0 22 2.600 58 3.500 98 -3.500 98 -2.600 58'), HOT.main)}${flat(ax('0 22 1.300 58 1.300 96 -1.300 96 -1.300 58'), HOT.core)}
  ${both((m) => plate(m(ax(tier >= 3 ? '-3 78 -15 94 -17 116 -8 106' : tier >= 1 ? '-3 84 -13 98 -14 114 -7 106' : '-3 90 -10 100 -10 110 -6 106')), b, 3) + (tier >= 2 ? plate(m(ax('-2 62 -9 74 -9 86 -3 80')), b, 2.5) : ''), AX)}${tier === 4 ? ring(88, 8, a) : ''}`,
  // Two lenses on a wide fork, nothing between them.
  (tier: number, a: Ramp, b: Ramp) => `${both((m) => { const at = (p: string) => m(ax(p)); return core(at('-16 42 -16 62 0 92').split(' ').map((v, i) => (i % 2 ? v : Number(v) - AX)).join(' '), 6); }, AX)}
  ${both((m) => plate(m(ax(tier >= 2 ? '-11 46 -11 60 0 80 0 94 -9 90 -24 66 -23 46' : '-20 52 -12 52 -11 60 -14 66 -21 63')), b, 3.5), AX)}${tier >= 1 ? plate(ax('-13 88 0 78 13 88 9 102 -9 102'), a, 4) : ''}
  ${both((m) => { const x = Number(m(ax('-14.500 0')).split(' ')[0]) - AX; return (tier === 3 ? plate(m(ax('-20 44 -25 34 -23 20 -17 28')), b, 2.5) : '') + lens(x, 33.5, 8.3, a); }, AX)}`,
] as const;
const gun = (tier: number, rebuild: Choice) => {
  const last = tier === 4, a = last ? DAWN : tier ? BONE : DARK_RIM, b = tier >= 2 ? RED : DARK, slim = rebuild === 1 ? 3 : 0;
  return `<g transform="rotate(4 166 136)">${FRONT[rebuild](tier, a, b)}
  ${plate(ax(`${slim - 11} 99 ${11 - slim} 99 ${17 - slim} 109 ${17 - slim} 146 ${10 - slim} 158 ${slim - 10} 158 ${slim - 17} 146 ${slim - 17} 109`), RED, 5)}
  ${flat(ax('-7 107 7 107 7 126 -7 126'), INK)}${flat(ax('-5 109 5 109 5 124 -5 124'), HOT.main)}${flat(ax('-2 109 2 109 2 124 -2 124'), HOT.core)}
  ${last ? plate(ax(`${slim - 19} 130 0 138 ${19 - slim} 130 ${15 - slim} 150 8 160 -8 160 ${slim - 15} 150`), DAWN, 4) : disc(AX, 142, 9, INK, EDGE) + disc(AX, 142, 5, tier >= 2 ? HOT.main : BONE.mid)}</g>`;
};

/** Bolt plates, where the second and third weapon will stand. */
const back = plate('18 74 48 68 58 96 34 100', DARK, 4) + bolts('26 77 42 74', DARK.rim) + plate('122 76 150 72 152 92 126 94', DARK, 4) + bolts('130 78 144 76', DARK.rim);

/** What will be her wings: two cold exhausts, then a flame that grows at every look. */
const exhaust = (tier: number) => [-1, 1].map((k) => {
  const at = (x: number) => 100 + k * (100 - x), fire = (x0: number, y0: number, x1: number, y1: number, bend: number, w: number) => tongue(at(x0), y0, at(x1), y1, -bend * k, w, HOT.main) + tongue(at(x0), y0, at(x1 + 1), y1 + (y0 - y1) * 0.35, -bend * k, w * 0.5, HOT.core);
  const m = (p: string) => (k < 0 ? p : mirror(p));
  return `${tier >= 3 ? fire(14, 116, 9, 20, 0, 8) + fire(24, 128, 2, 140, -3, 6) : ''}${tier >= 2 ? fire(12, 110, 6, 54, 0, 7) : ''}${tier >= 1 ? fire(11, 104, 9, 76, 0, 6) : ''}
  ${plate(m('5 101 19 97 28 116 62 124 62 138 22 132 10 118'), DARK, 4)}${plate(m('3 101 20 95 23 103 6 109'), DARK_RIM, 3)}`;
}).join('');
/** Two great wings of fire. Every feather starts further out, so the sky shows between wing and shoulder. */
const FEATHERS = [[34, 138, -32, 174, 5, 8], [20, 134, -41, 142, 7, 9], [10, 128, -43, 98, 8, 10], [4, 120, -42, 52, 8, 11], [0, 112, -40, 4, 7, 11], [-1, 104, -29, -38, 5, 11], [2, 98, -3, -43, 5, 9]] as const;
const fireWings = [-1, 1].map((k) => {
  const at = (x: number) => 100 + k * (100 - x);
  const layer = (len: number, w: number, fill: string) => ([x0, y0, x1, y1, bend, wide]: (typeof FEATHERS)[number]) => tongue(at(x0), y0, at(x0 + (x1 - x0) * len), y0 + (y1 - y0) * len, -bend * len * k, wide * w, fill);
  const [edge, fire, heart] = [layer(1, 1, HOT.deep), layer(0.92, 0.7, HOT.main), layer(0.64, 0.34, HOT.core)];
  return `${tongue(at(84), 128, at(-16), 104, 13 * k, 13, HOT.deep, 9)}${FEATHERS.map((q) => edge(q) + fire(q)).join('')}${tongue(at(84), 128, at(-10), 106, 13 * k, 8, HOT.main, 6)}${FEATHERS.map(heart).join('')}`;
}).join('');

// The final machine: a comet. Calm, narrow and golden, so that the fire behind her does the shouting.
const sun = (x: number, y: number) => `${disc(x, y, 28, INK, HOT.main, 2)}${disc(x, y, 24, 'none', DAWN.mid, 4)}${disc(x, y, 18.5, HOT.main, INK, 3)}${disc(x, y, 12, HOT.core)}
  <g fill="${RED.mid}" stroke="${INK}" stroke-width="2">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a} ${x} ${y})" d="M${x - 3} ${y}L${x - 5} ${y - 18}H${x + 5}L${x + 3} ${y}Z"/>`).join('')}</g>${disc(x, y, 7, DAWN.mid, INK, 2.5)}`;
const lastLegs = both((m) => mass(m('80 134 100 142 86 166 70 174 64 200 52 196 54 160'), EDGE)) + nitro + sun(55, 200) + sun(145, 200)
  + both((m) => plate(m('80 140 98 146 86 168 66 174 60 160'), RED, 5) + plate(m('54 160 70 162 66 184 58 204 48 200'), DARK, 4) + plate(m('46 164 54 142 70 144 78 156 68 170 58 166'), DAWN, 4));
const wingsOnHelm = tongue(98, 54, 90, 3, 6, 8, HOT.main) + tongue(110, 54, 120, 5, -6, 8, HOT.main) + plate('92 56 74 48 62 20 84 36 98 46', RED, 5) + plate('114 54 130 48 142 22 122 36 110 44', RED, 5) + line('66 26 76 44 88 52|138 28 128 44 118 50', DAWN.mid, 3) + plate('94 52 103 4 113 52 105 66', DAWN, 4);

const juno: DrawRobot = (tier, rebuild = 0, stripped = false) => {
  const id = tierId('juno', tier), last = tier === 4, hand = { x: 166, y: 136 };
  const shine = (x: number, y: number, rx: number, ry: number) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}-flare)"/>`;
  const mouth = [[173, 32, 24 + tier, 27, shine(169, 76, 13, 44)], [173, 26, 12, 21 + tier, shine(170, 66, 9, 46)], [156, 31, 17, 20, shine(187, 33, 13, 20)]] as const, [fx, fy, frx, fry, more] = mouth[rebuild];
  return {
    id, name: 'Juno', author: 'claude',
    idea: 'A lean racer lunges on two big wheels, fin swept back, holding up a projector with a burning lens. In the end the fire behind her becomes wings.',
    sockets: SOCKETS,
    mounts: { left: { part: 'back', x: 32, y: 72, scale: 1, turn: 0 }, right: { part: 'back', x: 141, y: 78, scale: 0.85, turn: 0 }, hipLeft: { part: 'body', x: 66, y: 170, scale: 0.65, turn: -22 }, hipRight: { part: 'body', x: 134, y: 170, scale: 0.65, turn: 16 } },
    badge: { part: 'body', x: 100, y: 146, scale: 0.9, turn: 0 },
    motion: { base: 'roll', wings: 'flicker', weight: 0.7 },
    parts: [
      { name: 'wings', pivot: { x: 100, y: 126 }, z: -1, svg: last ? fireWings : exhaust(tier), ...(last ? { bleed: 45 } : {}) },
      { name: 'back', pivot: { x: 54, y: 100 }, z: 0, svg: back },
      { name: 'armBack', pivot: { x: 50, y: 98 }, z: 1, svg: armBack(tier, stripped) },
      { name: 'legs', pivot: { x: 100, y: 152 }, z: 1.5, svg: last ? lastLegs : legs(tier) },
      { name: 'body', pivot: { x: 100, y: 228 }, z: 2, svg: torso(tier, stripped) + (last ? both((m) => plate(m('60 92 70 70 88 80 98 96 82 94'), DAWN, 4), 101) + (stripped ? '' : prism(101, 114, 12, HOT)) : '') },
      { name: 'head', pivot: { x: 102, y: 88 }, z: 3, svg: head(tier, stripped) },
      { name: 'armFront', pivot: { x: 144, y: 98 }, z: 4, svg: armFront(tier) },
      { name: 'prop', pivot: hand, z: 5, svg: gun(tier, rebuild) },
      flare(id, HOT, fx, fy, frx, fry, hand, more),
    ],
  };
};

export default juno;
