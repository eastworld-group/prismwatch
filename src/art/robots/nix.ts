import { aura, blade, bolts, BONE, both, DAWN, disc, edgeLight, flare, flat, flats, INK, line, mass, plate, prism, seam, SOCKETS, tierId, type DrawRobot, type Energy, type Ramp } from '../kit';
import type { Motion } from '../../contracts/art';
import type { Choice } from '../kit';

const NIGHT: Ramp = { lo: '#241848', mid: '#3d2c72', hi: '#5f49a8', rim: '#c9aeff' };
const VIOLET: Ramp = { lo: '#4a3090', mid: '#7a54cc', hi: '#a184ec', rim: '#eadcff' };
const TEAL: Ramp = { lo: '#1f4d52', mid: '#3b8580', hi: '#5aa89f', rim: '#b4f0e0' };
const RIFT: Energy = { deep: '#7a1f95', main: '#f050ff', core: '#ffeaff' };
const RED: Energy = { deep: '#8c1f1a', main: '#ff4a38', core: '#ffe3d2' };
const GREEN: Energy = { deep: '#2c7a3e', main: '#6fe08a', core: '#ecffe8' };
const BLUE: Energy = { deep: '#1f5a94', main: '#5ab8ff', core: '#e4f6ff' };
const MITT: Ramp = { lo: '#7a2c33', mid: '#c8463f', hi: '#e06a52', rim: '#ffb496' };
const EDGE = '#8b6fc4';
const VOID = '#05020d';

/** The teeth of the blade he throws, drawn like the one in flight: white steel that leans the way it spins. */
export const teeth = (x: number, y: number, r: number, count = 9, turn = 0): string => {
  const step = (2 * Math.PI) / count, on = (a: number, k: number) => `${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`;
  const every = (d: (a: number) => string) => Array.from({ length: count }, (_, i) => d(i * step + turn)).join('');
  const edge = every((a) => `L${on(a, r)}L${on(a + 0.06, r * 0.68)}`).replace('L', 'M');
  return `<path fill="#f2fdff" stroke="${INK}" stroke-width="3" stroke-linejoin="round" d="${edge}Z"/><path fill="#b5d2e6" d="${every((a) => `M${on(a, r * 0.95)}L${on(a + 0.06, r * 0.68)}L${on(a - 0.16, r * 0.68)}Z`)}"/>`;
};
/** Rusty's oven mitt. He kept it. The middle of the palm is at x y. */
export const mitt = (x: number, y: number, turn = 0): string => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(.42)">${plate('7 -9 18 -13 23 -6 18 6 8 8', MITT, 3)}${plate('-11 -11 12 -14 15 2 9 17 -6 19 -14 8', MITT, 4)}${plate('-12 -18 12 -21 13 -12 -12 -8', BONE, 2)}${flat('0 -6 3 1 10 1.500 5 6 7 13 0 9 -6 13 -4 6 -9 2 -2 1', BONE.rim)}</g>`;

/** A black sun: a dark disc inside a ring of light. */
const eclipse = (x: number, y: number, r: number, width = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${VOID}" stroke="${RIFT.main}" stroke-width="${width * 1.8}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${RIFT.core}" stroke-width="${width * 0.7}"/>`;

const legs = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${plate('88 142 112 142 112 176 100 214 88 176', NIGHT, 4)}
  ${both((m) => `${plate(m('94 138 76 146 74 176 62 210 82 188 94 160'), VIOLET, 4)}
    ${mass(m('98 138 76 142 52 162 48 178 62 196 50 212 38 229 80 229 74 212 82 198 72 180 92 164'), EDGE)}
    ${plate(m('90 144 76 144 54 164 52 176 70 180 90 162'), NIGHT, 5)}${plate(m('54 178 70 180 80 198 68 210 60 206 64 196'), NIGHT, 4)}
    ${plate(m('52 211 62 206 60 218 56 229 39 229'), VIOLET, 4)}${plate(m('64 208 74 208 79 229 62 229'), VIOLET, 4)}
    ${plate(m('46 148 58 160 70 164 72 176 58 186 46 172'), VIOLET, 4)}`)}
  ${tier === 1 ? plate('36 142 54 152 74 156 78 174 60 192 44 176', BONE, 5) + flats('48 154 58 157 56 176 50 172', TEAL.mid) + plate('122 146 146 140 156 160 146 180 126 172', BONE, 5) + flats('140 148 146 147 148 164 141 170', TEAL.mid) : ''}
  ${up(2, both((m) => plate(m('40 138 54 152 74 156 78 174 62 190 48 176'), NIGHT, 5)))}
  ${up(1, both((m) => plate(m('30 206 48 194 64 198 66 212 48 216'), NIGHT, 4)))}
  ${up(2, both((m) => seam(m('44 150 58 168 62 182|100 156 100 196'), RIFT)))}`;
};

const body = (tier: number, stripped: boolean) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${mass('64 86 88 78 112 78 136 86 130 112 114 130 118 148 82 148 86 130 70 112', EDGE)}
  ${plate('86 134 114 134 116 146 100 158 84 146', VIOLET, 4)}
  ${both((m) => plate(m('66 88 88 80 96 90 82 104 72 106'), VIOLET, 5) + plate(m('74 108 86 104 92 114 88 124 80 120'), VIOLET, 3) + plate(m('82 124 92 122 96 130 94 138 86 134'), NIGHT, 3))}
  ${flat('100 84 122 98 118 122 100 136 82 122 78 98', VOID)}
  ${stripped ? '' : `${flats('100 86 104 100 100 104 96 100|100 134 104 120 100 116 96 120|80 100 92 106 92 111 81 108|120 100 108 106 108 111 119 108', RIFT.main)}
  ${eclipse(100, 110, tier >= 2 ? 14 : 11, tier >= 2 ? 4 : 3)}`}
  ${up(1, both((m) => plate(m('62 90 58 70 68 50 74 72 90 86 76 92'), NIGHT, 4)))}
  ${up(2, both((m) => seam(m('72 94 86 90|78 112 86 114'), RIFT, 1.8)))}`;
};

