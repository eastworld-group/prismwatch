import type { CharacterArt, PartName } from '../contracts/art';
import type { SetId } from '../contracts/ids';
import { BONE, both, DAWN, disc, flat, flats, INK, line, plate, prism, seam, STEEL, type Tier } from './kit';
import { light } from './suit';

// Some partner ranks only change wings or chest light. These pieces earn their own
// hardware on Rusty, so a single merge is visible even without the rest of the set.
export function finishParts(art: CharacterArt, set: SetId, look: Tier, classicGun: boolean): CharacterArt {
  if (look < 2) return art;
  const e = light[set], last = look === 4, high = look >= 3;
  const trim = last ? DAWN : BONE;
  const extra: Partial<Record<PartName, string>> = {};
  const beacon = (x: number, y: number, r: number) => disc(x, y, r, e.deep, INK, 3)
    + disc(x, y, r - 2, e.main) + disc(x - 1, y - 1, r * .46, e.core);
  const cap = (x: number, y: number, r: number) => last ? prism(x, y, r, e) : beacon(x, y, r);
  switch (set) {
    case 'rook':
      if (!high) extra.head = plate('89 47 89 28 97 28 97 36 109 36 109 28 117 28 117 48', BONE, 3)
        + flats('93 39 98 39 98 45 93 45|108 39 113 39 113 45 108 45', e.main);
      if (high) extra.armBack = plate('9 136 20 127 43 134 41 166 22 178 6 161', trim, 4)
        + flat('12 139 21 134 37 139 35 162 22 170 11 158', '#a53231') + cap(23, 151, 8);
      if (look === 3) extra.legs = both((m) => plate(m('26 219 40 200 68 205 83 219 83 226 66 218 42 215 26 226'), BONE, 4)
        + seam(m('36 212 45 207 67 211 78 219'), e), 98);
      extra.prop = `<g transform="translate(0 -6) rotate(5 164 143)">
        ${high ? both(m => plate(m('133 68 144 79 150 97 139 109 133 94'), trim, 4), 159) : ''}
        ${!last ? plate('142 138 164 144 186 138 185 149 164 158 143 149', STEEL, 3)
        + (high ? beacon(164, 146, 9) : line('148 145 164 150 180 145', '#65ef92', 4)) : ''}</g>`;
      break;
    case 'juno':
      if (!high) extra.head = flats('60 10 93 37 75 29|69 30 99 45 89 45', e.main)
        + plate('59 8 78 21 90 18 104 39 92 35', BONE, 3);
      extra.armBack = (high ? plate('17 141 6 143 13 108 23 120 26 142', trim, 3) + flat('11 136 15 116 19 130', e.main) : '')
        + plate('14 137 33 128 43 149 33 161 19 158', trim, 4) + cap(28, 146, 9);
      extra.prop = (high ? both(m => plate(m('164 81 151 56 148 77 156 92'), trim, 3), 169) : '')
        + (last ? prism(165, 146, 8, e) : seam('171 43 168 86', e, 3.5));
      if (look === 3) extra.legs = both(m => seam(m('11 189 29 173 49 176'), e, 4));
      break;
    case 'nix':
      if (look === 3) extra.head = plate('116 54 127 21 134 8 140 38 132 55', BONE, 4)
        + flat('123 49 134 17 134 39 129 49', e.main);
      if (high) extra.armBack = plate('3 145 13 123 35 119 42 137 21 151', trim, 4) + cap(22, 135, 9);
      if (look === 3) extra.legs = both(m => plate(m('38 165 55 153 70 165 57 188 50 179'), BONE, 4)
        + flat(m('47 166 55 161 61 166 56 179'), e.main));
      if (!last) extra.prop = (high ? both(m => plate(m('147 91 155 100 160 120 146 111'), BONE, 3), 171) : '')
        + flat('161 136 171 142 181 136 171 156', e.main);
      break;
    case 'hive':
      extra.armBack = plate('41 105 54 95 66 101 65 115 49 123 37 117', trim, 3) + cap(52, 109, 8)
        + (high ? plate('11 101 9 78 24 90 26 98', trim, 3) + flat('13 86 20 92 21 100', e.main) : '');
      if (look === 3) extra.legs = both(m => plate(m('27 181 44 152 49 170 18 215'), BONE, 4)
        + flat(m('24 200 42 166 40 179'), e.main));
      extra.prop = seam('172 36 169 68', e, 4) + (last ? '' : cap(167, 107, high ? 11 : 8));
      break;
    case 'isla':
      if (look === 3) extra.head = both(m => plate(m('64 53 61 26 79 39 85 48'), BONE, 4)
        + flat(m('66 35 73 43 67 48'), e.main));
      extra.armBack = (high ? plate('10 165 13 125 24 112 25 144', trim, 3)
        + flat('14 153 16 130 22 121 21 141', e.main) : '')
        + cap(32, 144, 9);
      if (look === 3) extra.legs = both(m => plate(m('56 207 73 182 90 209 85 225 69 212 55 222'), BONE, 4)
        + seam(m('60 211 73 197 85 212'), e, 3));
      if (!last) extra.prop = seam('170 57 170 83', e, 4) + plate('154 110 170 99 184 110 170 121', BONE, 3)
        + beacon(170, 110, 7);
      break;
    case 'bram':
      if (!high) extra.head = plate('84 55 89 35 114 35 118 55', STEEL, 4) + line('92 45 111 45', e.main, 5);
      extra.armBack = (high ? plate('5 131 45 126 51 144 8 150', trim, 4) + line('12 140 42 136', INK, 5) : '')
        + cap(34, 107, high ? 12 : 9);
      if (high) extra.legs = both(m => plate(m('12 218 32 199 75 199 89 211 36 209 14 225'), trim, 3));
      extra.prop = (high ? both(m => plate(m('138 144 139 112 149 104 153 149'), trim, 3), 168) : '')
        + disc(158, 59, 16, 'none', e.main, 4);
      break;
  }
  if (!classicGun) delete extra.prop;
  return { ...art, parts: art.parts.map(p => extra[p.name] ? { ...p, svg: p.svg + extra[p.name] } : p) };
}
