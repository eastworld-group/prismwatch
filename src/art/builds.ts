import type { Motion } from '../contracts/art';
import type { SetId } from '../contracts/ids';
import { blade, BONE, both, DAWN, disc, flat, flats, INK, line, mass, plate, prism, STEEL, tongue, type Ramp } from './kit';
import { light } from './suit';

const night = { lo: '#22133c', mid: '#462a78', hi: '#8462c9', rim: '#e8ccff' };
const frost = { lo: '#173d72', mid: '#286cad', hi: '#5fbdff', rim: '#eaffff' };
const cherry = { lo: '#872433', mid: '#d82c41', hi: '#ff6252', rim: '#ffddaa' };
const brass = { lo: '#944711', mid: '#eba327', hi: '#ffcf68', rim: '#fff8cb' };
const pair = (svg: string) => svg + `<g transform="translate(200 0) scale(-1 1)">${svg}</g>`;

// Heavy mortars, seen slightly from above. Two banks brace on the ground.
function bombard(c: Ramp, grand: boolean) {
  const tube = (x: number, y: number, angle: number) =>
    `<g transform="translate(${x} ${y}) rotate(${angle})">
      ${plate('-14 0 14 0 17 92 -17 92', STEEL, 5)}
      ${plate('-17 -2 17 -2 17 17 -17 17', brass, 4)}
      <ellipse rx="17" ry="8" fill="${INK}" stroke="${DAWN.mid}" stroke-width="4"/>
      <ellipse rx="10" ry="4" fill="${c.lo}"/><ellipse cy="2" rx="7" ry="2" fill="${c.hi}"/>
      ${line('-13 26 14 26|-13 38 14 38', c.mid, 6)}</g>`;
  return pair(plate('-22 153 68 106 89 175 42 222 -22 222', STEEL, 6)
    + (grand ? tube(3, 40, -18) : '') + tube(-10, 94, -25)
    + plate('-25 149 7 136 44 157 63 202 18 227 -25 219', STEEL, 6)
    + plate('-26 144 5 136 10 148 -25 161', DAWN, 4)
    + disc(-3, 183, 20, INK, brass.mid, 4) + disc(-3, 183, 12, c.mid) + disc(-3, 183, 6, c.rim)
    + plate('-26 212 30 210 45 229 -26 229', brass, 4)
    + line('-16 220 20 220', INK, 5) + flats('-16 216 -9 216 -14 224 -21 224|2 216 9 216 4 224 -3 224', DAWN.rim));
}

function swarm(c: Ramp, grand: boolean) {
  const drone = (x: number, y: number, angle: number) => `<g transform="translate(${x} ${y}) rotate(${angle})">
    ${blade(-5, 1, -20, -12, 3, 4, c)}${blade(5, 1, 20, -12, -3, 4, c)}
    ${plate('-11 -3 0 -9 11 -3 8 9 0 15 -8 9', brass, 3)}
    ${disc(0, 1, 7, INK)}${disc(0, 1, 4, light.hive.main)}</g>`;
  const leaves = [
    [51, 100, 10, -6], [44, 114, -22, 30], [50, 131, -26, 94],
    [57, 143, -24, 171], [71, 151, 6, 220],
  ] as const;
  return pair(leaves.map(([x, y, u, v]) => blade(x, y, u, v, 6, 11, { lo: '#165741', mid: '#2c7d37', hi: '#5bb632', rim: '#edffc1' }, 6, '#b3ee46')
    + tongue(x, y, u, v, 6, 2, '#defe76', 2)).join('')
    + drone(52, -6, -12) + (grand ? drone(-4, 49, -13) + drone(-4, 202, 16) : ''));
}

// Swept racing fairings, twin exhausts and a pair of very long jet trails.
function needle(c: Ramp) {
  return pair(plate('35 159 5 101 -14 -24 24 39 65 134', cherry, 6)
    + flat('1 9 15 81 49 132 16 113', c.mid)
    + line('-9 -7 11 68 37 104', DAWN.rim, 3)
    + tongue(26, 146, -6, 252, 6, 10, '#fa4a1c', 14)
    + tongue(26, 146, 0, 232, 5, 5, '#fff69e', 8)
    + plate('4 104 33 103 58 143 36 167 6 157', STEEL, 5)
    + plate('8 146 45 159 40 172 4 158', DAWN, 3)
    + line('11 155 39 165', c.mid, 4) + line('3 46 10 77|10 87 12 96', c.rim, 4));
}

