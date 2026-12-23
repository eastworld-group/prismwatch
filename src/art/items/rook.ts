import { bolts, BONE, both, disc, flat, flats, INK, line, plate, seam, STEEL, type Energy, type Ramp } from '../kit';
import type { Finish, SetArt } from './index';

const STONE: Ramp = { lo: '#3d5361', mid: '#76918e', hi: '#afc7b9', rim: '#edfada' };
const JADE: Energy = { deep: '#086344', main: '#46ed8c', core: '#e2ffb5' };

const teeth = (x: number, y: number, w: number, h: number, c: Ramp) =>
  plate(`${x} ${y + h} ${x} ${y} ${x + w} ${y} ${x + w} ${y + h}`, c, 2);
const slit = (x: number, y: number, e: Energy) =>
  line(`${x} ${y} ${x} ${y + 12}`, INK, 7) + line(`${x} ${y + 1} ${x} ${y + 10}`, e.main, 3);
const gem = (x: number, y: number, r: number, e: Energy) =>
  `<g transform="translate(${x} ${y}) scale(${r / 10})">${plate('0 -12 10 0 0 12 -10 0', BONE, 3)}${flat('0 -9 7 0 0 9 -7 0', e.main)}${flat('0 -9 0 2 -7 0', e.core)}${flat('0 9 0 2 7 0', e.deep)}</g>`;

