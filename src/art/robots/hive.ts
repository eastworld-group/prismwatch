import { aura, blade, bolts, BONE, both, DAWN, flare, flat, flats, frame, INK, line, mass, mirror, nums, plate, prism, seam, SOCKETS, tierId, type DrawRobot, type Energy, type Ramp } from '../kit';

const SHELL: Ramp = { lo: '#2a4a35', mid: '#4a7a4c', hi: '#6a9f5b', rim: '#c5ec94' };
const DARK: Ramp = { lo: '#24413b', mid: '#40645a', hi: '#5c8876', rim: '#acd9b4' };
const LIME: Energy = { deep: '#4a7a1c', main: '#a5ee3e', core: '#f6ffd0' };
/** The skin of a stinger. */
const STING: Ramp = { lo: '#4f8a1c', mid: '#90d934', hi: '#bdf462', rim: '#f6ffd0' };
const EDGE = '#5f8a74';

/** A cell of the comb, point up. */
const hex = (x: number, y: number, r: number) => [[0, -1], [0.866, -0.5], [0.866, 0.5], [0, 1], [-0.866, 0.5], [-0.866, -0.5]].map(([a, b]) => `${x + a! * r} ${y + b! * r}`).join(' ');

/** A drone in flight, wings out. */
const flyer = (x: number, y: number, s: number, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${plate('-3 -2 -15 -9 -17 -2 -4 5', SHELL, 3)}${plate('3 -2 15 -9 17 -2 4 5', SHELL, 3)}${plate('0 -11 6 -2 5 7 0 11 -5 7 -6 -2', BONE, 3)}${flat('0 -5 3 1 0 5 -3 1', LIME.main)}</g>`;

const legs = (tier: number) => both((m) => `
  ${mass(m('86 142 60 132 34 126 20 140 12 186 9 229 17 229 26 188 36 150 62 154 90 164'), EDGE)}
  ${plate(m('84 144 62 132 36 126 28 138 38 150 62 154 86 162'), DARK, 4)}${plate(m('30 130 20 142 13 184 10 228 24 188 38 152'), DARK, 4)}
  ${plate(m('28 124 42 118 62 126 56 142 34 144'), BONE, 4)}
  ${mass(m('90 152 68 154 54 170 50 200 42 229 51 229 64 200 70 178 94 170'), EDGE)}
  ${plate(m('56 168 68 154 90 154 92 168 70 178 62 200 44 228 51 200'), DARK, 4)}${plate(m('54 168 66 152 80 158 72 178 58 182'), SHELL, 4)}
  ${tier >= 1 ? plate(m('14 170 6 148 22 124 46 108 66 124 44 130 32 146 26 176'), SHELL, 5) + plate(m('46 186 48 162 66 146 84 154 70 168 62 192'), BONE, 5) + flats(m('26 140 36 128 40 130 30 144|20 160 24 148 28 150 25 164'), tier >= 2 ? LIME.main : LIME.deep) : ''}
  ${tier >= 2 ? seam(m('19 184 15 212|58 194 50 214'), LIME) : ''}`);

/** Rusty's oven mitt. She kept it. */
const mitt = `<g transform="translate(77 170) rotate(10) scale(.5) translate(-54 -190)">${line('54 166 54 186', INK, 8)}${line('54 166 54 186', '#d8cfb4', 4)}${mass('62 193 71 188 76 195 70 206 62 206', INK, '#7a2c33')}${mass('41 190 65 188 68 203 62 219 46 220 38 208', INK, '#b5443f')}${flat('41 190 50 189 47 218 38 208', '#d4654f')}${flat('41 183 66 181 67 191 41 193', BONE.rim)}${flat('53 195 55.500 201 62 202 57 206 59 213 53 209 47 213 49 206 44 202 50.500 201', BONE.rim)}</g>`;
const body = (tier: number, stripped: boolean) => {
  const up = (from: number, svg: string) => (tier >= from && tier < 4 ? svg : '');
  return `${tier === 4 ? brood : `${plate('84 150 116 150 120 168 112 190 100 208 88 190 80 168', DARK, 5)}${flats('84 162 116 162 117 168 83 168|85 175 115 175 113 181 87 181|91 188 109 188 106 193 94 193', LIME.main)}${flats('84 162 98 162 98 168 83 168|85 175 98 175 98 181 87 181', LIME.core)}`}
  ${mass('76 90 100 80 124 90 130 120 118 152 82 152 70 120', EDGE)}
  ${plate('74 118 84 116 98 130 98 150 84 150', DARK, 4)}${plate('126 118 116 116 102 130 102 150 116 150', DARK, 4)}
  ${plate('70 92 100 80 130 92 128 112 100 128 72 112', SHELL, 6)}
  ${stripped ? '' : `${flat(hex(100, 106, 17), INK)}${flat(hex(100, 106, 14), LIME.deep)}${flat(hex(100, 106, 10), LIME.main)}${flat(hex(99, 105, 5.5), LIME.core)}`}
  ${up(1, both((m) => plate(m('62 90 78 72 90 84 86 100 72 104'), BONE, 4) + plate(m('72 122 88 134 90 158 78 156 68 140'), BONE, 4)))}
  ${up(2, both((m) => seam(m('78 100 84 108|80 126 92 138 93 148'), LIME)))}${stripped ? '' : mitt}`;
};

const head = (tier: number, stripped: boolean) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  const feelers = tier >= 3
    ? both((m) => plate(m('95 48 82 36 76 18 88 28 98 42'), BONE, 3))
    : both((m) => line(m('94 46 86 26 76 16'), INK, 6) + line(m('94 46 86 26 76 16'), EDGE, 3) + (tier === 2 ? plate(m('94 48 80 36 72 10 88 26 97 42'), BONE, 3) + line(m('77 19 85 32 92 41'), LIME.main, 2.500) : ''));
  return `${tier === 3 ? line('78 66 75 40 86 20 100 11 114 20 125 40 122 66', INK, 9) + line('78 66 75 40 86 20 100 11 114 20 125 40 122 66', BONE.mid, 5) + [[75, 42], [100, 12], [125, 42]].map(([x = 0, y = 0]) => plate(hex(x, y, 8), SHELL, 2.5) + flat(hex(x, y, 4), LIME.main)).join('') : ''}${flat('90 74 110 74 114 94 86 94', INK)}${feelers}
  ${plate('100 38 116 50 122 70 112 88 100 96 88 88 78 70 84 50', SHELL, 6)}
  ${flat('100 52 112 62 113 74 106 85 100 90 94 85 87 74 88 62', INK)}
  ${stripped ? '' : `${flats('90 66 95 64 97 80 93 80|110 66 105 64 103 80 107 80', LIME.main)}${flats('91.500 67 94 66 95.500 78 93.500 78|108.500 67 106 66 104.500 78 106.500 78', LIME.core)}`}
  ${flat('100 40 104 44 100 58 96 44', BONE.mid)}
  ${up(1, plate('100 32 108 44 104 56 100 62 96 56 92 44', BONE, 3) + both((m) => plate(m('78 60 84 74 92 90 80 84 72 70'), BONE, 3)))}
  ${up(3, flat('100 34 105 46 100 57 95 46', LIME.main) + flat('100 36 102 46 100 54 98 46', LIME.core))}`;
};

const armBack = (tier: number) => `${mass('58 92 72 96 62 116 40 124 24 122 22 112 42 108', EDGE)}${plate('62 98 70 102 60 116 40 122 26 120 28 113 46 110', DARK, 3)}
  ${plate('48 92 62 80 76 90 74 106 58 112', SHELL, 5)}
  ${flyer(21, 103, 1.12, -8)}
  ${tier >= 1 ? plate('36 100 42 82 58 70 78 78 80 90 60 88 50 102', BONE, 4) + flats('50 84 58 79 58 84 52 90', LIME.deep) : ''}`;

const armFront = (tier: number) => `${mass('128 92 144 92 156 112 160 126 174 134 166 150 146 146 140 122', EDGE)}${plate('138 116 154 112 166 134 158 146 146 142', DARK, 4)}
  ${plate('124 90 138 80 154 92 156 110 140 114 126 106', SHELL, 5)}
  ${tier >= 1 ? plate('120 90 124 76 144 68 162 80 166 100 146 88 130 96', BONE, 4) : ''}`;

/** One fat stinger, tip up. */
const sting = (x: number, y: number, w: number, h: number, turn = 0) => {
  const at = (list: string) => nums(list).map((v, i) => (i % 2 ? y + v * h : x + v * w).toFixed(1)).join(' ');
  return `<g transform="rotate(${turn} ${x} ${y + h})">${plate(at('0 0 0.45 0.26 1 0.6 0.7 1 -0.7 1 -1 0.6 -0.45 0.26'), STING, 4)}${flat(at('0 0.02 0.42 0.27 0 0.34 -0.42 0.27'), BONE.rim)}${flat(at('-0.92 0.66 0 0.74 0.92 0.66 0.8 0.8 0 0.88 -0.8 0.8'), INK)}</g>`;
};
const CUP = '138 62 151 72 165 65 179 72 192 62 189 84 178 95 152 95 141 84';
/** As bought: three fat ones in an open flower. */
const brace = (tier: number) => `${sting(153, 27, 10, 58, -11)}${sting(177, 27, 10, 58, 11)}${sting(165, 8, 12, 74)}
  ${plate(CUP, tier === 4 ? DAWN : tier >= 1 ? BONE : SHELL, 4)}`;
/** Flock: a nest that opens like a fan, a small stinger in every cell. */
const nest = (tier: number) => {
  const r = 6.9, at = [4, 5, 4, 3].flatMap((count, row) => Array.from({ length: count }, (_, i) => [160 + (i - (count - 1) / 2) * 12, 29 + row * 10.4] as const));
  const hexes = (k: number) => at.map(([x, y]) => hex(+x.toFixed(1), +y.toFixed(1), k)).join('|').replace(/\d+\.\d+/g, (v) => (+v).toFixed(1));
  return `${plate('148 58 174 58 178 84 152 84', DARK, 3)}${at.slice(0, 4).map(([x, y]) => plate(`${x} ${y - 20} ${x + 4.5} ${y - 7} ${x + 4} ${y} ${x - 4} ${y} ${x - 4.5} ${y - 7}`, STING, 2)).join('')}
  ${frame(hexes(r), INK, 5)}${flats(hexes(r), tier === 4 ? DAWN.mid : tier >= 1 ? BONE.mid : SHELL.hi)}${flats(hexes(r * 0.78), INK)}${flats(hexes(r * 0.6), LIME.main)}${flats(at.map(([x, y]) => `${x} ${y - 4} ${x + 2} ${y} ${x} ${y + 3} ${x - 2} ${y}`).join('|'), LIME.core)}
  ${plate('137 62 150 73 178 73 189 62 186 84 177 95 153 95 144 84', tier === 4 ? DAWN : SHELL, 4)}`;
};
/** Harpoon: one great stinger with hooks, between two jaws. */
const lance = (tier: number) => `${plate('165 6 171 23 184 40 174 38 176 52 190 70 177 68 178 96 152 96 153 68 140 70 154 52 156 38 146 40 159 23', STING, 4)}${flat('165 9 169.500 23 165 31 160.500 23', BONE.rim)}${flats('156 54 165 58 174 54 174 60 165 64 156 60|155 72 165 76 175 72 175 78 165 82 155 78', INK)}
  ${both((m) => { const [x0 = 0, y0 = 0, x1 = 0, y1 = 0] = nums(m('151 96 150 52')); return blade(x0, y0, x1, y1, x0 < 165 ? 8 : -8, 4.5, tier === 4 ? DAWN : tier >= 1 ? BONE : SHELL, 7); }, 165)}`;
/** The launcher grew out of her: a fat striped abdomen, and what sits in it. */
const launcher = (tier: number, rebuild: number) => `<g transform="rotate(4 166 138)">${(rebuild === 1 ? nest : rebuild === 2 ? lance : brace)(tier)}
  ${plate('156 88 178 88 190 102 192 124 184 146 167 162 150 146 142 124 144 102', SHELL, 6)}
  ${flats('147 104 187 104 189 111 145 111|145 120 189 120 187 127 147 127|150 136 184 136 180 143 154 143', tier >= 2 ? LIME.main : LIME.deep)}${flats('147 104 162 104 162 111 145 111|145 120 162 120 162 127 147 127|150 136 162 136 162 143 154 143', tier >= 2 ? LIME.core : LIME.main)}
  ${flat('162 92 172 92 173 156 167 160 161 156', SHELL.lo)}${flat('162 92 166 92 166 159 161 156', SHELL.hi)}${tier === 3 ? both((m) => plate(m('141 92 152 90 146 104 146 122 138 110'), BONE, 3), 167) : ''}${tier === 4 ? plate('142 124 167 138 192 124 188 144 167 164 146 144', DAWN, 5) + prism(167, 143, 9, LIME) : ''}</g>`;

/** Wings folded under her like a cloak. They grow at every look. */
const wing = (points: string, veins: string) => flat(points, '#2f6b3c') + frame(points, LIME.main, 2.5) + line(veins, LIME.main, 1.5);
const folded = (tier: number) => {
  const grow = [0.72, 0.88, 1, 1][tier]!, at = (m: (p: string) => string) => (list: string) => list.split('|').map((l) => m(nums(l).map((v, i) => (i % 2 ? 140 + (v - 140) * grow : 90 + (v - 90) * grow).toFixed(1)).join(' '))).join('|');
  return both((m) => (tier >= 2 ? wing(m(tier === 2 ? '80 118 40 128 18 150 18 180 30 192 60 168' : '80 118 36 128 6 150 2 196 14 216 30 206 60 168'), m(tier === 2 ? '70 128 30 156 26 186|46 156 30 184' : '70 128 22 156 12 206|40 142 8 186|46 156 22 208')) : '')
    + wing(at(m)('88 140 62 160 44 196 48 220 62 226 80 206 94 170'), at(m)('86 152 60 188 58 222|68 176 74 210')));
};
const socket = (x: number, y: number) => plate(`${x - 10} ${y - 3} ${x + 10} ${y - 3} ${x + 12} ${y + 12} ${x} ${y + 18} ${x - 12} ${y + 12}`, DARK, 3) + bolts(`${x - 5} ${y + 4} ${x + 5} ${y + 4}`, LIME.main);
const back = mass('32 84 50 78 70 94 58 110 42 100', EDGE) + socket(38, 74) + socket(137, 76);

// The final machine: a queen with four great wings.
const lobe = (d: string, edge: string, veins: string, x: number, y: number, r: number) => {
  // Curves are mirrored by their numbers, like everything else.
  const flip = (path: string) => path.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a: string, b: string) => mirror(`${a} ${b}`));
  return [(p: string) => p, flip].map((at) => {
    const [cx = 0] = at(`${x} ${y}`).split(' ').map(Number), eye = (k: number) => hex(cx, y, r * k);
    return `<path fill="#1f5a3a" stroke="${INK}" stroke-width="6" d="${at(d)}"/><path fill="none" stroke="${LIME.main}" stroke-width="2.500" d="${at(d)}"/><path fill="none" stroke="${LIME.main}" stroke-width="1.500" d="${at(veins)}"/>${r ? flat(eye(1), DAWN.mid) + flat(eye(0.84), INK) + flat(eye(0.68), LIME.main) + flat(eye(0.36), LIME.core) : ''}
      <path fill="none" stroke="${INK}" stroke-width="8" d="${at(edge)}"/><path fill="none" stroke="${DAWN.mid}" stroke-width="4.500" d="${at(edge)}"/><path fill="none" stroke="${DAWN.rim}" stroke-width="1.500" d="${at(edge)}"/>`;
  }).join('');
};
const openWings = lobe('M94 114C76 90 24 92 -12 66C-40 46 -45 2 -37 -32C4 -30 46 34 94 94Z', 'M94 94C46 34 4 -30 -37 -32', 'M88 98L-34 -20M80 94L-39 14M52 84L-28 46M52 48L2 -14', -10, 18, 14)
  + lobe('M90 130C52 128 -12 118 -34 148C-49 174 -39 206 -14 214C18 220 26 168 90 146Z', 'M90 130C52 128 -12 118 -34 148', 'M80 136L-39 166M74 140L-30 200M40 156L-2 212', -6, 176, 15);
const brood = `${plate('82 150 118 150 124 170 120 194 110 214 100 226 90 214 80 194 76 170', DARK, 6)}
  ${[[168, 21, 23], [183, 22, 20], [198, 17, 13]].map(([y = 0, a = 0, b = 0]) => flat(`${100 - a} ${y} 100 ${y + 6} ${100 + a} ${y} ${100 + b} ${y + 8} 100 ${y + 14} ${100 - b} ${y + 8}`, LIME.main) + flat(`${100 - a} ${y} 100 ${y + 6} 100 ${y + 14} ${100 - b} ${y + 8}`, LIME.core)).join('')}
  ${plate('80 146 120 146 126 160 100 170 74 160', DAWN, 5)}`;
const stilts = both((m) => `${mass(m('88 144 66 134 46 130 32 146 27 188 26 230 34 230 39 190 48 154 66 158 90 164'), EDGE)}${plate(m('86 146 66 137 48 132 43 143 52 151 66 154 86 160'), DARK, 4)}${plate(m('43 136 34 150 29 190 28 229 37 190 50 155'), SHELL, 4)}${plate(m('34 144 40 126 58 122 72 136 62 146 50 142 42 154'), DAWN, 5)}${mass(m('90 154 74 162 66 186 60 229 68 229 76 190 84 172 94 168'), EDGE, DARK.mid)}`);

const hive: DrawRobot = (tier, rebuild = 0, stripped = false) => {
  const id = tierId('hive', tier), last = tier === 4, hand = { x: 166, y: 138 };
  return {
    id, name: 'Hive', author: 'claude',
    idea: 'A hooded keeper on four high-kneed legs holds up a living launcher with fat green stingers in it, and one day unfolds four great wings.',
    sockets: SOCKETS,
    mounts: {
      left: { part: 'back', x: 38, y: 74, scale: 1, turn: 0 },
      right: { part: 'back', x: 137, y: 76, scale: 0.85, turn: 0 },
      hipLeft: { part: 'body', x: 64, y: 190, scale: 0.6, turn: -24 },
      hipRight: { part: 'body', x: 136, y: 190, scale: 0.6, turn: 24 },
    },
    badge: { part: 'body', x: 100, y: 151, scale: 1, turn: 0 },
    motion: { base: 'crawl', wings: 'beat', weight: 0.7 },
    parts: [
      { name: 'wings', pivot: { x: 100, y: 116 }, z: -1, ...(last ? { bleed: 45 } : {}), svg: last ? aura(`${id}-sky`, 100, 100, 140, 124, LIME.main, 0.22) + openWings : folded(tier) },
      { name: 'back', pivot: { x: 56, y: 94 }, z: 0, svg: back },
      { name: 'armBack', pivot: { x: 62, y: 96 }, z: 1, svg: armBack(tier) + (last ? plate('34 104 42 82 58 70 80 80 82 90 60 86 48 100', DAWN, 4) : '') },
      { name: 'legs', pivot: { x: 100, y: 156 }, z: 1.5, svg: last ? stilts : legs(tier) },
      { name: 'body', pivot: { x: 100, y: 228 }, z: 2, svg: body(tier, stripped) + (last ? both((m) => plate(m('66 94 74 74 90 82 98 94 84 98'), DAWN, 4)) + (stripped ? '' : prism(100, 108, 12, LIME)) : '') },
      { name: 'head', pivot: { x: 100, y: 88 }, z: 3, svg: head(tier, stripped) + (last ? plate('78 62 88 48 100 42 112 48 122 62 110 56 100 62 90 56', DAWN, 3) + prism(100, 44, 7, LIME) : '') },
      { name: 'armFront', pivot: { x: 140, y: 98 }, z: 4, svg: armFront(tier) + (last ? plate('118 92 124 74 146 66 166 80 168 100 148 86 130 96', DAWN, 4) : '') },
      { name: 'prop', pivot: hand, z: 5, svg: launcher(tier, rebuild) },
      flare(id, LIME, 173, 24, 17 + tier * 2, 20, hand),
    ],
  };
};

export default hive;
