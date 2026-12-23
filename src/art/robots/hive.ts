import { aura, bolts, BONE, both, DAWN, disc, flare, flat, flats, frame, INK, line, mass, mirror, plate, prism, seam, SOCKETS, tierId, type DrawRobot, type Energy, type Ramp } from '../kit';

const SHELL: Ramp = { lo: '#2a4a35', mid: '#4a7a4c', hi: '#6a9f5b', rim: '#c5ec94' };
const DARK: Ramp = { lo: '#24413b', mid: '#40645a', hi: '#5c8876', rim: '#acd9b4' };
const LIME: Energy = { deep: '#4a7a1c', main: '#a5ee3e', core: '#f6ffd0' };
const EDGE = '#5f8a74';

/** A cell of the comb, point up. */
const hex = (x: number, y: number, r: number) => [[0, -1], [0.866, -0.5], [0.866, 0.5], [0, 1], [-0.866, 0.5], [-0.866, -0.5]].map(([a, b]) => `${x + a! * r} ${y + b! * r}`).join(' ');

/** A folded drone: a wedge with one light, nose up. */
const drone = (x: number, y: number, s: number, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${plate('0 -10 5 0 4 8 -4 8 -5 0', BONE, 3)}${flat('0 -4 2.500 2 0 6 -2.500 2', LIME.main)}</g>`;
/** A drone in flight, wings out. */
const flyer = (x: number, y: number, s: number, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${plate('-3 -2 -15 -9 -17 -2 -4 5', SHELL, 3)}${plate('3 -2 15 -9 17 -2 4 5', SHELL, 3)}${plate('0 -11 6 -2 5 7 0 11 -5 7 -6 -2', BONE, 3)}${flat('0 -5 3 1 0 5 -3 1', LIME.main)}</g>`;

const cell = (x: number, y: number, open = true, tier = 0) =>
  plate(hex(x, y, 13), SHELL, 3.5) + (open ? flat(hex(x, y, 8.5), INK) + flat(hex(x, y + 1, 7), tier >= 2 ? LIME.main : LIME.deep) + drone(x, y, 0.8) : flat(hex(x, y, 7), SHELL.lo) + flat(hex(x, y, 3), tier >= 2 ? LIME.main : SHELL.rim));

const legs = (tier: number) => both((m) => `
  ${mass(m('86 142 60 132 34 126 20 140 12 186 9 229 17 229 26 188 36 150 62 154 90 164'), EDGE)}
  ${plate(m('84 144 62 132 36 126 28 138 38 150 62 154 86 162'), DARK, 4)}${plate(m('30 130 20 142 13 184 10 228 24 188 38 152'), DARK, 4)}
  ${plate(m('28 124 42 118 62 126 56 142 34 144'), BONE, 4)}
  ${mass(m('90 152 68 154 54 170 50 200 42 229 51 229 64 200 70 178 94 170'), EDGE)}
  ${plate(m('56 168 68 154 90 154 92 168 70 178 62 200 44 228 51 200'), DARK, 4)}${plate(m('54 168 66 152 80 158 72 178 58 182'), SHELL, 4)}
  ${tier >= 1 ? plate(m('14 170 6 148 22 124 46 108 66 124 44 130 32 146 26 176'), SHELL, 5) + plate(m('46 186 48 162 66 146 84 154 70 168 62 192'), BONE, 5) + flats(m('26 140 36 128 40 130 30 144|20 160 24 148 28 150 25 164'), tier >= 2 ? LIME.main : LIME.deep) : ''}
  ${tier >= 2 ? seam(m('19 184 15 212|58 194 50 214'), LIME) : ''}`);

const body = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${tier === 4 ? stilts + brood : legs(tier)}
  ${tier === 4 ? '' : `${plate('84 150 116 150 120 168 112 190 100 208 88 190 80 168', DARK, 5)}${flats('84 162 116 162 117 168 83 168|85 175 115 175 113 181 87 181|91 188 109 188 106 193 94 193', LIME.main)}${flats('84 162 98 162 98 168 83 168|85 175 98 175 98 181 87 181', LIME.core)}`}
  ${mass('76 90 100 80 124 90 130 120 118 152 82 152 70 120', EDGE)}
  ${plate('74 118 84 116 98 130 98 150 84 150', DARK, 4)}${plate('126 118 116 116 102 130 102 150 116 150', DARK, 4)}
  ${plate('70 92 100 80 130 92 128 112 100 128 72 112', SHELL, 6)}
  ${flat(hex(100, 106, 17), INK)}${flat(hex(100, 106, 14), LIME.deep)}${flat(hex(100, 106, 10), LIME.main)}${flat(hex(99, 105, 5.5), LIME.core)}
  ${up(1, both((m) => plate(m('62 90 78 72 90 84 86 100 72 104'), BONE, 4) + plate(m('72 122 88 134 90 158 78 156 68 140'), BONE, 4)))}
  ${up(2, both((m) => seam(m('78 100 84 108|80 126 92 138 93 148'), LIME)))}`;
};

const corner = (x: number, y: number) => plate(hex(x, y, 11), SHELL, 3) + flat(hex(x, y, 6), LIME.main) + flat(hex(x, y, 3), LIME.core);
/** The queen's ring: one great cell around the head, with a small one at each corner. */
const arch = '63.6 75 63.6 33 100 12 136.4 33 136.4 75';
const halo = line(arch, INK, 15) + line(arch, SHELL.mid, 10) + line('61 74 61 31.5 99.5 9.5', SHELL.rim) + line('66.6 75 66.6 34.7 100 15.5 133.4 34.7 133.4 75', LIME.main, 3)
  + corner(63.6, 33) + corner(136.4, 33) + corner(63.6, 75) + corner(136.4, 75) + corner(100, 14);

const head = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  const feelers = tier >= 3
    ? both((m) => plate(m('95 48 82 36 76 18 88 28 98 42'), BONE, 3))
    : both((m) => line(m('94 46 86 26 76 16'), INK, 6) + line(m('94 46 86 26 76 16'), EDGE, 3) + disc(tier >= 1 ? 76 : 77, 16, 1, INK) + (tier === 2 ? plate(m('94 48 80 36 72 10 88 26 97 42'), BONE, 3) + line(m('77 19 85 32 92 41'), LIME.main, 2.500) : ''));
  return `${tier === 3 ? halo : ''}${flat('90 74 110 74 114 94 86 94', INK)}${feelers}
  ${plate('100 38 116 50 122 70 112 88 100 96 88 88 78 70 84 50', SHELL, 6)}
  ${flat('100 52 112 62 113 74 106 85 100 90 94 85 87 74 88 62', INK)}
  ${flats('90 66 95 64 97 80 93 80|110 66 105 64 103 80 107 80', LIME.main)}${flats('91.500 67 94 66 95.500 78 93.500 78|108.500 67 106 66 104.500 78 106.500 78', LIME.core)}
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

/** The stinger: a needle grown out of a fat green abdomen. */
const stinger = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  const needle = (x: number, top: number, w: number) => plate(`${x} ${top} ${x + w} ${top + 26} ${x + w + 1} 92 ${x - w - 1} 92 ${x - w} ${top + 26}`, BONE, 3) + flat(`${x} ${top + 2} ${x + w * 0.5} ${top + 24} ${x} ${top + 34} ${x - w * 0.5} ${top + 24}`, LIME.main) + flat(`${x} ${top + 2} ${x + 1.2} ${top + 18} ${x - 1.2} ${top + 18}`, LIME.core);
  return `<g transform="rotate(4 166 138)">${up(2, needle(151, 42, 5) + needle(183, 42, 5))}${needle(167, 18, tier >= 2 ? 7 : 5.5)}
  ${plate('157 58 177 58 180 68 154 68', DARK, 3)}${tier >= 2 ? plate('144 74 190 74 193 88 141 88', SHELL, 4) : plate('154 76 180 76 183 86 151 86', DARK, 3)}
  ${plate('156 88 178 88 190 102 192 124 184 146 167 162 150 146 142 124 144 102', SHELL, 6)}
  ${flats('147 104 187 104 189 111 145 111|145 120 189 120 187 127 147 127|150 136 184 136 180 143 154 143', tier >= 2 ? LIME.main : LIME.deep)}${flats('147 104 162 104 162 111 145 111|145 120 162 120 162 127 147 127|150 136 162 136 162 143 154 143', tier >= 2 ? LIME.core : LIME.main)}
  ${flat('162 92 172 92 173 156 167 160 161 156', SHELL.lo)}${flat('162 92 166 92 166 159 161 156', SHELL.hi)}</g>`;
};