/** Reuse only while the other artists replace the four temporary sets. */
export function castle(stone: Ramp, jade: Energy): SetArt {
  function gun({ tier, metal, built, grand, trim }: Finish) {
    const harpoon = tier >= 4;
    const nose = harpoon
      ? plate('173 22 194 60 180 54 173 67 166 54 152 60', metal, 4)
        + flat('173 25 183 50 173 46 163 50', jade.main) + flat('173 27 173 46 163 50', jade.core)
      : plate('162 62 162 38 173 22 184 38 184 62', BONE, 4)
        + plate('161 42 164 33 173 22 182 33 185 42', metal, 3) + flat('173 24 181 38 165 38', jade.main);
    const rails = both((m) => (grand
      ? plate(m('146 47 156 58 159 108 148 134 145 102'), metal, 4)
        + trim(m('151 62 151 101 148 114'), 3)
      : plate(m('153 58 161 64 161 110 154 116'), metal, 3)), 173);
    const tube = plate('163 48 183 48 183 159 163 159', STEEL, 4)
      + plate('160 52 186 52 186 63 160 63', metal, 3)
      + seam('173 67 173 100', jade, 5);
    const collar = grand ? both((m) => plate(m('148 78 157 78 157 90 148 90'), metal, 2), 173) : '';
    const breech = plate(built ? '154 84 192 84 192 133 183 154 163 154 154 133' : '159 94 187 94 187 142 181 154 165 154 159 142', stone, 5)
      + plate(built ? '152 81 194 81 194 95 152 95' : '157 91 189 91 189 102 157 102', metal, 3)
      + bolts(built ? '158 88 188 88' : '162 97 184 97', stone.lo, 3)
      + trim('161 132 173 138 185 132', 4)
      + (built ? gem(173, 115, grand ? 13 : 10, jade) : slit(173, 110, jade))
      + (grand ? flats('159 100 166 99 160 104|184 126 189 120 188 125', stone.rim) : '');
    return {
      prop: `<g transform="rotate(8.08 173 22)">${plate('163 141 183 141 184 189 162 189', STEEL, 4)}${tube}${nose}${built ? rails : ''}${breech}${collar}
        ${plate('159 157 187 157 187 179 159 179', metal, 4)}${line('160 166 186 166|160 172 186 172', INK)}</g>`,
      light: jade, icon: [161, 106, grand ? 146 : 142, 37] as const,
    };
  }

  function pack({ metal, built, grand, trim }: Finish) {
    const tower = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
      ${plate('-15 1 15 1 15 59 0 69 -15 59', stone, 4)}
      ${line('-14 21 14 21|-14 42 14 42|-6 21 -6 42|6 42 6 58', stone.lo)}
      ${built ? teeth(-20, -5, 10, 11, metal) + teeth(10, -5, 10, 11, metal) : ''}
      ${plate('-20 3 20 3 17 16 -17 16', metal, 3)}${slit(2, 25, jade)}
      ${trim('-13 49 0 56 13 49', 4)}</g>`;
    return {
      back: plate('29 89 134 72 140 133 72 155 36 130', STEEL, 6)
        + plate('46 95 125 82 131 123 61 139', stone, 5)
        + plate('64 84 102 78 114 119 98 142 76 132', metal, 5) + gem(88, 109, 13, jade)
        + (grand ? plate('60 83 60 67 70 67 70 76 79 76 79 66 91 66 91 76 100 76 100 67 110 67 110 83', metal, 3) : '')
        + tower(32, 72, grand ? 1.18 : built ? 1 : 0.8) + tower(136, 69, grand ? 1.1 : built ? 0.95 : 0.8),
      icon: [83, 110, grand ? 155 : 145, -7] as const,
    };
  }

  function armour({ built, grand, metal, trim }: Finish) {
    const pads = both((m) =>
      plate(m('67 137 93 138 80 155 83 178 96 187 77 190 66 169'), stone, 4)
      + (grand ? plate(m('53 135 53 121 62 121 62 127 70 127 70 121 80 121 83 139'), metal, 3) : '')
      + plate(m(built ? '49 147 54 132 72 127 88 137 74 151 51 156' : '58 146 62 135 74 130 86 138 74 149'), metal, 4)
      + flat(m('64 139 78 135 71 142 62 144'), stone.lo)
      + trim(m('69 153 72 176 86 184'), 3));
    const skirt = both((m) => plate(m('74 177 97 184 95 198 67 203'), metal, 4) + bolts(m('76 195 89 193'), stone.lo));
    const boots = both((m) => plate(m('72 188 89 190 93 213 69 215'), STEEL, 3)
      + plate(m('62 231 63 214 73 201 90 199 97 219 97 231'), stone, 5)
      + plate(m('60 229 61 219 75 211 94 214 97 229'), metal, 4)
      + line(m('63 225 95 225'), INK, 2) + flat(m('69 219 78 215 84 217 75 221'), BONE.rim));
    return {
      body: plate('71 131 129 131 123 190 77 190', stone, 4)
        + disc(100, 161, 21, metal.mid, INK, 3) + disc(100, 161, 17, STEEL.lo, INK, 2)
        + flat('89 152 94 152 94 157 98 157 98 152 102 152 102 157 106 157 106 152 111 152 111 161 108 163 108 170 92 170 92 163 89 161', stone.hi)
        + flat('97 171 97 165 100 162 103 165 103 171', STEEL.lo)
        + pads + (grand ? skirt : '') + plate('77 181 123 181 122 193 78 193', stone, 3) + gem(100, 188, 7, jade),
      legs: built ? boots : '', icon: [100, built ? 179 : 162, built ? 113 : 80] as const,
    };
  }

  function core({ metal, built, grand, trim }: Finish) {
    const stack = plate('49 99 61 99 61 145 87 155 85 166 49 153', stone, 4)
      + line('53 128 54 148 77 156', stone.rim, 2)
      + plate('46 130 64 130 64 139 46 139', metal, 2)
      + plate('45 96 64 96 64 107 45 107', metal, 3) + slit(55, 111, jade)
      + (grand ? teeth(45, 86, 6, 10, metal) + teeth(58, 86, 6, 10, metal) : '');
    return {
      back: built ? stack : '',
      body: both((m) => plate(m('73 147 89 147 89 175 74 175'), stone, 3)
        + trim(m('76 153 76 170'), 4))
        + disc(100, 161, grand ? 21 : built ? 19 : 17, metal.mid, INK, 3)
        + `<path d="M83 161A17 17 0 0 1 102 144" fill="none" stroke="${metal.hi}" stroke-width="3"/>`
        + (built ? bolts('89 150 111 150 89 172 111 172', INK, 3) : '')
        + (grand ? both((m) => plate(m('76 146 84 141 88 146 79 153'), metal, 2)) : '')
        + (grand ? gem(100, 143, 5, jade) : ''),
      fire: jade, icon: built ? [96, grand ? 151 : 153, grand ? 67 : 66] as const : [100, 161, 57] as const,
    };
  }

  function helmet({ metal, built, grand, trim }: Finish) {
    return {
      head: plate(built ? '65 54 135 54 131 71 69 71' : '71 57 129 57 128 70 72 70', stone, 4)
        + both((m) => plate(m(grand ? '60 48 75 47 82 66 66 68' : built ? '65 46 78 48 81 66 69 66' : '71 51 82 51 82 63 72 63'), metal, 3))
        + (grand ? both((m) => plate(m('79 55 78 31 93 48 94 58'), stone, 3)) : '')
        + plate(built ? '89 42 111 42 111 64 89 64' : '92 49 108 49 108 64 92 64', metal, 3)
        + trim('69 68 100 70 131 68', 4) + gem(100, grand ? 47 : 57, grand ? 13 : 7, jade),
      icon: [100, grand ? 51 : built ? 56 : 60, grand ? 82 : built ? 73 : 66] as const,
    };
  }

  function glove({ metal, built, grand, trim }: Finish) {
    const fist = plate('53 187 62 182 67 190 62 204 54 201', stone, 3)
      + plate('25 184 55 183 59 204 53 215 30 215 23 205', stone, 4)
      + plate('24 172 59 172 58 184 24 184', metal, 3)
      + trim('28 185 55 185', 3)
      + (built ? gem(41, 197, 9, jade) : flats('30 190 34 190 34 195 39 195 39 190 43 190 43 195 48 195 48 190 52 190 52 201 30 201', metal.hi))
      + [24, 35, 46].map((x) => teeth(x, 205, 11, 12, metal)).join('')
      + (grand ? plate('19 181 27 184 29 207 19 203', metal, 3) : '');
    return { armBack: `<g transform="rotate(-9 46 177) translate(46 177) scale(${grand ? 1 : built ? 0.9 : 0.76}) translate(-42 -177)">${fist}</g>`,
      icon: [grand ? 47 : 49, grand ? 196 : built ? 194 : 192, grand ? 52 : built ? 45 : 39, 9] as const };
  }

  function wings({ metal, trim }: Finish) {
    return both((m, left) => plate(m('-23 131 80 131 80 202 -23 211'), STEEL, 6)
      + plate(m('9 140 9 119 21 119 21 129 30 129 30 119 42 119 42 129 51 129 51 119 63 119 63 140'), stone, 3)
      + line(m('-20 151 62 151|-20 174 62 174|21 151 21 174|33 174 33 203'), INK)
      + plate(m('-21 88 11 88 14 218 -23 218'), stone, 5)
      + line(m('-21 183 12 183|-21 197 12 197|-3 183 -3 197|-14 197 -14 213|5 197 5 213'), stone.lo, 2)
      + plate(m('-26 211 16 211 18 222 -27 222'), metal, 3)
      + plate(m('-26 106 -26 77 -15 77 -15 88 -8 88 -8 77 2 77 2 88 9 88 9 77 18 77 18 106'), metal, 3)
      + plate(m('-16 109 7 109 7 178 -4 166 -16 178'), jadeRamp, 3)
      + gem(left ? -5 : 205, 132, 9, jade)
      + trim(m('-24 102 16 102'), 3)
      + line(m('-5 80 -5 28'), INK, 7) + line(m('-5 80 -5 28'), BONE.hi, 3)
      + plate(m('-5 30 -27 36 -18 46 -27 55 -5 52'), metal, 3) + bolts(m('-6 99 -19 99 8 99'), stone.lo, 3));
  }
  const jadeRamp = { lo: jade.deep, mid: jade.deep, hi: jade.main, rim: jade.core };
  return { gun, pack, armour, core, helmet, glove, wings, motion: 'still' };
}

export default castle(STONE, JADE);