// Each mirror has a silver edge, one dark facet and a little reflected sky.
function fan(c: Ramp, grand: boolean) {
  const mirror = (x: number, y: number, angle: number) => `<g transform="translate(${x} ${y}) rotate(${angle})">
    ${plate('0 -27 19 -7 15 16 0 62 -15 16 -19 -7', DAWN, 4)}
    ${mass('0 -21 14 -5 10 14 0 34 -10 14 -14 -5', INK, frost.mid)}
    ${flat('0 -21 14 -5 0 34', c.mid)}${flat('0 -21 -14 -5 -10 14 3 -8', frost.rim)}
    ${line('-7 15 9 -8', '#fff', 2)}${flat('0 28 6 36 0 50 -6 36', frost.lo)}</g>`;
  return both(m => plate(m('84 173 36 160 16 118 25 65 60 33 100 35 100 147'), frost, 6))
    + pair(mirror(48, 12, -23) + mirror(8, 47, -46) + mirror(1, 99, -79) + mirror(1, 151, -102) + (grand ? mirror(21, 198, -134) : ''))
    + mirror(100, 0, 0);
}

function twin(c: Ramp) {
  return pair(line('91 142 1 31', INK, 12) + line('91 142 1 31', DAWN.mid, 6)
    + `<path d="M-23 124Q-37 14 66 -25Q7 4 7 74Z" fill="${night.hi}" stroke="${INK}" stroke-width="4"/>
      <path d="M-24 124Q-27 28 66 -25Q18 14 7 74Z" fill="${night.lo}"/>
      <path d="M-24 124Q-40 14 66 -25" fill="none" stroke="${c.hi}" stroke-width="4"/>`
    + flats('-20 64 -12 67 -13 76 -21 73|-17 51 -9 54 -10 61 -19 58', DAWN.mid)
    + disc(0, 36, 13, night.lo, DAWN.mid, 3) + disc(0, 36, 7, c.mid)
    + blade(94, 147, -25, 237, -20, 16, night, 13, c.mid)
    + blade(85, 150, 2, 220, -12, 6, c, 5));
}

function reaper(c: Ramp) {
  return pair(plate('98 79 40 90 -21 222 6 210 1 242 42 213 58 251 100 166', night, 6)
    + flat('52 133 12 219 40 195 56 231 82 153', '#25183f')
    + line('-12 213 34 186 15 224 42 207 54 233', c.mid, 4))
    + line('216 230 20 13', INK, 16) + line('216 230 20 13', DAWN.mid, 10)
    + line('213 224 146 150', DAWN.rim, 3) + line('210 211 200 220|203 203 193 212|196 195 186 204', INK, 4)
    + `<path fill="${night.hi}" stroke="${INK}" stroke-width="4" d="M-24 68L-19 2Q159 -84 226 112Q143 -23 15 38Z"/>
      <path fill="${night.lo}" d="M-19 51L-13 7Q151 -72 225 109Q127 -26 15 36Z"/>
      <path fill="none" stroke="${c.hi}" stroke-width="8" d="M-22 65L15 38Q143 -23 225 111"/>
      <path fill="none" stroke="${c.rim}" stroke-width="3" d="M15 40Q143 -21 225 112"/>`
    + flats('40 -4 60 -9 54 0 34 5|64 -9 85 -9 81 -2 60 0|94 -8 121 -1 124 6 92 -2', DAWN.mid)
    + disc(19, 19, 18, night.lo, DAWN.mid, 4) + prism(19, 19, 13, light.nix) + prism(213, 228, 10, light.nix);
}

