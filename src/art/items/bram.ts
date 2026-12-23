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

const gun: SetArt['gun'] = ({ metal, built, grand, tier, trim }) => {
  const guillotine = tier >= 4;
  const cutter = guillotine
    ? plate('149 22 173 22 198 34 184 56 182 90 163 89 163 43', BLUE, 4)
      + plate('149 22 173 22 198 34 192 49 150 36', EDGE, 3)
      + flat('149 22 173 22 198 34 196 39 170 27 150 28', '#fff')
      + flats('158 33 162 29 160 34|163 35 170 29 165 36', EDGE.lo)
      + plate('150 36 192 49 188 56 159 48', metal, 3)
      + rivet(158, 42)
      + saw(175, 66, grand ? 28 : 25, metal)
    : saw(173, built ? 48 : 43, built ? 26 : 21, metal);
  const guard = built ? plate('153 79 160 77 173 87 187 77 196 79 187 108 158 108', BLUE, 4)
    + plate('155 91 173 98 192 91 188 104 173 114 158 104', metal, 3)
    + rivet(173, 102, 4) : plate('161 68 185 68 185 81 161 81', metal, 3);
  return {
    prop: `<g transform="rotate(8.08 173 22)">
      ${plate('164 44 182 44 182 186 164 186', BLUE, 4)}
      ${seam('173 66 173 145', COAL, 5)}
      ${cutter}${guard}
      ${grand ? plate('157 99 167 107 165 139 157 128', BRASS, 3)
        + plate('191 94 198 82 197 125 182 144 182 111', BRASS, 4)
        + line('187 114 193 108|187 121 193 115', BLUE.lo, 3) : ''}
      ${plate('159 140 187 140 183 188 163 188', HIDE, 4)}
      ${line('162 159 184 154|162 168 184 163|163 177 184 172', HIDE.lo, 3)}
      ${plate('157 137 189 137 187 151 159 151', metal, 3)}${trim('161 146 185 146', 4)}
      ${plate('163 179 183 179 183 190 163 190', BRASS, 3)}
    </g>`,
    light: COAL, icon: [161, guillotine ? 102 : 106, guillotine ? 149 : 143, 37],
  };
};

const pack: SetArt['pack'] = ({ metal, built, grand, trim }) => {
  const shield = (x: number, y: number, scale: number) => `<g transform="translate(${x} ${y}) scale(${scale})">
    ${plate('-14 0 14 0 14 26 -14 26', BRASS, 3)}
    ${grand ? plate('-24 24 0 14 24 24 19 63 0 82 -19 63', BRASS, 4) : ''}
    ${plate('-22 15 0 6 22 15 18 52 0 69 -18 52', metal, 4)}
    ${plate('-16 19 0 12 16 19 12 48 0 60 -12 48', BLUE, 4)}
    ${trim('-15 43 0 54 15 43', 3)}
    ${built ? anvil(0, 32, 0.83) : rivet(0, 32, 7)}
    ${rivet(-15, 17)}${rivet(15, 17)}</g>`;
  return {
    back: plate('29 82 45 78 138 124 132 137 31 100', HIDE, 4)
      + plate('31 126 130 71 139 89 40 145', HIDE, 4)
      + line('42 87 126 127|128 82 43 132', BRASS.mid, 4)
      + plate('120 131 125 116 140 123 134 140', BLUE, 3) + rivet(130, 128)
      + plate('30 127 44 120 54 138 39 147', BLUE, 3) + rivet(42, 134)
      + disc(84, 111, 22, metal.mid, INK, 3) + disc(84, 111, 17, BLUE.lo) + anvil(84, 111, 0.9)
      + shield(32, 72, grand ? 1 : built ? 0.94 : 0.77) + shield(138, 62, grand ? 1 : built ? 0.94 : 0.77),
    icon: [84, grand ? 106 : 103, grand ? 160 : 151, -6],
  };
};

