import { aura, blade, bolts, BONE, both, DAWN, edgeLight, flare, flat, flats, INK, line, mass, plate, prism, seam, SOCKETS, tierId, type DrawRobot, type Energy, type Ramp } from '../kit';

const NIGHT: Ramp = { lo: '#241848', mid: '#3d2c72', hi: '#5f49a8', rim: '#c9aeff' };
const VIOLET: Ramp = { lo: '#4a3090', mid: '#7a54cc', hi: '#a184ec', rim: '#eadcff' };
const TEAL: Ramp = { lo: '#1f4d52', mid: '#3b8580', hi: '#5aa89f', rim: '#b4f0e0' };
const RIFT: Energy = { deep: '#7a1f95', main: '#f050ff', core: '#ffeaff' };
const RED: Energy = { deep: '#8c1f1a', main: '#ff4a38', core: '#ffe3d2' };
const GREEN: Energy = { deep: '#2c7a3e', main: '#6fe08a', core: '#ecffe8' };
const BLUE: Energy = { deep: '#1f5a94', main: '#5ab8ff', core: '#e4f6ff' };
const EDGE = '#8b6fc4';
const VOID = '#05020d';

/** A black sun: a dark disc inside a ring of light. */
const eclipse = (x: number, y: number, r: number, width = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${VOID}" stroke="${RIFT.main}" stroke-width="${width * 1.8}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${RIFT.core}" stroke-width="${width * 0.7}"/>`;

const legs = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${plate('90 146 110 146 112 176 100 214 88 176', NIGHT, 4)}
  ${both((m) => `${plate(m('90 142 76 146 74 176 62 210 82 188 94 160'), VIOLET, 4)}
    ${mass(m('92 142 76 142 52 162 48 178 62 196 50 212 38 229 80 229 74 212 82 198 72 180 92 164'), EDGE)}
    ${plate(m('90 144 76 144 54 164 52 176 70 180 90 162'), NIGHT, 5)}${plate(m('54 178 70 180 80 198 68 210 60 206 64 196'), NIGHT, 4)}
    ${plate(m('52 211 62 206 60 218 56 229 39 229'), VIOLET, 4)}${plate(m('64 208 74 208 79 229 62 229'), VIOLET, 4)}
    ${plate(m('46 148 58 160 70 164 72 176 58 186 46 172'), VIOLET, 4)}`)}
  ${tier === 1 ? plate('36 142 54 152 74 156 78 174 60 192 44 176', BONE, 5) + flats('48 154 58 157 56 176 50 172', TEAL.mid) + plate('122 146 146 140 156 160 146 180 126 172', BONE, 5) + flats('140 148 146 147 148 164 141 170', TEAL.mid) : ''}
  ${up(2, both((m) => plate(m('40 138 54 152 74 156 78 174 62 190 48 176'), NIGHT, 5)))}
  ${up(1, both((m) => plate(m('30 206 48 194 64 198 66 212 48 216'), NIGHT, 4)))}
  ${up(2, both((m) => seam(m('44 150 58 168 62 182|100 156 100 196'), RIFT)))}`;
};

const body = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${tier === 4 ? '' : legs(tier)}
  ${mass('64 86 88 78 112 78 136 86 130 112 114 130 118 148 82 148 86 130 70 112', EDGE)}
  ${plate('86 134 114 134 116 146 100 158 84 146', VIOLET, 4)}
  ${both((m) => plate(m('66 88 88 80 96 90 82 104 72 106'), VIOLET, 5) + plate(m('74 108 86 104 92 114 88 124 80 120'), VIOLET, 3) + plate(m('82 124 92 122 96 130 94 138 86 134'), NIGHT, 3))}
  ${flat('100 84 122 98 118 122 100 136 82 122 78 98', VOID)}
  ${flats('100 86 104 100 100 104 96 100|100 134 104 120 100 116 96 120|80 100 92 106 92 111 81 108|120 100 108 106 108 111 119 108', RIFT.main)}
  ${eclipse(100, 110, tier >= 2 ? 14 : 11, tier >= 2 ? 4 : 3)}
  ${up(1, both((m) => plate(m('62 90 58 70 68 50 74 72 90 86 76 92'), NIGHT, 4)))}
  ${up(2, both((m) => seam(m('72 94 86 90|78 112 86 114'), RIFT, 1.8)))}`;
};

