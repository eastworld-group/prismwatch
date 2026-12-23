import { aura, blade, bolts, BONE, both, DAWN, disc, flare, flat, flats, INK, line, mass, plate, prism, seam, SOCKETS, tierId, type DrawRobot, type Energy, type Ramp } from '../kit';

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

const legs = (tier: number) => both((m) => `${mass(m('54 158 94 158 94 212 50 212'), EDGE)}${plate(m('58 176 90 176 90 200 56 200'), IRON, 4)}
  ${mass(m('14 229 14 218 36 200 84 200 97 214 97 229'), EDGE)}${plate(m('16 228 16 218 38 203 82 203 95 215 95 228'), YELLOW, 6)}${flat(m('38 210 78 210 84 217 30 217'), INK)}${bolts(m('24 223 40 223 72 223 88 223'), INK, 3)}
  ${tier >= 1 ? plate(m('48 172 56 162 88 162 94 174 90 194 54 194'), BONE, 5) + flats(m('60 172 84 172 82 178 62 178|62 182 82 182 80 187 64 187'), BONE.lo) : ''}
  ${tier >= 2 ? seam(m('34 213.500 82 213.500'), MINT) : ''}`);

const body = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${tier === 4 ? '' : legs(tier)}
  ${disc(100, 128, 53, INK, EDGE)}${dome(100, 128, 50, YELLOW)}
  <path fill="${INK}" d="M49 128H151A51 51 0 0 1 144 153H56A51 51 0 0 1 49 128Z"/><path fill="${IRON.mid}" d="M52 131H148A48 48 0 0 1 142 150H58A48 48 0 0 1 52 131Z"/><path fill="${IRON.hi}" d="M52 131H148L148 135H52Z"/>
  ${hazard(66, 136, 70, 10)}
  <path fill="${INK}" d="M66 156H134A52 52 0 0 1 116 173H84A52 52 0 0 1 66 156Z"/><path fill="${IRON.hi}" d="M74 160H126L122 164H78ZM82 167H118L114 170H86Z"/>
  ${plate('60 100 74 84 126 84 140 100 128 122 72 122', BONE, 6)}
  ${mass('80 98 120 98 124 106 112 118 88 118 76 106', BONE.lo)}<path fill="none" stroke="${MINT.main}" stroke-width="4" d="M82 103Q100 121 118 103"/><path fill="none" stroke="${MINT.core}" stroke-width="1.500" d="M83 103Q100 120 117 103"/>
  ${bolts('70 96 130 96 76 116 124 116', BONE.lo)}
  ${up(1, both((m) => plate(m('50 86 62 66 82 74 80 92 62 100'), IRON, 5)) + plate('62 150 100 158 138 150 130 172 100 180 70 172', IRON, 5) + hazard(80, 163, 42, 7))}
  ${up(2, `<g fill="none"><path stroke="${MINT.main}" stroke-opacity=".4" stroke-width="7" d="M56 122A46 46 0 0 1 64 98M144 122A46 46 0 0 0 136 98"/><path stroke="${MINT.core}" stroke-width="2" d="M56 122A46 46 0 0 1 64 98M144 122A46 46 0 0 0 136 98"/></g>${seam('60 128.500 140 128.500', MINT)}`)}`;
};

/** The great gear that turns behind his hat. */
const cog = () => {
  const x = 101, y = 55, r = 36;
  const teeth = [-90, -60, -30, 0, 30, 60, 90].map((a) => `<path transform="rotate(${a} ${x} ${y})" d="M${x - 9} ${y - r}L${x - 5} ${y - r - 11}H${x + 5}L${x + 9} ${y - r}Z"/>`).join('');
  const ring = (radius: number, stroke: string, width: number, dx = 0) => `<circle cx="${x - dx}" cy="${y - dx}" r="${radius}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
  return `<g fill="${YELLOW.hi}" stroke="${INK}" stroke-width="3">${teeth}</g>${disc(x, y, r + 2, INK)}${ring(r - 5, YELLOW.lo, 13)}${ring(r - 4.5, YELLOW.mid, 10, 0.8)}${ring(r + 0.3, YELLOW.rim, 1.500, 0.6)}${ring(r - 12, MINT.main, 3)}`;
};

/** Folding legs that brace him against the ground. */
const outriggers = both((m) => mass(m('62 150 74 140 24 196 12 190'), EDGE) + line(m('40 158 12 208'), IRON.rim, 5) + plate(m('58 132 74 146 20 204 6 192'), YELLOW, 5) + line(m('48 154 22 182'), INK, 4) + plate(m('3 229 5 214 24 214 28 229'), IRON, 4) + mass(m('10 200 18 200 18 216 10 216'), IRON.rim));