const armour: SetArt['armour'] = ({ built, grand, metal, trim }) => {
  const boots = both((m, left) => plate(m('68 195 92 195 93 214 97 220 97 231 61 231 61 216 69 210'), HIDE, 4)
    + plate(m('62 215 76 211 88 215 92 229 60 229'), metal, 4)
    + line(m('61 228 96 228'), BLUE.lo, 5) + rivet(left ? 70 : 130, 220)
    + flats(m('75 224 81 216 79 223|80 225 85 219 83 224'), metal.lo));
  const straps = both((m, left) => plate(m('63 126 74 125 91 146 78 155'), HIDE, 3)
    + plate(m(built ? '52 134 60 125 76 125 83 144 68 155 52 150' : '55 136 65 129 76 130 81 143 69 150 56 147'), BLUE, 4)
    + plate(m(built ? '52 144 68 147 82 138 83 148 68 157 52 152' : '55 142 69 145 81 139 81 146 69 152 55 148'), metal, 2)
    + (grand ? plate(m('52 130 59 122 74 122 78 129 61 129 52 137'), metal, 2) : '')
    + rivet(left ? 65 : 135, 138));
  const apron = plate(grand ? '72 139 128 139 126 169 137 202 67 202 74 169' : '72 139 128 139 125 190 117 195 82 195 74 190', HIDE, 4)
    + disc(100, 161, 20, INK)
    + `<path d="M77 146L80 186H120L123 146" fill="none" stroke="${BRASS.hi}" stroke-dasharray="3 3" stroke-width="1.5"/>`
    + (grand ? both((m) => plate(m('64 158 77 156 79 197 62 199'), HIDE, 3)
      + line(m('65 171 76 170|65 175 76 174'), BRASS.hi, 2)) : '')
    + plate('71 179 100 182 129 179 128 191 100 194 72 191', BLUE, 3)
    + trim('75 185 100 188 125 185', 3)
    + plate('90 181 110 181 110 194 90 194', BRASS, 2)
    + flat('95 185 105 185 105 190 95 190', HIDE.lo);
  return {
    body: apron + straps, legs: built ? boots : '', icon: [100, built ? 178 : 162, built ? 112 : 94],
  };
};

const core: SetArt['core'] = ({ metal, built, grand, trim }) => {
  const elbow = 'M56 109V142Q56 161 75 161H84';
  const chimney = `<g fill="none">
      <path d="${elbow}" stroke="${INK}" stroke-width="17"/>
      <path d="${elbow}" stroke="${BLUE.mid}" stroke-width="12"/>
      <path d="${elbow}" stroke="${BLUE.hi}" stroke-width="3" transform="translate(-3 1)"/>
    </g>`
    + plate('45 105 66 99 65 115 48 120', BRASS, 3)
    + line('50 124 62 124|50 132 62 132', COAL.main, 4)
    + plate('47 139 65 139 66 149 48 149', metal, 2)
    + (grand ? flat('47 103 46 89 52 94 54 84 60 93 64 87 63 98', COAL.main)
      + flat('51 102 56 92 60 99', COAL.core) : '');
  return {
    back: built ? chimney : '',
    body: both((m) => plate(m('73 156 82 151 90 151 90 172 82 172 73 167'), BLUE, 3)
      + trim(m('77 156 77 167'), 3))
      + plate('81 154 87 144 113 144 119 154 119 178 81 178', BRASS, 3)
      + disc(100, 161, 16, metal.mid, INK)
      + (built ? plate('85 143 115 143 120 149 80 149', metal, 2)
        + plate('79 174 121 174 123 182 77 182', metal, 2) + rivet(85, 178) + rivet(115, 178) : '')
      + (grand ? seam('91 178 109 178', COAL, 3) + rivet(100, 145, 3) : ''),
    fire: COAL, icon: built ? [87, grand ? 133 : 141, grand ? 103 : 89] : [100, 161, 58],
  };
};

