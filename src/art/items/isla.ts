import { both, disc, flat, flats, INK, line, plate, seam, type Energy, type Ramp } from '../kit';
import type { SetArt } from './index';

const ICE: Ramp = { lo: '#285da6', mid: '#52bef6', hi: '#a2f6ff', rim: '#ffffff' };
const SNOW: Ramp = { lo: '#709ede', mid: '#e4fbff', hi: '#ffffff', rim: '#ffffff' };
const NIGHT: Ramp = { lo: '#172846', mid: '#284c86', hi: '#4778b4', rim: '#8cd6ff' };
const COLD: Energy = { deep: '#1461bb', main: '#3eeaff', core: '#ffffff' };

// The point and the two facets meet off-centre, like a cut icicle.
function ice(x: number, y: number, w: number, h: number, tilt = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${w/10} ${h/40})">
    <path stroke="${INK}" stroke-width="2.5" fill="${ICE.mid}" d="M0 -40L10 -24L7 -4L0 0L-8 -5L-10 -24Z"/>
    ${flat('0 -40 -3 -21 -1 -5 -8 -5 -10 -24', ICE.hi)}
    ${flat('0 -40 10 -24 7 -4 4 -21', ICE.lo)}
    ${flats('0 -40 4 -21 -3 -21|-10 -24 -3 -21 -6 -12|-2 -14 4 -20 4 -16 -2 -10', '#fff')}
    ${flat('-8 -5 1 -10 7 -4 0 0', '#3086db')}</g>`;
}

const flake = (x: number, y: number, r: number) =>
  `<g transform="translate(${x} ${y}) scale(${r/10})" stroke-linecap="round">
    ${line('0 -10 0 10|-9 -5 9 5|-9 5 9 -5', COLD.core, 3)}
    ${line('-3 -7 0 -5 3 -7|-3 7 0 5 3 7|-8 -1 -5 -3 -5 -6|8 -1 5 -3 5 -6|-8 1 -5 3 -5 6|8 1 5 3 5 6', COLD.core, 1.7)}</g>`;

const gun: SetArt['gun'] = ({ metal, tier, built, grand, trim }) => {
  const fan = tier >= 4;
  const point = fan
    ? ice(170, 90, 9, 67, -15) + ice(176, 90, 9, 67, 15)
      + seam('173 22 173 75', COLD, 2.5) + disc(173, 22, 4, COLD.core, COLD.main)
    : ice(173, 92, built ? 16 : 12, 70);
  const cradle = both((m) => plate(m(grand ? '149 58 162 77 173 83 173 111 155 93' : '154 67 165 80 173 83 173 103 159 92'), metal, 3)
    + flat(m('158 78 167 86 164 91'), ICE.hi), 173);
  return {
    prop: `<g transform="rotate(8.08 173 22)">
      ${plate('166 80 180 80 181 181 173 192 165 181', NIGHT, 3)}
      ${seam('173 94 173 151', COLD, 4)}
      ${grand ? ice(163, 94, 8, 47, -18) + ice(183, 94, 8, 47, 18) : ''}
      ${point}${cradle}
      ${built ? both((m) => plate(m('156 94 165 103 169 121 161 135'), SNOW, 3), 173) : ''}
      ${disc(173, 96, grand ? 18 : built ? 16 : 12, metal.mid, INK, 3)}
      ${disc(173, 96, grand ? 14 : built ? 12 : 8, ICE.lo, INK)}
      ${flake(173, 96, grand ? 11 : built ? 9 : 6)}
      ${plate('161 149 185 149 182 172 173 181 164 172', SNOW, 3)}
      ${trim('161 151 173 156 185 151', 4)}
      ${plate('165 165 181 165 181 173 173 180 165 173', metal, 2)}
    </g>`,
    light: COLD, icon: [162, fan ? 99 : 106, fan ? 140 : 129, 37],
  };
};

const pack: SetArt['pack'] = ({ metal, built, grand, trim }) => {
  const pod = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
    ${built ? ice(-9, 24, 8, 42, -164) + ice(9, 24, 8, 42, 164) : ''}
    ${ice(0, 12, 16, grand ? 72 : 59, 180)}
    ${plate('-14 1 14 1 19 16 12 38 0 47 -12 38 -19 16', metal, 4)}
    ${plate('-18 9 -13 1 13 1 18 9 10 17 0 13 -11 19', SNOW, 3)}
    ${trim('-13 29 0 37 13 29', 3)}
    ${disc(0, 24, 10, NIGHT.mid, INK)}${flake(0, 24, 7)}</g>`;
  return {
    back: plate('25 88 79 78 142 83 137 122 83 154 31 123', NIGHT, 6)
      + plate('41 101 81 85 128 95 119 120 83 143 51 127', ICE, 5)
      + plate('57 102 82 80 109 100 84 138', metal, 4)
      + (grand ? ice(83, 125, 12, 32, 180) : '')
      + ice(83, 130, 14, 43) + pod(32, 72, grand ? 1 : built ? 0.93 : 0.77)
      + pod(138, 63, grand ? 1 : built ? 0.93 : 0.77),
    icon: [85, grand ? 110 : 106, grand ? 155 : built ? 151 : 142, -6],
  };
};

