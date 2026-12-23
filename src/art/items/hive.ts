import { both, disc, flat, flats, INK, line, plate, type Energy, type Ramp } from '../kit';
import type { SetArt } from './index';

const WAX: Ramp = { lo: '#c36212', mid: '#ffbd16', hi: '#ffea51', rim: '#fffcd4' };
const SHELL: Ramp = { lo: '#181929', mid: '#353042', hi: '#685761', rim: '#a49786' };
const HONEY: Energy = { deep: '#bd480d', main: '#ffae12', core: '#fff8a7' };
const SKY = '#64eeff';

const hex = (x: number, y: number, r: number) => {
  const w = r * 0.87, h = r / 2;
  return `${x} ${y-r} ${x+w} ${y-h} ${x+w} ${y+h} ${x} ${y+r} ${x-w} ${y+h} ${x-w} ${y-h}`;
};
const cell = (x: number, y: number, r: number) =>
  flat(hex(x, y, r), INK) + flat(hex(x, y, r * 0.72), WAX.lo)
  + flat(hex(x, y - r * 0.1, r * 0.56), WAX.hi) + flat(hex(x - r * 0.12, y - r * 0.24, r * 0.25), WAX.rim);

const wingsOut = `<path fill="${SKY}" stroke="${INK}" stroke-width="2" d="M-4 3C-36 -3 -20 -32 -10 -14ZM4 3C36 -3 20 -32 10 -14Z"/><path fill="white" d="M-16 -5Q-24 -15 -15 -16L-13 -14Q-18 -14 -16 -5M16 -5Q24 -15 15 -16L13 -14Q18 -14 16 -5"/>`;

const gun: SetArt['gun'] = ({ metal, trim }) => {
  const tube = (x: number, tilt: number, w: number) =>
    `<g transform="translate(${x} 22) rotate(${tilt}) scale(${w} 1)">
      ${plate('-9 37 -9 15 0 0 9 15 9 37', WAX, 3)}
      ${line('-8 21 8 21', SHELL.lo, 6)}
      ${plate('-13 31 13 31 11 75 0 90 -11 75', metal, 4)}
      ${flat('-10 42 10 42 8 61 0 72 -8 61', SHELL.lo)}
      ${line('-6 50 6 50|-5 57 5 57', WAX.mid, 4)}
    </g>`;
  const launch = tube(173, 0, 1);
  const vanes = `<g transform="translate(175 87) scale(1.06 1.7)">${wingsOut}</g>`;
  return {
    prop: `<g transform="rotate(8.08 173 22)">
      ${plate('164 121 182 121 183 183 173 192 163 183', SHELL, 3)}
      ${plate('161 158 185 158 184 178 162 178', metal, 3)}
      ${line('164 165 182 165|164 171 182 171', SHELL.mid, 3)}
      ${launch}${vanes}
      ${plate('157 94 173 84 189 94 187 132 173 149 159 132', WAX, 5)}
      ${line('158 126 173 136 188 126', SHELL.lo, 7)}
      ${flat('161 115 158 109 161 103 164 102', WAX.rim)}
      ${trim('159 96 173 89 187 96', 4)}
      ${cell(173, 112, 13)}
    </g>`,
    light: HONEY, icon: [162, 106, 136, 37],
  };
};

const pack: SetArt['pack'] = ({ metal, trim }) => {
  const pod = (x: number, y: number) =>
    `<g transform="translate(${x} ${y}) scale(0.74)">
      ${plate('-12 1 12 1 21 25 18 48 0 68 -18 48 -21 25', WAX, 5)}
      ${flats('-18 17 18 17 20 24 -20 24|-18 42 18 42 16 50 -16 50', SHELL.lo)}
      ${plate(hex(0, 32, 20), metal, 4)}
      ${cell(0, 32, 13)}${trim('-13 8 13 8', 4)}

    </g>`;
  return {
    back: plate('28 93 88 75 142 87 133 119 87 150 35 128', SHELL, 5)
      + line('45 99 118 94|45 111 118 106', WAX.lo, 5)
      + plate(hex(84, 111, 31), metal, 5)
      + cell(84, 111, 22)
      + pod(32, 73) + pod(139, 65),
    icon: [85, 109, 143, -5],
  };
};

const armour: SetArt['armour'] = ({ metal, trim }) => {
  const pads = both((m, left) => plate(m('65 138 84 146 78 163 85 183 71 184 64 159'), SHELL, 3)
    + line(m('67 153 73 177'), WAX.mid, 5)
    + plate(m(hex(69, 142, 15)), metal, 3)
    + cell(left ? 69 : 131, 142, 10));
  return {
    body: pads + plate('72 179 98 182 128 179 122 190 100 198 78 190', SHELL, 3)
      + trim('76 182 100 188 124 182', 4) + plate(hex(100, 189, 10), WAX, 3),
    icon: [100, 163, 94],
  };
};

const core: SetArt['core'] = ({ metal, trim }) => {
  return {
    body: both((m) => plate(m(hex(82, 161, 11)), WAX, 3))
      + plate(hex(100, 161, 19), metal, 3)
      + trim('87 169 100 176 113 169', 3),
    fire: HONEY, icon: [100, 161, 61],
  };
};

const helmet: SetArt['helmet'] = ({ metal, trim }) => {
  const feeler = (rod: string, x: number, y: number) => line(rod, INK, 8) + line(rod, metal.mid, 4)
    + disc(x, y, 6, WAX.mid, INK, 3)
    + disc(x - 2, y - 2, 2.5, WAX.rim);
  const tips = feeler('90 57 86 48 77 43', 77, 43) + feeler('108 57 109 47 116 40', 116, 40);
  return {
    head: plate('68 68 77 55 123 55 132 68', WAX, 4)
      + line('76 61 124 61', SHELL.lo, 6) + tips
      + plate('65 62 135 62 132 72 68 72', metal, 3)
      + trim('70 67 130 67', 3)
      + cell(100, 61, 9),
    icon: [98, 53, 74],
  };
};

const glove: SetArt['glove'] = ({ metal, trim }) => {
  const fist = plate('31 171 59 171 58 185 31 185', metal, 3)
    + trim('33 177 57 177', 3)
    + plate('52 185 64 181 68 191 59 202 51 199', metal, 3)
    + plate('24 192 33 182 52 182 60 194 55 211 41 221 26 210', WAX, 4)
    + flats('25 196 59 196 58 202 26 202|27 207 56 207 51 213 33 213', SHELL.lo)
    + (plate(hex(41, 192, 10), metal, 3));
  return {
    armBack: `<g transform="translate(46 177) scale(0.77) translate(-46 -177)">${fist}</g>`,
    icon: [44, 192, 43],
  };
};

export default { gun, pack, armour, core, helmet, glove } satisfies SetArt;
