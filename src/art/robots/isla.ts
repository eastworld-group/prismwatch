import type { Choice } from '../kit';
import { aura, bolts, both, DAWN, disc, flare, flat, flats, INK, line, mass, plate, prism, seam, SOCKETS, tierId, type DrawRobot, type Energy, type Ramp } from '../kit';
import { keepsake } from './juno';

const PEARL: Ramp = { lo: '#7d93ad', mid: '#c9d8e4', hi: '#e3edf3', rim: '#ffffff' };
const DEEP: Ramp = { lo: '#142c52', mid: '#24508a', hi: '#3a72b0', rim: '#8fc6f2' };
const ABYSS: Ramp = { lo: '#122440', mid: '#1d3a60', hi: '#2f5580', rim: '#6f9cc8' };
const ICE: Energy = { deep: '#1e6f9c', main: '#58d4ff', core: '#eafcff' };
const EDGE = '#5f8fbd';

const skirt = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${mass('84 134 116 134 136 160 154 190 164 216 148 212 142 228 128 214 114 229 100 215 86 229 72 214 58 228 52 212 36 216 46 190 64 160', EDGE)}
  ${both((m) => plate(m('86 138 72 156 54 186 42 210 54 206 60 222 72 208 80 176'), DEEP, 5) + plate(m('88 140 98 146 98 210 86 224 74 208 80 172'), ABYSS, 4))}
  ${both((m) => flats(m('58 192 72 196 71 201 55 197|78 200 97 203 97 208 77 205'), ICE.main) + flats(m('66 170 77 173 76 176 64 173'), ICE.deep))}
  ${up(1, both((m) => plate(m('80 140 60 152 40 176 26 206 40 200 50 208 60 190 78 168'), PEARL, 5) + line(m('70 154 48 182 40 198|76 160 60 182'), PEARL.lo, 2)))}
  ${up(2, both((m) => seam(m('74 178 66 206|92 170 90 212'), ICE)))}`;
};

/** Her belt hangs over the skirt, so the skirt can sway. The cuffs hold a side weapon. */
const belt = (c: Ramp) => `${both((m) => plate(m('59 164 77 159 80 168 63 174'), ABYSS, 3))}${plate('82 134 118 134 124 152 100 176 76 152', c, 5)}${plate('92 142 108 142 111 150 100 163 89 150', DEEP, 3)}`;

const body = (tier: number, stripped: boolean) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${belt(tier === 4 ? DAWN : PEARL)}
  ${mass('70 88 90 80 110 80 130 88 126 112 114 128 118 140 82 140 86 128 74 112', EDGE)}
  ${plate('86 122 114 122 116 136 100 142 84 136', ABYSS, 4)}
  ${plate('70 90 88 84 98 96 98 126 86 124 74 110', DEEP, 5)}${plate('130 90 112 84 102 96 102 126 114 124 126 110', DEEP, 5)}
  ${plate('80 84 100 90 120 84 116 98 100 106 84 98', PEARL, 4)}
  ${stripped ? '' : `${flat('100 98 109 110 100 128 91 110', INK)}${flat('100 101 107 110 100 125 93 110', ICE.main)}${flat('100 103 103 110 100 120 96 110', ICE.core)}`}
  ${up(1, both((m) => plate(m('74 84 82 66 94 78 98 90 82 92'), PEARL, 4)))}
  ${up(2, both((m) => seam(m('78 100 80 112 90 122'), ICE)))}`;
};

