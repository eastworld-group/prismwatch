import { bolts, both, disc, flat, flats, INK, line, plate, seam, STEEL, tongue, type Energy, type Ramp } from '../kit';
import type { SetArt } from './index';

const RED: Ramp = { lo: '#941732', mid: '#e6293d', hi: '#ff6658', rim: '#ffcf9e' };
const TYRE: Ramp = { lo: '#111931', mid: '#2a334e', hi: '#4c5c76', rim: '#91acbc' };
const HEAT: Energy = { deep: '#ad1b15', main: '#ff8422', core: '#fff696' };
const WHITE = '#fff6dc';

const flame = (x: number, y: number, scale: number) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path fill="#ff8b21" stroke="${INK}" stroke-width="2" d="M0 14C-13 14 -13 5 -8 -6L-5 -1Q0 -6 -2 -18Q7 -12 6 -3L10 -7Q15 12 0 14Z"/><path fill="${HEAT.core}" d="M0 12Q-7 10 -5 3L-2 6L2 -5Q11 10 0 12Z"/></g>`;
const stripe = (points: string) => line(points, WHITE, 4);
const vents = (x: number, y: number) => `<g transform="translate(${x} ${y})">${line('-7 0 7 -3|-7 5 7 2|-7 10 7 7', INK, 3)}</g>`;

const gun: SetArt['gun'] = ({ metal, tier, built, grand, trim }) => {
  const needle = tier >= 4;
  const lens = (x: number, y: number, r: number) => disc(x, y, r, HEAT.main, INK, 3)
    + disc(x, y, r * 0.65, HEAT.core) + disc(x - r * 0.4, y - r * 0.4, r * 0.28, WHITE);
  const barrel = needle
    ? flat('173 19 180 75 166 75', INK) + flat('173 22 178 75 168 75', HEAT.main) + flat('173 22 175 73 171 73', WHITE)
      + both((m) => plate(m('154 33 168 61 170 87 157 78'), metal, 3) + flat(m('157 43 163 58 160 62'), RED.mid), 173)
      + lens(173, 72, 9)
    : plate('164 36 182 36 182 101 164 101', TYRE, 4) + seam('173 44 173 91', HEAT, 5)
      + lens(173, 35, built ? 14 : 11)
      + plate('158 40 188 40 185 51 161 51', metal, 3);
  const fins = both((m) => plate(m(grand ? '145 49 161 80 166 129 146 101' : '151 72 161 84 165 124 153 108'), RED, 4)
    + flat(m(grand ? '149 64 155 75 159 105 151 96' : '155 84 160 90 162 109 157 102'), WHITE), 173);
  const casing = plate(built ? '156 79 190 79 187 142 173 157 159 142' : '160 80 186 80 184 143 173 152 162 143', metal, 5)
    + plate('162 92 184 92 183 134 173 145 163 134', RED, 3)
    + stripe('165 106 181 98') + trim('162 89 184 89', 4)
    + (grand ? trim('161 137 173 150 185 137', 3) : '')
    + (built ? flame(173, 122, 0.85) : vents(173, 120));
  return {
    prop: `<g transform="rotate(8.08 173 22)">
      ${plate('164 107 182 107 184 184 173 192 162 184', TYRE, 4)}
      ${barrel}${built ? fins : ''}${casing}
      ${plate('161 154 185 154 187 174 173 181 159 174', RED, 4)}
      ${disc(173, 166, 8, metal.mid, INK, 3)}${disc(173, 166, 4, HEAT.core)}
    </g>`,
    light: HEAT, icon: [162, 105, needle ? 142 : 145, 37],
  };
};

const pack: SetArt['pack'] = ({ built, grand, trim, metal }) => {
  const tank = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
    ${plate('-11 0 11 0 11 17 -11 17', metal, 3)}
    <rect x="-19" y="7" width="38" height="61" rx="15" stroke="${INK}" stroke-width="4" fill="${RED.lo}"/>
    <rect x="-18" y="8" width="31" height="55" rx="13" fill="${RED.mid}"/>
    <path d="M-13 38V23Q-13 15 -5 14" fill="none" stroke="${RED.hi}" stroke-width="5"/>
    ${stripe('-18 35 18 19')}${flame(0, 38, 0.87)}
    ${plate('-20 52 20 52 17 63 -17 63', metal, 3)}
    ${trim('-17 14 17 14', 4)}
    ${built ? plate('-12 63 12 63 13 72 -13 72', metal, 2) : ''}
    ${grand ? plate('-12 66 12 66 15 77 -15 77', STEEL, 3) + flat('-11 73 11 73 7 84 -7 84', HEAT.main) : ''}
    </g>`;
  return {
    back: plate('28 89 137 73 140 121 83 148 32 128', TYRE, 5)
      + plate('41 103 80 86 131 88 126 122 80 141 48 120', RED, 4)
      + stripe('45 111 81 127 123 109') + disc(82, 109, 19, metal.mid, INK, 3) + disc(82, 109, 14, TYRE.mid) + flame(82, 109, 0.82)
      + (built ? plate('61 94 70 68 98 68 109 95 96 95 91 80 77 80 73 94', metal, 3) : '')
      + (grand ? both((m) => plate(m('10 78 22 88 26 127 8 113'), RED, 3)
        + stripe(m('11 90 22 100')), 85) : '')
      + tank(32, 72, grand ? 1 : built ? 0.93 : 0.75) + tank(139, 66, grand ? 1 : built ? 0.94 : 0.75),
    icon: [85, 109, grand ? 159 : built ? 148 : 140, -7],
  };
};

