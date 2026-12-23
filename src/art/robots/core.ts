import type { CharacterArt, Mount, MountName, Motion } from '../../contracts/art';
import type { Outfit } from '../../contracts/view';
import type { Wardrobe } from '../items';
import { bolts, BONE, disc, flare, flat, flats, INK, line, plate, SOCKETS, STEEL, type Energy, type Ramp } from '../kit';
import { bolted, mountArt } from '../mounts';

const RUST: Ramp = { lo: '#693525', mid: '#ad5832', hi: '#db8250', rim: '#ffcb90' };
const TIN: Ramp = { lo: '#45535e', mid: '#87999c', hi: '#b5c8c3', rim: '#edf8ec' };
const PAINT: Ramp = { lo: '#136268', mid: '#22a99e', hi: '#64dec6', rim: '#c6fff1' };
const MITT: Ramp = { lo: '#7a2c33', mid: '#c4483d', hi: '#ef7958', rim: '#ffb496' };
const EMBER: Energy = { deep: '#862917', main: '#ff8a24', core: '#fff9a6' };
const hand = { x: 152, y: 170 };
const mounts = {
  left: { part: 'back', x: 32, y: 72, turn: 0, scale: 1 },
  right: { part: 'back', x: 136, y: 45, turn: 0, scale: 0.68 },
  hipLeft: { part: 'body', x: 69, y: 177, turn: -22, scale: 0.6 },
  hipRight: { part: 'body', x: 131, y: 177, turn: 22, scale: 0.6 },
} as const satisfies Record<MountName, Mount>;

const tube = (d: string, w: number, c: Ramp, ribs = false) =>
  `<g fill="none" stroke-linejoin="round"><path stroke="${INK}" stroke-width="${w + 5}" d="${d}"/><path stroke="${c.mid}" stroke-width="${w}" d="${d}"/><path stroke="${c.rim}" stroke-width="${w * 0.25}" transform="translate(${-w * 0.22} -1)" d="${d}"/>${ribs ? `<path stroke="${INK}" stroke-width="${w}" stroke-dasharray="1.5 4" d="${d}"/>` : ''}</g>`;

const lamp = (x: number) => disc(x, 92, 14.5, INK) + disc(x, 92, 12.5, RUST.hi)
  + disc(x, 92, 10.8, '#ffd366') + disc(x, 92, 9, '#fffbd7')
  + disc(x + 1, 92, 6.5, INK) + disc(x - 1, 89, 2.5, '#fff') + disc(x + 4, 94, 1.2, '#fff');

// Always above anything on the bucket, including the brim.
const face = '<g data-detail="lamps">' + lamp(85) + lamp(115)
  + plate('70 82 90 75 93 80 72 87', BONE, 2) + plate('106 79 109 75 129 80 128 85', BONE, 2)
  + `<path d="M92 108Q101 118 109 107" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/></g>`;
const handle = tube('M69 108Q56 42 100 42Q144 42 131 108', 3, TIN)
  + plate('87 38 113 38 113 46 87 46', RUST, 2) + line('93 40 94 44|99 40 100 44|105 40 106 44', RUST.lo);
const aerial = tube('M113 69L120 48L112 42L123 26', 3, TIN) + disc(123, 26, 5, '#ff5545', INK, 3) + disc(122, 24, 2, '#ffe69b');
const bucket = plate('75 64 124 64 134 120 66 120', PAINT, 6)
  + flats('76 69 87 69 85 72 82 71 78 78 74 78|125 102 132 98 133 116 122 116 125 112 121 111', RUST.mid)
  + flat('96 65 104 65 105 85 95 85', BONE.mid) + line('73 106 79 110|118 112 122 109', PAINT.rim, 1.5)
  + plate('64 117 136 117 136 125 64 125', TIN, 3) + bolts('70 121 130 121', INK, 3);

const barrel = plate('68 133 132 133 128 184 119 193 80 193 72 184', PAINT, 6)
  + flats('70 139 82 140 77 147 79 151 72 154|113 183 128 175 128 186 122 191 116 189', RUST.mid)
  + line('78 145 81 183|122 145 119 183', PAINT.lo)
  + plate('66 130 134 130 134 139 66 139', TIN, 3) + bolts('73 135 84 135 116 135 127 135', INK)
  + plate('73 182 127 182 126 192 74 192', STEEL, 3) + bolts('80 187 120 187', BONE.hi)
  + flat('99 179 102 184 108 184 104 188 105 194 99 191 94 194 95 188 91 184 97 184', BONE.rim);
const rim = disc(100, 161, 16, TIN.mid, INK, 3) + bolts('86 161 114 161 100 147 100 175', INK, 2);
const grate = '<g data-detail="grate">' + disc(100, 161, 11.5, 'none', INK, 2.5) + line('94 151 94 171|100 150 100 172|106 151 106 171', INK, 1.8) + '</g>';
export function furnace(e: Energy, pride: number): string {
  const heat = (0.7 + pride * 0.3).toFixed(2);
  return disc(100, 161, 11.5, e.deep)
    + `<g opacity="${heat}"><path fill="${e.main}" d="M90 165L92 156L96 160L101 150L104 159L109 155L110 165Q102 179 90 165Z"/>${flat('93 168 97 161 100 165 104 157 107 169 100 172', e.core)}</g>` + grate;
}

