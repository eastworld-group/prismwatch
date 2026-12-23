import type { SetId, WayId, WeaponId } from '../contracts/ids';
import type { Outfit } from '../contracts/view';
import { BONE, both, DAWN, disc, flat, flats, INK, line, plate, STEEL, type Ramp, type Tier } from './kit';
import { mountArt } from './mounts';

export const enamel: Record<WayId, Ramp> = {
  missile: { lo: '#09654a', mid: '#20de74', hi: '#81ff99', rim: '#e1ffca' },
  laser: { lo: '#a13016', mid: '#ff7422', hi: '#ffba36', rim: '#fff7b2' },
  blade: { lo: '#57249a', mid: '#b44cff', hi: '#eb90ff', rim: '#ffe5ff' },
};

// Each arm carries the new barrel on a swivel at the outside of the wrist.
// It points past the shoulder and moves with the entire forearm.
const wrist = {
  rook: [29, 171], juno: [29, 165], nix: [28, 168],
  hive: [29, 147], isla: [27, 164], bram: [30, 178],
} as const;
const shoulder = {
  rook: '15 108 24 84 41 76 60 81 70 99 48 93 31 98',
  juno: '22 107 29 86 51 76 68 85 62 103 37 108',
  nix: '28 111 39 86 57 76 73 88 63 107 45 115',
  hive: '39 106 45 86 62 77 79 88 72 104 55 112',
  isla: '31 105 44 83 63 76 77 90 68 107 52 115',
  bram: '11 106 19 85 38 77 59 86 63 100 43 116 22 119',
};
const knees = {
  rook: '42 180 53 170 77 175 72 193 42 190',
  juno: '43 151 60 148 71 161 62 175 44 170',
  nix: '44 168 57 148 79 157 68 186 54 178',
  hive: '40 156 56 130 76 140 65 157',
  isla: '43 209 55 182 76 189 71 209 60 218 58 205',
  bram: '51 181 61 170 86 170 89 194 52 194',
};
const finalKnees = {
  rook: '40 208 45 184 79 184 81 208',
  juno: '48 151 65 143 77 157 68 174 51 170',
  nix: '84 153 98 159 98 187 86 176',
  hive: '33 158 40 134 59 127 73 141 61 151 48 144',
  isla: '47 167 65 146 86 148 92 164 71 159',
  bram: knees.bram,
};
const crest = {
  rook: '87 56 95 38 118 38 122 54 106 65',
  juno: '81 56 86 41 117 43 129 57 104 68',
  nix: '100 35 113 51 100 70 87 51',
  hive: '82 53 100 32 118 53 100 64',
  isla: '73 50 100 36 127 50 100 65',
  bram: '77 59 88 41 114 41 125 59',
};
export function sidePlates(set: SetId, side: WayId, look: Tier) {
  const c = enamel[side];
  const mark = side === 'missile' ? flat('-10 3 0 -6 10 3 0 0', c.rim)
    : side === 'laser' ? flat('-10 4 0 -5 10 -4 0 4', c.rim)
    : flats('-10 6 -5 -5 0 -6 -6 5|0 6 5 -5 10 -6 4 5', c.rim);
  const [x, y] = { rook: [43, 86], juno: [48, 93], nix: [51, 95], hive: [59, 95], isla: [54, 95], bram: [36, 97] }[set];
  return {
    head: plate(crest[set], c, 4),
    legs: both(m => plate(m(look === 4 ? finalKnees[set] : knees[set]), c, 4)
      + (set === 'rook' && look === 4 ? line(m('51 190 72 190'), c.rim, 3) + flat(m('57 195 65 195 65 206 57 206'), c.lo) : ''), set === 'rook' ? 98 : 100),
    arm: plate(shoulder[set], c, 5) + `<g transform="translate(${x} ${y})">${mark}</g>`,
  };
}

export function sideGun(set: SetId, side: WayId, weapon: WeaponId, id: string, form: Outfit['form'], tin: boolean) {
  const [x, y] = tin ? [46, 194] : wrist[set], c = enamel[side], trim = form === 7 ? DAWN : BONE;
  const pipe = mountArt(weapon, id + '-side');
  const accent = weapon === 'buzz-blade' ? disc(0, -41, 8, c.mid, INK, 2) + disc(0, -41, 4, c.rim)
    : weapon === 'lance-laser' ? flat('-5 -43 0 -65 5 -43', c.mid) + line('0 -45 0 -58', c.rim, 2)
      + line('-13 -30 13 -30', c.mid, 5) + line('0 -12 0 -22', c.hi, 4)
      : weapon === 'seeker-missiles'
        ? flats('-17 -37 -12 -49 -7 -37|-5 -47 0 -59 5 -47|7 -37 12 -49 17 -37', c.mid)
          + line('-15 -23 15 -23', c.mid, 4)
        : '';
  const angle = side === 'blade' ? -5 : -10;
  const scale = side === 'laser' ? '1.12 1.08' : side === 'blade' ? '1.07' : '.89 1.04';
  return `<g data-detail="side" transform="translate(${x} ${y}) rotate(${angle})">
    ${plate('-15 -24 13 -24 16 0 4 11 -12 6', STEEL, 4)}
    <g transform="translate(0 -12) scale(${scale})">${pipe}${accent}</g>
    ${plate('-16 -22 14 -22 14 -4 3 6 -14 0', c, 4)}
    ${line('-15 -18 13 -18', trim.rim, 3)}${disc(0, -7, 5, INK)}${disc(-1, -8, 2.5, c.rim)}
  </g>`;
}