const armour: SetArt['armour'] = ({ metal, built, grand, trim }) => {
  const side = both((m) => plate(m('67 135 90 139 81 164 85 186 73 182 65 157'), RED, 4)
    + stripe(m('71 147 78 178'))
    + (grand ? plate(m('49 122 74 130 82 143 55 138'), RED, 3) : '')
    + plate(m(built ? '49 152 54 134 68 126 89 137 72 151 58 155' : '56 150 61 133 73 130 87 138 71 150'), metal, 5)
    + flat(m('58 146 62 136 70 132 81 137 69 145'), RED.mid)
    + stripe(m('64 134 68 146')) + trim(m('57 151 71 147'), 3));
  const boots = both((m, left) => plate(m('71 184 90 185 93 223 70 222'), TYRE, 4)
    + disc(left ? 78 : 122, 214, 16, TYRE.mid, INK, 3)
    + plate(m('60 229 63 212 82 203 93 210 97 229'), RED, 5)
    + plate(m('60 223 96 217 97 230 60 230'), metal, 3)
    + flat(m('73 211 80 207 87 219 79 220'), WHITE));
  const tails = both((m) => plate(m('72 175 93 183 87 197 65 202'), RED, 4)
    + stripe(m('76 181 71 199')));
  return {
    body: plate('70 132 130 132 127 178 100 192 73 178', TYRE, 4)
      + disc(100, 161, 19, RED.mid, INK, 3) + disc(100, 161, 16, TYRE.mid) + flame(100, 161, 0.84)
      + side + (grand ? tails : '') + plate('75 178 100 182 125 178 121 190 100 196 79 190', metal, 4)
      + flats('89 183 96 184 100 192 93 190|99 184 106 184 110 190 104 192', RED.mid),
    legs: built ? boots : '', icon: [100, built ? 177 : 162, built ? 112 : 91],
  };
};

const core: SetArt['core'] = ({ metal, built, grand, trim }) => {
  const stack = plate('48 115 60 112 62 139 87 153 83 164 50 148', TYRE, 3)
    + stripe('52 118 54 145 79 155')
    + plate('46 125 62 121 64 130 48 134', RED, 2) + plate('45 104 62 100 64 115 48 119', metal, 3)
    + (grand ? flame(52, 96, 0.82) : flat('48 105 51 94 55 98 58 90 59 102', HEAT.main));
  return {
    back: built ? stack : '',
    body: both((m) => plate(m('73 152 91 146 90 171 72 175'), RED, 3)
      + trim(m('74 159 85 155|74 166 85 162'), 3))
      + disc(100, 161, grand ? 21 : built ? 19 : 17, metal.mid, INK, 3)
      + both((m) => flats(m('84 154 89 146 94 149 87 158|85 171 87 165 94 174 90 177'), RED.mid))
      + (grand ? both((m) => flat(m('77 146 94 141 87 151'), HEAT.main)) : '')
      + (grand ? trim('87 174 100 180 113 174', 3) : ''),
    fire: HEAT, icon: built ? [96, grand ? 150 : 152, grand ? 70 : 67] : [100, 161, 60],
  };
};

