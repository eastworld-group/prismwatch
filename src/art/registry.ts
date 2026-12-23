import type { ArtPart, CharacterArt, Mount, PartName, Point } from '../contracts/art';
import type { HeroRank, Outfit } from '../contracts/view';
import { SETS, SLOTS, WAYS, type ItemKey, type ItemSlot, type ItemTier, type SetId } from '../contracts/ids';
import { SET_DEFS, WAY_DEFS } from '../data/items';
import { WEAPONS } from '../data/weapons';
import { SOCKETS } from './kit';
import { bolted, mountArt } from './mounts';
import { skeleton, faults, on } from './hero/rig';
import { at, e, finish, n, pos } from './hero/materials';
import { piece } from './hero/sets';
import { cap, collar, core, coreScale, jacket, legs, sleeve } from './hero/body';
import { helmet } from './hero/helmet';
import { glove, gun } from './hero/weapons';
import { tanks } from './hero/pack';
import { wingBleed, wings } from './hero/wings';

export { getMountArt, MOUNT_SPOTS } from './hero/mounts';

// Short namespaces matter here: every paint reference repeats the key.
export function outfitKey({ items, weapons, form, robot, side, build }: Outfit): string {
  // Mixed radix: 43 choices per unbound slot (empty or six sets x seven tiers).
  const gear = SLOTS.reduce((key, slot) => {
    const item = items[slot];
    const code = item ? (robot ? 0 : SETS.indexOf(item.set) * 7) + item.tier : 0;
    return key * (robot ? 8 : 43) + code;
  }, 0);
  const road = ((form * 7 + (robot ? SETS.indexOf(robot) + 1 : 0)) * 4 +
    (side ? WAYS.indexOf(side) + 1 : 0)) * 3 + (build ?? 2);
  const guns = weapons.map(w => (WEAPONS.findIndex(d => d.id === w) + 1).toString(36)).join('');
  return 'r' + road.toString(36).padStart(2, '0') + gear.toString(36) + '-' + guns;
}
const standing = skeleton(false), flying = skeleton(true);
for (const rig of [standing, flying]) {
  const errors = faults(rig);
  if (errors.length) throw Error(errors.join(', '));
}
const third = ({ x, y }: Point) => ({ x: n(x / 3), y: n(y / 3) });
const definition = (set: SetId) => SET_DEFS.find(s => s.id === set)!;

function draw(outfit: Outfit, id: string, mate: boolean): CharacterArt {
  const { form, robot, items, weapons, build } = outfit;
  const airborne = form >= 4, rig = airborne ? flying : standing;
  const { chest, neck, head, pelvis, pose, near, far } = rig;
  const side = form >= 3 ? outfit.side : null;
  const shape = form >= 5 && robot && build !== null ? definition(robot).builds[build].shape : 0;
  const worn = (slot: ItemSlot) => {
    const item = items[slot];
    return piece(robot ?? item?.set ?? 'rook', item?.tier ?? 0, side, shape, mate);
  };
  const suit = worn('armour'), pack = tanks(worn('pack'), airborne);
  const mount = (offset: number): Mount => ({
    ...third(on(near.shoulder, pose.lean, pack.x + offset, items.pack ? pack.y + 9 : pack.y - 8)),
    part: 'back', turn: pose.lean, scale: .36,
  });
  const mounts = {
    left: mount(items.pack ? 0 : -12), right: mount(items.pack ? 68 * pack.size : 44),
    hipLeft: { ...third(near.hip), part: 'body', turn: -44, scale: .45 },
    hipRight: { ...third(far.hip), part: 'body', turn: 44, scale: .45 },
  } as const;
  const carried = [mounts.left, mounts.right].map((m, i) => {
    const w = weapons[i];
    return w ? bolted(m, mountArt(w, id + '-mount' + i)) : '';
  }).join('');
  const extra = side && (weapons[2] ?? WAY_DEFS.find(w => w.id === side)!.side.weapon);
  const parts: ArtPart[] = [];
  function add(name: PartName, joint: Point, svg: string, bleed = 0) {
    const z = parts.length;
    const paths = mate ? svg.replaceAll('url(#coat', 'url(#' + suit.set) : svg;
    const texture = finish(id + '-' + z, '<g transform="scale(.333333)">' + paths + '</g>');
    parts.push({
      name, z, pivot: third(joint), svg: texture + (name === 'back' ? carried : ''),
      ...(bleed ? { bleed } : {}), ...(name === 'glow' ? { blend: 'add' } : {})
    });
  }
  if (airborne) add('wings', chest, pos(chest, wings(robot ?? 'rook', form, form < 5 ? 0 : build ?? 0)), wingBleed(form));
  add('back', chest, pos(near.shoulder, pack.mount + pack.bottles, pose.lean));
  add('armFront', far.shoulder, sleeve(far, false, suit) + pos(far.palm, e('hide', 0, 0, 21)));
  add('legs', pelvis, legs(rig, suit));
  add('body', chest, jacket(rig, suit, worn('core')) +
    (extra ? at(near.hip.x - 24, near.hip.y + 40, mountArt(extra, id + '-side'), -49, 1.5) : ''));
  add('armBack', near.shoulder, sleeve(near, true, suit) + pos(near.palm, glove(worn('glove'))));
  add('head', neck, pos(chest, collar(suit), pose.lean) + pos(head, helmet(worn('helmet')), pose.lean / 2 + pose.look));
  add('prop', far.palm, pos(far.palm, gun(worn('gun'), true)));
  add('glow', far.palm, e('halo', SOCKETS.muzzle.x * 3, SOCKETS.muzzle.y * 3, 34, 24));
  return {
    id, name: mate && robot ? definition(robot).name : 'Rusty', author: 'codex',
    idea: 'A pilot in patched leather builds a pair of folding wings around his first dented rocket.',
    parts, sockets: SOCKETS, mounts, motion: { base: airborne ? 'float' : 'stand', wings: airborne ? 'fan' : 'still', weight: 1 }
  };
}