const armour: SetArt['armour'] = ({ built, grand, metal, trim }) => {
  const boots = both((m) => plate(m('69 201 88 197 96 213 96 226 60 226 60 217 69 211'), SNOW, 4)
    + plate(m('66 198 90 195 93 207 67 211'), metal, 3)
    + flat(m('61 218 74 215 83 223 61 223'), ICE.mid)
    + flats(m('75 217 79 216 76 220|80 218 84 217 81 220'), ICE.lo)
    + line(m('60 227 66 232 96 232|72 226 72 231|89 226 89 231'), ICE.hi, 3));
  const scarf = plate('65 123 95 128 132 122 128 136 95 141 70 136', SNOW, 3)
    + flat('69 125 110 132 129 127 124 134 93 135', ICE.mid)
    + plate(grand ? '61 136 76 135 71 169 79 190 58 195 53 170' : '61 136 76 135 71 168 54 164', ICE, 3)
    + line(grand ? '56 179 73 175|58 186 75 182' : '58 154 72 157', SNOW.rim, 3)
    + plate('61 125 75 125 82 136 71 148 58 141', metal, 3)
    + flat('63 129 76 136 69 135 62 139', metal.lo);
  const tails = both((m) => plate(m('75 169 89 180 82 202 61 198'), NIGHT, 4)
    + flat(m('66 196 79 192 83 184 81 198'), ICE.hi));
  return {
    body: plate('68 131 132 131 127 180 100 194 73 180', NIGHT, 4)
      + disc(100, 161, 20, INK)
      + both((m) => plate(m('65 143 78 142 81 172 90 187 74 182'), ICE, 4)
        + plate(m(built ? '52 152 55 132 68 124 84 135 77 151 66 147 58 158' : '56 151 61 134 73 129 85 138 75 151'), metal, 4)
        + trim(m('70 151 74 174 81 180'), 3))
      + (grand ? tails : '') + scarf
      + (grand ? line('59 193 60 200|66 192 68 199|74 190 76 197', ICE.hi, 4) : '')
      + plate('74 177 100 183 126 177 121 189 100 197 79 189', SNOW, 3)
      + flat('88 183 100 186 112 183 100 193', metal.mid),
    legs: built ? boots : '', icon: [100, built ? 178 : 159, built ? 115 : 94],
  };
};

