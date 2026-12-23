import { aura, blade, bolts, both, DAWN, disc, edgeLight, flare, flat, flats, frame, INK, line, mass, plate, prism, seam, SOCKETS, tierId, type DrawRobot, type Energy, type Ramp } from '../kit';

const PEARL: Ramp = { lo: '#7d93ad', mid: '#c9d8e4', hi: '#e3edf3', rim: '#ffffff' };
const DEEP: Ramp = { lo: '#142c52', mid: '#24508a', hi: '#3a72b0', rim: '#8fc6f2' };
const ABYSS: Ramp = { lo: '#122440', mid: '#1d3a60', hi: '#2f5580', rim: '#6f9cc8' };
const ICE: Energy = { deep: '#1e6f9c', main: '#58d4ff', core: '#eafcff' };
const CORAL = '#ff9a7a';
const EDGE = '#5f8fbd';

const skirt = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${mass('84 134 116 134 136 160 154 190 164 216 148 212 142 228 128 214 114 229 100 215 86 229 72 214 58 228 52 212 36 216 46 190 64 160', EDGE)}
  ${both((m) => plate(m('86 138 72 156 54 186 42 210 54 206 60 222 72 208 80 176'), DEEP, 5) + plate(m('88 140 98 146 98 210 86 224 74 208 80 172'), ABYSS, 4))}
  ${both((m) => flats(m('58 192 72 196 71 201 55 197|78 200 97 203 97 208 77 205'), ICE.main) + flats(m('66 170 77 173 76 176 64 173'), ICE.deep))}
  ${plate('82 134 118 134 124 152 100 176 76 152', PEARL, 5)}${plate('92 142 108 142 111 150 100 163 89 150', DEEP, 3)}
  ${up(1, both((m) => plate(m('80 140 60 152 40 176 26 206 40 200 50 208 60 190 78 168'), PEARL, 5) + line(m('70 154 48 182 40 198|76 160 60 182'), PEARL.lo, 2)))}
  ${up(2, both((m) => seam(m('74 178 66 206|92 170 90 212'), ICE)))}`;
};

const body = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${tier === 4 ? '' : skirt(tier)}
  ${mass('70 88 90 80 110 80 130 88 126 112 114 128 118 140 82 140 86 128 74 112', EDGE)}
  ${plate('86 122 114 122 116 136 100 142 84 136', ABYSS, 4)}
  ${plate('70 90 88 84 98 96 98 126 86 124 74 110', DEEP, 5)}${plate('130 90 112 84 102 96 102 126 114 124 126 110', DEEP, 5)}
  ${plate('80 84 100 90 120 84 116 98 100 106 84 98', PEARL, 4)}
  ${flat('100 98 109 110 100 128 91 110', INK)}${flat('100 101 107 110 100 125 93 110', ICE.main)}${flat('100 103 103 110 100 120 96 110', ICE.core)}
  ${up(1, both((m) => plate(m('74 84 82 66 94 78 98 90 82 92'), PEARL, 4)))}
  ${up(2, both((m) => seam(m('78 100 80 112 90 122'), ICE)))}`;
};