const helmet: SetArt['helmet'] = ({ metal, built, grand, trim }) => {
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
      + (built ? both((m) => plate(m(grand ? '60 51 78 50 78 67 61 67' : '65 52 79 56 78 67 64 67'), metal, 3)) : '')
      + (grand ? both((m) => plate(m('63 49 78 49 83 59 68 59'), BLUE, 2)
        + line(m('67 52 76 52'), BRASS.hi, 2)) : '')
      + `<g transform="translate(100 71) scale(${grand ? 1 : built ? 0.87 : 0.72}) translate(-100 -71)">${mask}</g>`
      + rivet(68, 63, built ? 6 : 4) + rivet(132, 63, built ? 6 : 4),
    icon: [100, grand ? 49 : built ? 52 : 56, grand ? 84 : 77],
  };
};

const glove: SetArt['glove'] = ({ metal, built, grand, trim }) => {
  const scale = grand ? 1 : built ? 0.91 : 0.78;
  const hammer = plate('23 190 68 190 68 200 23 200', HIDE, 3)
    + plate('18 180 32 180 32 209 18 209', BLUE, 3)
    + plate(grand ? '17 168 36 168 31 185 19 185' : '17 171 34 171 31 185 19 185', metal, 3)
    + plate(grand ? '19 204 31 204 37 213 37 220 17 220' : '19 204 31 204 35 218 17 218', metal, 3)
    + rivet(25, 195, built ? 5 : 3)
    + (grand ? seam('20 213 32 213', COAL, 3) + line('19 175 32 175', COAL.core, 2) : '');
  return {
    armBack: `<g transform="translate(46 177) scale(${scale}) translate(-46 -177)">
      ${plate('42 176 56 176 61 196 54 207 41 202', HIDE, 4)}
      ${hammer}
      ${plate('38 170 61 170 60 184 40 184', metal, 3)}
      ${trim('41 180 58 180', 3)}
      ${[40,47,54].map(x => plate(`${x} 190 ${x+7} 190 ${x+7} 205 ${x} 205`, BRASS, 2)).join('')}
      ${plate('40 185 53 182 56 190 44 196', HIDE, 2)}
    </g>`,
    icon: [46 - 10 * scale, 177 + 13 * scale, (grand ? 70 : 68) * scale, 37],
  };
};

const wings: SetArt['wings'] = ({ metal }) => both((m, left) =>
  plate(m('7 127 83 153 75 179 6 150'), BLUE, 5)
  + plate(m('-9 44 9 44 15 189 -15 189'), BLUE, 4)
  + line(m('-10 69 11 69|-10 75 11 75'), BRASS.mid, 3)
  + plate(m('-21 43 21 43 14 63 -14 63'), BRASS, 4)
  + flat(m('-16 42 -22 14 -6 25 -8 -5 9 24 17 14 15 42'), '#e34a19')
  + flat(m('-11 42 -13 24 -4 33 -2 13 7 33 14 25 10 42'), COAL.core)
  + flats(m('-18 9 -22 3 -20 -3 -15 4|4 6 6 -3 10 1 8 11'), COAL.main)
  + plate(m('-24 99 -14 80 15 80 26 99 26 176 -24 176'), metal, 5)
  + plate(m('-17 104 -10 91 10 91 19 104 19 158 -17 158'), BLUE, 4)
  + flat(m('-12 106 -7 98 7 98 13 106 13 152 -12 152'), COAL.main)
  + flat(m('-11 152 -11 121 -4 132 3 106 6 130 12 115 12 152'), COAL.core)
  + line(m('-5 98 -5 153|6 98 6 153'), INK, 4)
  + plate(m('-26 164 25 164 21 184 -20 184'), BRASS, 4)
  + rivet(left ? -12 : 212, 174, 4));

export default { gun, pack, armour, core, helmet, glove, wings, motion: 'still' } satisfies SetArt;
