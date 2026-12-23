import { describe, expect, it } from 'vitest';
import type { CharacterArt } from '../contracts/art';
import { ITEM_TIERS, SETS, SLOTS, type ItemTier, type SetId } from '../contracts/ids';
import type { Outfit } from '../contracts/view';
import { GUN_AT, ITEMS, itemKey, SET_DEFS } from '../data/items';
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
  return { form: 1, items, weapons: [left, gun ? gun[gun[2] === left ? 3 : 2] : null], partner: null };
}

function suit(a: SetId, tier: ItemTier, b: SetId = a, mask = 0): Outfit {
  const items = Object.fromEntries(SLOTS.map((slot, i) => [slot, { set: mask & (1 << i) ? b : a, tier }]));
  return outfit(items as Outfit['items']);
}

const bare = getOutfitArt(outfit(empty));
const frames = new Map(SETS.map(set => [set, getHeroArt(set, 1)]));
function check(o: Outfit) {
  const art = getOutfitArt(o);
  expect(art.id).toBe(outfitKey(o));
  expect(validateArt(art, limit), art.id).toEqual([]);
  expect(art.sockets).toEqual(SOCKETS);
  const { armour, helmet, gun } = o.items;
  const frame = armour && armour.tier >= 3 ? frames.get(armour.set)! : bare;
  const weapon = gun && gun.tier >= 3 ? frames.get(gun.set)! : bare;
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

  it.each(SETS)('%s earns wings by form and uses the pack even in a mixed set', set => {
    const o = suit('juno', 7, set, 2);
    const keys = new Set<string>();
    for (const form of ITEM_TIERS) {
      const art = check({ ...o, form });
      keys.add(art.id);
      const wings = art.parts.find(p => p.name === 'wings');
      expect(!!wings).toBe(form >= 4);
      if (form >= 4) {
        const hero = getHeroArt(set, (form - 2) as 2 | 3 | 4 | 5);
        expect(wings!.svg.replaceAll(art.id, hero.id)).toContain(part(hero, 'wings'));
        expect(wings!.bleed ?? 0).toBe(form === 7 ? 30 : 0);
        expect(art.motion!.wings).toBe(hero.motion!.wings);
      }
      expect(part(art, 'body').includes('stroke="#ffdc86"')).toBe(form >= 5);
    }
    expect(keys.size).toBe(7);
  });

  it.each([3, 4, 5, 6, 7] as const)('fits all 62 arrangements of every pair at tier %i', tier => {
    const keys = new Set<string>();
    for (const [i, a] of SETS.entries()) for (const b of SETS.slice(i + 1)) {
      for (let mask = 1; mask < (1 << SLOTS.length) - 1; mask++) {
        const art = check({ ...suit(a, tier, b, mask), form: tier });
        keys.add(art.id);
      }
    }
    expect(keys.size).toBe(15 * 62);
  }, 15000);

  it('fits each big item among small and empty places and vice versa', () => {
    for (const a of SETS) for (const b of SETS) for (const slot of SLOTS) {
      for (const tier of [1, 2, 0] as const) {
        const small = tier ? suit(b, tier).items : empty;
        const big = suit(a, 7).items;
        check(outfit({ ...big, [slot]: small[slot] }));
        check(outfit({ ...small, [slot]: big[slot] }));
      }
    }
  }, 15000);

  it('keys every slot, set, tier and mount independently of object order or partner', () => {
    const keys = new Set([bare.id]);
    for (const { set, slot } of ITEMS) for (const tier of ITEM_TIERS) {
      keys.add(outfitKey(outfit({ ...empty, [slot]: { set, tier } })));
    }
    expect(keys.size).toBe(1 + ITEMS.length * ITEM_TIERS.length);
    const o = suit('rook', 5, 'juno', 3);
    const reversed = Object.fromEntries(Object.entries(o.items).reverse()) as Outfit['items'];
    expect(outfitKey({ ...o, items: reversed, partner: { set: 'isla', rank: 2 } })).toBe(outfitKey(o));
    const swapped = { ...o, weapons: [...o.weapons].reverse() };
    expect(outfitKey(swapped)).not.toBe(outfitKey(o));
    expect(part(check(swapped), 'back')).not.toBe(part(check(o), 'back'));
  });
});