/** Long wings folded like a cloak. */
const wing = (points: string, veins: string) => flat(points, '#2f6b3c') + frame(points, LIME.main, 2.5) + line(veins, LIME.main, 1.5);
const wings = both((m) => wing(m('80 118 36 128 6 150 2 196 14 216 30 206 60 168'), m('70 128 22 156 12 206|40 142 8 186|46 156 22 208'))
  + wing(m('88 140 62 160 44 196 48 220 62 226 80 206 94 170'), m('86 152 60 188 58 222|68 176 74 210')));

const back = (tier: number) => `${tier === 3 ? wings : ''}
  ${mass('16 60 42 52 70 60 78 92 60 104 40 96', EDGE)}
  ${tier === 2 ? cell(75, 25, true, tier) + cell(133, 68, false, tier) + cell(144, 48.500, true, tier) + cell(133, 29, true, tier) : ''}
  ${cell(41.5, 83.500, false, tier)}${cell(30, 64, false, tier)}${cell(53, 64, false, tier)}${cell(18.500, 44.500, true, tier)}${cell(41.500, 44.500, true, tier)}${tier >= 1 && tier < 4 ? cell(64, 44.500, tier >= 2, tier) : ''}
  ${cell(30, 25, true, tier)}${cell(53, 25, true, tier)}
  ${bolts('41.500 83.500', LIME.main, 4)}`;

