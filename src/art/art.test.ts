import { describe, expect, it } from 'vitest';
import type { CharacterArt } from '../contracts/art';
import type { GearTier, PartSlot } from '../contracts/ids';
import type { Outfit } from '../contracts/view';
import { PATH_AT } from '../data/paths';
import { ROBOTS } from '../data/robots';
import { SLOTS } from './gear';
import { TIERS } from './kit';
import { getOutfitArt as artOf, getRobotArt, lookTier, outfitKey as keyOf, robotArt, tiersOf, builtOutfit } from './registry';
import { toSvg } from './svg';
import { MAX_BYTES, MAX_CARRIED_BYTES, MAX_GEAR_BYTES, validateArt } from './validate';

type Bare = Pick<Outfit, 'robot' | 'level' | 'gear'>;
const full = (o: Bare): Outfit => ({ weapons: [], rebuild: 0, purpose: 0, ...o });
const getOutfitArt = (o: Bare) => artOf(full(o)), outfitKey = (o: Bare) => keyOf(full(o));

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

describe('robot art', () => {
  // Textures are cached by id, so two tiers with one id would show the wrong robot.
  it('has every robot at every tier it can reach, each with its own id', () => {
    // Rusty is rebuilt into another robot, so he has no last looks.
    expect(robotArt).toHaveLength((ROBOTS.length - 1) * TIERS.length + 3);
    expect(new Set(robotArt.map((a) => a.id)).size).toBe(robotArt.length);
  });
  it('changes the look when enough is bought, and ends with the final machine', () => {
    const from = (robot: Outfit['robot']) => Array.from({ length: 20 }, (_, i) => i + 1).filter((bought) => lookTier(robot, bought) !== lookTier(robot, bought - 1));
    for (const { id } of ROBOTS) expect(from(id)).toEqual(id === 'rusty' ? [3, 5] : [9, 12, 15, 20]);
    expect(lookTier('rook', PATH_AT.final)).toBe(4);
  });
  for (const { id, name } of ROBOTS) {
    describe(name, () => {
      const tiers = tiersOf(id).map((tier) => getRobotArt(id, tier));
      it.each(tiers)('$id is valid', (art) => {
        expect(validateArt(art)).toEqual([]);
        expect(art.name).toBe(name);
      });
      it('fires from the same points and turns on the same joints at every tier', () => {
        for (const art of tiers) {
          expect(art.sockets).toEqual(getRobotArt('rook', 0).sockets);
          expect(art.parts.map((p) => [p.name, p.pivot, p.z])).toEqual(tiers[0]!.parts.map((p) => [p.name, p.pivot, p.z]));
        }
      });
      it('is a different drawing at every look it can reach', () => {
        const drawings = tiers.map((art) => toSvg({ ...art, id: 'x' }, { silhouette: true }));
        expect(new Set(drawings).size).toBe(tiers.length);
      });
    });
  }
});

const GEAR_TIERS: readonly GearTier[] = [1, 2, 3, 4, 5];
const wearing = (tier: (slot: PartSlot) => GearTier | 0): Outfit['gear'] => ({ barrel: tier('barrel'), loader: tier('loader'), plating: tier('plating'), generator: tier('generator'), optics: tier('optics'), toolkit: tier('toolkit') });
const HOLDS: Readonly<Record<PartSlot, string>> = { barrel: 'prop', loader: 'prop', plating: 'body', generator: 'back', optics: 'head', toolkit: 'body' };

describe('robots with gear on', () => {
  // A piece never depends on another, so full sets and single pieces cover every mix.
  it.each(ROBOTS.map((r) => r.id))('%s wears a full set of every tier at every look', (robot) => {
    for (const level of [1, 3, 5, 9, 12, 15, 20]) for (const tier of [0, ...GEAR_TIERS] as const) {
      const outfit = { robot, level, gear: wearing(() => tier) }, art = getOutfitArt(outfit);
      expect(validateArt(art, MAX_BYTES + MAX_GEAR_BYTES), art.id).toEqual([]);
      expect(art.id).toBe(outfitKey(outfit));
    }
  });
  it.each(ROBOTS.map((r) => r.id))('%s shows each piece on the part that carries it, different at every tier', (robot) => {
    const bare = getOutfitArt({ robot, level: 1, gear: wearing(() => 0) });
    for (const slot of SLOTS) {
      const drawings = GEAR_TIERS.map((tier) => {
        const parts = getOutfitArt({ robot, level: 1, gear: wearing((s) => (s === slot ? tier : 0)) }).parts;
        const changed = parts.filter((p, i) => p.name !== 'glow' && p.svg !== bare.parts[i]!.svg);
        expect(changed.map((p) => p.name)).toEqual([HOLDS[slot]]);
        return changed[0]!.svg;
      });
      expect(new Set(drawings).size).toBe(GEAR_TIERS.length);
    }
  });
  it('gives one key to one look, whatever the order of the slots', () => {
    const gear = { ...wearing(() => 0), barrel: 2, optics: 5 } as const;
    const backwards = Object.fromEntries(Object.entries(gear).reverse()) as unknown as Outfit['gear'];
    expect(outfitKey({ robot: 'rook', level: 9, gear })).toBe(outfitKey({ robot: 'rook', level: 11, gear: backwards }));
    expect(outfitKey({ robot: 'rook', level: 9, gear })).not.toBe(outfitKey({ robot: 'rook', level: 12, gear }));
    expect(outfitKey({ robot: 'rook', level: 9, gear })).not.toBe(outfitKey({ robot: 'rook', level: 9, gear: { ...gear, optics: 4 } }));
  });
});

describe('what is bought shows on the robot', () => {
  const others = ROBOTS.filter((r) => r.id !== 'rusty').map((r) => r.id);
  const looks = (o: Outfit) => toSvg({ ...artOf(o), id: 'x' }).replaceAll(`${keyOf(o)}-`, '');
  it.each(others)('%s has a place for every weapon, a badge, legs and a way of moving', (robot) => {
    for (const tier of TIERS) {
      const art = getRobotArt(robot, tier), names = art.parts.map((p) => p.name);
      expect(names).toEqual(expect.arrayContaining(['legs', 'wings']));
      expect(art.motion).toBeDefined();
      for (const at of [...Object.values(art.mounts!), art.badge!]) expect(names).toContain(at.part);
    }
  });
  it.each(others)('%s looks different after every weapon, fork and look', (robot) => {
    const seen = [6, 8, 9, 12, 15, 16, 18, 20].map((level) => looks(builtOutfit(robot, level)));
    expect(new Set(seen).size).toBe(seen.length);
    expect(looks(builtOutfit(robot, 16, [1, 0]))).not.toBe(looks(builtOutfit(robot, 16)));
    expect(looks(builtOutfit(robot, 18, [0, 1]))).not.toBe(looks(builtOutfit(robot, 18)));
  });
  it('is valid with everything on, at every look', () => {
    for (const robot of others) for (const level of [16, 20]) for (const fork of [0, 1]) {
      const outfit: Outfit = { ...builtOutfit(robot, level, [fork, fork], wearing(() => 5)) };
      const all = { ...outfit, weapons: [...outfit.weapons, 'lance-laser', 'seeker-missiles'] as const };
      expect(validateArt(artOf(all), MAX_BYTES + MAX_GEAR_BYTES + MAX_CARRIED_BYTES), keyOf(all)).toEqual([]);
    }
  });
});
