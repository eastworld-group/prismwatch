import type { ArtPart, CharacterArt, Motion, Point } from '../contracts/art';
import type { HeroRank, Outfit } from '../contracts/view';
import { SLOTS, type ItemKey, type ItemSlot, type SetId } from '../contracts/ids';
import { BONE, both, DAWN, disc, flat, prism, INK, line, plate, STEEL, type Choice, type DrawRobot, type Tier } from './kit';
import bram from './robots/bram';
import hive from './robots/hive';
import isla from './robots/isla';
import juno from './robots/juno';
import nix from './robots/nix';
import rook from './robots/rook';
import { rusty, furnace, stove } from './robots/core';
import { finish, sets, type Wardrobe } from './items';

import { bolted, mountArt } from './mounts';
import { finishParts } from './finishing';
import { light, breast, keepsake, part, place, reactor, visor } from './suit';
import { abdomen, buildCrest, weaponTrim, greatShape } from './builds';
import { enamel, sideGun, sidePlates } from './side';
import { SET_DEFS } from '../data/items';

const heroes: Readonly<Record<SetId, DrawRobot>> = { rook, juno, bram, hive, isla, nix };

/** A robot that was built from a full set, as it stands beside Rusty. It gets grander with every rank. */
export const getHeroArt = (set: SetId, rank: HeroRank): CharacterArt => heroes[set]((rank - 1) as Tier);

/** Equal keys look equal. The partner is a drawing of its own. */
export const outfitKey = ({ items, weapons, form, robot, side, build }: Outfit): string =>
  `rusty-${form}-${robot ?? 'tin'}-${side ?? 'none'}-${build ?? 'base'}-${SLOTS.map(slot => {
    const item = items[slot];
    return item ? (robot ? item.tier : item.set + item.tier) : 0;
  }).join('')}${weapons.map(w => `-${w ?? 0}`).join('')}`;

// Cache only donor drawings, never the combinations of gear and road choices.
const stock = new Map<string, CharacterArt>();
function source(set: SetId, look: Tier, shape?: Choice) {
  const classic = set === 'rook' || set === 'juno' || set === 'nix' ? 1 : 2;
  const rebuild = shape ?? (look ? classic : 0);
  const key = set + look + rebuild;
  let art = stock.get(key);
  if (!art) {
    art = finishParts(heroes[set](look, rebuild, true), set, look, rebuild === classic);
    stock.set(key, art);
  }
  return art;
}
const lookOf = (tier: number) => (tier - 3) as Tier;
const namespace = (svg: string, art: CharacterArt, id: string) => svg.replaceAll(art.id + '-', id + '-');
const secondary = (set: SetId) => SET_DEFS.find(s => s.id === set)!.weapons[1];

// The weapon fits a socket on the partner's back plate. At higher ranks the
// socket grows into a pair of armoured rails visible above the shoulder.
function rack(art: CharacterArt, set: SetId, look: Tier) {
  const { x, y } = art.mounts!.left;
  const e = light[set], trim = look === 4 ? DAWN : look ? BONE : STEEL;
  const rails = both(m => plate(m(look >= 3 ? '-29 -35 -18 -23 -15 8 -26 2' : '-25 -19 -17 -10 -13 10 -23 4'), trim, 3)
    + (look >= 2 ? flat(m(look >= 3 ? '-25 -27 -21 -19 -20 -3 -24 -7' : '-21 -12 -18 -6 -17 2 -20 0'), e.main) : ''), 0);
  return `<g transform="translate(${x} ${y})">
    ${look ? rails : ''}
    ${plate('-21 -7 21 -7 18 13 0 24 -18 13', trim, 4)}
    ${flat('-16 0 16 0 13 10 0 17 -13 10', e.deep)}
    ${look === 4 ? prism(0, 10, 8, e) : look >= 2 ? disc(0, 9, 8, e.main, INK, 2) + disc(0, 9, 4, e.core)
      : line('-10 7 0 12 10 7', e.main, 3)}</g>`;
}

const rounded = (svg: string) => `<g stroke-linejoin="round">${svg}</g>`;

function strut(a: Point, b: Point) {
  const path = `${a.x} ${a.y} ${b.x} ${b.y}`;
  return line(path, INK, 15) + line(path, STEEL.mid, 10) + line(path, STEEL.rim, 3);
}

