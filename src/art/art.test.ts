import { describe, expect, it } from 'vitest';
import type { CharacterArt } from '../contracts/art';
import { ROBOTS } from '../data/robots';
import { TIERS } from './kit';
import { getRobotArt, robotArt } from './registry';
import { toSvg } from './svg';
import { validateArt } from './validate';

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
  it('has every robot at every tier, each with its own id', () => {
    expect(robotArt).toHaveLength(ROBOTS.length * TIERS.length);
    expect(new Set(robotArt.map((a) => a.id)).size).toBe(robotArt.length);
  });
  for (const { id, name } of ROBOTS) {
    describe(name, () => {
      const tiers = TIERS.map((tier) => getRobotArt(id, tier));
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
      it('is a different drawing at every tier', () => {
        const drawings = tiers.map((art) => toSvg({ ...art, id: 'x' }, { silhouette: true }));
        expect(new Set(drawings).size).toBe(TIERS.length);
      });
    });
  }
});