/** A manta for a head: wide wings, two feelers, a calm face underneath. */
const head = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${flat('90 74 110 74 112 94 88 94', INK)}${tier === 3 ? crown : ''}
  ${plate('84 62 116 62 118 80 108 92 100 95 92 92 82 80', ABYSS, 4)}${flat('86 66 114 66 114 80 100 86 86 80', INK)}
  ${flats('87 74 97 76 97 79 88 78|113 74 103 76 103 79 112 78', ICE.main)}${flats('90 75 97 76.500 97 78|110 75 103 76.500 103 78', ICE.core)}
  ${tier >= 1 ? plate('100 38 116 44 134 50 158 74 136 68 120 68 100 72 80 68 64 68 42 74 66 50 84 44', DEEP, 5) : plate('100 40 116 46 132 54 150 72 132 68 118 67 100 71 82 67 68 68 50 72 68 54 84 46', DEEP, 5)}
  ${both((m) => plate(m('95 46 84 42 82 28 88 34 98 42'), PEARL, 3))}${plate('100 40 110 48 106 62 100 68 94 62 90 48', PEARL, 4)}
  ${both((m) => flats(m('84 54 78 60 73 60 80 53|74 58 68 63 63 64 70 57'), ICE.main))}
  ${up(1, both((m) => plate(m('84 74 92 92 100 98 90 98 80 86'), PEARL, 3) + plate(m('38 77 60 56 74 52 78 60 62 66'), PEARL, 3)))}
  ${up(2, seam('56 68 76 62 90 63|144 68 124 62 110 63', ICE, 1.6))}`;
};

const arch = '66 62 66 46 76 23 100 12 124 23 134 46 134 62';
const crown = `${line(arch, INK, 13)}${line(arch, PEARL.mid, 8)}${line(arch, ICE.main, 3)}
  ${plate('100 3 106 14 100 28 94 14', PEARL, 3)}${both((m) => plate(m('72 14 80 22 80 34 70 26'), PEARL, 3))}`;

const armBack = (tier: number) => `${mass('52 92 72 94 62 118 52 134 46 160 36 176 28 170 30 146 34 126 42 106', EDGE)}
  ${plate('42 112 58 112 48 132 40 140 34 128', ABYSS, 4)}${plate('34 128 46 132 44 154 34 160 30 148', DEEP, 4)}
  ${plate('36 126 32 152 16 166 20 142', PEARL, 4)}
  ${plate('30 156 42 156 44 168 38 184 34 174 28 184 24 170', ABYSS, 3)}
  ${plate('42 104 48 86 62 80 74 90 68 108 54 116', PEARL, 5)}
  ${tier >= 1 ? plate('20 104 30 82 50 70 72 76 78 92 58 88 40 100', PEARL, 5) + flats('38 86 50 78 58 78 44 90', DEEP.mid) + (tier === 2 || tier === 3 ? shard(48, 86, 32, 56, 6) + shard(62, 82, 56, 50, 6) : '') + plate('28 134 26 154 6 172 12 146', DEEP, 4) : ''}`;

const armFront = (tier: number) => `${mass('128 92 146 90 158 110 164 124 174 132 168 148 148 146 142 122', EDGE)}${plate('140 114 156 112 166 132 158 144 146 140', DEEP, 4)}
  ${plate('126 90 140 80 154 88 158 106 144 114 130 106', PEARL, 5)}
  ${tier >= 1 ? plate('122 88 130 74 150 70 168 82 172 102 152 90 134 96', PEARL, 5) + flats('142 77 152 76 164 86 158 86', DEEP.mid) + (tier === 2 || tier === 3 ? shard(140, 82, 146, 50, 6) : '') : ''}`;

/** The trident. Its middle prong is the muzzle. */
const trident = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  const side = tier >= 2 ? '150 30 158 52 160 74 168 82 168 94 150 86 142 70 144 46' : '154 32 160 52 162 70 168 76 168 86 154 80 148 66 149 48';
  return `<g transform="rotate(3 168 130)">
  ${mass('164 80 172 80 172 204 168 214 164 204', EDGE, DEEP.mid)}${flat('165 82 167 82 167 204 165 200', DEEP.rim)}
  ${up(2, `<g fill="none"><ellipse cx="168" cy="98" rx="20" ry="7" stroke="${INK}" stroke-width="7"/><ellipse cx="168" cy="98" rx="20" ry="7" stroke="${ICE.main}" stroke-width="3"/></g>`)}
  ${both((m) => plate(m(side), PEARL, 4), 168)}${both((m) => flat(m(tier >= 2 ? '149 40 155 56 156 70 150 64 147 54' : '153.500 40 157 54 158 66 153 60 152 52'), ICE.main), 168)}
  ${plate('168 17 176 40 174 82 162 82 160 40', PEARL, 4)}${flat('168 20 172 40 170 70 166 70 164 40', ICE.main)}${flat('168 20 169.500 40 168 60 166 40', ICE.core)}
  ${plate('156 78 180 78 184 90 176 102 160 102 152 90', DEEP, 4)}${disc(168, 90, 6, INK)}${disc(168, 90, 4, ICE.main)}
  ${plate('158 116 178 116 184 126 184 146 176 156 160 156 152 146 152 126', ABYSS, 5)}${plate('156 122 180 122 180 132 156 132', PEARL, 3)}${bolts('160 142 176 142', EDGE)}
  ${plate('162 176 174 176 176 186 160 186', PEARL, 3)}</g>`;
};

/** Ribs of a sail fin. Each rib is a harpoon. */
const rib = (x: number, y: number, x2: number, y2: number, w = 5) => {
  const len = Math.hypot(x2 - x, y2 - y), turn = (Math.atan2(x2 - x, y - y2) * 180) / Math.PI;
  return `<g transform="translate(${x} ${y}) rotate(${(180 + turn).toFixed(1)})">${plate(`0 0 ${w} 16 ${w * 0.6} 20 ${w * 0.6} ${len.toFixed(1)} ${-w * 0.6} ${len.toFixed(1)} ${-w * 0.6} 20 ${-w} 16`, PEARL, 2.5)}${flat(`0 2 ${w * 0.5} 13 0 17 ${-w * 0.5} 13`, CORAL)}</g>`;
};

const back = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${tier === 3 ? wings : ''}${tier === 2 || tier === 3 ? crystals : ''}
  ${tier >= 2 ? flat('60 108 2 66 8 48 14 40 22 34 30 28 40 30 50 34 60 34 68 40', DEEP.lo) + frame('60 108 2 66 8 48 14 40 22 34 30 28 40 30 50 34 60 34 68 40', EDGE, 2) + flats('60 104 6 66 13 44|60 104 24 38 31 32|60 104 42 34 50 38|60 104 58 38 65 42', DEEP.hi) : flat('60 108 16 44 22 38 30 30 40 34 50 36', DEEP.lo) + frame('60 108 16 44 22 38 30 30 40 34 50 36', EDGE, 2) + flats('60 104 18 46 28 36|60 104 34 34 48 38', DEEP.hi)}
  ${up(2, rib(4, 52, 58, 104) + rib(66, 24, 62, 104))}${rib(14, 26, 58, 104)}${rib(49, 19, 60, 104)}${rib(30, 12, 58, 104, 6)}
  ${plate('48 84 66 82 74 100 62 114 48 104', DEEP, 4)}${disc(60, 97, 4, ICE.main, INK)}`;
};