const legs = tube('M87 186L80 201L82 218', 9, TIN) + tube('M113 186L120 201L118 218', 8, RUST)
  + disc(80, 201, 7, RUST.mid, INK, 3) + disc(120, 201, 6, TIN.hi, INK, 3)
  + plate('67 229 67 214 77 208 91 209 96 221 96 229', TIN, 4)
  + plate('105 229 105 212 116 207 131 213 135 229', PAINT, 4)
  + line('67 225 96 225|105 225 135 225', INK, 3) + line('110 215 119 212|111 219 120 216', BONE.rim)
  + flat('68 216 78 212 74 223 68 222', RUST.mid);
const hose = tube('M72 142Q43 146 46 181', 11, TIN, true);
const patch = plate('51 186 61 182 65 188 61 200 55 202', MITT, 3)
  + plate('33 183 56 180 59 198 53 211 38 213 30 203', MITT, 4)
  + plate('32 176 57 173 58 182 32 185', BONE, 2)
  + plate('38 192 48 190 51 201 40 203', RUST, 2)
  + line('36 196 41 195|43 188 44 194|48 197 54 196|44 200 45 206', BONE.rim, 1.5);
const arm = tube('M128 144L136 174L153 170', 9, TIN) + disc(136, 174, 6, RUST.hi, INK, 3) + disc(128, 144, 6, TIN.hi, INK, 3);
const cable = tube('M120 180Q144 182 144 201', 3, RUST) + line('141 207 141 215|147 207 147 215', TIN.rim)
  + plate('138 199 150 199 149 209 139 209', MITT, 2);

// The cork dangles from a piece of string.
const popgun = `<g transform="rotate(8.08 173 22)">
  <path d="M182 30Q194 38 190 55" stroke="${BONE.mid}" stroke-width="2" fill="none"/>
  ${plate('185 53 195 53 193 66 187 66', RUST, 2)}
  ${plate('167 30 179 30 179 144 167 144', TIN, 3)}
  ${plate('161 22 185 22 179 36 167 36', RUST, 3)}${line('163 22 183 22', INK, 4)}
  ${flats('168 48 174 45 171 58 168 62|175 87 179 84 179 101 174 98', RUST.mid)}
  ${line('163 78 183 74|163 85 183 81', INK, 7)}${line('163 78 183 74|163 85 183 81', BONE.mid, 4)}
  ${plate('166 166 180 166 186 195 178 200 167 198', RUST, 4)}
  ${plate('162 129 184 129 184 174 162 174', PAINT, 4)}${disc(173, 143, 6, EMBER.main, INK, 3)}
  ${plate('159 159 187 159 187 167 159 167', TIN, 2)}${line('161 172 185 172', BONE.hi, 4)}
</g>`;

export function rusty(id: string, worn: Wardrobe, weapons: Outfit['weapons'], pride: number,
  wings?: { svg: string; motion: Motion['wings'] }): CharacterArt {
  const { gun, pack, helmet, glove, armour, core } = worn;
  const brace = weapons[1] ? plate('130 45 142 45 145 85 138 133 124 142 133 82', STEEL, 3)
    + plate('126 45 146 45 146 51 126 51', TIN, 2) : '';
  const mounted = weapons.map((w, i) => w ? bolted(i ? mounts.right : mounts.left, mountArt(w, `${id}-mount${i}`)) : '').join('');
  const tilt = (5 * (1 - pride)).toFixed(2);
  const head = plate('91 114 109 114 111 134 89 134', STEEL, 2) + tube('M94 118L108 122L93 126L108 130L94 136', 4, TIN)
    + `<g transform="translate(0 -${(pride * 5).toFixed(2)}) rotate(-${tilt} 100 132)">${helmet?.underHead ?? ''}${handle}${helmet ? '' : aerial}${bucket}${helmet?.head ?? ''}${face}</g>`;
  const back = plate('70 137 130 137 130 148 70 148', STEEL, 3)
    + brace + (pack?.back ?? '') + mounted + (core?.back ?? '');
  const body = barrel + (armour?.body ?? '') + (core?.body ?? rim) + furnace(core?.fire ?? EMBER, pride);
  const radius = gun ? 19 : 12;
  return {
    id, name: 'Rusty', author: 'codex', sockets: SOCKETS, mounts,
    idea: 'Two bright lamps under a bucket handle, a fire in a paint tin and a gun twice his size.',
    motion: { base: 'walk', wings: wings?.motion ?? 'beat', weight: 0.6 + pride * 0.5 },
    parts: [
      { name: 'wings', pivot: { x: 122, y: 180 }, z: -1, ...(wings ? { bleed: 30 } : {}), svg: (wings?.svg ?? '') + cable },
      { name: 'back', pivot: { x: 76, y: 146 }, z: 0, svg: back },
      { name: 'armBack', pivot: { x: 72, y: 142 }, z: 1, svg: hose + (glove?.armBack ?? patch) },
      { name: 'legs', pivot: { x: 100, y: 188 }, z: 1.5, svg: legs + (armour?.legs ?? '') },
      { name: 'body', pivot: { x: 100, y: 228 }, z: 2, svg: body },
      { name: 'head', pivot: { x: 100, y: 132 }, z: 3, svg: head },
      { name: 'armFront', pivot: { x: 128, y: 144 }, z: 4, svg: arm },
      { name: 'prop', pivot: hand, z: 5, svg: gun?.prop ?? popgun },
      flare(id, gun?.light ?? EMBER, SOCKETS.muzzle.x, SOCKETS.muzzle.y, radius, radius, hand),
    ],
  };
}