function foreman(c: Ramp) {
  const tower = plate('-25 222 -25 91 -18 91 -18 104 -8 104 -8 91 1 91 1 104 11 104 11 91 21 91 21 219', STEEL, 4)
    + plate('-26 109 21 109 21 121 -26 121', DAWN, 3)
    + flat('-20 128 12 128 12 184 -4 169 -20 184', c.mid)
    + disc(-4, 146, 10, INK, DAWN.mid, 2) + disc(-4, 146, 6, c.rim)
    + line('-26 193 19 193|-26 204 19 204|-8 193 -8 204', INK)
    + plate('-26 213 53 213 48 229 -26 229', brass, 4);
  const truss = '4 6 22 -11 40 6 58 -11 76 6 94 -11 112 6 130 -11 148 6 166 -11 184 6 202 -11';
  return pair(tower) + plate('24 100 28 -1 55 -1 63 99', brass, 4)
    + line('39 5 51 24 36 39 53 63', INK, 6)
    + '<g transform="translate(0 12)">' + plate('-20 -13 218 -13 203 9 -19 9', STEEL, 3) + line(truss, brass.mid, 6)
    + line('-19 -12 217 -12|-19 8 206 8', DAWN.mid, 4)
    + line('207 6 207 42', BONE.hi, 4)
    + `<path d="M207 42q-22 17 0 24q14 1 12 -13" fill="none" stroke="${brass.mid}" stroke-width="7"/>`
    + plate('-20 -10 18 -10 18 29 -20 29', brass, 3)
    + flat('-15 -3 12 -3 12 19 -15 19', INK) + flat('-13 0 9 0 -13 13', c.mid)
    + '</g>' + line('34 2 34 -26', DAWN.mid, 5) + plate('36 -27 106 -26 84 -18 99 -10 36 -9', c, 3)
    + flats('44 -24 50 -24 44 -11 38 -11|55 -24 62 -24 56 -11 49 -11', c.rim);
}

// The other end of each fork inherits a partner landmark. Add its heraldry
// in suit coordinates, so both side paths read even when the arms are turned.
const standards = (c: Ramp) => both(m => flat(m('-18 50 0 50 0 145 -9 134 -18 145'), c.mid)
  + flat(m('-9 73 -6 81 0 82 -5 87 -3 94 -9 90 -15 94 -13 87 -18 82 -12 81'), c.rim));

const eyespots = (c: Ramp) => pair(
  [[3, 30], [7, 169]].map(([x, y]) => `<g transform="translate(${x} ${y})">
    ${plate('-16 -9 0 -19 16 -9 16 9 0 19 -16 9', DAWN, 3)}
    ${flat('0 -15 13 -7 13 7 0 15 -13 7 -13 -7', c.lo)}
    ${flat('0 -11 9 -5 9 5 0 11 -9 5 -9 -5', c.mid)}${disc(0, 0, 5, c.rim)}</g>`).join(''));

const peak = (c: Ramp) => both(m => plate(m('28 60 59 4 69 19 100 -23 100 68'), frost, 4)
  + flat(m('55 41 100 -25 100 24 88 10 79 32 74 24'), '#efffff')
  + flat(m('76 38 95 0 93 30 83 53'), c.mid));

const saw = (c: Ramp, grand: boolean) => disc(100, 94, 95, 'none', c.mid, 5)
  + (grand ? Array.from({ length: 20 }, (_, i) =>
    `<g transform="rotate(${i * 18} 100 94)">${mass('85 -12 110 -27 111 -12', INK, DAWN.mid)}
      ${flat('94 -12 108 -23 109 -12', c.mid)}</g>`).join('') : '');

export type Build = 0 | 1;

// Existing great shapes are drawn in partner coordinates (45 units of bleed).
// The new ones use the suit's 30-unit margin directly.
export function greatShape(set: SetId, build: Build, c: Ramp, original: string, form: number): { svg: string; motion: Motion['wings'] } {
  const grand = form === 7;
  switch (set) {
    case 'rook': return { svg: build ? bombard(c, grand) : original + (grand ? standards(c) : ''), motion: 'still' };
    case 'hive': return { svg: build ? original + (grand ? eyespots(c) : '') : swarm(c, grand), motion: 'beat' };
    case 'juno': return { svg: build ? pair(tongue(34, 158, -24, 204, 7, 11, c.mid) + tongue(34, 158, -14, 198, 7, 5, c.rim)) + original : needle(c), motion: 'flicker' };
    case 'isla': return { svg: build ? original + (form >= 6 ? peak(c) : '') : fan(c, grand), motion: 'fan' };
    case 'nix': return { svg: build ? reaper(c) : twin(c), motion: build ? 'still' : 'fan' };
    case 'bram': return { svg: build ? foreman(c) : original + saw(c, grand), motion: build ? 'still' : 'spin' };
  }
}