// The final machine: a queen. Four open wings with eyes of light, a crown of drones, and a brood under her.
const lobe = (d: string, edge: string, veins: string, x: number, y: number, r: number) => {
  // Curves are mirrored by their numbers, like everything else.
  const flip = (path: string) => path.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a: string, b: string) => mirror(`${a} ${b}`));
  return [(p: string) => p, flip].map((at) => {
    const [cx = 0] = at(`${x} ${y}`).split(' ').map(Number), eye = (k: number) => hex(cx, y, r * k);
    return `<path fill="#27693f" stroke="${INK}" stroke-width="6" d="${at(d)}"/><path fill="none" stroke="${LIME.main}" stroke-width="2.500" d="${at(d)}"/><path fill="none" stroke="${LIME.main}" stroke-width="1.500" d="${at(veins)}"/>${r ? flat(eye(1), DAWN.mid) + flat(eye(0.84), INK) + flat(eye(0.68), LIME.main) + flat(eye(0.36), LIME.core) : ''}
      <path fill="none" stroke="${INK}" stroke-width="8" d="${at(edge)}"/><path fill="none" stroke="${DAWN.mid}" stroke-width="4.500" d="${at(edge)}"/><path fill="none" stroke="${DAWN.rim}" stroke-width="1.500" d="${at(edge)}"/>`;
  }).join('');
};
const openWings = lobe('M92 104C56 92 44 42 62 6C86 10 98 50 98 92Z', 'M92 104C56 92 44 42 62 6', 'M92 100L62 10M90 92L74 14M84 86L54 40', 0, 0, 0)
  + lobe('M86 128C46 100 5 122 5 164C5 206 28 234 54 224C74 214 84 186 88 158Z', 'M86 128C46 100 5 122 5 164', 'M86 134L8 150M84 142L12 192M84 150L30 220M84 158L52 222', 52, 194, 17);