const core: SetArt['core'] = ({ metal, built, grand, trim }) => {
  const stack = plate('51 123 62 115 86 155 78 163 55 142', NIGHT, 3)
    + seam('58 127 63 139 80 155', COLD, 3)
    + (grand ? ice(56, 129, 6, 28, -18) + ice(59, 127, 6, 29, 16) : '')
    + ice(56, 129, 9, grand ? 44 : 34, -4)
    + plate('46 119 56 124 66 117 64 133 57 139 50 134', metal, 3);
  return {
    back: built ? stack : '',
    body: both((m) => plate(m('73 150 89 154 89 168 73 172 78 161'), ICE, 3)
      + trim(m('77 161 85 161'), 3))
      + plate(built ? '100 140 118 150 118 172 100 182 82 172 82 150' : '100 143 116 152 116 170 100 179 84 170 84 152', metal, 4)
      + (built ? both((m) => flats(m('77 144 91 148 86 157|77 178 91 174 86 165'), ICE.hi)
        + flats(m('77 144 91 148 87 151|77 178 86 165 87 171'), SNOW.rim)) : '')
      + (grand ? ice(100, 148, 6, 10) + ice(100, 174, 6, 10, 180) : ''),
    fire: COLD, icon: grand ? [86, 134, 104] : built ? [86, 139, 93] : [100, 161, 58],
  };
};

const helmet: SetArt['helmet'] = ({ metal, built, grand, trim }) => {
  const sides = both((m) => plate(m('68 52 90 57 100 66 74 70'), SNOW, 3));
  return {
    head: (grand ? ice(78, 67, 10, 25, -45) + ice(122, 67, 10, 25, 45) : '')
      + (built ? ice(91, 66, 10, 35, -14) + ice(109, 66, 10, 35, 14) : '')
      + sides + ice(100, 69, grand ? 15 : 12, grand ? 46 : built ? 40 : 31)
      + plate('68 56 86 59 100 67 114 59 132 56 129 68 100 73 71 68', metal, 3)
      + trim('71 60 87 63 100 70 113 63 129 60', 3)
      + disc(100, 62, 10, NIGHT.mid, INK) + flake(100, 62, 8),
    icon: [100, grand ? 48 : built ? 50 : 55, grand ? 84 : 69],
  };
};

const glove: SetArt['glove'] = ({ metal, built, grand, trim }) => {
  const scale = grand ? 0.95 : built ? 0.86 : 0.76;
  return {
    armBack: `<g transform="translate(45 178) rotate(6) scale(${scale})">
      <path fill="${metal.lo}" stroke="${INK}" stroke-width="3" d="M-16 3H14L16 16Q25 7 26 17Q27 26 16 30Q14 45 -4 45Q-25 44 -21 22Z"/>
      <path fill="${metal.mid}" d="M-15 5H10Q20 38 -5 39Q-22 38 -20 22Z"/>
      <path fill="${metal.hi}" d="M-15 9L-10 10Q-18 24 -14 32Q-22 26 -15 9"/>
      ${built ? disc(-3, 24, 12, NIGHT.mid, INK) + flake(-3, 24, 9) : flake(-3, 24, 10)}
      ${grand ? ice(-15, 7, 8, 17, -26) + ice(13, 7, 8, 17, 26) : ''}
      <path fill="${SNOW.mid}" stroke="${INK}" stroke-width="3" d="M-19 8Q-26 -4 -16 -7Q-11 -10 -6 -6Q1 -11 7 -6Q22 -11 19 6L11 10L4 8L-5 11L-10 8Z"/>
      ${trim('-17 3 0 5 17 2', 3)}
    </g>`,
    icon: [45 - scale, 178 + 18 * scale, 58 * scale, -6],
  };
};

const wings: SetArt['wings'] = ({ metal }) => {
  const ring = disc(100, 106, 104, 'none', NIGHT.mid, 10)
    + disc(100, 106, 104, 'none', ICE.mid, 5) + disc(100, 106, 102, 'none', '#fff', 2);
  const points = Array.from({ length: 6 }, (_, i) =>
    `<g transform="rotate(${30 + i * 60} 100 106)">
      ${ice(100, 16, 14, 36)}
      ${flat('91 4 100 11 109 4 100 18', metal.mid)}
      ${flats('68 1 71 7 70 14 65 10|132 1 129 7 130 14 135 10', SNOW.mid)}</g>`).join('');
  return ring + points;
};

export default { gun, pack, armour, core, helmet, glove, wings, motion: 'still' } satisfies SetArt;
