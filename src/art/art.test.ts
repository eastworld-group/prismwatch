import { describe, expect, it } from 'vitest';
import type { CharacterArt } from '../contracts/art';
import { ITEM_TIERS, SETS, SLOTS, type ItemTier, type SetId } from '../contracts/ids';
import type { Outfit } from '../contracts/view';
import { GUN_AT, ITEMS, itemKey, SET_DEFS, WAY_DEFS } from '../data/items';
import { enamel } from './side';
import bram from './robots/bram';
import hive from './robots/hive';
import isla from './robots/isla';
import juno from './robots/juno';
import nix from './robots/nix';
import rook from './robots/rook';
import { lamps, part as joint } from './suit';
import { SOCKETS, TIER_LOOK } from './kit';
import { bolted, mountArt } from './mounts';
import { getHeroArt, getItemArt, getOutfitArt, outfitKey } from './registry';
import { toSvg } from './svg';
import { MAX_BYTES, MAX_CARRIED_BYTES, MAX_GEAR_BYTES, validateArt } from './validate';

const good: CharacterArt = {
  id: 't', name: 'T', author: 'claude', idea: 'test',
  parts: (['glow', 'body', 'armBack', 'head', 'armFront', 'prop'] as const).map((name, z) => ({
    name, z, pivot: { x: 100, y: 100 }, svg: '<circle cx="100" cy="100" r="9"/>', ...(name === 'glow' ? { blend: 'add' as const } : {}),
  })),
};

describe('art validation', () => {
  it('accepts a complete character', () => expect(validateArt(good)).toEqual([]));
  it('rejects quoted and outside references, and broken tags', () => {
    const withHead = (svg: string) => validateArt({ ...good, parts: good.parts.map((p) => (p.name === 'head' ? { ...p, svg } : p)) });
    expect(withHead(`<path fill="url('#gone')"/>`)).toEqual(['head: url(#gone) is not defined in this part']);
    expect(withHead('<path fill="url(../other.svg#a)"/>')).toHaveLength(1);
    expect(withHead('<g><path d="M0 0"/>')).toEqual(['head: <g> is not closed properly']);
    expect(withHead('<g><path d="M0 0"/></g>')).toEqual([]);
  });
  it('rejects missing parts, scripts and references to other parts', () => {
    expect(validateArt({ ...good, parts: good.parts.slice(1) })).toContain('missing part: glow');
    const bad = good.parts.map((p) => (p.name === 'head' ? { ...p, svg: '<script/><path fill="url(#x)"/>' } : p));
    expect(validateArt({ ...good, parts: bad })).toEqual(['head: forbidden tag', 'head: url(#x) is not defined in this part']);
  });
  it('leaves light out of the silhouette', () => {
    expect(toSvg(good)).toContain('data-part="glow"');
    expect(toSvg(good, { silhouette: true })).not.toContain('data-part="glow"');
  });
});

const ranks = [1, 2, 3, 4, 5] as const;
const joints = (art: CharacterArt) => art.parts.map(({ name, z, pivot }) => [name, z, pivot]);
const part = (art: CharacterArt, name: CharacterArt['parts'][number]['name']) => art.parts.find((p) => p.name === name)!.svg;
const limit = MAX_BYTES + MAX_GEAR_BYTES + MAX_CARRIED_BYTES;
const empty: Outfit['items'] = { gun: null, pack: null, armour: null, core: null, helmet: null, glove: null };
function outfit(items: Outfit['items']): Outfit {
  const weapons = (set: SetId) => SET_DEFS.find((s) => s.id === set)!.weapons;
  const left = items.pack && weapons(items.pack.set)[1];
  const gun = items.gun && items.gun.tier >= GUN_AT.third && weapons(items.gun.set);
  const robot = Object.values(items).find(item => item !== null)?.set ?? null;
  return { form: 1, robot, side: null, build: null, items, weapons: [left, gun ? gun[gun[2] === left ? 3 : 2] : null], partner: null };
}

function suit(set: SetId, tier: ItemTier): Outfit {
  return outfit(Object.fromEntries(SLOTS.map(slot => [slot, { set, tier }])) as Outfit['items']);
}

