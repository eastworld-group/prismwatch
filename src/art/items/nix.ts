import { blade, bolts, BONE, both, disc, flat, INK, line, plate, seam, STEEL, type Energy, type Ramp } from '../kit';
import { teeth } from '../robots/nix';
import type { SetArt } from './index';

const CLOTH: Ramp = { lo: '#38205e', mid: '#7343bb', hi: '#ac7cf7', rim: '#ead9ff' };
const NIGHT: Ramp = { lo: '#1b1436', mid: '#36275d', hi: '#655397', rim: '#b7a5eb' };
const RIFT: Energy = { deep: '#751699', main: '#f149ff', core: '#ffdeff' };
const SCRAP = '#31b6a8';

// The thief stitches pieces of Rusty's old paintwork over the tears.
const patch = (x: number, y: number, turn: number) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})">${flat('-7 -6 7 -6 6 7 -6 6', INK)}${flat('-5 -4 5 -4 4 5 -5 4', SCRAP)}${line('-8 -2 -3 -2|3 2 8 2', BONE.rim, 2)}</g>`;

const gun: SetArt['gun'] = ({ tier, metal, built, grand, trim }) => {
  const pair = tier >= 4;
  const wheel = (x: number, y: number, radius: number) => teeth(x, y, radius, 8, -Math.PI / 2)
    + disc(x, y, radius * 0.49, metal.mid, INK, 2.5)
    + disc(x, y, radius * 0.29, NIGHT.lo, INK)
    + disc(x, y, radius * 0.2, RIFT.main) + disc(x - 1, y - 1, radius * 0.1, RIFT.core);
  const spine = plate('165 43 178 43 172 117 159 153 154 188 142 183 148 141 158 113', NIGHT, 4)
    + plate('144 158 165 161 160 183 140 179', CLOTH, 3)
    + line('145 163 161 169|144 169 159 175', BONE.hi, 3)
    + plate('151 119 163 95 180 108 170 137 147 153', metal, 4)
    + trim('153 141 165 131 173 110', 3)
    + (built ? patch(162, 119, 18) : bolts('162 117 159 124', INK));
  const track = plate('164 49 181 53 174 104 164 114 155 105', CLOTH, 3)
    + seam('172 53 165 102', RIFT, 4)
    + plate('157 80 178 83 176 92 155 89', metal, 2);
  const guard = built ? blade(168, 126, grand ? 195 : 191, grand ? 64 : 93, 6, 6, CLOTH, 9)
    + blade(158, 146, grand ? 194 : 181, 119, 6, 5, metal, 8) : '';
  return {
    prop: spine + guard + (pair ? wheel(166, 92, grand ? 22 : 20) : track)
      + wheel(173, built ? 47 : 44, built ? 25 : 22),
    light: RIFT, icon: [163, 102, built ? 143 : 139, 35],
  };
};

const pack: SetArt['pack'] = ({ metal, built, grand, trim }) => {
  const quiver = (x: number, y: number, turn: number) =>
    `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${grand ? 1 : built ? 0.91 : 0.82})">
      ${(built ? [-12, 0, 12] : [-8, 8]).map((dx) => `<g transform="translate(${dx} ${dx ? 5 : 0})">
        ${flat('-5 33 -5 8 0 -1 5 8 5 33', INK)}${flat('-3 33 -3 8 0 2 3 8 3 33', dx ? STEEL.rim : metal.hi)}
        ${line('0 9 0 27', RIFT.main, 2.5)}</g>`).join('')}
      ${plate('-17 24 17 24 11 69 0 81 -12 69', CLOTH, 4)}
      ${plate('-19 22 19 22 18 35 -18 35', metal, 3)}
      ${line('-14 40 12 53|-12 56 14 42', NIGHT.lo, 5)}
      ${built ? patch(0, 49, -12) : bolts('0 49', metal.hi, 5)}${trim('-10 62 0 70 10 62', 4)}
    </g>`;
  return {
    back: plate('33 87 130 73 138 109 92 148 38 134', NIGHT, 5)
      + plate('25 72 39 72 44 99 27 103', STEEL, 3)
      + (grand ? plate('44 82 118 73 114 125 77 145 49 130', CLOTH, 4) : '')
      + line('40 90 114 126|51 130 123 80', BONE.lo, 11)
      + plate('65 102 94 90 105 113 79 129', metal, 4) + patch(85, 109, -18)
      + quiver(23, 75, -10) + quiver(146, 66, 10),
    icon: [84, 108, grand ? 155 : 146, -5],
  };
};

const armour: SetArt['armour'] = ({ built, grand, metal, trim }) => {
  const cloak = both((m) =>
    plate(m('72 133 89 140 79 158 84 181 66 191 61 162'), CLOTH, 4)
    + flat(m('68 149 78 148 70 180'), NIGHT.lo)
    + (grand ? plate(m('68 144 81 174 96 186 79 197 64 202 68 182 56 191 60 165'), CLOTH, 4)
      + flat(m('64 155 69 175 58 187 68 167 74 156 80 186 68 198 73 178'), NIGHT.lo) : '')
    + plate(m(built ? '50 162 55 138 71 124 96 139 68 151' : '57 154 63 137 74 130 91 138 71 150'), CLOTH, 4)
    + plate(m(built ? '50 141 55 123 91 133 81 143 64 137' : '62 142 67 128 87 136 78 143'), metal, 3)
  );
  const boots = both((m) => plate(m('67 227 70 198 90 195 96 229'), NIGHT, 4)
    + plate(m('63 201 90 197 92 210 71 215'), CLOTH, 3)
    + plate(m('60 230 73 214 90 212 97 230'), metal, 4)
    + flat(m('69 228 81 218 77 228'), NIGHT.lo));
  return {
    body: cloak + trim('64 149 76 144 83 140|136 149 124 144 117 140', 3)
      + plate('75 177 99 183 125 178 120 190 91 195 74 189', CLOTH, 3)
      + plate('83 182 85 193 99 195 101 183', metal, 2) + patch(69, 137, 16),
    legs: built ? boots : '', icon: [100, built ? 177 : 162, built ? 112 : 92],
  };
};

