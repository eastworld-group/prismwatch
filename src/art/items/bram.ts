import { both, disc, flat, flats, INK, line, plate, seam, type Energy, type Ramp } from '../kit';
import type { SetArt } from './index';

const BLUE: Ramp = { lo: '#202d48', mid: '#385c8e', hi: '#7098bf', rim: '#ceeafa' };
const BRASS: Ramp = { lo: '#914820', mid: '#e69a3d', hi: '#ffcf63', rim: '#fff2b1' };
const HIDE: Ramp = { lo: '#582f2a', mid: '#a5502b', hi: '#d67c3d', rim: '#ffbc66' };
const EDGE: Ramp = { lo: '#4a6783', mid: '#a5bdd1', hi: '#d3e6ef', rim: '#fff' };
const COAL: Energy = { deep: '#bd2e11', main: '#ff8a1c', core: '#fff496' };

const rivet = (x: number, y: number, r = 3) => disc(x, y, r, BRASS.mid, INK, 1.5)
  + disc(x - r * 0.3, y - r * 0.3, r * 0.45, BRASS.rim);

const anvil = (x: number, y: number, scale: number) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">
    <path fill="${BRASS.mid}" stroke="${INK}" stroke-width="2" d="M-18 -8H-7V-11H16V-4Q5 -2 8 5L13 7V11H-9V7L-5 5V0Q-14 -1 -18 -8Z"/>
    ${flats('-17 -8 -7 -8 -7 -11 16 -11 16 -7 -14 -5|-8 7 12 7 12 9 -8 9', BRASS.rim)}</g>`;

// One continuous toothed edge, with a brass bearing set into the flywheel.
function saw(x: number, y: number, r: number, metal: Ramp) {
  const teeth = Array.from({ length: 10 }, (_, i) => {
    const a = i * Math.PI / 5;
    const point = (angle: number, size: number) =>
      `${Math.round(x + Math.sin(angle) * size)} ${Math.round(y - Math.cos(angle) * size)}`;
    return point(a, r) + ' ' + point(a + 0.14, r * 0.71) + ' ' + point(a + 0.32, r * 0.78);
  }).join(' ');
  return `<path d="M${teeth}Z" fill="${EDGE.hi}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`
    + disc(x, y, r * 0.69, EDGE.mid)
    + disc(x, y, r * 0.59, metal.mid, INK)
    + disc(x, y, r * 0.41, BLUE.mid, INK)
    + rivet(x, y, r * 0.24);
}

const gun: SetArt['gun'] = ({ metal, trim }) => {
  const cutter = saw(173, 43, 21, metal);
  const guard = plate('161 68 185 68 185 81 161 81', metal, 3);
  return {
    prop: `<g transform="rotate(8.08 173 22)">
      ${plate('164 44 182 44 182 186 164 186', BLUE, 4)}
      ${seam('173 66 173 145', COAL, 5)}
      ${cutter}${guard}
      ${plate('159 140 187 140 183 188 163 188', HIDE, 4)}
      ${line('162 159 184 154|162 168 184 163|163 177 184 172', HIDE.lo, 3)}
      ${plate('157 137 189 137 187 151 159 151', metal, 3)}${trim('161 146 185 146', 4)}
      ${plate('163 179 183 179 183 190 163 190', BRASS, 3)}
    </g>`,
    light: COAL, icon: [161, 106, 143, 37],
  };
};

const pack: SetArt['pack'] = ({ metal, trim }) => {
  const shield = (x: number, y: number, scale: number) => `<g transform="translate(${x} ${y}) scale(${scale})">
    ${plate('-14 0 14 0 14 26 -14 26', BRASS, 3)}
    ${plate('-22 15 0 6 22 15 18 52 0 69 -18 52', metal, 4)}
    ${plate('-16 19 0 12 16 19 12 48 0 60 -12 48', BLUE, 4)}
    ${trim('-15 43 0 54 15 43', 3)}
    ${rivet(0, 32, 7)}
    ${rivet(-15, 17)}${rivet(15, 17)}</g>`;
  return {
    back: plate('29 82 45 78 138 124 132 137 31 100', HIDE, 4)
      + plate('31 126 130 71 139 89 40 145', HIDE, 4)
      + line('42 87 126 127|128 82 43 132', BRASS.mid, 4)
      + plate('120 131 125 116 140 123 134 140', BLUE, 3) + rivet(130, 128)
      + plate('30 127 44 120 54 138 39 147', BLUE, 3) + rivet(42, 134)
      + disc(84, 111, 22, metal.mid, INK, 3) + disc(84, 111, 17, BLUE.lo) + anvil(84, 111, 0.9)
      + shield(32, 72, 0.77) + shield(138, 62, 0.77),
    icon: [84, 103, 151, -6],
  };
};