const brood = `${plate('80 150 120 150 130 172 128 196 114 218 100 230 86 218 72 196 70 172', DARK, 6)}
  ${[[170, 26, 28], [185, 26, 25], [200, 21, 17]].map(([y = 0, a = 0, b = 0]) => flat(`${100 - a} ${y} 100 ${y + 6} ${100 + a} ${y} ${100 + b} ${y + 8} 100 ${y + 14} ${100 - b} ${y + 8}`, LIME.main) + flat(`${100 - a} ${y} 100 ${y + 6} 100 ${y + 14} ${100 - b} ${y + 8}`, LIME.core)).join('')}
  ${plate('78 146 122 146 130 160 100 172 70 160', DAWN, 5)}`;
const stilts = both((m) => `${mass(m('84 144 58 134 38 128 22 146 16 190 16 230 24 230 30 190 40 152 62 158 88 164'), EDGE)}${plate(m('82 146 60 136 40 130 34 142 44 150 62 154 84 160'), DARK, 4)}${plate(m('34 134 24 148 18 190 18 229 28 190 42 154'), SHELL, 4)}${plate(m('24 142 30 122 50 116 68 132 56 144 42 140 32 152'), DAWN, 5)}`);
const court = [[63, 52, 0.8, -60], [75, 27, 0.85, -32], [100, 15, 1.05, 0], [125, 27, 0.85, 32], [137, 52, 0.8, 60]].map(([x = 0, y = 0, k = 0, turn = 0]) => flyer(x, y, k, turn)).join('');

const hive: DrawRobot = (tier) => {
  const id = tierId('hive', tier), last = tier === 4, hand = { x: 166, y: 138 };
  return {
    id, name: 'Hive', author: 'claude',
    idea: 'A hooded keeper stands on four high-kneed legs with a honeycomb of drones on one shoulder and a long stinger on the other.',
    sockets: SOCKETS,
    parts: [
      { name: 'back', pivot: { x: 56, y: 94 }, z: 0, svg: (last ? aura(`${id}-sky`, 100, 110, 99, 108, LIME.main, 0.3) + openWings + aura(`${id}-eyeA`, 52, 194, 44, 44, LIME.main, 0.35) + aura(`${id}-eyeB`, 148, 194, 44, 44, LIME.main, 0.35) : '') + back(tier) },
      { name: 'armBack', pivot: { x: 62, y: 96 }, z: 1, svg: armBack(tier) + (last ? plate('34 104 42 82 58 70 80 80 82 90 60 86 48 100', DAWN, 4) : '') },
      { name: 'body', pivot: { x: 100, y: 228 }, z: 2, svg: body(tier) + (last ? both((m) => plate(m('66 94 74 74 90 82 98 94 84 98'), DAWN, 4)) + prism(100, 108, 12, LIME) : '') },
      { name: 'head', pivot: { x: 100, y: 88 }, z: 3, svg: (last ? court : '') + head(tier) + (last ? plate('78 62 88 48 100 42 112 48 122 62 110 56 100 62 90 56', DAWN, 3) + prism(100, 44, 7, LIME) : '') },
      { name: 'armFront', pivot: { x: 140, y: 98 }, z: 4, svg: armFront(tier) + (last ? plate('118 92 124 74 146 66 166 80 168 100 148 86 130 96', DAWN, 4) : '') },
      { name: 'prop', pivot: hand, z: 5, svg: stinger(tier) + (last ? `<g transform="rotate(4 166 138)">${plate('142 72 192 72 192 84 167 94 142 84', DAWN, 4)}${plate('142 124 167 138 192 124 188 144 167 164 146 144', DAWN, 5)}${prism(167, 143, 9, LIME)}</g>` : '') },
      flare(id, LIME, 175, 25, 15 + tier * 2, 20, hand),
    ],
  };
};

export default hive;