const head = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  const horn = '86 62 72 58 64 44 64 26 72 8 74 27 79 41 94 50';
  const right = '114 62 128 58 136 44 136 26 128 8 126 27 121 41 106 50';
  return `${flat('92 78 108 78 110 96 90 96', INK)}${tier === 3 ? corona : ''}
  ${plate(horn, NIGHT, 4)}${tier >= 2 ? plate(right, NIGHT, 4) : plate('114 62 128 58 136 45 134 33 128 38 126 31 121 41 106 50', NIGHT, 4)}
  ${tier === 0 ? '' : tier === 1 ? plate('119 62 131 57 139 43 134 36 122 48', TEAL, 3) + bolts('130 48 126 55', BONE.rim) : seam('70 22 69 42 78 54|130 22 131 42 122 54', RIFT)}
  ${plate('100 44 114 52 120 66 112 84 100 100 88 84 80 66 86 52', NIGHT, 5)}
  ${plate('100 42 108 52 104 66 100 72 96 66 92 52', VIOLET, 3)}
  ${flat('82 66 97 76 98 84 88 79', VOID)}${flat('118 66 103 76 102 84 112 79', VOID)}
  ${flat('84 69 96 77 96 81 89 77', RED.main)}${flat('88 72.500 96 77 96 79', RED.core)}${flat('116 69 104 77 104 81 111 77', BLUE.main)}${flat('112 72.500 104 77 104 79', BLUE.core)}
  ${flats('96 88 100 91 104 88 100 98', RIFT.main)}
  ${up(1, plate('74 66 84 72 94 94 82 86', BONE, 3) + plate('126 66 116 72 106 94 118 86', VIOLET, 3))}
  ${up(2, flat('100 46 105 56 100 68 95 56', VOID) + flat('100 48 103 56 100 66 97 56', GREEN.main) + flat('100 51 101.500 56 100 62 98.500 56', GREEN.core))}`;
};

const RAYS = [-100, -75, -50, -25, 0, 25, 50, 75, 100];
const corona = `<g fill="${RIFT.main}" stroke="${INK}" stroke-width="2">${RAYS.map((a, i) => `<path transform="rotate(${a} 100 58)" d="M90 18L100 ${i % 2 ? 8 : 2}L110 18Z"/>`).join('')}</g><path fill="${INK}" d="M66 86A44 44 0 1 1 134 86Z"/><path fill="${VOID}" stroke="${RIFT.main}" stroke-width="8" d="M71 84A39 39 0 1 1 129 84"/><path fill="none" stroke="${RIFT.core}" stroke-width="3" d="M71 84A39 39 0 1 1 129 84"/>`;