const head = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${tier === 3 ? cog() : ''}${flat('82 80 120 80 124 98 78 98', INK)}
  ${up(1, tier >= 3 ? '' : plate('91 46 93 26 109 26 111 46', { lo: '#a33a12', mid: '#ff8a2e', hi: '#ffb35c', rim: '#fff0b8' }, 3))}
  ${plate('76 66 126 66 128 82 118 94 84 94 74 82', IRON, 4)}${flat('80 68 122 68 122 82 114 87 88 87 80 82', INK)}
  <path fill="${LAMP.main}" d="M84 81A6.500 7.500 0 0 1 97 81ZM105 81A6.500 7.500 0 0 1 118 81Z"/><path fill="${LAMP.core}" d="M87 79A4 4.500 0 0 1 95 79ZM108 79A4 4.500 0 0 1 116 79Z"/>
  <path fill="${YELLOW.lo}" stroke="${INK}" stroke-width="3" d="M66 68L74 58Q78 42 101 42Q124 42 128 58L136 68Z"/><path fill="${YELLOW.mid}" d="M76 60Q80 44 101 44Q116 45 121 60Z"/><path fill="${YELLOW.rim}" d="M78 56Q83 44 101 44Q90 47 84 58Z"/><path fill="${YELLOW.hi}" d="M68 67L75 60H127L134 67Z"/><path fill="${YELLOW.rim}" d="M68 67L75 60H127L129 62H78L73 67Z"/>
  ${plate('95 60 96 41 106 41 107 60', BONE, 3)}
  ${up(3, `${disc(101, 47, 10, INK, YELLOW.rim)}${disc(101, 47, 7, LAMP.main)}${disc(100, 46, 3.5, LAMP.core)}`)}`;
};

/** The digger arm. The bucket hangs beside his foot. */
const armBack = (tier: number) => `${mass('24 104 48 108 40 138 44 160 20 162 12 134', EDGE)}
  ${plate('18 116 40 116 34 142 40 156 24 158 14 136', YELLOW, 5)}${line('44 114 40 156', IRON.rim, 4)}${line('44 114 41 136', INK, 6)}
  ${tier === 4 ? wall(2, 118) : `${mass('6 160 48 154 54 172 48 204 20 208 4 190', EDGE)}
  ${plate('6 162 46 156 52 172 46 194 10 194 4 184', IRON, 6)}${flats('6 192 14 192 12 210|19 192 27 192 25 212|32 192 40 192 38 211|43 190 50 184 50 206', BONE.mid)}${flats('6 192 9 192 12 210|19 192 22 192 25 212|32 192 35 192 38 211', BONE.rim)}${hazard(12, 172, 34, 8)}`}
  ${dome(36, 102, tier >= 1 ? 29 : 25, YELLOW)}${flats('24 96 32 88 40 96 32 104', INK)}${tier === 2 || tier === 3 ? flats('27 96 32 91 37 96 32 101', MINT.main) : ''}
  ${tier >= 1 ? plate('2 100 8 70 32 56 60 64 70 90 38 80 16 92', BONE, 5) + bolts('20 76 42 68', BONE.lo, 4) : ''}
  ${tier === 2 || tier === 3 ? seam('10 184 48 182', MINT) : ''}`;

const armFront = (tier: number) => `${mass('134 96 156 88 176 108 180 134 168 158 146 154 140 126', EDGE)}${plate('142 122 170 118 178 134 168 154 148 150', IRON, 5)}
  ${dome(152, 100, tier >= 1 ? 27 : 24, YELLOW)}${flats('146 94 152 88 158 94 152 100', INK)}
  ${tier >= 1 ? plate('120 90 130 64 154 56 180 68 188 98 156 80 134 94', BONE, 5) : ''}`;

const sideRam = (l: number, r: number, top: number, end: number) => mass(`${l} ${top} ${r} ${top} ${r} ${end} ${l} ${end}`, IRON.rim, IRON.lo)
  + flat(`${l + 2} ${top + 2} ${r - 2} ${top + 2} ${r - 2} ${top + 14} ${l + 2} ${top + 14}`, MINT.main) + flat(`${l + 2} ${top + 2} ${r - 2} ${top + 2} ${r - 2} ${top + 6} ${l + 2} ${top + 6}`, MINT.core) + plate(`${l - 1} ${top + 24} ${r + 1} ${top + 24} ${r + 1} ${top + 36} ${l - 1} ${top + 36}`, BONE, 3);
/** A pile driver: a square ram inside a heavy collar. */
const ram = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `<g transform="rotate(3 168 138)">${up(2, sideRam(137, 153, 42, 112) + sideRam(184, 194, 62, 112))}
  ${mass('152 26 186 26 186 74 152 74', IRON.rim)}${flat('155 28 183 28 183 40 155 40', MINT.main)}${flat('155 28 183 28 183 32 155 32', MINT.core)}${plate('150 17 159 17 159 48 150 48', BONE, 3)}${plate('179 17 188 17 188 48 179 48', BONE, 3)}${plate('152 46 186 46 186 58 152 58', IRON, 4)}
  ${flats('160 60 166 60 166 96 160 96|172 60 178 60 178 96 172 96', MINT.main)}
  ${plate('146 66 192 66 192 82 146 82', YELLOW, 4)}${flats('152 68 159 68 154 80 147 80|166 68 173 68 168 80 161 80|180 68 187 68 182 80 175 80', INK)}
  ${plate('144 100 154 92 184 92 194 100 194 146 184 158 154 158 144 146', YELLOW, 6)}${flat('152 106 186 106 186 118 152 118', INK)}${flats('155 109 163 109 163 115 155 115|166 109 173 109 173 115 166 115|176 109 183 109 183 115 176 115', tier >= 2 ? MINT.main : IRON.hi)}
  ${disc(169, 138, 12, INK, YELLOW.rim)}${disc(169, 138, 7, IRON.hi)}</g>`;
};

/** Three fat mortar tubes. Round shells sit in the mouths. */
const mortar = (x: number, y: number, turn: number, r: number, end: number, tip = '#6fe08a') => `<g transform="translate(${x} ${y}) rotate(${turn})">${disc(0, r - 2, r - 2, tip, INK)}<path fill="#d8ffe0" d="M${4 - r} ${r - 2}A${r - 4} ${r - 4} 0 0 1 0 2V${r - 2}Z"/>
  ${mass(`${-r} ${r} ${r} ${r} ${r} ${end} ${-r} ${end}`, EDGE)}${plate(`${-r} 18 ${r} 18 ${r} ${end} ${-r} ${end}`, IRON, 4)}${plate(`${-r - 2} ${r} ${r + 2} ${r} ${r + 2} 20 ${-r - 2} 20`, YELLOW, 3)}</g>`;

const chimneys = [71, 131].map((x) => mass(`${x - 7} 18 ${x + 7} 18 ${x + 9} 96 ${x - 9} 96`, EDGE) + plate(`${x - 7} 24 ${x + 7} 24 ${x + 8} 94 ${x - 8} 94`, IRON, 4)
  + flat(`${x - 6} 18 ${x - 7} 9 ${x - 3} 12 ${x + 1} 1.500 ${x + 4} 10 ${x + 7} 7 ${x + 6} 18`, MINT.main) + flat(`${x - 3} 18 ${x} 8 ${x + 3} 18`, MINT.core) + plate(`${x - 10} 16 ${x + 10} 16 ${x + 9} 26 ${x - 9} 26`, YELLOW, 3) + flat(`${x - 8} 38 ${x + 8} 38 ${x + 8} 44 ${x - 8} 44`, YELLOW.mid)).join('');

const back = (tier: number) => `${tier === 3 ? outriggers : ''}
  ${tier === 2 || tier === 3 ? chimneys + mortar(11, 48, -12, 8.5, 60, '#4fe3c1') : ''}
  ${mortar(14, 24, -9, 9, 74)}${mortar(49, 17, 5, 9, 76)}${mortar(30, 9, -2, 10, 84)}
  ${plate('12 64 60 56 66 72 64 88 24 94 12 82', YELLOW, 5)}${flats('20 68 28 66.500 24 86 18 84|36 65 44 63.500 40 86 32 87|52 62 58 61 57 82 48 84', INK)}`;

// The final machine: a breakwater. A turbine turns behind him, and both arms of the sea wall close in front.
const HUB = { x: 100, y: 88 };
const turbine = (id: string) => {
  const { x, y } = HUB, on = (r: number, deg: number): [number, number] => [x + r * Math.sin((deg * Math.PI) / 180), y - r * Math.cos((deg * Math.PI) / 180)];
  const ring = (r: number, stroke: string, w: number, d = 0) => `<circle cx="${x - d}" cy="${y - d}" r="${r}" stroke="${stroke}" stroke-width="${w}"/>`;
  const vanes = [-76, -34, 8, 50, 92].map((a) => blade(...on(76, a), ...on(34, a + 34), 8, 5.5, YELLOW, 10)).join('');
  const teeth = [-105, -75, -45, -15, 15, 45, 75, 105].map((a) => plate([on(80, a - 5), on(87, a - 3.5), on(87, a + 3.5), on(80, a + 5)].flat().map((v) => v.toFixed(1)).join(' '), DAWN, 2)).join('');
  return `${aura(`${id}-sky`, x, y, 98, 86, MINT.main, 0.45)}${vanes}${teeth}<g fill="none">${ring(77, INK, 15)}${ring(77, DAWN.lo, 10)}${ring(77.5, DAWN.mid, 7, 0.8)}${ring(80, DAWN.rim, 1.500, 0.8)}${ring(70, MINT.main, 3)}</g>`;
};
/** A slab of the sea wall, with light behind its slots. */
const wall = (x: number, y: number) => `<g transform="translate(${x} ${y})">${plate('0 12 10 0 48 0 58 12 57 68 29 97 1 68', DAWN, 4)}${plate('6 16 14 7 44 7 52 16 51 65 29 87 7 65', IRON, 5)}
  ${plate('10 20 48 20 48 34 10 34', YELLOW, 3)}${flats('14 22 20 22 15 32 12 32|26 22 32 22 27 32 21 32|38 22 44 22 39 32 33 32', INK)}${flats('14 42 26 42 26 48 14 48|32 42 44 42 44 48 32 48|14 54 26 54 26 60 14 60|32 54 44 54 44 60 32 60', MINT.main)}${flats('14 42 26 42 26 44 14 44|32 42 44 42 44 44 32 44|14 54 26 54 26 56 14 56|32 54 44 54 44 56 32 56', MINT.core)}${flats('24 66 34 66 34 74 29 79 24 74', MINT.main)}</g>`;
const caisson = both((m) => `${mass(m('56 160 94 160 92 206 52 206'), EDGE)}${plate(m('56 176 90 176 90 196 54 196'), IRON, 4)}${plate(m('48 170 58 160 88 160 94 172 88 188 54 188'), BONE, 5)}
  ${plate(m('44 229 48 204 58 194 86 194 96 206 97 229'), YELLOW, 6)}${plate(m('40 230 44 214 70 208 98 214 98 230 70 222'), DAWN, 4)}${flats(m('58 199 84 199 86 204 56 204'), MINT.main)}`);
/** Light on the water he stands in, thrown up where it breaks on his feet. */
const sea = (id: string) => aura(`${id}-sea`, 100, 218, 99, 21, MINT.main, 0.75) + both((m) => line(m('4 230 22 224 40 230 46 226|10 222 26 217 38 222'), MINT.main, 3) + line(m('4 230 22 224 40 230 46 226'), MINT.core, 1.2));

const bram: DrawRobot = (tier) => {
  const id = tierId('bram', tier), last = tier === 4, hand = { x: 169, y: 138 };
  return {
    id, name: 'Bram', author: 'claude',
    idea: 'A huge round boiler of a builder in a hard hat, a digger bucket hanging from one arm and a pile driver on the other.',
    sockets: SOCKETS,
    parts: [
      { name: 'back', pivot: { x: 48, y: 90 }, z: 0, svg: (last ? turbine(id) : '') + back(tier) },
      { name: 'armBack', pivot: { x: 36, y: 102 }, z: 1, svg: armBack(tier) },
      { name: 'body', pivot: { x: 100, y: 228 }, z: 2, svg: last ? sea(id) + caisson + body(tier) + wall(140, 118) + prism(100, 168, 9, MINT) : body(tier) },
      { name: 'head', pivot: { x: 101, y: 92 }, z: 3, svg: head(tier) + (last ? plate('62 70 74 60 128 60 140 70 134 74 124 68 78 68 68 74', DAWN, 3) + prism(101, 46, 9, LAMP) : '') },
      { name: 'armFront', pivot: { x: 152, y: 100 }, z: 4, svg: armFront(tier) },
      { name: 'prop', pivot: hand, z: 5, svg: ram(tier) + (last ? `<g transform="rotate(3 168 138)">${plate('144 62 193 62 193 80 169 90 144 80', DAWN, 5)}${plate('143 124 169 134 194 124 194 148 184 162 154 162 142 148', DAWN, 5)}${prism(169, 144, 9, MINT)}</g>` : '') },
      flare(id, MINT, 174, 26, 20 + Math.min(tier, 3) * 2, 19, hand),
    ],
  };
};

export default bram;
