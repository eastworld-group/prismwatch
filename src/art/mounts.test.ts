import { describe, expect, it } from 'vitest';
import type { WeaponId } from '../contracts/ids';
import { PATHS } from '../data/paths';
import { WEAPONS } from '../data/weapons';
import { badgeArt, mountArt } from './mounts';
import { validateArt } from './validate';

const MAX_MOUNT = 2_200, MAX_BADGE = 700;
const GUNS = WEAPONS.map((w) => w.id);
/** Problems of a drawing on its own. It is not a robot, so it has no limbs and no glow. */
const problems = (svg: string, limit: number) =>
  validateArt({ id: 't', name: 't', author: 'claude', idea: '', parts: [{ name: 'back', z: 0, pivot: { x: 0, y: 0 }, svg }] }, limit).filter((p) => !p.startsWith('missing part') && !p.startsWith('glow'));
/** Every corner of the straight-edged paths. Relative and curved paths are left out. */
const corners = (svg: string) => [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]!).filter((d) => !/[a-z]|[ACQHV]/.test(d))
  .flatMap((d) => d.split(/[MLZ]/)).flatMap((run) => { const v = run.trim().split(/\s+/).filter(Boolean).map(Number); return v.flatMap((x, i) => (i % 2 ? [] : [[x, v[i + 1]!] as const])); });
const inside = (svg: string, [l, t, r, b]: readonly [number, number, number, number]) => {
  const points = corners(svg);
  expect(points.length).toBeGreaterThan(0);
  for (const [x, y] of points) expect(x >= l && x <= r && y >= t && y <= b, `${x} ${y}`).toBe(true);
};

describe('carried weapons', () => {
  it.each(GUNS)('%s is valid, light and inside its box', (id) => {
    const svg = mountArt(id, 't');
    expect(problems(svg, MAX_MOUNT)).toEqual([]);
    inside(svg, [-18, -60, 18, 4]);
  });
  it('draws every weapon in its own way', () => expect(new Set(GUNS.map((id) => mountArt(id, 't'))).size).toBe(GUNS.length));
  it('lights each weapon in its own colour, and in no other', () => {
    const light = { red: '#ff5a47', green: '#6fe08a', blue: '#5ab8ff' };
    for (const { id, colour } of WEAPONS) {
      const svg = mountArt(id, 't');
      for (const [name, value] of Object.entries(light)) expect(svg.includes(value), `${id} ${name}`).toBe(name === colour);
    }
  });
  it('has a drawing for every weapon a path gives', () => {
    for (const { weapons } of PATHS) for (const id of weapons.flat() as WeaponId[]) expect(GUNS).toContain(id);
  });
});

describe('badges', () => {
  const all = PATHS.flatMap((p) => ([1, 2] as const).map((purpose) => [p.id, purpose] as const));
  it.each(all)('%s %i is valid, light and inside its box', (path, purpose) => {
    const svg = badgeArt(path, purpose);
    expect(problems(svg, MAX_BADGE)).toEqual([]);
    inside(svg, [-11, -11, 11, 11]);
  });
  it('gives each purpose its own emblem', () => expect(new Set(all.map(([path, purpose]) => badgeArt(path, purpose))).size).toBe(6));
  it('shows nothing before a purpose is chosen', () => { for (const { id } of PATHS) expect(badgeArt(id, 0)).toBe(''); });
});
