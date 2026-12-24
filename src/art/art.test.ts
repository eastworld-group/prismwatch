import { describe, expect, it } from 'vitest';
import type { CharacterArt } from '../contracts/art';
import { ITEM_TIERS, SETS, SLOTS, type ItemTier, type SetId } from '../contracts/ids';
import type { Outfit } from '../contracts/view';
import { GUN_AT, ITEMS, itemKey, SET_DEFS, WAY_DEFS } from '../data/items';
import { WEAPONS } from '../data/weapons';
import { figure, helmet, layers, skeleton } from './steam/base';
import { at, dist, on, outer, r } from './steam/kit';
import { SOCKETS } from './kit';
import { device } from './steam/mounts';
import { enamel, fitting, getHeroArt, getItemArt, getMountArt, getOutfitArt, outfitKey } from './registry';
import { toSvg } from './svg';
import { MAX_BYTES, MAX_ITEM_BYTES, validateArt } from './validate';

const good: CharacterArt = {
  id: 't', name: 'T', author: 'claude', idea: 'test',
  parts: (['glow', 'body', 'armBack', 'head', 'armFront', 'prop'] as const).map((name, z) => ({
    name, z, pivot: { x: 100, y: 100 }, svg: '<circle cx="100" cy="100" r="9"/>', ...(name === 'glow' ? { blend: 'add' as const } : {}),
  })),
};

