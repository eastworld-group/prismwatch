import { bolts, BONE, both, disc, flare, flat, flats, INK, line, mass, mirror, plate, seam, SOCKETS, tierId, type DrawRobot, type Energy, type Ramp } from '../kit';

const RED: Ramp = { lo: '#7d1f33', mid: '#c9303c', hi: '#ec5148', rim: '#ffb09a' };
const DARK: Ramp = { lo: '#232c40', mid: '#3d4a63', hi: '#5a6a85', rim: '#a3b9cf' };
const DARK_RIM: Ramp = { lo: '#3d4a63', mid: '#7687a3', hi: '#9db0c8', rim: '#e3eef7' };
const HOT: Energy = { deep: '#a33a12', main: '#ff8a2e', core: '#fff0b8' };
const EDGE = '#6a7c98';

/** An exhaust pipe that ends at a launch point. The missile sits in its mouth. */
function pipe(x: number, y: number, turn: number, from: string, r: number, tip = '#ff5a47') {
  const d = `M${from}L${x} ${y + 22}`;
  return `<g fill="none" stroke-linejoin="round"><path stroke="${EDGE}" stroke-width="${r * 2 + 4}" d="${d}"/><path stroke="${INK}" stroke-width="${r * 2 + 1}" d="${d}"/><path stroke="${DARK.hi}" stroke-width="${r * 2 - 3}" d="${d}"/><path stroke="${DARK.rim}" stroke-width="2.5" transform="translate(${-r * 0.45} 0)" d="${d}"/></g>
  <g transform="translate(${x} ${y}) rotate(${turn})">${flats(`${2 - r} 18 ${2 - r} 10 0 0 ${r - 2} 10 ${r - 2} 18`, tip)}${flats(`${2 - r} 18 ${2 - r} 10 0 0 -1 18`, '#ffba92')}${plate(`${-r - 1} 19 ${r + 1} 14 ${r + 1} 30 ${-r - 1} 30`, DARK_RIM, 3)}</g>`;
}
/** A short side exhaust that spits fire. */
const jet = (points: string, fire: string, core: string) => flat(fire, HOT.main) + flat(core, HOT.core) + plate(points, DARK_RIM, 4);

function wheel(x: number, y: number, r: number, tier: number) {
  const spokes = [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a} ${x} ${y})" d="M${x - 3} ${y}L${x - 5} ${y - r * 0.58}H${x + 5}L${x + 3} ${y}Z"/>`).join('');
  const treads = Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} ${x} ${y})" d="M${x - 2.5} ${y - r + 1}h5v4h-5Z"/>`).join('');
  return `${disc(x, y, r - 1, INK, EDGE)}<g fill="#51617c">${treads}</g>${disc(x, y, r * 0.68, tier >= 2 ? HOT.deep : DARK.lo, tier >= 2 ? HOT.main : DARK.rim, 2.5)}<g fill="${tier >= 2 ? HOT.core : BONE.mid}">${spokes}</g>${disc(x, y, r * 0.24, RED.mid, INK)}`;
}