export function buildCrest(set: SetId, build: Build, c: Ramp) {
  const jewel = (x: number, y: number) => prism(x, y, 7, light[set]);
  switch (set) {
    case 'rook': return build
      ? plate('72 60 76 28 87 28 87 35 97 35 97 24 110 24 110 35 120 35 120 28 131 28 134 60 115 55 100 63 87 55', c, 5) + plate('73 49 134 49 128 59 81 59', DAWN, 3) + flats('82 40 89 40 89 46 82 46|100 38 107 38 107 46 100 46|118 40 125 40 125 46 118 46', INK)
      : plate('80 56 77 19 94 38 104 3 115 38 127 19 125 54 104 66', c, 4) + jewel(104, 46);
    case 'hive': return build
      ? plate('75 26 90 40 100 6 110 40 125 26 119 55 100 63 81 55', DAWN, 4) + flat('81 35 94 45 100 18 106 45 119 35 114 51 100 58 86 51', c.mid) + jewel(100, 45)
      : both(m => plate(m('97 56 78 52 66 19 91 35'), c, 4)) + jewel(100, 48);
    case 'juno': return build
      ? plate('72 41 67 8 91 32 105 4 114 32 137 10 127 51 105 63', c, 5) + jewel(104, 46)
      : plate('55 6 113 35 126 56 102 64 77 40', c, 4) + line('65 14 105 45 112 56', DAWN.rim, 4);
    case 'isla': return build
      ? plate('65 54 86 28 91 33 100 4 113 33 122 24 138 56 100 66', c, 4) + jewel(100, 48)
      : both(m => plate(m('100 64 77 50 55 56 73 32 100 44'), c, 4)) + jewel(100, 47);
    case 'nix': return build
      ? plate('60 84 73 29 99 11 125 26 141 88 116 60 101 71 84 60', night, 5)
        + line('63 80 84 55 101 66 117 55 137 80', c.mid, 6) + line('80 42 101 22 121 38', night.hi, 3) + jewel(100, 42)
      : both(m => plate(m('98 66 74 46 70 8 88 34'), c, 4)) + jewel(100, 50);
    case 'bram': return build
      ? plate('63 67 76 43 88 31 116 31 138 67', c, 5) + plate('64 61 139 61 132 70 68 70', brass, 3) + jewel(101, 47)
      : plate('73 64 83 24 96 39 104 9 113 37 126 23 132 65', c, 4) + jewel(104, 47);
  }
}

/** The queen's striped egg case hangs from her belt. */
export function abdomen(c: Ramp) {
  return plate('67 156 100 164 133 156 137 187 123 216 100 235 77 216 63 187', STEEL, 5)
    + flats('69 173 100 183 131 173 131 184 100 194 69 184|74 193 100 202 126 193 121 206 100 215 79 206', light.hive.main)
    + flats('69 173 97 182 97 193 69 184|74 193 97 201 97 214 79 206', light.hive.core)
    + plate('65 155 100 163 135 155 131 168 100 179 69 168', DAWN, 4)
    + flat('89 216 100 220 111 216 100 231', c.mid) + prism(100, 166, 8, { deep: c.lo, main: c.mid, core: c.rim });
}

/** Extra fittings for the opposite build to the weapon in the item catalogue. */
export function weaponTrim(set: SetId, build: Build, c: Ramp, form: number) {
  const trim = form === 7 ? DAWN : BONE;
  switch (set) {
    case 'rook': return build ? '' : both(m => plate(m('145 73 155 63 156 91 148 96'), trim, 3), 169)
      + flat('172 17 178 44 171 51 165 44', c.mid) + flat('172 17 171 44 168 41', c.rim);
    case 'juno': return build ? both(m => plate(m('147 55 149 42 164 42 164 57 155 65'), trim, 3)
      + flat(m('149 49 161 49 160 56 151 56'), c.mid), 172)
      + plate('153 80 169 87 184 80 178 97 160 97', trim, 4)
      + (form === 7 ? prism(165, 146, 8, light.juno) : '') : '';
    case 'isla': return build ? both(m => plate(m('166 87 151 60 152 44 164 64'), trim, 3)
      + flat(m('154 53 163 69 163 78 155 62'), c.mid), 171) : '';
    case 'hive': return build ? '' : line('150 80 165 86 188 80', c.mid, 5);
    case 'nix': return build ? disc(165, 66, 12, 'none', c.mid, 4) + disc(165, 66, 5, c.rim) : '';
    case 'bram': return build ? line('152 111 187 111', c.mid, 4) + disc(174, 43, 9, 'none', c.mid, 3) : '';
  }
}