const head = (tier: number, stripped: boolean) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  const horn = '86 62 72 58 64 44 64 26 72 8 74 27 79 41 94 50';
  // The right horn was shot off. The third weapon stands behind what is left of it.
  return `${flat('92 78 108 78 110 96 90 96', INK)}${plate(horn, NIGHT, 4)}${plate('114 62 127 58 134 49 131 40 126 44 123 37 119 43 106 50', NIGHT, 4)}
  ${tier === 0 ? '' : plate('117 62 129 58 135 48 128 42 119 48', tier >= 4 ? DAWN : TEAL, 3) + bolts('128 50 124 56', BONE.rim)}${tier >= 2 ? seam('70 22 69 42 78 54', RIFT) : ''}
  ${plate('100 44 114 52 120 66 112 84 100 100 88 84 80 66 86 52', NIGHT, 5)}
  ${plate('100 42 108 52 104 66 100 72 96 66 92 52', VIOLET, 3)}
  ${flat('82 66 97 76 98 84 88 79', VOID)}${flat('118 66 103 76 102 84 112 79', VOID)}
  ${stripped ? '' : `${flat('84 69 96 77 96 81 89 77', RED.main)}${flat('88 72.500 96 77 96 79', RED.core)}${flat('116 69 104 77 104 81 111 77', BLUE.main)}${flat('112 72.500 104 77 104 79', BLUE.core)}`}
  ${flats('96 88 100 91 104 88 100 98', RIFT.main)}
  ${up(1, plate('74 66 84 72 94 94 82 86', BONE, 3) + plate('126 66 116 72 106 94 118 86', VIOLET, 3))}
  ${up(2, flat('100 46 105 56 100 68 95 56', VOID) + flat('100 48 103 56 100 66 97 56', GREEN.main) + flat('100 51 101.500 56 100 62 98.500 56', GREEN.core))}`;
};

