import { describe, expect, it } from 'vitest';
import { TURRETS } from '../data/turrets';
import { validateArt } from './validate';
import { TURRET_BOX, TURRET_LOOKS, TURRET_PIVOT, turretArt, turretLook, turretSvg } from './turrets';

describe('turret art', () => {
  it('changes its look with every new ability', () => {
    expect([1, 4, 5, 9, 10, 15, 19, 20].map(turretLook)).toEqual([0, 0, 1, 1, 2, 3, 3, 4]);
    for (const { steps } of TURRETS) expect(steps.map((s) => s.level)).toEqual(TURRET_LOOKS.slice(1));
  });
  it.each(TURRETS.map((t) => t.id))('%s is valid and different at every look', (id) => {
    const looks = TURRET_LOOKS.map((level) => turretArt(id, level));
    for (const { base, head, muzzle } of looks) {
      const parts = [['body', base], ['head', head]] as const;
      const problems = validateArt({ id, name: id, author: 'claude', idea: '', parts: parts.map(([name, svg], z) => ({ name, svg, z, pivot: TURRET_PIVOT })) }, 12_000);
      // It is not a robot, so it has no limbs.
      expect(problems.filter((p) => !p.startsWith('missing part') && !p.startsWith('glow'))).toEqual([]);
      expect(muzzle.y).toBeLessThan(TURRET_PIVOT.y);
      expect(base + head).not.toContain('id="');
    }
    expect(new Set(looks.map((l) => l.base)).size).toBe(5);
    expect(new Set(looks.map((l) => l.head)).size).toBe(5);
  });
  it('gives the menu one picture, cut close and standing on its lower edge', () => {
    for (const { id } of TURRETS) for (const level of TURRET_LOOKS) {
      const svg = turretSvg(id, level), [x, y, w, h] = /viewBox="([^"]+)"/.exec(svg)![1]!.split(' ').map(Number) as [number, number, number, number];
      expect(svg.match(/<svg/g)).toHaveLength(1);
      expect(y + h).toBe(TURRET_BOX);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x + w).toBeLessThanOrEqual(TURRET_BOX);
    }
  });
});