/** A manta for a head: wide wings, two feelers, a calm face underneath. */
const head = (tier: number, stripped: boolean) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${flat('90 74 110 74 112 94 88 94', INK)}
  ${plate('84 62 116 62 118 80 108 92 100 95 92 92 82 80', ABYSS, 4)}${flat('86 66 114 66 114 80 100 86 86 80', INK)}
  ${stripped ? '' : `${flats('87 74 97 76 97 79 88 78|113 74 103 76 103 79 112 78', ICE.main)}${flats('90 75 97 76.500 97 78|110 75 103 76.500 103 78', ICE.core)}`}
  ${tier >= 1 ? plate('100 38 116 44 134 50 158 74 136 68 120 68 100 72 80 68 64 68 42 74 66 50 84 44', DEEP, 5) : plate('100 40 116 46 132 54 150 72 132 68 118 67 100 71 82 67 68 68 50 72 68 54 84 46', DEEP, 5)}
  ${both((m) => plate(m('95 46 84 42 82 28 88 34 98 42'), PEARL, 3))}${plate('100 40 110 48 106 62 100 68 94 62 90 48', PEARL, 4)}
  ${both((m) => flats(m('84 54 78 60 73 60 80 53|74 58 68 63 63 64 70 57'), ICE.main))}
  ${up(1, both((m) => plate(m('84 74 92 92 100 98 90 98 80 86'), PEARL, 3) + plate(m('38 77 60 56 74 52 78 60 62 66'), PEARL, 3)))}
  ${up(2, seam('56 68 76 62 90 63|144 68 124 62 110 63', ICE, 1.6))}`;
};

const armBack = (tier: number, stripped: boolean) => `${mass('52 92 72 94 62 118 52 134 46 160 36 176 28 170 30 146 34 126 42 106', EDGE)}
  ${plate('42 112 58 112 48 132 40 140 34 128', ABYSS, 4)}${plate('34 128 46 132 44 154 34 160 30 148', DEEP, 4)}
  ${plate('36 126 32 152 16 166 20 142', PEARL, 4)}
  ${plate('30 156 42 156 44 168 38 184 34 174 28 184 24 170', ABYSS, 3)}
  ${plate('42 104 48 86 62 80 74 90 68 108 54 116', PEARL, 5)}
  ${tier >= 1 ? plate('20 104 30 82 50 70 72 76 78 92 58 88 40 100', tier === 4 ? DAWN : PEARL, 5) + flats('38 86 50 78 58 78 44 90', DEEP.mid) + plate('28 134 26 154 6 172 12 146', DEEP, 4) : ''}
  ${plate('20 134 36 128 42 150 24 158', PEARL, 3)}${stripped ? '' : keepsake(30, 144, -12)}`;

const armFront = (tier: number) => `${mass('128 92 146 90 158 110 164 124 174 132 168 148 148 146 142 122', EDGE)}${plate('140 114 156 112 166 132 158 144 146 140', DEEP, 4)}
  ${plate('126 90 140 80 154 88 158 106 144 114 130 106', PEARL, 5)}
  ${tier >= 1 ? plate('122 88 130 74 150 70 168 82 172 102 152 90 134 96', tier === 4 ? DAWN : PEARL, 5) + flats('142 77 152 76 164 86 158 86', DEEP.mid) : ''}`;

// The staff. Everything stands on one axis, which ends at the muzzle after the turn of 3 degrees.
const AX = 168;
/** A big round lens of ice, so it is plain that light comes out here. */
const lens = (x: number, y: number, r: number, c: Ramp) =>
  disc(x, y, r + 3.5, INK) + disc(x, y, r + 2, c.mid) + disc(x, y, r, INK) + disc(x, y, r - 1.2, ICE.main) + disc(x, y, r * 0.55, ICE.core) + disc(x - r * 0.35, y - r * 0.4, r * 0.18, '#ffffff');
const TOPS = [
  // Three crystals hold one big lens.
  (tier: number, c: Ramp) => {
    const side = tier >= 3 ? '149 30 153 52 158 66 168 80 168 92 150 82 143 62 143 44' : tier >= 1 ? '148 36 152 54 158 68 168 80 168 90 150 80 143 64 143 48' : '150 44 153 58 159 70 168 80 168 88 152 78 145 66 146 54';
    return `${both((m) => plate(m(side), c, 4), AX)}${plate('168 21 174 36 168 46 162 36', PEARL, 3)}${lens(AX, 52, tier >= 2 ? 13.5 : 12.5, c)}${tier === 2 || tier === 3 ? both((m) => shard(...(m('157 40 153 20').split(' ').map(Number) as [number, number, number, number]), 4), AX) : ''}`;
  },
  // One splinter, as long as the staff allows.
  (tier: number, c: Ramp) => `${tier >= 1 ? both((m) => plate(m(tier >= 3 ? '164 60 152 78 150 98 164 88' : '165 68 156 82 156 96 164 88'), c, 3), AX) : ''}${plate('168 21 173 60 174 86 162 86 163 60', PEARL, 2.5)}${flat('168 23 170.500 60 170.500 84 165.500 84 165.500 60', ICE.main)}${flat('168 23 169.200 60 169.200 84 166.800 84 166.800 60', ICE.core)}${tier >= 2 ? `<g fill="none"><ellipse cx="168" cy="78" rx="12" ry="4" stroke="${INK}" stroke-width="6"/><ellipse cx="168" cy="78" rx="12" ry="4" stroke="${ICE.main}" stroke-width="2.500"/></g>` : ''}`,
  // Two horns with a lens on each, and sky between them.
  (tier: number, c: Ramp) => `${both((m) => plate(m(tier >= 2 ? '147 42 158 42 159 58 168 72 168 90 150 76 142 58' : '149 42 157 42 158 58 168 74 168 88 153 74 147 58'), c, 4), AX)}${both((m) => { const [x = 0] = m('153 0').split(' ').map(Number); return (tier >= 3 ? shard(x + (x < AX ? -5 : 5), 44, x + (x < AX ? -9 : 6), 16, 4) : '') + lens(x, 34, 8.3, c); }, AX)}`,
] as const;
const staff = (tier: number, rebuild: Choice) => {
  const last = tier === 4, c = last ? DAWN : PEARL;
  return `<g transform="rotate(3 168 130)">
  ${mass('164 80 172 80 172 204 168 214 164 204', EDGE, DEEP.mid)}${flat('165 82 167 82 167 204 165 200', DEEP.rim)}${TOPS[rebuild](tier, c)}
  ${plate('157 82 179 82 183 93 175 103 161 103 153 93', last ? DAWN : DEEP, 4)}${last ? prism(AX, 92, 7, ICE) : disc(AX, 92, 6, INK) + disc(AX, 92, 4, ICE.main)}
  ${plate('158 116 178 116 184 126 184 146 176 156 160 156 152 146 152 126', ABYSS, 5)}${plate('156 122 180 122 180 132 156 132', c, 3)}${bolts('160 142 176 142', EDGE)}
  ${plate('162 176 174 176 176 186 160 186', c, 3)}${last ? shard(AX, 188, AX, 228, 5) : ''}</g>`;
};

/** Bolt plates, where the second and third weapon will stand. */
const back = plate('21 77 43 74 56 94 42 99', DEEP, 3) + bolts('28 80.500 39 79', EDGE) + plate('124 68 152 66 152 92 128 94', DEEP, 4) + bolts('144 71 150 75', EDGE);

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
const whirl = (id: string) => `${aura(`${id}-pool`, 100, 196, 76, 38, ICE.main, 0.5)}${turn(225, 14, 9, -8, DEEP.hi)}${turn(213, 28, 12, 8, DEEP.mid)}${turn(199, 42, 15, -8, DEEP.hi)}${turn(184, 54, 17, 7, DEEP.mid)}${turn(168, 62, 19, -5, DEEP.hi)}
  ${both((m) => plate(m('84 132 68 142 52 160 62 166 76 160 88 172 98 150'), PEARL, 5))}`;
/** A thin arc of ice behind her head, and blades that grow out of it: one more pair at every look. */
const halo = (tier: number) => {
  const r = 46, cx = 100, cy = 63, on = (turnBy: number, far: number): [number, number] => { const [dx, dy] = RAYS[Math.abs(turnBy)]!; return [cx + Math.sign(turnBy) * dx * far, cy - dy * far]; };
  const pairs = Array.from({ length: tier + 1 }, (_, i) => i);
  const arc = `M${on(-Math.max(1, tier), r).map((v) => v.toFixed(1)).join(' ')}A${r} ${r} 0 0 1 ${on(Math.max(1, tier), r).map((v) => v.toFixed(1)).join(' ')}`;
  return `<g fill="none"><path stroke="${INK}" stroke-width="8" d="${arc}"/><path stroke="${PEARL.mid}" stroke-width="5" d="${arc}"/><path stroke="${ICE.main}" stroke-width="2" d="${arc}"/></g>${pairs.reverse().map((i) => (i ? [-i, i] : [0]).map((a) => shard(...on(a, r - 5), ...on(a, r + (i ? 12 : 15)), 4.5)).join('')).join('')}`;
};
/** The way each blade of the halo points: right and up. 13 degrees between two. */
const RAYS = [[0, 1], [0.225, 0.974], [0.438, 0.899], [0.629, 0.777], [0.788, 0.616], [0.906, 0.423]] as const;
/** A breaking wave on her left: it rises from 50 228, leans out, and curls over at the top. `k` is its size, `shift` moves it out. */
const wave = (k: number, shift = 0) => `<g transform="translate(${(50 * (1 - k) - shift).toFixed(1)} ${(228 * (1 - k)).toFixed(1)}) scale(${k})" stroke-linejoin="round" stroke-linecap="round">
  <path fill="${DEEP.mid}" stroke="${INK}" stroke-width="${(3 / k).toFixed(1)}" d="M80 214C70 228 60 230 48 229C4 226 -34 196 -40 138C-45 82 -38 8 -4 -2C6 -5 13 6 8 20C2 12 -6 18 -9 34C-15 62 -14 104 2 138C14 164 40 192 80 214Z"/>
  <path fill="${DEEP.lo}" d="M76 211C36 192 12 166 0 140C-16 106 -17 62 -11 34C-9 26 -6 20 -2 17C-20 24 -26 70 -22 104C-16 156 14 200 76 211Z"/>
  <g fill="none" stroke="${ICE.main}"><path stroke-width="4" d="M44 222C4 218 -26 190 -31 140C-35 90 -31 40 -18 14"/><path stroke-width="2.500" d="M50 208C12 196 -14 160 -19 116M-28 176C-16 196 4 212 26 218"/></g>
  <path fill="${ICE.core}" stroke="${INK}" stroke-width="${(1.5 / k).toFixed(1)}" d="M-40 62C-38 28 -26 2 -6 -6C8 -10 17 4 11 24C9 17 6 15 3 15C4 22 1 27 -3 32C-3 25 -5 22 -9 21C-9 30 -13 37 -18 42C-17 33 -19 29 -23 27C-23 40 -30 52 -40 62Z"/></g>`;
const drops = disc(16, -14, 3.5, ICE.core) + disc(3, -19, 2.500, ICE.main) + disc(-33, -8, 3, ICE.core) + disc(-22, -20, 2, ICE.main) + disc(9, 36, 2.500, ICE.core);
const twice = (left: string) => `${left}<g transform="matrix(-1 0 0 1 200 0)">${left}</g>`;
/** The sea she calls: a ripple at the hem, then two small waves. */
const ripple = (tier: number) => (tier < 2 ? '' : twice(tier === 2 ? wave(0.36, 14) : wave(0.52)));
/** The final halo is wider than her hat, and the waves break higher than her head. */
const crownOfIce = `<path fill="none" stroke="${INK}" stroke-width="9" d="M42 13A74 74 0 0 1 158 13"/><path fill="none" stroke="${ICE.main}" stroke-width="3.500" d="M42 13A74 74 0 0 1 158 13"/>${[4, 3, 2, 1, 0].map((i) => (i ? [-i, i] : [0]).map((a) => { const [dx, dy] = RAYS[i]!, k = Math.sign(a), near = i % 2 ? 66 : 60, far = i % 2 ? 89 : 100; return shard(100 + k * dx * near, 59 - dy * near, 100 + k * dx * far, 59 - dy * far, i % 2 ? 6 : 8.5); }).join('')).join('')}`;
const waves = twice(wave(1) + drops);
const glacier = `${shard(86, 64, 72, 20, 7)}${shard(114, 64, 128, 20, 7)}${shard(100, 62, 100, 3, 10)}`;

const isla: DrawRobot = (tier, rebuild = 0, stripped = false) => {
  const id = tierId('isla', tier), last = tier === 4, hand = { x: 168, y: 134 };
  const shine = (x: number, y: number, rx: number, ry: number) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}-flare)"/>`;
  const mouth = [[173, 40, 24 + tier, 32, shine(173, 24, 10, 16)], [173, 26, 13, 21 + tier, shine(171, 60, 9, 40)], [158, 33, 17, 21, shine(187, 35, 13, 21)]] as const, [fx, fy, frx, fry, more] = mouth[rebuild];
  return {
    id, name: 'Isla', author: 'claude',
    idea: 'A tall mage in a flared bell skirt, with a manta for a hat and a crystal staff that holds a lens. In the end she stands in a whirlpool, under a halo of ice, between two waves.',
    sockets: SOCKETS,
    mounts: { left: { part: 'back', x: 32, y: 74, scale: 1, turn: 0 }, right: { part: 'back', x: 138, y: 66, scale: 0.85, turn: 0 }, hipLeft: { part: 'body', x: 68, y: 168, scale: 0.65, turn: -24 }, hipRight: { part: 'body', x: 132, y: 168, scale: 0.65, turn: 18 } },
    badge: { part: 'body', x: 100, y: 152, scale: 0.9, turn: 0 },
    motion: { base: 'sway', wings: 'fan', weight: 0.9 },
    parts: [
      { name: 'wings', pivot: { x: 100, y: 130 }, z: -1, svg: last ? waves + crownOfIce : ripple(tier) + halo(tier), ...(last ? { bleed: 45 } : {}) },
      { name: 'back', pivot: { x: 60, y: 98 }, z: 0, svg: back },
      { name: 'armBack', pivot: { x: 60, y: 96 }, z: 1, svg: armBack(tier, stripped) },
      { name: 'legs', pivot: { x: 100, y: 150 }, z: 1.5, svg: last ? whirl(id) : skirt(tier) },
      { name: 'body', pivot: { x: 100, y: 228 }, z: 2, svg: body(tier, stripped) + (last && !stripped ? prism(100, 112, 11, ICE) : '') },
      { name: 'head', pivot: { x: 100, y: 86 }, z: 3, svg: (last ? glacier : '') + head(tier, stripped) + (last ? plate('66 52 88 42 100 50 112 42 134 52 112 54 100 62 88 54', DAWN, 3) : '') },
      { name: 'armFront', pivot: { x: 142, y: 98 }, z: 4, svg: armFront(tier) },
      { name: 'prop', pivot: hand, z: 5, svg: staff(tier, rebuild) },
      flare(id, ICE, fx, fy, frx, fry, hand, more),
    ],
  };
};

export default isla;
