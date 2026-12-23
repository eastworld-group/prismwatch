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

const gun: SetArt['gun'] = ({ metal, trim }) => {
  const wheel = (x: number, y: number, radius: number) => teeth(x, y, radius, 8, -Math.PI / 2)
    + disc(x, y, radius * 0.49, metal.mid, INK, 2.5)
    + disc(x, y, radius * 0.29, NIGHT.lo, INK)
    + disc(x, y, radius * 0.2, RIFT.main) + disc(x - 1, y - 1, radius * 0.1, RIFT.core);
  const spine = plate('165 43 178 43 172 117 159 153 154 188 142 183 148 141 158 113', NIGHT, 4)
    + plate('144 158 165 161 160 183 140 179', CLOTH, 3)
    + line('145 163 161 169|144 169 159 175', BONE.hi, 3)
    + plate('151 119 163 95 180 108 170 137 147 153', metal, 4)
    + trim('153 141 165 131 173 110', 3)
    + bolts('162 117 159 124', INK);
  const track = plate('164 49 181 53 174 104 164 114 155 105', CLOTH, 3)
    + seam('172 53 165 102', RIFT, 4)
    + plate('157 80 178 83 176 92 155 89', metal, 2);
  return {
    prop: spine + track
      + wheel(173, 44, 22),
    light: RIFT, icon: [163, 102, 139, 35],
  };
};

const pack: SetArt['pack'] = ({ metal, trim }) => {
  const quiver = (x: number, y: number, turn: number) =>
    `<g transform="translate(${x} ${y}) rotate(${turn}) scale(0.82)">
      ${([-8, 8]).map((dx) => `<g transform="translate(${dx} ${dx ? 5 : 0})">
        ${flat('-5 33 -5 8 0 -1 5 8 5 33', INK)}${flat('-3 33 -3 8 0 2 3 8 3 33', dx ? STEEL.rim : metal.hi)}
        ${line('0 9 0 27', RIFT.main, 2.5)}</g>`).join('')}
      ${plate('-17 24 17 24 11 69 0 81 -12 69', CLOTH, 4)}
      ${plate('-19 22 19 22 18 35 -18 35', metal, 3)}
      ${line('-14 40 12 53|-12 56 14 42', NIGHT.lo, 5)}
      ${bolts('0 49', metal.hi, 5)}${trim('-10 62 0 70 10 62', 4)}
    </g>`;
  return {
    back: plate('33 87 130 73 138 109 92 148 38 134', NIGHT, 5)
      + plate('25 72 39 72 44 99 27 103', STEEL, 3)
      + line('40 90 114 126|51 130 123 80', BONE.lo, 11)
      + plate('65 102 94 90 105 113 79 129', metal, 4) + patch(85, 109, -18)
      + quiver(23, 75, -10) + quiver(146, 66, 10),
    icon: [84, 108, 146, -5],
  };
};

const armour: SetArt['armour'] = ({ metal, trim }) => {
  const cloak = both((m) =>
    plate(m('72 133 89 140 79 158 84 181 66 191 61 162'), CLOTH, 4)
    + flat(m('68 149 78 148 70 180'), NIGHT.lo)
    + plate(m('57 154 63 137 74 130 91 138 71 150'), CLOTH, 4)
    + plate(m('62 142 67 128 87 136 78 143'), metal, 3)
  );
  return {
    body: cloak + trim('64 149 76 144 83 140|136 149 124 144 117 140', 3)
      + plate('75 177 99 183 125 178 120 190 91 195 74 189', CLOTH, 3)
      + plate('83 182 85 193 99 195 101 183', metal, 2) + patch(69, 137, 16),
    icon: [100, 162, 92],
  };
};

const core: SetArt['core'] = ({ metal, trim }) => {
  return {
    body: `<path d="M100 147C83 127 62 151 81 169L100 184 119 169C138 151 117 127 100 147Z" fill="${metal.mid}" stroke="${INK}" stroke-width="3"/>`
      + flat('78 156 82 149 90 144 97 147 87 148', metal.hi)
      + flat('78 164 100 178 121 161 115 172 100 183 85 172', metal.lo)
      + trim('78 155 81 162 87 168|122 155 119 162 113 168', 3)
      + disc(100, 161, 13, CLOTH.mid, INK),
    fire: RIFT, icon: [100, 162, 56],
  };
};

const helmet: SetArt['helmet'] = ({ metal, trim }) => {
  const peak = '67 69 76 47 94 33 115 38 133 69';
  const fold = '76 50 94 40 100 44 89 45';
  return {
    underHead: plate('64 66 75 52 122 54 136 66 134 92 100 82 66 92', NIGHT, 3)
      + both((m) => flat(m('65 70 76 60 70 83 66 92'), CLOTH.mid))
      + flat('72 67 100 55 128 67 125 83 100 78 75 83', NIGHT.lo),
    head: plate(peak, CLOTH, 4) + flat(fold, CLOTH.hi)
      + plate('62 72 72 55 97 47 126 55 137 72 101 61', metal, 3)
      + trim('66 71 99 60 133 71', 3)
      + line('79 53 82 59|84 51 87 57', BONE.rim),
    icon: [100, 68, 80],
  };
};

const glove: SetArt['glove'] = ({ metal, trim }) => {
  const claw = (x: number, y: number) => blade(x, 194, x + 3, y, 4, 4, metal, 6)
    + disc(x, 195, 4, NIGHT.mid, INK) + disc(x - 1, 194, 2, RIFT.main);
  const hand = blade(55, 185, 60, 205, -7, 5, CLOTH, 6)
    + plate('24 181 54 176 59 195 51 201 25 201', CLOTH, 4)
    + plate('29 173 58 168 59 181 25 186', NIGHT, 3) + trim('29 183 57 178', 4)
    + claw(28, 216) + claw(41, 221) + claw(54, 215);
  return {
    armBack: `<g transform="translate(46 177) scale(0.72) translate(-46 -177)">${hand}</g>`,
    icon: [44, 190, 42],
  };
};

export default { gun, pack, armour, core, helmet, glove } satisfies SetArt;