const bare = getOutfitArt(outfit(empty));
const frames = new Map(SETS.map(set => [set, getHeroArt(set, 1)]));
function check(o: Outfit) {
  const art = getOutfitArt(o);
  expect(art.id).toBe(outfitKey(o));
  expect(validateArt(art, limit), art.id).toEqual([]);
  expect(art.sockets).toEqual(SOCKETS);
  const { armour, helmet, gun } = o.items;
  const frame = armour && armour.tier >= 3 ? frames.get(o.robot ?? armour.set)! : bare;
  const weapon = gun && gun.tier >= 3 ? frames.get(o.robot ?? gun.set)! : bare;
  for (const name of ['head', 'armFront', 'armBack', 'back', 'body', 'legs'] as const) {
    expect(joint(art, name).pivot).toEqual(joint(frame, name).pivot);
  }
  expect(joint(art, 'prop').pivot).toEqual(joint(weapon, 'prop').pivot);
  expect(joint(art, 'glow').pivot).toEqual(joint(art, 'prop').pivot);
  expect(part(art, 'head').includes(lamps(o.form, !!helmet && helmet.tier >= 3))).toBe(true);
  expect(part(art, 'body').includes('data-detail="patch"')).toBe(frame !== bare);
  const ids = art.parts.flatMap((p) => Array.from(p.svg.matchAll(/ id="([^"]+)"/g), (m) => m[1]));
  expect(new Set(ids).size).toBe(ids.length);
  return art;
}

describe('partners', () => {
  it('keeps distinct drawings, stable joints and working mounts through all five ranks', () => {
    const ids = new Set<string>();
    for (const set of SETS) {
      const drawings = new Set<string>();
      for (const rank of ranks) {
        const art = getHeroArt(set, rank);
        expect(validateArt(art), art.id).toEqual([]);
        expect(art.sockets).toEqual(SOCKETS);
        expect(joints(art)).toEqual(joints(getHeroArt(set, 1)));
        for (const mount of Object.values(art.mounts!)) expect(part(art, mount.part)).toBeTruthy();
        ids.add(art.id);
        drawings.add(toSvg(art, { silhouette: true }).replaceAll(art.id, 'same'));
      }
      expect(drawings.size).toBe(ranks.length);
    }
    expect(ids.size).toBe(SETS.length * ranks.length);
  });
});

describe('Rusty', () => {
  it('starts with both lamps and a barred furnace, carries weapons on the back', () => {
    expect(part(bare, 'head').match(/<circle/g)!.length).toBeGreaterThanOrEqual(12);
    expect(part(bare, 'body')).toContain('94 151 94 171');
    check(outfit(empty));
    for (const side of ['left', 'right'] as const) expect(bare.mounts![side].part).toBe('back');
  });

  it('keeps the third weapon on the right with or without a pack', () => {
    for (const left of [null, 'siege-rocket'] as const) {
      const o = { ...outfit(empty), weapons: [left, 'gravity-charge'] as const };
      const art = check(o), back = part(art, 'back');
      expect(back).toContain(bolted(art.mounts!.right, mountArt('gravity-charge', art.id + '-mount1')));
      expect(back.includes(bolted(art.mounts!.left, mountArt('siege-rocket', art.id + '-mount0')))).toBe(!!left);
    }
  });

  it.each(ITEMS)('$set $slot has seven different drawings, each valid alone and on Rusty', ({ set, slot }) => {
    const icons = new Set<string>(), worn = new Set<string>();
    for (const tier of ITEM_TIERS) {
      const icon = getItemArt(itemKey(set, slot, tier), 't');
      expect(validateArt({ ...good, parts: good.parts.map((p) => p.name === 'body' ? { ...p, svg: icon } : p) }, MAX_GEAR_BYTES)).toEqual([]);
      if (tier < 3) expect(icon).toContain(TIER_LOOK[tier].main);
      const art = check(outfit({ ...empty, [slot]: { set, tier } }));
      // Neither a new key nor an icon crop should count as a new drawing.
      icons.add(icon.replace(/^<g [^>]+>/, ''));
      worn.add(art.parts.map(p => p.svg.replaceAll(art.id, 'same')).join(''));
      if (tier >= 3 && slot === 'helmet') {
        expect(part(art, 'head').match(/<circle/g)!.length).toBeGreaterThanOrEqual(12);
        expect(part(frames.get(set)!, 'head')).not.toContain('data-detail="lamps"');
      }
      if (tier >= 3 && slot === 'pack') {
        const weapon = SET_DEFS.find(s => s.id === set)!.weapons[1];
        expect(part(art, 'back')).toContain(bolted(art.mounts!.left, mountArt(weapon, art.id)));
      }
    }
    expect(icons.size).toBe(7);
    expect(worn.size).toBe(7);
  });

  it.each(SETS)('%s earns wings at Steel and a gold rim at Golden', robot => {
    const keys = new Set<string>();
    for (const form of ITEM_TIERS) {
      const art = check({ ...suit(robot, 7), form });
      keys.add(art.id);
      const wings = art.parts.find(p => p.name === 'wings');
      expect(!!wings).toBe(form >= 4);
      if (wings) {
        const hero = getHeroArt(robot, (form - 2) as 2 | 3 | 4 | 5);
        expect(wings.svg.replaceAll(art.id, hero.id)).toContain(part(hero, 'wings'));
        expect(art.motion!.wings).toBe(hero.motion!.wings);
      }
      expect(part(art, 'body').includes('stroke="#ffdc86"')).toBe(form >= 5);
    }
    expect(keys.size).toBe(7);
  });

  it('uses the road for every part, including D and C, once a robot is chosen', () => {
    for (const robot of SETS) for (const tier of ITEM_TIERS) {
      const base = suit(robot, tier);
      const way = WAY_DEFS.find(w => !w.sets.includes(robot))!;
      const own = { ...base, form: tier, side: tier >= 3 ? way.id : null, build: tier >= 5 ? 0 as const : null,
        weapons: [...base.weapons, tier >= 3 ? way.side.weapon : null] };
      const parts = getOutfitArt(own).parts;
      for (const other of SETS) {
        const changed = { ...own, items: suit(other, tier).items };
        expect(outfitKey(changed)).toBe(outfitKey(own));
        expect(getOutfitArt(changed).parts).toEqual(parts);
      }
    }
    const a = { ...suit('rook', 1), robot: null };
    const b = { ...a, items: suit('isla', 1).items };
    expect(outfitKey(a)).not.toBe(outfitKey(b));
    expect(part(check(a), 'head')).not.toBe(part(check(b), 'head'));
  });

  it.each(SETS)('%s fits large, small and empty places on the same joints', robot => {
    for (const tier of [3, 4, 5, 6, 7] as const) {
      for (let mask = 0; mask < 1 << SLOTS.length; mask++) {
        const items = Object.fromEntries(SLOTS.map((slot, i) => {
          const small = (mask + i) % 3;
          return [slot, mask & (1 << i) ? { set: robot, tier } : small ? { set: robot, tier: small } : null];
        })) as Outfit['items'];
        const base = outfit(items);
        if (tier < 5) check({ ...base, robot, form: 2 });
        else {
          const way = WAY_DEFS.find(w => !w.sets.includes(robot))!;
          check({ ...base, robot, side: way.id, form: tier, build: mask % 2 ? 1 : 0,
            weapons: [...base.weapons, items.gun ? way.side.weapon : null] });
        }
      }
    }
  });

  it('gives all 24 finals distinct art and changes the outline with each build', () => {
    const keys = new Set<string>(), drawings = new Set<string>();
    const outline = (svg: string) => svg.replace(/<defs>.*?<\/defs>/gs, '')
      .replace(/ (?:fill|stroke|id|opacity)="[^"]*"/g, '');
    for (const robot of SETS) {
      for (const { id: side, side: { weapon } } of WAY_DEFS.filter(w => !w.sets.includes(robot))) {
        const pair: CharacterArt[] = [];
        for (const build of [0, 1] as const) {
          for (const form of [3, 4, 5, 6, 7] as const) {
            const base = suit(robot, form);
            const o = { ...base, side, form, build: form >= 5 ? build : null, weapons: [...base.weapons, weapon] };
            const art = check(o);
            expect(part(art, 'armBack')).toContain('data-detail="side"');
            expect(part(art, 'back')).not.toContain('data-detail="side"');
            for (const name of ['head', 'legs', 'armBack'] as const) expect(part(art, name)).toContain(enamel[side].mid);
            for (const p of art.parts) expect(p.bleed ?? 0).toBeLessThanOrEqual(p.name === 'wings' ? 30 : 0);
            const shape = form < 5 ? 0 : SET_DEFS.find(s => s.id === robot)!.builds[build].shape;
            const draw = { rook, juno, nix, hive, isla, bram }[robot];
            const donor = draw(({ 3: 0, 4: 1, 5: 2, 6: 3, 7: 4 } as const)[form], shape, true);
            expect(part(art, 'prop')).toContain(part(donor, 'prop'));
            expect(part(art, 'armBack')).toContain(mountArt(weapon, art.id));
            if (o.weapons[1]) expect(part(art, 'back')).toContain(bolted(art.mounts!.right, mountArt(o.weapons[1], art.id)));
            if (form !== 7) continue;
            keys.add(art.id);
            drawings.add(art.parts.map(p => p.svg.replaceAll(art.id, 'same')).join(''));
            pair.push(art);
          }
        }
        for (const name of ['head', 'prop', 'wings'] as const) {
          expect(outline(part(pair[0]!, name))).not.toBe(outline(part(pair[1]!, name)));
        }
      }
    }
    expect(keys.size).toBe(24);
    expect(drawings.size).toBe(24);
  });

  it('keys every slot, set, tier and mount independently of object order or partner', () => {
    const keys = new Set([bare.id]);
    for (const { set, slot } of ITEMS) for (const tier of ITEM_TIERS) {
      keys.add(outfitKey(outfit({ ...empty, [slot]: { set, tier } })));
    }
    expect(keys.size).toBe(1 + ITEMS.length * ITEM_TIERS.length);
    const o = suit('rook', 5);
    expect(new Set([o, { ...o, robot: 'hive' as const }, { ...o, side: 'laser' as const },
      { ...o, build: 0 as const }, { ...o, build: 1 as const }].map(outfitKey)).size).toBe(5);
    const reversed = Object.fromEntries(Object.entries(o.items).reverse()) as Outfit['items'];
    expect(outfitKey({ ...o, items: reversed, partner: { set: 'isla', rank: 2 } })).toBe(outfitKey(o));
    const swapped = { ...o, weapons: [...o.weapons].reverse() };
    expect(outfitKey(swapped)).not.toBe(outfitKey(o));
    expect(part(check(swapped), 'back')).not.toBe(part(check(o), 'back'));
  });
});