export const getOutfitArt = (outfit: Outfit): CharacterArt => draw(outfit, outfitKey(outfit), false);

export function getHeroArt(set: SetId, rank: HeroRank): CharacterArt {
  const tier = (rank + 2) as ItemTier;
  const items = Object.fromEntries(SLOTS.map(slot => [slot, { set, tier }])) as Outfit['items'];
  const [, second, third] = definition(set).weapons;
  return draw({
    items, robot: set, form: tier, build: null, side: null, partner: null,
    weapons: [second, tier >= 5 ? third : null]
  }, 'wing-' + set + '-' + rank, true);
}

export function getItemArt(item: ItemKey, id: string): string {
  const [set, slot, value] = item.split(/[-:]/) as [SetId, ItemSlot, string];
  const g = piece(set, Number(value));
  const crop = (art: string, x: number, y: number, span: number) =>
    finish(id, `<g transform="translate(50 50) scale(${(92 / span).toFixed(5)}) translate(${-x} ${-y})">${art}</g>`);
  switch (slot) {
    case 'helmet': {
      const top = 49 + 7 * n(g.size);
      return crop(helmet(g), (18 - 19 * g.size) / 2, (45 - top) / 2, top + 45);
    }
    case 'core': return crop(core(g), 0, set === 'juno' && g.tier < 5 ? 2 : 0, 90 * coreScale(g.tier));
    case 'gun': {
      const top = {
        rook: 129, hive: 119, juno: 124, isla: g.tier >= 3 ? 116 : 109,
        nix: 85 + 65 * n(.79 * g.size), bram: 85 + 65 * n(.79 * g.size)
      }[set];
      const center = set === 'nix' ? -8.5 * .79 * g.size : set === 'juno' && g.tier < 3 ? 2 : 0;
      return crop(gun(g, false), center, (27 - top) / 2, top + 27);
    }
    case 'glove': {
      const overhang = Math.max(0, 20 * g.size - 23);
      return crop(glove(g), -23 - overhang / 2, -5 - overhang / 2, 105 + overhang);
    }
    case 'armour': return crop(jacket(standing, g) + pos(standing.chest, collar(g), standing.pose.lean) + pos(standing.near.shoulder, cap(g)) +
      pos(standing.far.shoulder, cap(g)), set === 'juno' ? 292 : 296, 254, 223);
    case 'pack': {
      const pack = tanks(g, false);
      const size = n(pack.size);
      const center = { rook: 33, juno: 21, nix: 30, hive: 33, isla: 32, bram: 33 }[set];
      return crop(pack.bottles, pack.x + center * size,
        pack.y + (set === 'juno' ? 154 : 156) * size, (set === 'juno' ? 349 : 345) * size);
    }
  }
}
