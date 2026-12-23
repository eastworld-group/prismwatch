import { bolts, BONE, both, DAWN, disc, flare, flat, flats, INK, line, mass, plate, prism, seam, SOCKETS, tierId, type DrawRobot, type Energy, type Ramp } from '../kit';
import type { Motion } from '../../contracts/art';
import type { Choice } from '../kit';
import { mitt, teeth } from './nix';

const YELLOW: Ramp = { lo: '#a8691c', mid: '#efb02e', hi: '#ffcb52', rim: '#fff0ae' };
const IRON: Ramp = { lo: '#2c3338', mid: '#4e585c', hi: '#6d797a', rim: '#b3c0b8' };
const MINT: Energy = { deep: '#1f6f66', main: '#4fe3c1', core: '#e2fff4' };
const LAMP: Energy = { deep: '#8a6a3a', main: '#ffd98a', core: '#fffbe6' };
const EDGE = '#7e8a86';

/** A round plate: outline, lit crescent and shaded crescent. */
const dome = (x: number, y: number, r: number, c: Ramp) =>
  `${disc(x, y, r, c.lo, INK, 3)}<circle cx="${x - r * 0.1}" cy="${y - r * 0.12}" r="${r * 0.86}" fill="${c.mid}"/><path fill="${c.hi}" d="M${x - r * 0.96} ${y}A${r * 0.96} ${r * 0.96} 0 0 1 ${x + r * 0.5} ${y - r * 0.82}A${r} ${r} 0 0 0 ${x - r * 0.96} ${y}Z"/><path fill="none" stroke="${c.rim}" stroke-width="2.5" d="M${x - r * 0.88} ${y - r * 0.3}A${r * 0.93} ${r * 0.93} 0 0 1 ${x + r * 0.35} ${y - r * 0.86}"/>`;

/** Black and yellow warning stripes along a band. */
const hazard = (x: number, y: number, w: number, h: number) => {
  const stripes = Array.from({ length: Math.floor(w / 14) }, (_, i) => `${x + 5 + i * 14} ${y} ${x + 12 + i * 14} ${y} ${x + 6 + i * 14} ${y + h} ${x - 1 + i * 14 + 0.1} ${y + h}`).join('|');
  return flat(`${x} ${y} ${x + w} ${y} ${x + w} ${y + h} ${x} ${y + h}`, YELLOW.mid) + flats(stripes, INK);
};

/** The body overlaps the tops of the legs. */
const legs = (tier: number) => both((m, left) => `<g transform="translate(${left ? -4 : 4} 0)">${mass(m('60 152 94 152 94 212 50 212'), EDGE)}${plate(m('58 176 90 176 90 200 56 200'), IRON, 4)}
  ${mass(m('14 229 14 218 36 200 84 200 97 214 97 229'), EDGE)}${plate(m('16 228 16 218 38 203 82 203 95 215 95 228'), YELLOW, 6)}${flat(m('38 210 78 210 84 217 30 217'), INK)}${bolts(m('24 223 40 223 72 223 88 223'), INK, 3)}
  ${tier >= 1 ? plate(m('48 172 56 162 88 162 94 174 90 194 54 194'), BONE, 5) + flats(m('60 172 84 172 82 178 62 178|62 182 82 182 80 187 64 187'), BONE.lo) : ''}
  ${tier >= 2 ? seam(m('34 213.500 82 213.500'), MINT) : ''}</g>`);

const body = (tier: number, stripped: boolean) => {
  // The final machine has a waist.
  const up = (from: number, svg: string) => (tier >= from ? svg : ''), r = tier === 4 ? 43 : 50;
  const across = (y: number, k = r) => +Math.sqrt(k * k - (y - 128) ** 2).toFixed(1);
  const band = (top: number, end: number, k: number) => `M${100 - across(top, k)} ${top}H${100 + across(top, k)}A${k} ${k} 0 0 1 ${100 + across(end, k)} ${end}H${100 - across(end, k)}A${k} ${k} 0 0 1 ${100 - across(top, k)} ${top}Z`;
  return `${disc(100, 128, r + 3, INK, EDGE)}${dome(100, 128, r, YELLOW)}
  <path fill="${INK}" d="${band(128, 153, r + 1)}"/><path fill="${IRON.mid}" d="${band(131, 150, r - 2)}"/><path fill="${IRON.hi}" d="${band(131, 135, r - 2)}"/>
  ${tier < 3 ? hazard(66, 136, 70, 10) : hazard(62, 136, 21, 10) + hazard(119, 136, 21, 10)}
  <path fill="${INK}" d="M66 156H134A52 52 0 0 1 116 173H84A52 52 0 0 1 66 156Z"/><path fill="${IRON.hi}" d="M74 160H126L122 164H78ZM82 167H118L114 170H86Z"/>
  ${plate('60 100 74 84 126 84 140 100 128 122 72 122', BONE, 6)}
  ${mass('80 98 120 98 124 106 112 118 88 118 76 106', BONE.lo)}${stripped ? '' : `<path fill="none" stroke="${MINT.main}" stroke-width="4" d="M82 103Q100 121 118 103"/><path fill="none" stroke="${MINT.core}" stroke-width="1.500" d="M83 103Q100 120 117 103"/>`}
  ${bolts('70 96 130 96 76 116 124 116', BONE.lo)}
  ${up(1, both((m) => plate(m('50 86 62 66 82 74 80 92 62 100'), IRON, 5)) + plate('62 150 100 158 138 150 130 172 100 180 70 172', IRON, 5) + hazard(80, 163, 42, 7))}
  ${up(2, `<g fill="none"><path stroke="${MINT.main}" stroke-opacity=".4" stroke-width="7" d="M58 122A46 46 0 0 1 65 98M142 122A46 46 0 0 0 135 98"/><path stroke="${MINT.core}" stroke-width="2" d="M58 122A46 46 0 0 1 65 98M142 122A46 46 0 0 0 135 98"/></g>${seam('60 128.500 140 128.500', MINT)}`)}`;
};