/** One claw is far too big for him. It was made for pulling cities apart. */
const armBack = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${mass('50 90 70 94 60 114 44 124 42 150 30 158 14 150 18 126 34 108', EDGE)}
  ${plate('20 128 38 114 44 126 40 150 26 156 16 148', NIGHT, 4)}
  ${plate('10 168 2 188 6 216 15 196 21 176', VIOLET, 3)}${plate('20 174 16 198 24 222 30 198 32 174', VIOLET, 3)}${plate('32 170 34 194 44 214 44 190 42 166', VIOLET, 3)}${plate('40 152 54 164 56 184 47 172 36 166', VIOLET, 3)}
  ${plate('10 150 34 142 46 154 42 172 26 180 8 172', NIGHT, 5)}${flat('18 156 34 152 36 164 22 168', VOID)}${flat('21 158 33 155 34 162 23 165', RIFT.main)}
  ${plate('32 104 40 86 56 80 72 90 70 108 52 118', BONE, 5)}${flats('38 100 46 84 52 82 44 108', TEAL.mid)}${bolts('62 90 62 102', BONE.lo)}
  ${up(1, plate('12 118 24 92 44 74 66 78 78 92 58 88 38 98 26 112', BONE, 5) + flats('28 98 44 80 50 80 36 96', TEAL.mid) + plate('2 140 14 124 24 118 20 138 12 154', NIGHT, 4))}
  ${up(2, seam('24 128 34 120|9 192 8 206|24 194 24 212|38 188 41 204', RIFT, 1.8))}`;
};

const armFront = (tier: number) => `${mass('130 90 148 92 160 110 164 126 174 134 166 152 148 148 142 122', EDGE)}${plate('142 116 158 112 168 134 158 146 146 142', NIGHT, 4)}
  ${plate('126 96 134 78 152 70 150 84 162 92 160 108 142 116', VIOLET, 5)}
  ${tier >= 1 ? plate('122 94 130 72 144 50 146 70 164 60 160 76 174 84 170 102 152 92 134 98', NIGHT, 5) : ''}`;

/** Two fangs grown around a hole in the light. */
const fangs = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  const fang = tier >= 2 ? '152 106 145 82 144.500 50 151 28 163 10 159 34 156 54 158 78 166 98' : '154 104 146 80 145 54 152 32 164 14 159 36 157 56 160 78 166 98';
  return `${up(2, plate('152 122 136 108 128 86 128 60 138 84 156 102', VIOLET, 4))}${flat('166 30 176 30 178 100 164 100', RIFT.deep)}${flat('168 30 174 30 175 100 167 100', RIFT.main)}${flat('170 30 172 30 172 100 170 100', RIFT.core)}
  ${both((m) => up(2, plate(m('152 114 146 106 144.500 90 145 74 150 92 160 102'), VIOLET, 3)) + plate(m(fang), NIGHT, 5) + line(m(tier >= 2 ? '161 16 155 36 152 54 156 80' : '162 21 157 38 154.500 56 157 80'), RIFT.main, 2), 171)}
  ${eclipse(172, 24, tier >= 2 ? 8 : 6.5, 2.500)}
  ${plate('154 58 188 58 184 68 171 72 158 68', VIOLET, 3)}
  ${plate('152 98 190 98 197 116 190 146 171 166 152 146 145 116', NIGHT, 6)}${plate('158 102 184 102 188 114 180 126 162 126 154 114', VIOLET, 4)}
  ${flats('155 132 164 134 166 150 158 144|187 132 178 134 176 150 184 144', RIFT.main)}${eclipse(171, 114, 5, 2)}`;
};

const TALONS = ['14 26 4 44 3 66 14 84 36 98 42 86 24 74 15 58 14 42', '49 19 40 36 40 54 48 70 58 88 66 76 55 60 51 46 50 32', '30 12 20 32 19 54 28 74 46 94 54 82 40 64 33 48 32 28'];
const back = (tier: number) => {
  const up = (from: number, svg: string) => (tier >= from ? svg : '');
  return `${tier === 3 ? wings : ''}${tier === 2 ? coat : ''}${tier === 4 ? '' : up(2, tail)}${tier === 2 ? plate('66 8 59 26 58 44 62 60 70 80 78 70 71 54 68 40 67 24', VIOLET, 3) : ''}${up(2, plate('2 62 3 84 14 104 34 112 40 100 22 92 10 78', VIOLET, 3))}
  ${TALONS.map((t) => plate(t, NIGHT, 4)).join('')}
  ${line('15.500 38 17 56 26 72|51 30 53 46 58 60|31.500 24 34.500 46 42 62', RIFT.main, tier >= 2 ? 3 : 2)}${up(2, line('15.500 40 17 56 26 72|51 32 53 46 58 60|31.500 26 34.500 46 42 62', RIFT.core, 1))}
  ${plate('32 86 50 74 72 80 76 102 58 114 38 104', VIOLET, 5)}${eclipse(54, 94, 6, 2)}`;
};

/** What is left of the wings he came down on. */
const wings = both((m) => ['80 118 46 144 18 172 5 208 30 192 58 172 84 146', '86 138 62 168 40 200 30 229 54 214 74 192 92 160']
  .map((w) => plate(m(w), VIOLET, 5)).join('') + line(m('12 197 28 178 56 156|38 220 50 202 70 176'), RIFT.main, 3) + line(m('12 197 28 178 56 156|38 220 50 202 70 176'), RIFT.core, 1));

/** A bladed tail, curled up on the side away from the claw. */
const tail = mass('104 158 130 190 158 206 178 200 186 184 190 190 184 210 162 222 130 212 100 180', EDGE) + plate('112 172 126 184 128 202 112 190', NIGHT, 3) + plate('130 188 148 200 146 214 130 206', NIGHT, 3) + plate('152 202 172 202 170 216 150 216', NIGHT, 3)
  + plate('174 204 178 186 192 160 197 178 192 200 180 214', VIOLET, 4) + line('181 204 185 190 191 174', RIFT.main);

// The final machine: a reaper. He no longer stands. He hangs over a hole in the ground, with a fan of scythes behind him.
const scythe = (x0: number, y0: number, x1: number, y1: number, bend: number, w: number, c: Ramp = NIGHT) => blade(x0, y0, x1, y1, bend, w, c, w * 0.7) + edgeLight(x0, y0, x1, y1, bend, w, RIFT, 3, w * 0.7);
/** The same scythe on both sides. */
const pair = (x0: number, y0: number, x1: number, y1: number, bend: number, w: number, c?: Ramp) => scythe(x0, y0, x1, y1, bend, w, c) + scythe(200 - x0, y0, 200 - x1, y1, -bend, w, c);
/** The first two, folded down like the tails of a coat. */
const coat = pair(84, 136, 30, 214, -14, 9, VIOLET);
const fan = blade(100, 70, 100, 3, 0, 9, DAWN, 6) + pair(92, 84, 78, 3, 7, 10) + pair(76, 110, 2, 112, -16, 10) + pair(76, 122, 3, 168, -16, 11, VIOLET) + pair(82, 134, 14, 226, -17, 12) + pair(92, 150, 52, 206, -9, 8, VIOLET);
const hover = (id: string) => `${aura(`${id}-rift`, 100, 214, 80, 25, RIFT.main, 0.7)}<ellipse cx="100" cy="222" rx="44" ry="9" fill="${VOID}" stroke="${RIFT.main}" stroke-width="5"/><ellipse cx="100" cy="222" rx="44" ry="9" fill="none" stroke="${RIFT.core}" stroke-width="1.500"/>
  ${plate('91 194 109 194 106 210 100 225 94 210', NIGHT, 4)}${plate('86 172 114 172 111 194 100 203 89 194', NIGHT, 5)}${plate('80 148 120 148 117 172 100 183 83 172', NIGHT, 5)}${plate('80 138 120 138 124 152 100 164 76 152', DAWN, 4)}
  ${seam('90 176 100 182 110 176|93 197 100 202 107 197', RIFT)}${both((m) => plate(m('80 146 66 150 56 168 62 184 70 168 82 162'), VIOLET, 4))}`;
const mantle = both((m) => plate(m('58 92 50 66 64 40 70 66 88 80 98 96 78 92'), NIGHT, 4) + plate(m('62 92 70 78 86 84 98 98 80 96'), DAWN, 3));

const nix: DrawRobot = (tier) => {
  const id = tierId('nix', tier), last = tier === 4, hand = { x: 171, y: 134 };
  return {
    id, name: 'Nix', author: 'claude',
    idea: 'A horned invader with one city-made shoulder: crescent horns, one monstrous claw, talons for launchers and two fangs around a black sun.',
    sockets: SOCKETS,
    parts: [
      { name: 'back', pivot: { x: 56, y: 96 }, z: 0, svg: (last ? aura(`${id}-sky`, 100, 90, 98, 88, RIFT.main, 0.35) + fan : '') + back(tier) },
      { name: 'armBack', pivot: { x: 56, y: 98 }, z: 1, svg: armBack(tier) + (last ? plate('8 152 36 142 48 154 46 162 34 152 8 160', DAWN, 3) : '') },
      { name: 'body', pivot: { x: 100, y: 228 }, z: 2, svg: last ? hover(id) + body(tier) + mantle + eclipse(100, 117, 15, 4) + prism(100, 117, 8, RIFT) : body(tier) },
      { name: 'head', pivot: { x: 100, y: 88 }, z: 3, svg: head(tier) + (last ? both((m) => plate(m('70 62 84 54 97 62 100 72 84 64'), DAWN, 3)) + prism(100, 52, 8, GREEN) : '') },
      { name: 'armFront', pivot: { x: 144, y: 98 }, z: 4, svg: armFront(tier) },
      { name: 'prop', pivot: hand, z: 5, svg: fangs(tier) + (last ? plate('150 52 192 52 188 64 171 72 154 64', DAWN, 4) + plate('146 118 158 126 171 130 184 126 196 118 190 146 171 168 152 146', DAWN, 5) + prism(171, 146, 9, RIFT) : '') },
      flare(id, RIFT, 172, 24, 18 + tier * 2, 19, hand),
    ],
  };
};

export default nix;
