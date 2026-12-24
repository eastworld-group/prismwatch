import { describe, expect, it } from 'vitest';
import { MOODS, type CharacterArt } from '../contracts/art';
import { SETS } from '../contracts/ids';
import { SET_DEFS } from '../data/items';
import { getHelperArt } from './steam/helpers';
import { toSvg } from './svg';
import { MAX_ITEM_BYTES, validateArt } from './validate';

const ranks = [1, 2, 3, 4, 5] as const;

// Keep geometry (including transforms and stroke widths), discard the paint,
// per-rank filter namespace and additive light.
function silhouette(art: CharacterArt) {
  return toSvg(art, { silhouette: true })
    .replace(/<filter .*?<\/filter>/gs, '')
    .replace(/ (?:id|filter|fill|stroke|opacity)="[^"]*"/g, '');
}

function checkNumbers(value: unknown) {
  if (typeof value === 'number') expect(Number.isFinite(value)).toBe(true);
  if (value && typeof value === 'object') Object.values(value).forEach(checkNumbers);
}

describe.each(SETS)('%s helper', set => {
  it.each(ranks)('has a jointed, self-contained drawing at rank %i', rank => {
    const art = getHelperArt(set, rank);
    expect(art.id).toBe(`helper-${set}-${rank}`);
    expect(art.name).toBe(SET_DEFS.find(def => def.id === set)!.name);
    expect(art.author).toBe('codex');
    expect(art.parts.map(p => p.name)).toEqual(['wings', 'body', 'head', 'prop', 'glow']);
    expect(art.parts.map(p => p.z)).toEqual([0, 1, 2, 3, 4]);
    expect(art.parts.every(p => !p.bleed)).toBe(true);
    expect([art.mounts, art.bolts, art.badge]).toEqual([undefined, undefined, undefined]);
    checkNumbers(art);

    const head = art.parts[2]!, prop = art.parts[3]!, glow = art.parts[4]!;
    const faces = art.faces!;
    expect(head.svg).toBe(faces.calm);
    expect(new Set(MOODS.map(mood => faces[mood])).size).toBe(4);
    for (const mood of MOODS) {
      const parts = art.parts.map(p => p === head ? { ...p, svg: faces[mood] } : p);
      // Helpers share the character validator but carry the gun directly on the body.
      expect(validateArt({ ...art, parts }, MAX_ITEM_BYTES - 1)).toEqual([
        'missing part: armBack', 'missing part: armFront',
      ]);
    }
    expect(glow.blend).toBe('add');
    expect(glow.pivot).toEqual(prop.pivot);
    const { muzzle, racks } = art.sockets!;
    expect(racks).toEqual([muzzle]);
    expect(muzzle.x).toBe(prop.pivot.x);
    expect(muzzle.y).toBeLessThan(prop.pivot.y);
    expect(prop.svg).toContain(`translate(${muzzle.x} ${muzzle.y})`);
    expect(glow.svg).toContain(`cx="${muzzle.x}" cy="${muzzle.y}"`);
  });

  it('changes the outline and extends the exposed barrel at every rank', () => {
    const helpers = ranks.map(rank => getHelperArt(set, rank));
    expect(new Set(helpers.map(silhouette)).size).toBe(5);
    const tips = helpers.map(art => art.sockets!.muzzle.y);
    for (let i = 1; i < tips.length; i++) expect(tips[i]).toBeLessThan(tips[i - 1]!);
  });
});