const armour: SetArt['armour'] = ({ metal, trim }) => {
  const straps = both((m, left) => plate(m('63 126 74 125 91 146 78 155'), HIDE, 3)
    + plate(m('55 136 65 129 76 130 81 143 69 150 56 147'), BLUE, 4)
    + plate(m('55 142 69 145 81 139 81 146 69 152 55 148'), metal, 2)
    + rivet(left ? 65 : 135, 138));
  const apron = plate('72 139 128 139 125 190 117 195 82 195 74 190', HIDE, 4)
    + disc(100, 161, 20, INK)
    + `<path d="M77 146L80 186H120L123 146" fill="none" stroke="${BRASS.hi}" stroke-dasharray="3 3" stroke-width="1.5"/>`
    + plate('71 179 100 182 129 179 128 191 100 194 72 191', BLUE, 3)
    + trim('75 185 100 188 125 185', 3)
    + plate('90 181 110 181 110 194 90 194', BRASS, 2)
    + flat('95 185 105 185 105 190 95 190', HIDE.lo);
  return {
    body: apron + straps, icon: [100, 162, 94],
  };
};

const core: SetArt['core'] = ({ metal, trim }) => {
  return {
    body: both((m) => plate(m('73 156 82 151 90 151 90 172 82 172 73 167'), BLUE, 3)
      + trim(m('77 156 77 167'), 3))
      + plate('81 154 87 144 113 144 119 154 119 178 81 178', BRASS, 3)
      + disc(100, 161, 16, metal.mid, INK),
    fire: COAL, icon: [100, 161, 58],
  };
};

const helmet: SetArt['helmet'] = ({ metal, trim }) => {
  // Welding shield hinged back against the handle.
  const mask = plate('79 27 121 27 123 44 131 55 122 71 78 71 69 55 77 44', BLUE, 4)
    + plate('78 26 122 26 122 36 78 36', metal, 3)
    + plate('78 39 122 39 124 59 76 59', BRASS, 3)
    + flat('80 42 120 42 119 55 81 55', '#0e1a26')
    + flats('81 43 103 43 90 53 81 53|107 43 113 43 100 53 94 53', '#4fb5ba')
    + flat('84 43 91 43 82 50', '#c1ffec')
    + line('91 63 91 68|97 63 97 68|103 63 103 68|109 63 109 68', INK, 3)
    + trim('81 32 119 32', 3);
  return {
    head: plate('66 55 134 55 130 70 70 70', HIDE, 3)
      + `<g transform="translate(100 71) scale(0.72) translate(-100 -71)">${mask}</g>`
      + rivet(68, 63, 4) + rivet(132, 63, 4),
    icon: [100, 56, 77],
  };
};

const glove: SetArt['glove'] = ({ metal, trim }) => {
  const scale = 0.78;
  const hammer = plate('23 190 68 190 68 200 23 200', HIDE, 3)
    + plate('18 180 32 180 32 209 18 209', BLUE, 3)
    + plate('17 171 34 171 31 185 19 185', metal, 3)
    + plate('19 204 31 204 35 218 17 218', metal, 3)
    + rivet(25, 195, 3);
  return {
    armBack: `<g transform="translate(46 177) scale(${scale}) translate(-46 -177)">
      ${plate('42 176 56 176 61 196 54 207 41 202', HIDE, 4)}
      ${hammer}
      ${plate('38 170 61 170 60 184 40 184', metal, 3)}
      ${trim('41 180 58 180', 3)}
      ${[40,47,54].map(x => plate(`${x} 190 ${x+7} 190 ${x+7} 205 ${x} 205`, BRASS, 2)).join('')}
      ${plate('40 185 53 182 56 190 44 196', HIDE, 2)}
    </g>`,
    icon: [46 - 10 * scale, 177 + 13 * scale, (68) * scale, 37],
  };
};

export default { gun, pack, armour, core, helmet, glove } satisfies SetArt;