const head = (tier: number, stripped: boolean) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${flat('82 80 120 80 124 98 78 98', INK)}
  ${up(1, tier >= 2 ? '' : plate('91 46 93 26 109 26 111 46', { lo: '#a33a12', mid: '#ff8a2e', hi: '#ffb35c', rim: '#fff0b8' }, 3))}
  ${plate('76 66 126 66 128 82 118 94 84 94 74 82', IRON, 4)}${flat('80 68 122 68 122 82 114 87 88 87 80 82', INK)}
  ${stripped ? '' : `<path fill="${LAMP.main}" d="M84 81A6.500 7.500 0 0 1 97 81ZM105 81A6.500 7.500 0 0 1 118 81Z"/><path fill="${LAMP.core}" d="M87 79A4 4.500 0 0 1 95 79ZM108 79A4 4.500 0 0 1 116 79Z"/>`}
  <path fill="${YELLOW.lo}" stroke="${INK}" stroke-width="3" d="M66 68L74 58Q78 42 101 42Q124 42 128 58L136 68Z"/><path fill="${YELLOW.mid}" d="M76 60Q80 44 101 44Q116 45 121 60Z"/><path fill="${YELLOW.rim}" d="M78 56Q83 44 101 44Q90 47 84 58Z"/><path fill="${YELLOW.hi}" d="M68 67L75 60H127L134 67Z"/><path fill="${YELLOW.rim}" d="M68 67L75 60H127L129 62H78L73 67Z"/>
  ${plate('95 60 96 41 106 41 107 60', BONE, 3)}
  ${up(3, `${disc(101, 47, 10, INK, YELLOW.rim)}${disc(101, 47, 7, LAMP.main)}${disc(100, 46, 3.5, LAMP.core)}`)}`;
};

/** The digger arm. The bucket hangs beside his foot. */
const armBack = (tier: number, stripped: boolean) => `${mass(tier === 4 ? '18 104 42 108 34 138 40 160 18 162 9 134' : '24 104 48 108 40 138 44 160 20 162 12 134', EDGE)}
  ${plate(tier === 4 ? '14 116 36 116 30 142 36 156 20 158 11 136' : '18 116 40 116 34 142 40 156 24 158 14 136', YELLOW, 5)}${tier === 4 ? '' : line('44 114 40 156', IRON.rim, 4) + line('44 114 41 136', INK, 6)}
  ${mass('6 160 48 154 54 172 48 204 20 208 4 190', EDGE)}
  ${plate('6 162 46 156 52 172 46 194 10 194 4 184', IRON, 6)}${flats('6 192 14 192 12 210|19 192 27 192 25 212|32 192 40 192 38 211|43 190 50 184 50 206', BONE.mid)}${flats('6 192 9 192 12 210|19 192 22 192 25 212|32 192 35 192 38 211', BONE.rim)}${hazard(12, 172, 34, 8)}
  ${dome(36, 102, tier >= 1 ? 29 : 25, YELLOW)}
  ${tier >= 1 ? plate('4 102 9 80 32 69 58 72 68 92 38 86 16 96', BONE, 5) + bolts('20 84 46 78', BONE.lo, 4) : ''}
  ${tier >= 2 ? seam('10 184 48 182', MINT) : ''}${stripped ? '' : mitt(32, 109, -6)}`;

const armFront = (tier: number) => `${mass('134 96 156 88 176 108 180 134 168 158 146 154 140 126', EDGE)}${plate('142 122 170 118 178 134 168 154 148 150', IRON, 5)}
  ${dome(152, 100, tier >= 1 ? 27 : 24, YELLOW)}${flats('146 94 152 88 158 94 152 100', INK)}
  ${tier >= 1 ? plate('122 94 130 78 154 70 178 80 187 100 156 86 135 97', BONE, 5) : ''}`;

type Disc = readonly [x: number, y: number, r: number];
/** One saw, two for Pair, one enormous one for Guillotine. The first throws from the muzzle. */
const saws = (rebuild: Choice): readonly Disc[] => (rebuild === 1 ? [[174, 43, 23.5], [165.5, 88, 23]] : rebuild === 2 ? [[158, 59, 39.5]] : [[168.5, 48, 28.5]]);

/** The hub is the one of the blade in flight. */
const saw = ([x, y, r]: Disc) => {
  const k = r * 0.44, slice = (s: number) => `M${x} ${y}L${x + s * k} ${y}A${k} ${k} 0 0 1 ${(x + s * k * 0.27).toFixed(1)} ${(y + s * k * 0.96).toFixed(1)}Z`;
  return `${teeth(x, y, r, 9, 0.35)}${disc(x, y, k, '#4f7da6')}<path fill="#a9d3ea" d="${slice(1)}${slice(-1)}"/>${disc(x, y, k, 'none', '#8fc4e6', 1.6)}${disc(x, y, r * 0.24, INK)}${disc(x, y, r * 0.17, '#5ab8ff')}${disc(x, y, r * 0.09, '#ffffff')}`;
};
/** The guard over the lower half of a saw. */
const guard = ([x, y, r]: Disc, c: Ramp) => {
  const o = r + 1, i = r * 0.62, half = (a: number, b: number) => `M${x - a} ${y}A${a} ${a} 0 0 0 ${x + a} ${y}H${x + b}A${b} ${b} 0 0 1 ${x - b} ${y}Z`;
  return `<g transform="rotate(14 ${x} ${y})"><path fill="${c.mid}" stroke="${INK}" stroke-width="3" d="${half(o, i)}"/><path fill="${c.lo}" d="${half(o, o - 3.5)}"/><path fill="${c.rim}" d="M${x - o} ${y}h${(o - i).toFixed(1)}v2.500h-${(o - i).toFixed(1)}ZM${x + i} ${y}h${(o - i).toFixed(1)}v2.500h-${(o - i).toFixed(1)}Z"/>
  <path fill="none" stroke="${INK}" stroke-width="${((o - i) * 0.5).toFixed(1)}" stroke-dasharray="4 5" d="M${x - r * 0.8} ${y + 6}A${r * 0.8} ${r * 0.8} 0 0 0 ${x + r * 0.8} ${y + 6}"/></g>`;
};
/** A circular saw off a building site, with its motor in his fist. */
const buzzsaw = (tier: number, rebuild: Choice) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : ''), discs = saws(rebuild), low = discs[discs.length - 1]!, [x, y, r] = low, trim = tier >= 4 ? DAWN : BONE;
  return `${plate(`${x - 8} ${y} ${x + 8} ${y} 182 112 156 112`, IRON, 4)}${up(3, both((m) => mass(m('148 116 141 116 141 92 148 92'), IRON.rim, IRON.mid) + flat(m('142.500 94 146.500 94 146.500 100 142.500 100'), MINT.main), 169))}
  ${discs.map(saw).reverse().join('')}${guard(low, tier >= 4 ? DAWN : YELLOW)}
  ${rebuild === 1 ? plate('171 43 177 43 169 88 162 88', IRON, 2) + disc(174, 43, 5, '#5ab8ff', INK, 2.5) + disc(165.5, 88, 5, '#5ab8ff', INK, 2.5) : ''}
  ${plate('147 116 155 108 184 108 192 116 192 146 183 157 155 157 147 146', YELLOW, 6)}${plate('152 104 186 104 188 113 150 113', tier ? trim : IRON, 3)}
  ${flats('154 119 158 119 158 129 154 129|181 119 185 119 185 129 181 129|154 134 158 134 158 144 154 144|181 134 185 134 185 144 181 144', tier >= 2 ? MINT.main : INK)}
  ${disc(169.5, 133, 13, INK, YELLOW.rim)}${tier >= 4 ? prism(169.5, 133, 8, MINT) : disc(169.5, 133, 9, IRON.mid) + flats('168 125 171 125 171 141 168 141|161.500 131.500 177.500 131.500 177.500 134.500 161.500 134.500', IRON.rim) + disc(169.5, 133, 3.5, tier >= 2 ? MINT.main : INK)}
  ${(r > 30 ? up(1, bolts('154 108.500 184 108.500', INK)) : '')}`;
};

/** Where the second weapon is bolted on. Until then there is only the plate. */
const back = (tier: number) => `${mass('22 76 46 74 58 96 30 100', EDGE)}${plate('18 68 46 66 50 80 20 82', tier ? BONE : IRON, 3)}${bolts('25 75 42 73', INK)}`;

// A gear turns behind him. It grows at every look, and at the end it is the ring of a crane, wider than the frame.
const HUB = { x: 100, y: 94 };
const ring = (r: number, stroke: string, w: number, d = 0) => `<circle cx="${HUB.x - d}" cy="${HUB.y - d}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${w}"/>`;
const turned = (count: number, d: string, fill: string, ink = 3) => `<g fill="${fill}"${ink ? ` stroke="${INK}" stroke-width="${ink}" stroke-linejoin="round"` : ''}>${Array.from({ length: count }, (_, i) => `<path transform="rotate(${+((i * 360) / count).toFixed(2)} ${HUB.x} ${HUB.y})" d="${d}"/>`).join('')}</g>`;
const GEAR = [50, 56, 64, 76] as const;
const wings = (tier: number) => {
  const { x, y } = HUB, r = GEAR[tier];
  if (r) return `${turned(tier < 3 ? 12 : 16, `M${x - 7} ${y - r}l3 -9h8l3 9Z`, YELLOW.hi)}${ring(r - 2, INK, 11)}${ring(r - 2, tier < 2 ? IRON.mid : YELLOW.lo, 7)}${ring(r - 1.5, tier < 2 ? IRON.hi : YELLOW.mid, 4, 0.8)}${tier > 1 ? ring(r - 8.5, MINT.main, 2.5) : ''}`;
  return `${turned(20, `M${x - 17} ${y - 119}L${x + 9} ${y - 136}L${x + 11} ${y - 119}Z`, DAWN.mid)}${turned(20, `M${x + 9} ${y - 133}L${x + 10} ${y - 119}h-9Z`, DAWN.lo, 0)}
  ${ring(115, INK, 18)}${ring(115, YELLOW.lo, 13)}${ring(116, YELLOW.mid, 9, 0.8)}${ring(120.5, DAWN.rim, 1.5, 0.6)}${ring(107, MINT.main, 3.5)}${ring(107, MINT.core, 1.2)}
  ${turned(5, `M${x - 15} ${y - 123}h30l-4 17h-22Z`, DAWN.mid)}${turned(5, `M${x} ${y - 121}l5 6l-5 7l-5 -7Z`, MINT.main, 0)}`;
};

const MOTION: Motion = { base: 'stand', wings: 'spin', weight: 1.7 };

const bram: DrawRobot = (tier, rebuild = 0, stripped = false) => {
  const id = tierId('bram', tier), last = tier === 4, hand = { x: 169, y: 138 };
  return {
    id, name: 'Bram', author: 'claude',
    idea: 'A huge round boiler of a builder in a hard hat, a digger bucket hanging from one arm and a circular saw in the other hand.',
    sockets: SOCKETS,
    mounts: {
      left: { part: 'back', x: 32, y: 72, scale: 1, turn: -2 },
      right: { part: 'back', x: 121, y: 61, scale: 0.85, turn: 4 },
      hipLeft: { part: 'legs', x: 47, y: 194, scale: 0.68, turn: -26 },
      hipRight: { part: 'legs', x: 153, y: 197, scale: 0.68, turn: 26 },
    },
    badge: { part: 'body', x: 100, y: 141, scale: 1, turn: 0 },
    motion: MOTION,
    parts: [
      { name: 'wings', pivot: HUB, z: -1, svg: wings(tier), ...(last ? { bleed: 45 } : {}) },
      { name: 'back', pivot: { x: 48, y: 90 }, z: 0, svg: back(tier) },
      { name: 'armBack', pivot: { x: 36, y: 102 }, z: 1, svg: armBack(tier, stripped) },
      { name: 'legs', pivot: { x: 100, y: 162 }, z: 1.5, svg: legs(tier) },
      { name: 'body', pivot: { x: 100, y: 228 }, z: 2, svg: body(tier, stripped) },
      { name: 'head', pivot: { x: 101, y: 92 }, z: 3, svg: head(tier, stripped) + (last ? plate('62 70 74 60 128 60 140 70 134 74 124 68 78 68 68 74', DAWN, 3) + prism(101, 46, 9, LAMP) : '') },
      { name: 'armFront', pivot: { x: 152, y: 100 }, z: 4, svg: armFront(tier) },
      { name: 'prop', pivot: hand, z: 5, svg: buzzsaw(tier, rebuild) },
      flare(id, MINT, 173, 24, 20 + Math.min(tier, 3) * 2, 19, hand),
    ],
  };
};

export default bram;
