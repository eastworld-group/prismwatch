import { both, disc, flat, flats, INK, line, plate, seam, type Energy, type Ramp } from '../kit';
import type { SetArt } from './index';

const RED: Ramp = { lo: '#941732', mid: '#e6293d', hi: '#ff6658', rim: '#ffcf9e' };
const TYRE: Ramp = { lo: '#111931', mid: '#2a334e', hi: '#4c5c76', rim: '#91acbc' };
const HEAT: Energy = { deep: '#ad1b15', main: '#ff8422', core: '#fff696' };
const WHITE = '#fff6dc';

const flame = (x: number, y: number, scale: number) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path fill="#ff8b21" stroke="${INK}" stroke-width="2" d="M0 14C-13 14 -13 5 -8 -6L-5 -1Q0 -6 -2 -18Q7 -12 6 -3L10 -7Q15 12 0 14Z"/><path fill="${HEAT.core}" d="M0 12Q-7 10 -5 3L-2 6L2 -5Q11 10 0 12Z"/></g>`;
const stripe = (points: string) => line(points, WHITE, 4);
const vents = (x: number, y: number) => `<g transform="translate(${x} ${y})">${line('-7 0 7 -3|-7 5 7 2|-7 10 7 7', INK, 3)}</g>`;

const gun: SetArt['gun'] = ({ metal, trim }) => {
  const lens = (x: number, y: number, r: number) => disc(x, y, r, HEAT.main, INK, 3)
    + disc(x, y, r * 0.65, HEAT.core) + disc(x - r * 0.4, y - r * 0.4, r * 0.28, WHITE);
  const barrel = plate('164 36 182 36 182 101 164 101', TYRE, 4) + seam('173 44 173 91', HEAT, 5)
      + lens(173, 35, 11)
      + plate('158 40 188 40 185 51 161 51', metal, 3);
  const casing = plate('160 80 186 80 184 143 173 152 162 143', metal, 5)
    + plate('162 92 184 92 183 134 173 145 163 134', RED, 3)
    + stripe('165 106 181 98') + trim('162 89 184 89', 4)
    + vents(173, 120);
  return {
    prop: `<g transform="rotate(8.08 173 22)">
      ${plate('164 107 182 107 184 184 173 192 162 184', TYRE, 4)}
      ${barrel}${casing}
      ${plate('161 154 185 154 187 174 173 181 159 174', RED, 4)}
      ${disc(173, 166, 8, metal.mid, INK, 3)}${disc(173, 166, 4, HEAT.core)}
    </g>`,
    light: HEAT, icon: [162, 105, 145, 37],
  };
};

const pack: SetArt['pack'] = ({ trim, metal }) => {
  const tank = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
    ${plate('-11 0 11 0 11 17 -11 17', metal, 3)}
    <rect x="-19" y="7" width="38" height="61" rx="15" stroke="${INK}" stroke-width="4" fill="${RED.lo}"/>
    <rect x="-18" y="8" width="31" height="55" rx="13" fill="${RED.mid}"/>
    <path d="M-13 38V23Q-13 15 -5 14" fill="none" stroke="${RED.hi}" stroke-width="5"/>
    ${stripe('-18 35 18 19')}${flame(0, 38, 0.87)}
    ${plate('-20 52 20 52 17 63 -17 63', metal, 3)}
    ${trim('-17 14 17 14', 4)}

    </g>`;
  return {
    back: plate('28 89 137 73 140 121 83 148 32 128', TYRE, 5)
      + plate('41 103 80 86 131 88 126 122 80 141 48 120', RED, 4)
      + stripe('45 111 81 127 123 109') + disc(82, 109, 19, metal.mid, INK, 3) + disc(82, 109, 14, TYRE.mid) + flame(82, 109, 0.82)
      + tank(32, 72, 0.75) + tank(139, 66, 0.75),
    icon: [85, 109, 140, -7],
  };
};