describe('art validation', () => {
  const withHead = (svg: string) => validateArt({ ...good, parts: good.parts.map((p) => (p.name === 'head' ? { ...p, svg } : p)) });
  it('accepts a complete character', () => expect(validateArt(good)).toEqual([]));
  it('rejects quoted and outside references, and broken tags', () => {
    expect(withHead(`<path fill="url('#gone')"/>`)).toEqual(['head: url(#gone) is not defined in this part']);
    expect(withHead('<path fill="url(../other.svg#a)"/>')).toHaveLength(1);
    expect(withHead('<g><path d="M0 0"/>')).toEqual(['head: <g> is not closed properly']);
    expect(withHead('<g><path d="M0 0"/></g>')).toEqual([]);
  });
  it('finds broken numbers and doubled attributes', () => {
    expect(withHead('<path d="M0 0L--5 3Z"/>')).toEqual(['head: broken path']);
    expect(withHead('<path fill="red" d="M0 0" fill="blue"/>')).toEqual(['head: doubled attribute fill']);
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
function checkJoints(art: CharacterArt, o: Outfit) {
  const { near, far, neck, hip, chest, aim, reach, pack } = skeleton(fitting(o));
  const pivots = { armFront: far.shoulder, armBack: near.shoulder, prop: far.palm, glow: far.palm,
    legs: hip, head: neck, body: chest, back: chest, wings: pack };
  for (const { name, pivot } of art.parts) {
    expect(pivot.x).toBeCloseTo(pivots[name].x / 3, 3);
    expect(pivot.y).toBeCloseTo(pivots[name].y / 3, 3);
  }
  const bore = on(far.palm, aim, reach, -39);
  expect(bore.x / 3).toBeCloseTo(SOCKETS.muzzle.x, 6);
  expect(bore.y / 3).toBeCloseTo(SOCKETS.muzzle.y, 6);
  for (const j of [near, far]) {
    expect(dist(j.h, j.knee)).toBeCloseTo(126);
    expect(dist(j.knee, j.ankle)).toBeCloseTo(132);
    expect(dist(j.shoulder, j.elbow)).toBeCloseTo(94);
    expect(dist(j.elbow, j.wrist)).toBeCloseTo(83);
    expect(dist(j.wrist, j.palm)).toBeCloseTo(26);
    if (o.form < 4) expect(j.heel.y).toBe(j.toe.y);
    if (j.near || o.form < 4) expect(j.toe.y + outer / 2).toBeCloseTo(684);
  }
}
const part = (art: CharacterArt, name: CharacterArt['parts'][number]['name']) => art.parts.find((p) => p.name === name)!.svg;
// Geometry comparisons discard gradients, namespaces and the paint itself.
const outline = (svg: string) => svg.replace(/<defs>.*?<\/defs>/gs, '')
  .replace(/ (?:fill|stroke|id|opacity)="[^"]*"/g, '');
const drawing = (a: CharacterArt) => a.parts.map(p => p.svg.replaceAll(a.id, 'same')).join('');
function checkPiece(svg: string, id: string) {
  const single = { ...good, id, parts: [{ ...good.parts[0]!, svg }] };
  expect(validateArt(single, MAX_ITEM_BYTES).filter(p => !p.startsWith('missing part'))).toEqual([]);
}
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
function check(o: Outfit) {
  const art = getOutfitArt(o);
  expect(art.id).toBe(outfitKey(o));
  expect(art.name).toBe('Rusty');
  expect(art.author).toBe('codex');
  expect(validateArt(art), art.id).toEqual([]);
  expect(art.sockets).toEqual(SOCKETS);
  checkJoints(art, o);
  expect(art.motion?.base).toBe(o.form >= 4 ? 'float' : 'stand');
  const wing = art.parts.find(p => p.name === 'wings');
  expect(!!wing).toBe(o.form >= 4);
  if (wing) {
    expect(wing.z).toBe(Math.min(...art.parts.map(p => p.z)));
    expect(wing.bleed ?? 0).toBe([0, 24, 36, 45][o.form - 4]);
  }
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
        const tier = (rank + 2) as ItemTier;
        const o = { ...suit(set, tier), form: tier };
        checkJoints(art, o);
        const rusty = getOutfitArt(o);
        for (const name of ['body', 'head', 'armBack'] as const) {
          expect(part(art, name).replaceAll(art.id, rusty.id)).not.toEqual(part(rusty, name));
        }
        expect(part(art, 'armBack')).not.toContain(r);
        expect(part(rusty, 'armBack')).toContain(r);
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
  it('keeps the real arm, neck and hip joints through takeoff', () => {
    for (const set of SETS) for (const form of [2, 7] as const) {
      const grips = new Set<number>();
      for (const tier of ITEM_TIERS) {
        const art = check({ ...suit(set, tier), form });
        grips.add(art.parts.find(p => p.name === 'prop')!.pivot.y);
      }
      expect(grips.size).toBeGreaterThan(1);
    }
    check(outfit(empty));
    for (const side of ['left', 'right'] as const) expect(bare.mounts![side].part).toBe('back');
  });

  it('leaves the bare skull and removes both halves of the coat with their slots', () => {
    const fitted = fitting(suit('juno', 7));
    expect(figure({ ...fitted, suit: null })).toEqual(figure(fitting(outfit(empty))));
    const worn = fitted.suit!;
    const { parts, rig } = layers(fitted);
    const { parts: stripped } = layers({ ...fitted, tiers: { ...fitted.tiers, armour: 0, helmet: 0 } });
    const order = parts.map(p => p.name);
    expect(order.indexOf('legs')).toBeLessThan(order.indexOf('body'));
    expect(order.indexOf('body')).toBeLessThan(order.indexOf('armBack'));
    for (const [name, back] of [['legs', true], ['body', false]] as const) {
      const hem = at(rig.hip, 0, worn.tails(7, back));
      expect(parts.find(p => p.name === name)!.svg.startsWith(hem)).toBe(true);
      expect(stripped.find(p => p.name === name)!.svg).not.toContain(hem);
    }
    const head = stripped.find(p => p.name === 'head')!.svg;
    expect(head).toContain(helmet(null, 0));
    expect(head).not.toContain(worn.helmet(7, null));
  });

  it('leaves the back empty and keeps the scarf, glove and pilot fire without gear', () => {
    expect(part(bare, 'back')).not.toMatch(/<(path|rect|ellipse|circle)\b/);
    expect(part(bare, 'head')).toContain(r);
    expect(part(bare, 'armBack')).toContain(r);
    expect(part(bare, 'body')).toContain('url(#');
    expect(part(bare, 'head')).not.toContain('url(#');
  });

  it.each(SETS)('mounts the %s core and bracers independently of the armour', set => {
    const options = fitting(suit(set, 7)), worn = options.suit!;
    for (const armour of [0, 7] as const) {
      for (const tier of [0, 1, 7] as const) {
        const { parts } = layers({ ...options, tiers: { ...options.tiers, armour, glove: tier, core: tier } });
        const body = parts.find(p => p.name === 'body')!.svg;
        const arm = parts.find(p => p.name === 'armFront')!.svg;
        const back = parts.find(p => p.name === 'armBack')!.svg;
        // Some later bracers contain the entire first tier under their trim.
        for (const i of tier ? [tier] : [1, 7] as const) {
          expect(body.includes(worn.core(i))).toBe(!!tier);
          expect(arm.includes(worn.bracer(i, false))).toBe(!!tier);
          const near = worn.bracer(i, true);
          if (near) expect(back.includes(near)).toBe(!!tier);
        }
        expect(arm.includes(worn.shoulder(7, false))).toBe(armour === 7);
      }
    }
  });

  it('catches duplicate ids, oversized textures and bleed on the wrong layer', () => {
    expect(MAX_BYTES).toBe(110_000);
    expect(MAX_ITEM_BYTES).toBe(24_000);
    const invalid = { ...good, parts: good.parts.map(p => ({ ...p, svg: '<g id="test"/>', bleed: 1 })) };
    expect(validateArt(invalid)).toContain('body: duplicate id "test"');
    expect(validateArt(invalid)).toContain('body: bleed outside 0..0');
    expect(validateArt(good, 1).join()).toContain('too big');
  });

  it('keeps the third weapon on the right with or without a pack', () => {
    for (const left of [null, 'siege-rocket'] as const) {
      const o = { ...outfit(empty), weapons: [left, 'gravity-charge'] as const };
      const art = check(o), back = part(art, 'back');
      expect(back).toContain(device('gravity-charge', art.mounts!.right));
      expect(back.includes(device('siege-rocket', art.mounts!.left))).toBe(!!left);
    }
  });

  it.each(ITEMS)('$set $slot has seven different drawings, each valid alone and on Rusty', ({ set, slot }) => {
    const icons = new Set<string>(), worn = new Set<string>();
    for (const tier of ITEM_TIERS) {
      const icon = getItemArt(itemKey(set, slot, tier), 't');
      checkPiece(icon, 't');
      const art = check(outfit({ ...empty, [slot]: { set, tier } }));
      icons.add(outline(icon).replace(/<g transform="translate\(50 50\)[^>]+>/, ''));
      worn.add(outline(drawing(art)));
      if (slot === 'pack') {
        const weapon = SET_DEFS.find(s => s.id === set)!.weapons[1];
        expect(part(art, 'back')).toContain(device(weapon, art.mounts!.left));
      }
    }
    expect(icons.size).toBe(7);
    expect(worn.size).toBe(7);
  });

  it('unfolds twelve different machines over four steps', () => {
    const finals = new Set<string>();
    for (const robot of SETS) for (const build of [0, 1] as const) {
      const steps = [4, 5, 6, 7].map(t => {
        const form = t as ItemTier;
        const art = check({ ...suit(robot, 7), form, build: form === 4 ? null : build });
        return outline(part(art, 'wings'));
      });
      expect(new Set(steps).size).toBe(4);
      finals.add(steps[3]!);
    }
    expect(finals.size).toBe(12);
  });

  it('uses the donor of each piece until the road is chosen', () => {
    const items = Object.fromEntries(SLOTS.map((slot, i) => [slot, { set: SETS[i], tier: 6 }])) as Outfit['items'];
    const mixed = { ...outfit(items), items, robot: null };
    const art = check(mixed);
    const gloves = check({ ...mixed, items: { ...items, glove: { set: 'hive', tier: 6 } } });
    expect(part(gloves, 'armFront')).toContain(fitting(suit('hive', 6)).suit!.bracer(6, false));
    expect(part(gloves, 'legs')).toEqual(part(art, 'legs'));
    for (const [slot, name] of [['helmet', 'head'], ['pack', 'back'], ['gun', 'prop'], ['armour', 'legs']] as const) {
      const changed = check({ ...mixed, items: { ...items, [slot]: { set: 'bram', tier: 6 } } });
      expect(changed.id).not.toEqual(art.id);
      expect(outline(part(changed, name))).not.toEqual(outline(part(art, name)));
    }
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
    expect(outline(part(check(a), 'head'))).not.toBe(outline(part(check(b), 'head')));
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

  it('holsters the side weapon only when it is given, because in a run it is bolted on with its rank', () => {
    const base = { ...suit('rook', 6), form: 6 as const, side: 'laser' as const, weapons: [] };
    const bare = check(base), armed = check({ ...base, weapons: [null, null, 'shield-pylon' as const] });
    expect(part(bare, 'body')).not.toContain(getMountArt('lance-laser', 1).svg);
    expect(part(armed, 'body')).toContain(device('shield-pylon', armed.mounts!.hipLeft));
    expect(armed.id).not.toBe(bare.id);
  });

  it.each(ITEM_TIERS)('shows twelve different guns in tiles and in hand at tier %i', tier => {
    const tiles = new Set<string>(), props = new Set<string>();
    for (const set of SETS) {
      const key = itemKey(set, 'gun', tier);
      const base = { ...suit(set, tier), form: tier };
      expect(getItemArt(key, 'i')).toBe(getItemArt(key, 'i', 0));
      expect(drawing(getOutfitArt(base))).toBe(drawing(getOutfitArt({ ...base, build: 0 })));
      for (const build of [0, 1] as const) {
        const tile = getItemArt(key, 'i', build);
        checkPiece(tile, 'i');
        tiles.add(outline(tile));
        props.add(outline(part(check({ ...base, build }), 'prop')));
      }
    }
    expect(tiles.size).toBe(12);
    expect(props.size).toBe(12);
  });

  it('switches only the weapon and muzzle light before form 5, even with advanced gear', () => {
    for (const set of SETS) for (const form of [1, 2, 3, 4] as const) {
      const base = suit(set, 5);
      for (const tier of [form, 5] as const) {
        const items = { ...base.items, gun: { set, tier } };
        const first = getOutfitArt({ ...base, items, form, build: 0 });
        const second = getOutfitArt({ ...base, items, form, build: 1 });
        const changed = first.parts.filter(({ name, svg }) =>
          svg.replaceAll(first.id, second.id) !== part(second, name));
        expect(changed.map(p => p.name)).toEqual(['prop', 'glow']);
      }
    }
  });

  it('gives all 24 finals distinct art and changes the outline with each build', () => {
    const keys = new Set<string>(), drawings = new Set<string>();
    for (const robot of SETS) {
      for (const { id: side, side: { weapon } } of WAY_DEFS.filter(w => !w.sets.includes(robot))) {
        const pair: CharacterArt[] = [];
        for (const build of [0, 1] as const) {
          for (const form of [3, 4, 5, 6, 7] as const) {
            const base = suit(robot, form);
            const o = { ...base, side, form, build: form >= 5 ? build : null, weapons: [...base.weapons, weapon] };
            const art = check(o);
            for (const name of ['head', 'legs', 'armBack'] as const) expect(part(art, name)).toContain(enamel[side]);
            expect(part(art, 'body')).toContain(device(weapon, art.mounts!.hipLeft));
            if (o.weapons[1]) expect(part(art, 'back')).toContain(device(o.weapons[1], art.mounts!.right));
            if (form !== 7) continue;
            keys.add(art.id);
            drawings.add(drawing(art));
            pair.push(art);
          }
        }
        for (const name of ['prop', 'wings'] as const) {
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
    const other: Outfit = { ...o, items: reversed, partner: { set: 'isla', rank: 2 } };
    expect(outfitKey(other)).toBe(outfitKey(o));
    expect(getOutfitArt(other)).toEqual(getOutfitArt(o));
    const swapped = { ...o, weapons: [...o.weapons].reverse() };
    expect(outfitKey(swapped)).not.toBe(outfitKey(o));
    expect(part(check(swapped), 'back')).not.toBe(part(check(o), 'back'));
  });
});

describe('in-run upgrades', () => {
  it('has six places for them on every suit, clear of his face and his gun', () => {
    for (const robot of SETS) for (const form of [2, 6] as const) {
      const art = getOutfitArt({ ...suit(robot, form), form }), head = art.parts.find(p => p.name === 'head')!.pivot;
      expect(new Set(art.bolts!.map(b => b.x + ',' + b.y)).size).toBe(6);
      for (const { x, y, over } of art.bolts!) {
        expect(part(art, over)).toBeTruthy();
        expect(Math.hypot(x - head.x, y - head.y + 25)).toBeGreaterThan(20);
        expect(x).toBeLessThan(150);
      }
    }
  });

  it('draws five upgrades of each weapon including the starter', () => {
    const devices = new Set<string>();
    expect(WEAPONS.map(w => w.id)).toContain('popgun');
    for (const { id } of WEAPONS) for (const rank of ranks) {
      const { svg, box } = getMountArt(id, rank);
      expect(box).toBe(60);
      expect(svg).toContain('translate(30 54)');
      checkPiece(svg, 'mount-' + id + '-' + rank);
      devices.add(outline(svg));
    }
    expect(devices.size).toBe(WEAPONS.length * ranks.length);
  });
});