/** Loose ice that follows her around. */
const crystals = plate('14 168 25 190 14 226 3 190', PEARL, 4) + plate('187 166 197 190 187 228 176 190', PEARL, 4) + flats('14 176 19 191 14 214 9 191|187 174 192 191 187 216 182 191', ICE.main);

const wings = both((m) => mass(m('74 96 40 112 12 134 2 168 7 194 14 186 24 200 32 186 44 192 60 160 84 130'), ICE.main, DEEP.lo)
  + flats(m('76 100 42 116 16 138 6 166|72 112 40 134 20 160 16 184|74 122 52 144 38 168 34 184'), DEEP.mid) + line(m('74 100 16 138 6 178|76 108 24 156 18 186|78 116 46 156 34 180'), ICE.main, 2));

// The final machine: an undertow. The sea spins under her, two waves rise at her sides, and she wears a glacier.
const BERG: Ramp = { lo: '#3b93c9', mid: '#8edaf5', hi: '#dcf7ff', rim: '#ffffff' };
/** A splinter of glacier: widest near its foot, with one lit side. */
const shard = (x0: number, y0: number, x1: number, y1: number, w: number) => {
  const len = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / len, ny = (x1 - x0) / len, sx = x0 + (x1 - x0) * 0.3, sy = y0 + (y1 - y0) * 0.3;
  const p = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`, foot = p(x0, y0), tip = p(x1, y1), a = p(sx + nx * w, sy + ny * w), b = p(sx - nx * w, sy - ny * w), mid = p(sx + nx * w * 0.2, sy + ny * w * 0.2);
  const [lit, dark] = nx < 0 ? [a, b] : [b, a];
  return `<path fill="${BERG.mid}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" d="M${foot}L${a}L${tip}L${b}Z"/>${flat(`${foot} ${lit} ${tip} ${mid}`, BERG.hi)}${flat(`${foot} ${dark} ${tip} ${mid}`, BERG.lo)}${flat(`${mid} ${tip} ${lit}`, '#ffffff')}`;
};
/** One turn of the whirl, seen from the front: a band with foam on its upper edge. */
const turn = (y: number, rx: number, ry: number, tilt: number, fill: string) => {
  const arc = (deep: number) => `M${100 - rx} ${y}A${rx} ${deep} 0 0 0 ${100 + rx} ${y}`;
  return `<g transform="rotate(${tilt} 100 ${y})"><path fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" d="${arc(ry)}A${rx} ${ry * 0.4} 0 0 1 ${100 - rx} ${y}Z"/><path fill="none" stroke="${ICE.main}" stroke-width="4" d="${arc(ry * 0.55)}"/><path fill="none" stroke="${ICE.core}" stroke-width="2.500" d="${arc(ry * 0.4)}"/><path fill="none" stroke="${ICE.main}" stroke-width="2" stroke-dasharray="${rx * 0.5} ${rx * 0.22} ${rx * 0.2} ${rx * 0.3}" d="${arc(ry * 0.85)}"/></g>`;
};
const whirl = (id: string) => `${aura(`${id}-pool`, 100, 200, 99, 39, ICE.main, 0.6)}${turn(224, 18, 12, -8, DEEP.hi)}${turn(210, 40, 15, 8, DEEP.mid)}${turn(195, 56, 19, -8, DEEP.hi)}${turn(180, 80, 22, 7, DEEP.mid)}${both((m) => m('24 172 8 138 42 178 32 150 62 182 56 160').match(/\S+ \S+ \S+ \S+/g)!.map((p) => { const [a = 0, b = 0, c = 0, d = 0] = p.split(' ').map(Number); return shard(a, b, c, d, 6); }).join(''))}${turn(164, 92, 27, -5, DEEP.hi)}
  ${shard(22, 226, 12, 188, 6)}${shard(178, 228, 188, 192, 6)}${shard(46, 234, 40, 212, 4.5)}${shard(154, 234, 160, 212, 4.5)}
  ${both((m) => plate(m('84 136 66 142 48 158 60 164 74 160 88 172 98 150'), PEARL, 5))}${plate('78 134 122 134 128 148 100 178 72 148', DAWN, 5)}${prism(100, 152, 9, ICE)}`;