const legs = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  const fire = '0 228 2 208 0 184 9 194 6 164 22 180 40 172 62 182 66 200 74 182 78 202 88 192 86 210 97 204 86 228 60 227 40 230 14 229';
  const blaze = '6 226 6 208 12 212 12 194 26 192 60 200 68 214 74 202 76 216 84 212 78 226 40 229';
  return `${up(2, nitro)}${up(3, flat(fire, HOT.main) + flat(mirror(fire, 99.5), HOT.main) + flat(blaze, HOT.core) + flat(mirror(blaze, 99.5), HOT.core))}${mass('80 138 102 142 84 170 66 178 58 204 40 210 34 194 44 160', EDGE)}${mass('98 142 122 136 154 160 172 196 160 210 144 202 132 176 112 168', EDGE)}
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

const torso = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${mass('62 88 82 78 122 78 142 88 134 116 116 140 120 152 80 152 84 138 68 116', EDGE)}
  ${plate('82 134 116 134 120 150 100 158 78 150', DARK, 4)}${flats('86 140 112 140 110 144 88 144', INK)}
  ${plate('60 90 82 80 98 92 96 132 84 132 68 114', RED, 5)}${plate('142 90 122 80 104 92 106 132 116 132 134 114', RED, 5)}
  ${flats('74 84 81 81 92 128 86 130', BONE.mid)}${flats('74 84 77 82.500 88 129 86 130', BONE.rim)}
  ${flat('90 86 101 98 112 86 110 126 101 138 92 126', INK)}${flats('95 96 101 102 107 96 106 102 101 108 96 102|96 107 101 112 106 107 105 112 101 117 97 112|97 117 101 122 105 117 104 122 101 127 98 122', HOT.main)}${flats('97 98 101 102 105 98 101 105|98 109 101 112 104 109 101 114', HOT.core)}
  ${up(1, plate('72 76 84 64 92 78 100 92 84 92', DARK, 4) + plate('130 76 118 64 112 78 104 92 118 92', DARK, 4) + plate('74 138 96 144 88 168 72 164', RED, 4) + plate('126 138 106 144 114 168 130 164', RED, 4))}
  ${up(2, seam('66 104 78 124 84 134|136 104 124 124 118 134', HOT))}`;
};

const head = (tier: number) => {
  const fin = tier >= 3
    ? plate('92 54 60 34 66 7 84 25 92 5 104 24 118 4 122 30 126 54', RED, 5) + flats('90 46 72 32 74 18 86 32 94 14 102 32 112 14 114 46', HOT.main) + flats('92 48 80 36 88 40 95 26 102 40 109 26 110 48', HOT.core)
    : tier >= 1 ? plate('120 54 92 60 60 38 64 12 92 34', RED, 5) + flats('88 48 70 33 71 26 94 43', BONE.mid) : plate('112 54 92 58 66 38 68 20 92 38', RED, 4);
  return `${flat('88 78 114 78 112 96 92 96', INK)}${fin}
  ${plate('78 70 82 54 98 46 118 48 130 60 128 74 116 86 100 92 86 84', DARK, 4)}
  ${plate('78 66 82 52 98 44 118 46 131 59 128 66 104 72', RED, 5)}${flats('96 45 106 45 110 70 104 72', BONE.mid)}${flat('96 45 100 45 106 71 104 72', BONE.rim)}
  ${flat('78 66 104 72 131 64 129 80 106 87 82 81', INK)}${flat('81 70 104 76 128 68 126 77 106 83 84 78', HOT.main)}${flat('81 70 104 76 128 68 127 71 104 79.500 82 73', HOT.core)}${flat('112 73.500 117 72 113 81 108 82.500', RED.mid)}
  ${plate('86 82 106 88 122 82 117 95 107 101 94 96', RED, 4)}${flats('97 91 100 92 100 96 97 95|103 93 106 94 106 97 103 96|109 93 112 92 111 96 109 96', INK)}
  ${tier >= 1 ? plate('76 60 82 72 88 88 76 82 70 68', BONE, 3) + plate('132 58 126 72 120 86 132 78 136 66', BONE, 3) : ''}`;
};

const armBack = (tier: number) => `${mass('40 92 60 94 54 118 44 128 58 146 50 160 36 160 22 132 30 112', EDGE)}
  ${plate('22 128 40 122 60 148 50 158 38 156', DARK, 4)}${plate('18 134 28 126 46 154 36 160 14 172', RED, 4)}
  ${plate('40 150 54 144 64 154 60 168 48 172 38 164', DARK, 4)}${line('48 158 46 168|54 156 53 168', INK)}
  ${plate('26 106 32 88 52 80 68 88 64 108 44 116', RED, 6)}${flats('40 86 48 83 46 113 38 113', BONE.mid)}
  ${tier >= 1 ? plate('8 104 20 80 48 70 70 82 68 94 44 90 26 100', BONE, 5) + flats('30 84 38 80 36 88 28 92', RED.mid) : ''}${tier >= 2 ? seam('28 134 42 154', HOT) : ''}`;