/** One claw is far too big for him. It was made for pulling cities apart. */
const armBack = (tier: number, stripped: boolean) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${mass('50 90 70 94 60 114 44 124 42 150 30 158 14 150 18 126 34 108', EDGE)}
  ${plate('20 128 38 114 44 126 40 150 26 156 16 148', NIGHT, 4)}
  ${plate('10 168 2 188 6 216 15 196 21 176', VIOLET, 3)}${plate('20 174 16 198 24 222 30 198 32 174', VIOLET, 3)}${plate('32 170 34 194 44 214 44 190 42 166', VIOLET, 3)}${plate('40 152 54 164 56 184 47 172 36 166', VIOLET, 3)}
  ${plate('10 150 34 142 46 154 42 172 26 180 8 172', NIGHT, 5)}${flat('18 156 34 152 36 164 22 168', VOID)}${flat('21 158 33 155 34 162 23 165', RIFT.main)}
  ${plate('32 104 40 86 56 80 72 90 70 108 52 118', BONE, 5)}${flats('38 100 46 84 52 82 44 108', TEAL.mid)}
  ${up(1, plate('12 118 24 92 44 74 66 78 78 92 58 88 38 98 26 112', BONE, 5) + flats('28 98 44 80 50 80 36 96', TEAL.mid) + plate('2 140 14 124 24 118 20 138 12 154', NIGHT, 4))}
  ${up(2, seam('24 128 34 120|9 192 8 206|24 194 24 212|38 188 41 204', RIFT, 1.8))}${stripped ? '' : mitt(58, 104, 8)}`;
};

const armFront = (tier: number) => `${mass('130 90 148 92 160 110 164 126 174 134 166 152 148 148 142 122', EDGE)}${plate('142 116 158 112 168 134 158 146 146 142', NIGHT, 4)}
  ${plate('126 96 134 78 152 70 150 84 162 92 160 108 142 116', VIOLET, 5)}
  ${tier >= 1 ? plate('122 96 128 78 142 68 150 78 166 74 163 84 176 92 170 106 152 94 134 100', NIGHT, 5) : ''}`;

type Disc = readonly [x: number, y: number, r: number];
/** One saw, two for Pair, one enormous one for Guillotine. The first throws from the muzzle. */
const moons = (rebuild: Choice): readonly Disc[] => (rebuild === 1 ? [[174.5, 43, 23.5], [167, 90, 23.5]] : rebuild === 2 ? [[158.5, 59, 39.5]] : [[169.5, 48, 28.5]]);

/** A toothed moon: the black sun sits off its middle, so the steel around it is a crescent. */
const moon = ([x, y, r]: Disc) => {
  const cx = x + r * 0.17, cy = y + r * 0.17, hole = r * 0.45;
  return `${teeth(x, y, r, 9, 0.35)}${eclipse(cx, cy, hole, r * 0.1)}`;
};
/** His other hand grew around the axle and will not let go. */
const moonsaw = (tier: number, rebuild: Choice) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : ''), discs = moons(rebuild), [hx, hy, hr] = discs[discs.length - 1]!;
  const ax = hx + hr * 0.17, ay = hy + hr * 0.17, grip = hr * 0.42;
  const prong = (side: 1 | -1, w: number, c: Ramp) => blade(171 + side * 12, 112, ax + side * (grip - 1), ay + 1, side * (hr * 0.3 + 4), w, c, 6);
  return `${plate(`${ax - 6} ${ay} ${ax + 6} ${ay} 179 112 163 112`, NIGHT, 3)}${discs.map(moon).reverse().join('')}
  ${rebuild === 1 ? plate('174 46 180 46 173 92 167 92', NIGHT, 2) + line('177 50 170.500 88', RIFT.main) + disc(177.3, 45.8, 4.5, RIFT.main, INK, 2) : ''}
  ${rebuild === 1 ? '' : prong(-1, 4, NIGHT) + prong(1, 4, NIGHT)}${disc(ax, ay, grip * 0.42, RIFT.main, INK, 2)}${disc(ax, ay, grip * 0.18, RIFT.core)}
  ${up(3, both((m) => plate(m('156 114 148 106 145 92 153 99 162 108'), VIOLET, 3), 171))}
  ${plate('155 106 187 106 193 120 187 144 171 162 155 144 149 120', NIGHT, 6)}${plate('160 110 182 110 186 120 179 131 163 131 156 120', tier >= 4 ? DAWN : VIOLET, 4)}
  ${up(1, plate('157 101 185 101 187 109 155 109', tier >= 4 ? DAWN : BONE, 3))}${up(2, flats('156 134 164 137 166 150 159 143|186 134 178 137 176 150 183 143', RIFT.main))}
  ${tier >= 4 ? prism(171, 121, 7, RIFT) : eclipse(171, 120, 5, 2)}`;
};

/** Where the second weapon is bolted on. Until then there is only the plate. */
const back = (tier: number) => `${mass('26 72 44 70 60 92 34 100', EDGE)}${plate('22 71 43 70 47 82 26 86', tier ? BONE : NIGHT, 3)}${bolts('28 77 40 76', INK)}`;

const scythe = (x0: number, y0: number, x1: number, y1: number, bend: number, w: number, c: Ramp = NIGHT) => blade(x0, y0, x1, y1, bend, w, c, w * 0.6) + edgeLight(x0, y0, x1, y1, bend, w, RIFT, 3, w * 0.6);
/** The same scythe on both sides. */
const pair = (x0: number, y0: number, x1: number, y1: number, bend: number, w: number, c?: Ramp) => scythe(x0, y0, x1, y1, bend, w, c) + scythe(200 - x0, y0, 200 - x1, y1, -bend, w, c);
/** Folded down like the tails of a coat, one more pair at each look. At the end they open. */
const TAILS = [pair(84, 152, 16, 212, 6, 7, VIOLET), pair(82, 148, 5, 190, 9, 9, VIOLET), pair(84, 152, 18, 224, 8, 9), pair(84, 70, 52, 5, 8, 7)];
const wings = (tier: number) => {
  if (tier < 4) return TAILS.slice(tier ? 1 : 0, tier ? tier + 1 : 1).reverse().join('');
  return both((m) => line(m('96 100 68 26|90 104 12 62|90 112 4 108|90 118 8 150|92 126 34 180'), NIGHT.hi, 4)) + pair(68, 26, 64, -42, 17, 9) + pair(12, 62, -36, -8, 17, 10, VIOLET) + pair(4, 108, -42, 62, 15, 10) + pair(8, 150, -42, 136, 15, 10, VIOLET) + pair(34, 180, -30, 212, 14, 10);
};
/** At the end he no longer stands. He hangs over a hole in the ground. */
const hover = (id: string) => `${aura(`${id}-rift`, 100, 214, 80, 25, RIFT.main, 0.6)}<ellipse cx="100" cy="222" rx="44" ry="9" fill="${VOID}" stroke="${RIFT.main}" stroke-width="5"/><ellipse cx="100" cy="222" rx="44" ry="9" fill="none" stroke="${RIFT.core}" stroke-width="1.500"/>
  ${plate('91 194 109 194 106 210 100 225 94 210', NIGHT, 4)}${plate('86 172 114 172 111 194 100 203 89 194', NIGHT, 5)}${plate('82 142 118 142 117 172 100 183 83 172', NIGHT, 5)}
  ${seam('90 176 100 182 110 176|93 197 100 202 107 197', RIFT)}${both((m) => plate(m('84 144 68 152 60 170 66 188 74 170 86 160'), VIOLET, 4))}`;

const FLOAT: Motion = { base: 'float', wings: 'fan', weight: 0.8 }, WALK: Motion = { ...FLOAT, base: 'walk' };

const nix: DrawRobot = (tier, rebuild = 0, stripped = false) => {
  const id = tierId('nix', tier), last = tier === 4, hand = { x: 171, y: 134 };
  return {
    id, name: 'Nix', author: 'claude',
    idea: 'A horned invader with one city-made shoulder and one monstrous claw, holding up a toothed moon.',
    sockets: SOCKETS,
    mounts: {
      left: { part: 'back', x: 32, y: 72, scale: 1, turn: -2 },
      right: { part: 'back', x: 119, y: 59, scale: 0.85, turn: 4 },
      hipLeft: { part: 'body', x: 77, y: 158, scale: 0.68, turn: -28 },
      hipRight: { part: 'body', x: 123, y: 158, scale: 0.68, turn: 28 },
    },
    badge: { part: 'body', x: 100, y: 146, scale: 0.9, turn: 0 },
    motion: last ? FLOAT : WALK,
    parts: [
      { name: 'wings', pivot: { x: 100, y: 112 }, z: -1, svg: wings(tier), ...(last ? { bleed: 45 } : {}) },
      { name: 'back', pivot: { x: 56, y: 96 }, z: 0, svg: back(tier) },
      { name: 'armBack', pivot: { x: 56, y: 98 }, z: 1, svg: armBack(tier, stripped) + (last ? plate('8 152 36 142 48 154 46 162 34 152 8 160', DAWN, 3) : '') },
      { name: 'legs', pivot: { x: 100, y: 152 }, z: 1.5, svg: last ? hover(id) : legs(tier) },
      { name: 'body', pivot: { x: 100, y: 228 }, z: 2, svg: body(tier, stripped) + (last ? both((m) => plate(m('62 92 70 78 86 84 98 98 80 96'), DAWN, 3)) : '') },
      { name: 'head', pivot: { x: 100, y: 88 }, z: 3, svg: head(tier, stripped) + (last ? both((m) => plate(m('70 62 84 54 97 62 100 72 84 64'), DAWN, 3)) + prism(100, 52, 8, GREEN) : '') },
      { name: 'armFront', pivot: { x: 144, y: 98 }, z: 4, svg: armFront(tier) },
      { name: 'prop', pivot: hand, z: 5, svg: moonsaw(tier, rebuild) },
      flare(id, RIFT, 172, 24, 18 + tier * 2, 19, hand),
    ],
  };
};

export default nix;
