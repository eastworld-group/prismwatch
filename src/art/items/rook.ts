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

function castle(stone: Ramp, jade: Energy): SetArt {
  function gun({ metal, trim }: Finish) {
    const nose = plate('162 62 162 38 173 22 184 38 184 62', BONE, 4)
        + plate('161 42 164 33 173 22 182 33 185 42', metal, 3) + flat('173 24 181 38 165 38', jade.main);
    const tube = plate('163 48 183 48 183 159 163 159', STEEL, 4)
      + plate('160 52 186 52 186 63 160 63', metal, 3)
      + seam('173 67 173 100', jade, 5);
    const breech = plate('159 94 187 94 187 142 181 154 165 154 159 142', stone, 5)
      + plate('157 91 189 91 189 102 157 102', metal, 3)
      + bolts('162 97 184 97', stone.lo, 3)
      + trim('161 132 173 138 185 132', 4)
      + slit(173, 110, jade);
    return {
      prop: `<g transform="rotate(8.08 173 22)">${plate('163 141 183 141 184 189 162 189', STEEL, 4)}${tube}${nose}${breech}
        ${plate('159 157 187 157 187 179 159 179', metal, 4)}${line('160 166 186 166|160 172 186 172', INK)}</g>`,
      light: jade, icon: [161, 106, 142, 37] as const,
    };
  }

  function pack({ metal, trim }: Finish) {
    const tower = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
      ${plate('-15 1 15 1 15 59 0 69 -15 59', stone, 4)}
      ${line('-14 21 14 21|-14 42 14 42|-6 21 -6 42|6 42 6 58', stone.lo)}
      ${plate('-20 3 20 3 17 16 -17 16', metal, 3)}${slit(2, 25, jade)}
      ${trim('-13 49 0 56 13 49', 4)}</g>`;
    return {
      back: plate('29 89 134 72 140 133 72 155 36 130', STEEL, 6)
        + plate('46 95 125 82 131 123 61 139', stone, 5)
        + plate('64 84 102 78 114 119 98 142 76 132', metal, 5) + gem(88, 109, 13, jade)
        + tower(32, 72, 0.8) + tower(136, 69, 0.8),
      icon: [83, 110, 145, -7] as const,
    };
  }

  function armour({ metal, trim }: Finish) {
    const pads = both((m) =>
      plate(m('67 137 93 138 80 155 83 178 96 187 77 190 66 169'), stone, 4)
      + plate(m('58 146 62 135 74 130 86 138 74 149'), metal, 4)
      + flat(m('64 139 78 135 71 142 62 144'), stone.lo)
      + trim(m('69 153 72 176 86 184'), 3));
    return {
      body: plate('71 131 129 131 123 190 77 190', stone, 4)
        + disc(100, 161, 21, metal.mid, INK, 3) + disc(100, 161, 17, STEEL.lo, INK, 2)
        + flat('89 152 94 152 94 157 98 157 98 152 102 152 102 157 106 157 106 152 111 152 111 161 108 163 108 170 92 170 92 163 89 161', stone.hi)
        + flat('97 171 97 165 100 162 103 165 103 171', STEEL.lo)
        + pads + plate('77 181 123 181 122 193 78 193', stone, 3) + gem(100, 188, 7, jade),
      icon: [100, 162, 80] as const,
    };
  }

  function core({ metal, trim }: Finish) {
    return {
      body: both((m) => plate(m('73 147 89 147 89 175 74 175'), stone, 3)
        + trim(m('76 153 76 170'), 4))
        + disc(100, 161, 17, metal.mid, INK, 3)
        + `<path d="M83 161A17 17 0 0 1 102 144" fill="none" stroke="${metal.hi}" stroke-width="3"/>`,
      fire: jade, icon: [100, 161, 57] as const,
    };
  }

  function helmet({ metal, trim }: Finish) {
    return {
      head: plate('71 57 129 57 128 70 72 70', stone, 4)
        + both((m) => plate(m('71 51 82 51 82 63 72 63'), metal, 3))
        + plate('92 49 108 49 108 64 92 64', metal, 3)
        + trim('69 68 100 70 131 68', 4) + gem(100, 57, 7, jade),
      icon: [100, 60, 66] as const,
    };
  }

  function glove({ metal, trim }: Finish) {
    const fist = plate('53 187 62 182 67 190 62 204 54 201', stone, 3)
      + plate('25 184 55 183 59 204 53 215 30 215 23 205', stone, 4)
      + plate('24 172 59 172 58 184 24 184', metal, 3)
      + trim('28 185 55 185', 3)
      + flats('30 190 34 190 34 195 39 195 39 190 43 190 43 195 48 195 48 190 52 190 52 201 30 201', metal.hi)
      + [24, 35, 46].map((x) => teeth(x, 205, 11, 12, metal)).join('');
    return { armBack: `<g transform="rotate(-9 46 177) translate(46 177) scale(0.76) translate(-42 -177)">${fist}</g>`,
      icon: [49, 192, 39, 9] as const };
  }

  return { gun, pack, armour, core, helmet, glove };
}

export default castle(STONE, JADE);