export function getOutfitArt(outfit: Outfit): CharacterArt {
  const id = outfitKey(outfit), { items, weapons, form, robot } = outfit;
  const side = form >= 3 ? outfit.side : null;
  const build = form >= 5 ? outfit.build : null;
  const shape = robot && build !== null ? SET_DEFS.find(s => s.id === robot)!.builds[build].shape : 0;
  const worn: Wardrobe = {};
  const full = (slot: ItemSlot) => {
    const item = items[slot];
    return item && item.tier >= 3 ? source(robot ?? item.set, lookOf(item.tier), slot === 'gun' ? shape : 0) : null;
  };
  for (const slot of SLOTS) {
    const item = items[slot];
    if (item && (item.tier === 1 || item.tier === 2)) Object.assign(worn, { [slot]: sets[robot ?? item.set][slot](finish(item.tier)) });
  }
  const tin = rusty(id, worn, weapons, form);
  const armour = full('armour'), gun = full('gun'), pack = full('pack');
  const helmet = full('helmet'), glove = full('glove');
  const paint = robot && side ? sidePlates(robot, side, armour ? lookOf(items.armour!.tier) : 0) : null;
  const colour = side ? enamel[side] : DAWN;
  const frame = armour ?? tin;
  const joint = (name: ArtPart['name']) => part(frame, name).pivot;
  const parts: ArtPart[] = [];
  let motion: Motion['wings'] = 'still';
  if (form >= 4 && robot) {
    const wings = source(robot, build !== null ? 4 : lookOf(form), 0);
    const p = part(wings, 'wings');
    let svg = namespace(p.svg, wings, id);
    motion = wings.motion!.wings;
    if (p.bleed) svg = robot === 'rook' ? `<g transform="translate(12 13) scale(.88 .94)">${svg}</g>` : place(svg, p.pivot, p.pivot, .88);
    if (build !== null) {
      const great = greatShape(robot, build, colour, svg, form);
      motion = great.motion;
      // Spread early wings past the shoulders first, then grow upwards.
      // A turning ring has to stay round and centred on its axle.
      const wide = form === 5 ? .90 : .95, tall = motion === 'spin' ? wide : form === 5 ? .80 : .91;
      const origin = robot === 'bram' ? p.pivot.y : 120;
      svg = form === 7 ? great.svg :
        `<g transform="translate(100 ${origin}) scale(${wide} ${tall}) translate(-100 ${-origin})">${great.svg}</g>`;
    }
    parts.push({ ...p, bleed: form === 7 ? 30 : build === null ? 0 : form === 6 ? 25 : 19, svg: rounded(svg) });
  } else if (!armour) parts.push(part(tin, 'wings'));

  const mounts = { ...frame.mounts!, left: (pack ?? tin).mounts!.left, right: pack ?
    { ...pack.mounts!.right, x: robot === 'juno' ? 139 : 132, y: 48, scale: .73, turn: robot === 'juno' ? 6 : -2 } : tin.mounts!.right };
  const back = pack ? part(pack, 'back').svg + rack(pack, robot ?? items.pack!.set, lookOf(items.pack!.tier)) : part(tin, 'back').svg;
  const bridge = pack && !armour ? plate('26 79 54 84 78 131 133 73 146 73 138 108 99 148 66 146 35 117', STEEL, 6)
    + plate('26 88 41 87 57 122 35 111', STEEL, 4) : '';
  const carried = [weapons[0] ?? (items.pack && secondary(robot ?? items.pack.set)), weapons[1]];
  const mounted = carried.map((w, i) => w ? bolted(i ? mounts.right : mounts.left, mountArt(w, `${id}-mount${i}`)) : '').join('');
  parts.push({ ...part(frame, 'back'), svg: bridge + (carried[0] && !bridge ? strut(mounts.left, joint('back')) : '')
    + (carried[1] ? strut(mounts.right, joint('armFront')) : '') + back + mounted });

  const rear = part(glove ?? tin, 'armBack'), shoulder = joint('armBack');
  const scale = glove ? armour ? 1 : .85 : armour ? 1.15 : 1;
  const socket = glove && !armour ? { x: rear.pivot.x + 7, y: robot === 'nix' ? 127 : 135 }
    : !glove && armour ? { x: Math.max(shoulder.x, 62), y: shoulder.y } : shoulder;
  const armed = robot && side && weapons[2] ? sideGun(robot, side, weapons[2], id, form, !glove) : '';
  const rearSvg = rear.svg + (paint && glove ? paint.arm : '') + armed;
  parts.push({ ...rear, z: armed ? 1.8 : rear.z, pivot: shoulder,
    svg: strut(socket, { x: 90, y: shoulder.y + 6 }) + place(rearSvg, rear.pivot, socket, scale) });
  const legs = part(frame, 'legs');
  parts.push({ ...legs, svg: namespace(legs.svg, frame, id) + (paint && armour ? paint.legs : '') });
  const core = items.core && items.core.tier >= 3 ? reactor(robot ?? items.core.set, lookOf(items.core.tier), form) : stove(worn.core, form);
  const body = part(frame, 'body');
  const skirt = robot === 'hive' && build === 1 && armour ? abdomen(colour) : '';
  parts.push({ ...body, svg: body.svg + skirt + (armour ? breast(robot ?? items.armour!.set, core) + keepsake(robot ?? items.armour!.set, form) : core) });

  const head = part(helmet ?? tin, 'head'), neck = joint('head');
  const crest = robot && build !== null ? buildCrest(robot, build, colour) : paint?.head ?? '';
  const face = helmet ? head.svg + crest + visor(robot ?? items.helmet!.set, form) : head.svg;
  // Without a hat the aerial reaches 117 units above the bucket's pivot.
  const headScale = helmet ? armour ? 1 : 1.1 : armour ? worn.helmet ? .8 : .7 : 1;
  const seat = helmet && !armour ? { x: 100, y: 119 } : robot === 'bram' && shape === 2 ? { x: neck.x - 5, y: neck.y } : neck;
  parts.push({ ...head, pivot: neck, svg: (helmet && !armour ? strut(neck, seat) : '') + place(rounded(face), head.pivot, seat, headScale) });

  const front = part(gun ?? tin, 'armFront'), pivot = joint('armFront');
  const prop = part(gun ?? tin, 'prop'), glow = part(gun ?? tin, 'glow');
  // Set Rook’s tall left edge back from the visor when the arm rises.
  const attach = gun && !armour ? { x: 147, y: 130 } : gun && robot === 'rook' ? { x: 147, y: pivot.y } : pivot;
  const armScale = gun ? armour ? 1 : .85 : armour ? 1.17 : 1;
  const grip = { x: attach.x + (prop.pivot.x - front.pivot.x) * armScale, y: attach.y + (prop.pivot.y - front.pivot.y) * armScale };
  const forearm = place(front.svg, front.pivot, attach, armScale);
  const brace = gun && armour ? '' : strut(pivot, attach) + strut(grip, prop.pivot);
  const trim = gun && robot && build !== null ? weaponTrim(robot, build, colour, form) : '';
  parts.push({ ...front, pivot, svg: (armour ? strut({ x: 126, y: pivot.y + 4 }, pivot) : '') + brace + forearm },
    { ...prop, svg: rounded(prop.svg + trim) }, { ...glow, svg: namespace(glow.svg, gun ?? tin, id) });
  return { id, name: 'Rusty', author: 'codex', idea: tin.idea, sockets: frame.sockets!, mounts, parts,
    motion: { ...frame.motion!, wings: motion } };
}