const helmet: SetArt['helmet'] = ({ metal, built, grand, trim }) => {
  const goggle = (x: number, sign: number) => `<g transform="translate(${x} 58) rotate(${sign * 9}) scale(${grand ? 1 : built ? 0.91 : 0.77})">
    ${plate('-17 -10 -10 -14 12 -14 18 -7 14 9 5 13 -12 12 -17 6', metal, 3)}
    ${plate('-13 -8 13 -8 10 6 -8 8 -13 4', TYRE, 2)}
    ${flat('-11 -6 10 -6 8 4 -7 6 -10 3', '#0877a4')}
    ${flat('-11 -6 10 -6 -9 2', '#47f4fb')}
    ${flats('-4 -6 2 -6 -5 4 -9 4|5 -6 8 -6 1 3 -1 3', WHITE)}
    </g>`;
  return {
    head: (grand ? both((m) => plate(m('76 24 86 39 89 60 65 50'), RED, 4) + flat(m('76 32 83 44 73 41'), WHITE)) : '')
      + plate(built ? '65 66 73 41 90 32 111 32 128 41 135 66' : '69 65 78 46 95 41 110 41 125 47 131 65', RED, 5)
      + flats(built ? '92 43 94 34 100 33 99 48|102 34 105 34 107 51 102 51' : '91 51 93 42 99 42 99 51|102 42 105 42 107 51 102 51', WHITE)
      + plate('63 54 137 54 137 67 63 67', RED, 3)
      + trim(built ? '80 42 94 35 106 35 120 42' : '79 48 92 43 108 43 121 48', 3) + goggle(83, 1) + goggle(117, -1)
      + plate('96 56 104 56 105 63 95 63', RED, 2),
    icon: [100, grand ? 48 : built ? 52 : 55, grand ? 79 : 78],
  };
};

const glove: SetArt['glove'] = ({ metal, built, grand, trim }) => {
  const checks = flats('30 175 36 175 36 181 30 181|42 175 48 175 48 181 42 181|36 181 42 181 42 187 36 187|48 181 54 181 54 187 48 187', WHITE);
  const fist = plate('52 188 61 183 66 188 63 202 54 206', RED, 3)
    + plate('25 184 56 184 60 204 54 214 29 214 23 205', RED, 4)
    + plate('23 171 59 171 58 188 25 188', TYRE, 3) + checks
    + trim('25 186 57 186', 3)
    + plate('28 189 51 189 54 202 45 206 29 204', metal, 3)
    + (built ? flame(41, 197, 0.66) : stripe('32 201 49 193'))
    + (grand ? plate('18 174 29 184 25 205 17 198', metal, 3) : '')
    + [26,36,46].map((x) => `<rect x="${x}" y="205" width="10" height="12" rx="4" fill="${RED.mid}" stroke="${INK}" stroke-width="2"/>${line(`${x+2} 209 ${x+7} 208`, RED.rim, 1.5)}`).join('');
  return { armBack: `<g transform="rotate(-10 46 177) translate(46 177) scale(${grand ? 1 : built ? 0.9 : 0.78}) translate(-42 -177)">${fist}</g>`,
    icon: [grand ? 47 : 49, grand ? 196 : built ? 194 : 192, grand ? 53 : built ? 46 : 40, 10] };
};

const wings: SetArt['wings'] = ({ metal, trim }) => both((m, left) => {
  const stream = (x: number, y: number, endX: number, endY: number, bend: number, w: number) =>
    `<g transform="${left ? '' : 'translate(200 0) scale(-1 1)'}">
      ${tongue(x, y, endX, endY, bend, w, RED.lo)}
      ${tongue(x, y, endX, endY + (y - endY) * 0.1, bend, w * 0.8, HEAT.main)}
      ${tongue(x, y, endX, endY + (y - endY) * 0.28, bend * 0.86, w * 0.42, HEAT.core)}
    </g>`;
  return stream(62, 178, -28, 113, 14, 13) + stream(42, 157, 3, 9, 26, 18)
    + stream(34, 169, -26, 52, 13, 14) + stream(52, 185, -25, 160, 16, 11)
    + stream(75, 180, -7, 215, 19, 9)
    + plate(m('22 157 52 132 76 160 42 185'), RED, 5) + plate(m('17 151 42 134 50 146 23 165'), metal, 4)
    + bolts(m('25 152 41 141'), INK) + trim(m('22 157 45 141'), 3);
});

export default { gun, pack, armour, core, helmet, glove, wings, motion: 'flicker' } satisfies SetArt;