const armFront = (tier: number) => `${mass('130 90 150 84 164 104 166 128 178 136 166 154 146 148 140 120', EDGE)}
  ${plate('142 118 160 112 172 134 160 150 146 142', DARK, 4)}${plate('128 104 130 86 146 80 162 90 164 108 146 118', RED, 6)}${flats('142 82 150 82 154 112 147 116', BONE.mid)}
  ${tier >= 1 ? plate('124 92 130 74 150 68 166 80 170 98 150 88 134 98', BONE, 5) : ''}`;

const barrel = (x: number, top: number, end: number, w = 7) =>
  mass(`${x - w / 2} ${top} ${x + w / 2} ${top} ${x + w / 2} ${end} ${x - w / 2} ${end}`, DARK.rim, DARK.mid) + flat(`${x - w / 2 + 1} ${top + 1} ${x + w / 2 - 1} ${top + 1} ${x + w / 2 - 1} ${top + 5} ${x - w / 2 + 1} ${top + 5}`, HOT.core) + flat(`${x - w / 2 + 1} ${top + 5} ${x + w / 2 - 1} ${top + 5} ${x + w / 2 - 1} ${top + 11} ${x - w / 2 + 1} ${top + 11}`, HOT.main);
const gun = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `<g transform="rotate(4 166 136)">${up(2, barrel(150, 30, 100, 10) + barrel(185, 30, 100, 10))}${barrel(159, 25, 100)}${barrel(177, 25, 100)}${barrel(168, 18, 100, 9)}
  ${plate('152 46 184 46 184 54 152 54', DARK, 3)}${tier >= 2 ? plate('142 62 192 62 192 82 184 92 150 92 142 82', RED, 5) + flats('156 62 163 62 159 92 152 92', BONE.mid) : plate('154 70 182 70 182 78 154 78', DARK, 3)}
  ${plate('152 94 184 94 190 106 190 146 180 160 156 160 146 146 146 106', RED, 5)}${flats('153 108 183 108 183 113 153 113|153 118 183 118 183 123 153 123', INK)}
  ${disc(168, 140, 15, INK, EDGE)}${disc(168, 140, 10, DARK.mid)}${disc(168, 140, 5, tier >= 2 ? HOT.main : BONE.mid)}</g>`;
};

const back = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${up(2, jet('6 74 24 86 20 100 2 88', '6 78 2 90 4 66 0 54 14 62 14 46 24 66 24 86', '8 78 8 66 14 72 18 64 20 82') + jet('8 98 28 104 28 118 6 114', '10 100 6 116 2 100 0 84 12 92 26 100', '8 102 6 94 14 98') + pipe(65, 30, 14, '64 100L64 60', 7, '#ffb14a'))}
  ${pipe(14, 26, -8, '48 108L18 78', 6.5)}${pipe(49, 19, 6, '58 108L50 70', 6.5)}${pipe(30, 12, -3, '52 108L32 70', 7.5)}
  ${plate('34 88 66 84 74 110 48 118', DARK, 4)}${bolts('42 94 60 91', DARK.rim)}`;
};

const juno: DrawRobot = (tier) => {
  const id = tierId('juno', tier), hand = { x: 166, y: 136 };
  return {
    id, name: 'Juno', author: 'claude',
    idea: 'A lean racer lunges on two big wheels, fin swept back, exhaust pipes for launchers and a long gatling in her hand.',
    sockets: SOCKETS,
    parts: [
      { name: 'back', pivot: { x: 54, y: 100 }, z: 0, svg: back(tier) },
      { name: 'armBack', pivot: { x: 50, y: 98 }, z: 1, svg: armBack(tier) },
      { name: 'body', pivot: { x: 100, y: 228 }, z: 2, svg: legs(tier) + torso(tier) },
      { name: 'head', pivot: { x: 102, y: 88 }, z: 3, svg: head(tier) },
      { name: 'armFront', pivot: { x: 144, y: 98 }, z: 4, svg: armFront(tier) },
      { name: 'prop', pivot: hand, z: 5, svg: gun(tier) },
      flare(id, HOT, 174, 24, 17 + tier * 2, 19 + tier, hand),
    ],
  };
};

export default juno;