const surge = both((m) => { const [x0 = 0, y0 = 0, x1 = 0, y1 = 0] = m('74 178 20 66').split(' ').map(Number), k = x0 < 100 ? 1 : -1;
  return blade(x0, y0, x1, y1, 22 * k, 15, DEEP, 20) + edgeLight(x0, y0, x1, y1, 22 * k, 15, ICE, 5, 20) + blade(x0, y0, x1 + 14 * k, y1 + 34, 14 * k, 8, ABYSS, 12); });
const glacier = `${shard(82, 66, 56, 20, 8)}${shard(118, 66, 144, 20, 8)}${shard(90, 62, 76, 5, 9)}${shard(110, 62, 124, 5, 9)}${shard(100, 62, 100, 4, 10)}`;
const icefall = `<g transform="rotate(3 168 130)">${plate('164 80 172 80 172 204 168 214 164 204', DEEP, 2)}${shard(158, 92, 145, 12, 9)}${shard(179, 92, 189, 24, 9)}${shard(168, 94, 168, 16, 12)}
  ${plate('144 70 158 82 168 86 178 82 192 70 190 92 176 106 160 106 146 92', DAWN, 5)}${prism(168, 92, 9, ICE)}${plate('158 116 178 116 184 126 184 146 176 156 160 156 152 146 152 126', ABYSS, 5)}${plate('154 122 182 122 182 132 154 132', DAWN, 3)}${bolts('160 142 176 142', EDGE)}${plate('160 174 176 174 178 186 158 186', DAWN, 3)}${shard(168, 188, 168, 226, 6)}</g>`;

const isla: DrawRobot = (tier) => {
  const id = tierId('isla', tier), last = tier === 4, hand = { x: 168, y: 134 };
  return {
    id, name: 'Isla', author: 'claude',
    idea: 'A tall diver in a flared bell skirt, with a manta for a head, a sail of harpoons behind her and a trident in her hand.',
    sockets: SOCKETS,
    parts: [
      { name: 'back', pivot: { x: 60, y: 98 }, z: 0, svg: (last ? aura(`${id}-sky`, 100, 80, 99, 78, ICE.main, 0.35) + surge : '') + back(tier) },
      { name: 'armBack', pivot: { x: 60, y: 96 }, z: 1, svg: armBack(tier) + (last ? plate('18 106 30 82 50 68 74 76 78 84 52 78 34 90', DAWN, 3) : '') },
      { name: 'body', pivot: { x: 100, y: 228 }, z: 2, svg: last ? whirl(id) + body(tier) + both((m) => plate(m('72 86 80 64 94 78 100 92 84 90'), DAWN, 4)) + prism(100, 112, 11, ICE) : body(tier) },
      { name: 'head', pivot: { x: 100, y: 86 }, z: 3, svg: (last ? glacier : '') + head(tier) + (last ? plate('66 52 88 42 100 50 112 42 134 52 112 54 100 62 88 54', DAWN, 3) + prism(100, 49, 8, ICE) : '') },
      { name: 'armFront', pivot: { x: 142, y: 98 }, z: 4, svg: armFront(tier) + (last ? plate('120 90 128 72 150 68 170 82 172 92 152 80 134 84', DAWN, 3) : '') },
      { name: 'prop', pivot: hand, z: 5, svg: last ? icefall : trident(tier) },
      flare(id, ICE, 174, 26, 16 + tier * 2, 20, hand),
    ],
  };
};

export default isla;