const core: SetArt['core'] = ({ metal, built, grand, trim }) => {
  const stack = plate('46 100 57 96 64 136 79 147 75 157 52 145', NIGHT, 3)
    + plate('45 97 59 93 62 105 46 110', metal, 3)
    + line('49 119 60 115|50 125 61 121', BONE.mid, 3)
    + (grand ? blade(52, 95, 60, 84, -4, 5, CLOTH, 6) : '');
  return {
    back: built ? stack : '',
    body: `<path d="M100 147C83 127 62 151 81 169L100 184 119 169C138 151 117 127 100 147Z" fill="${metal.mid}" stroke="${INK}" stroke-width="3"/>`
      + flat('78 156 82 149 90 144 97 147 87 148', metal.hi)
      + flat('78 164 100 178 121 161 115 172 100 183 85 172', metal.lo)
      + trim('78 155 81 162 87 168|122 155 119 162 113 168', 3)
      + disc(100, 161, built ? 14.5 : 13, CLOTH.mid, INK)
      + (grand ? both((m) => flat(m('88 147 74 139 80 153'), RIFT.main)) : ''),
    fire: RIFT, icon: built ? [86, grand ? 134 : 139, grand ? 103 : 95] : [100, 162, 56],
  };
};

const helmet: SetArt['helmet'] = ({ built, grand, metal, trim }) => {
  const peak = grand ? '61 68 68 46 77 36 61 25 101 29 122 45 139 69'
    : built ? '63 68 72 43 85 28 107 34 120 43 136 69' : '67 69 76 47 94 33 115 38 133 69';
  const fold = grand ? '65 27 100 30 114 41 89 36' : built ? '73 46 85 30 104 35 87 36' : '76 50 94 40 100 44 89 45';
  return {
    underHead: plate(built ? '60 65 70 48 126 52 140 67 139 104 125 89 75 89 60 104'
      : '64 66 75 52 122 54 136 66 134 92 100 82 66 92', NIGHT, 3)
      + both((m) => flat(m(built ? '60 68 78 59 72 88 60 104 64 84' : '65 70 76 60 70 83 66 92'), CLOTH.mid))
      + flat('72 67 100 55 128 67 125 83 100 78 75 83', NIGHT.lo),
    head: plate(peak, CLOTH, 4) + flat(fold, CLOTH.hi)
      + plate('62 72 72 55 97 47 126 55 137 72 101 61', metal, 3)
      + trim('66 71 99 60 133 71', 3)
      + (built ? patch(81, 51, -22) : line('79 53 82 59|84 51 87 57', BONE.rim))
      + (grand ? blade(118, 58, 122, 30, 6, 4, metal, 6) : ''),
    icon: [100, built ? 66 : 68, built ? 87 : 80],
  };
};

const glove: SetArt['glove'] = ({ metal, built, grand, trim }) => {
  const claw = (x: number, y: number) => blade(x, 194, x + 3, y, 4, 4, metal, 6)
    + disc(x, 195, 4, NIGHT.mid, INK) + disc(x - 1, 194, 2, RIFT.main);
  const hand = blade(55, 185, 60, 205, -7, 5, CLOTH, 6)
    + plate('24 181 54 176 59 195 51 201 25 201', CLOTH, 4)
    + plate('29 173 58 168 59 181 25 186', NIGHT, 3) + trim('29 183 57 178', 4)
    + (grand ? blade(28, 191, 18, 169, 2, 4, metal, 6) : '')
    + (built ? line('36 173 39 179|42 172 45 178|48 171 51 177', BONE.rim, 2.5) : '')
    + claw(28, 216) + claw(41, 221) + claw(54, 215);
  return {
    armBack: `<g transform="translate(46 177) scale(${grand ? 1 : built ? 0.89 : 0.72}) translate(-46 -177)">${hand}</g>`,
    icon: [grand ? 42 : 44, grand ? 195 : built ? 193 : 190, grand ? 57 : built ? 51 : 42],
  };
};

const wings: SetArt['wings'] = ({ metal }) => both((m, left) => {
  const knife = (angle: number, size: number) =>
    `<g transform="translate(${left ? 42 : 158} 158) scale(${left ? size : -size} ${size}) rotate(${angle})">
      <path d="M-8 0L-19 -85 -12 -119 6 -149 1 -93 12 -22Z" fill="${CLOTH.mid}" stroke="${INK}" stroke-width="3"/>
      ${flat('-19 -85 -12 -119 6 -149 -9 -91 -8 -32', RIFT.main)}
      ${flat('-19 -85 -12 -119 6 -149 -14 -92 -10 -56', RIFT.core)}
      ${flat('-9 -91 6 -149 1 -93 12 -22', CLOTH.lo)}
      ${flat('-14 -64 5 -54 7 -38 -12 -45', metal.mid)}
    </g>`;
  return knife(-17, 0.99) + knife(-36, 0.84) + knife(-57, 0.57) + knife(-97, 0.46)
    + plate(m('10 158 29 137 76 149 55 184 22 175'), NIGHT, 4)
    + disc(left ? 31 : 169, 158, 12, metal.mid, INK, 3) + disc(left ? 31 : 169, 158, 6, RIFT.main, INK);
});

export default { gun, pack, armour, core, helmet, glove, wings, motion: 'fan' } satisfies SetArt;