function box(content: string, x: number, y: number, span: number, turn = 0) {
  return `<g stroke-linejoin="round" transform="translate(50 50) scale(${(94 / span).toFixed(4)}) rotate(${turn}) translate(${-x} ${-y})">${content}</g>`;
}

function bigIcon(set: SetId, slot: ItemSlot, look: Tier, id: string) {
  const art = source(set, look);
  const svg = (name: ArtPart['name']) => namespace(part(art, name).svg, art, id);
  const [hx, hy, hs, gx, gy, gs] = {
    rook: [105, look >= 3 ? 61 : look ? 66 : 73, look >= 3 ? 82 : look ? 68 : 57, 39, 120, 112],
    juno: [97, look ? 52 : 61, look ? 102 : 84, 40, 122, 96],
    nix: [100, 54, 94, 43, 143, 144],
    hive: [100, 52, 90, 43, 99, 83],
    isla: [100, 66, look ? 120 : 102, 38, 128, 119],
    bram: [101, look === 1 ? 62 : 69, 73, 32, 142, 137],
  }[set] as [number, number, number, number, number, number];
  switch (slot) {
    case 'gun': return set === 'isla' ? box(svg('prop'), 168, 117, 170, 36) : box(svg('prop'), set === 'bram' ? 162 : 168, 84, set === 'juno' ? 115 : 134, 37);
    case 'helmet': return box(svg('head') + visor(set, 4), hx, hy, hs);
    case 'armour': return box(svg('legs') + svg('body'), 100, 149, 174);
    case 'core': return box(reactor(set, look, 7), 100, 161, 52);
    case 'glove': return box(svg('armBack'), gx, gy, gs, set === 'nix' ? -18 : 15);
    case 'pack': return box(rack(art, set, look) + bolted(art.mounts!.left, mountArt(secondary(set), id)), art.mounts!.left.x, art.mounts!.left.y - 17, 89, -20);
  }
}

/** Inner SVG for a 100 × 100 box. The big rack includes its weapon. */
export function getItemArt(item: ItemKey, id: string): string {
  const [set, slot, tier] = item.split(/[-:]/) as [SetId, ItemSlot, string];
  if (Number(tier) >= 3) return bigIcon(set, slot, lookOf(+tier), id);
  const small = finish(tier === '1' ? 1 : 2);
  if (slot === 'core') {
    const piece = sets[set].core(small);
    return box(piece.body + furnace(piece.fire, 1), ...piece.icon);
  }
  const piece = sets[set][slot](small);
  let svg: string;
  if ('prop' in piece) svg = piece.prop;
  else if ('head' in piece) svg = (piece.underHead ?? '') + piece.head;
  else if ('armBack' in piece) svg = piece.armBack;
  else if ('body' in piece) svg = piece.body;
  else svg = piece.back;
  return box(svg, ...piece.icon);
}