const armour: SetArt['armour'] = ({ metal, trim }) => {
  const side = both((m) => plate(m('67 135 90 139 81 164 85 186 73 182 65 157'), RED, 4)
    + stripe(m('71 147 78 178'))
    + plate(m('56 150 61 133 73 130 87 138 71 150'), metal, 5)
    + flat(m('58 146 62 136 70 132 81 137 69 145'), RED.mid)
    + stripe(m('64 134 68 146')) + trim(m('57 151 71 147'), 3));
  return {
    body: plate('70 132 130 132 127 178 100 192 73 178', TYRE, 4)
      + disc(100, 161, 19, RED.mid, INK, 3) + disc(100, 161, 16, TYRE.mid) + flame(100, 161, 0.84)
      + side + plate('75 178 100 182 125 178 121 190 100 196 79 190', metal, 4)
      + flats('89 183 96 184 100 192 93 190|99 184 106 184 110 190 104 192', RED.mid),
    icon: [100, 162, 91],
  };
};

const core: SetArt['core'] = ({ metal, trim }) => {
  return {
    body: both((m) => plate(m('73 152 91 146 90 171 72 175'), RED, 3)
      + trim(m('74 159 85 155|74 166 85 162'), 3))
      + disc(100, 161, 17, metal.mid, INK, 3)
      + both((m) => flats(m('84 154 89 146 94 149 87 158|85 171 87 165 94 174 90 177'), RED.mid)),
    fire: HEAT, icon: [100, 161, 60],
  };
};

const helmet: SetArt['helmet'] = ({ metal, trim }) => {
  const goggle = (x: number, sign: number) => `<g transform="translate(${x} 58) rotate(${sign * 9}) scale(0.77)">
    ${plate('-17 -10 -10 -14 12 -14 18 -7 14 9 5 13 -12 12 -17 6', metal, 3)}
    ${plate('-13 -8 13 -8 10 6 -8 8 -13 4', TYRE, 2)}
    ${flat('-11 -6 10 -6 8 4 -7 6 -10 3', '#0877a4')}
    ${flat('-11 -6 10 -6 -9 2', '#47f4fb')}
    ${flats('-4 -6 2 -6 -5 4 -9 4|5 -6 8 -6 1 3 -1 3', WHITE)}
    </g>`;
  return {
    head: ('')
      + plate('69 65 78 46 95 41 110 41 125 47 131 65', RED, 5)
      + flats('91 51 93 42 99 42 99 51|102 42 105 42 107 51 102 51', WHITE)
      + plate('63 54 137 54 137 67 63 67', RED, 3)
      + trim('79 48 92 43 108 43 121 48', 3) + goggle(83, 1) + goggle(117, -1)
      + plate('96 56 104 56 105 63 95 63', RED, 2),
    icon: [100, 55, 78],
  };
};

const glove: SetArt['glove'] = ({ metal, trim }) => {
  const checks = flats('30 175 36 175 36 181 30 181|42 175 48 175 48 181 42 181|36 181 42 181 42 187 36 187|48 181 54 181 54 187 48 187', WHITE);
  const fist = plate('52 188 61 183 66 188 63 202 54 206', RED, 3)
    + plate('25 184 56 184 60 204 54 214 29 214 23 205', RED, 4)
    + plate('23 171 59 171 58 188 25 188', TYRE, 3) + checks
    + trim('25 186 57 186', 3)
    + plate('28 189 51 189 54 202 45 206 29 204', metal, 3)
    + stripe('32 201 49 193')
    + [26,36,46].map((x) => `<rect x="${x}" y="205" width="10" height="12" rx="4" fill="${RED.mid}" stroke="${INK}" stroke-width="2"/>${line(`${x+2} 209 ${x+7} 208`, RED.rim, 1.5)}`).join('');
  return { armBack: `<g transform="rotate(-10 46 177) translate(46 177) scale(0.78) translate(-42 -177)">${fist}</g>`,
    icon: [49, 192, 40, 10] };
};

export default { gun, pack, armour, core, helmet, glove } satisfies SetArt;
