import { expect, test } from '@playwright/test';
import { SETS, type Save } from '../../src/contracts';
import { kit, open, over, own, roadTo, setDef, settled, tap } from './help';

type Look = readonly [name: string, change: Partial<Save>];
const LOOKS: readonly Look[] = [
  ['rusty', { form: 1, way: null, worn: { gun: null, pack: null, armour: null, core: null, helmet: null, glove: null }, bag: {} }],
  ...SETS.flatMap((set): Look[] => [
    [`${set}-tin`, { ...roadTo(set), form: 2, side: null, build: null, ...kit(set, 2) }],
    ...([0, 1] as const).map((build): Look => [`${set}-prism-${build}`, { ...roadTo(set), form: 7, side: build, build, ...kit(set, 7) }]),
  ]),
];

/** Every robot must fit on the home screen, small at first and in its greatest form at the end. */
test('all robots fit on the home screen', async ({ page }, info) => {
  test.setTimeout(90_000);
  const errors = await open(page);
  for (const [name, change] of LOOKS) {
    await own(page, { runs: 30, ...change });
    const room = await page.evaluate(() => {
      const hero = document.querySelector('.pm-hero')!.getBoundingClientRect();
      const parts = [...document.querySelectorAll('.pm-hero .pm-living g[data-part]:not([data-part=glow])')].map((p) => p.getBoundingClientRect());
      return Math.min(...parts.map((b) => b.left - hero.left), ...parts.map((b) => hero.right - b.right), ...parts.map((b) => b.top - hero.top));
    });
    expect.soft(room, name).toBeGreaterThanOrEqual(0);
    await page.waitForTimeout(150);
    await page.locator('.pm-hero').screenshot({ path: `shots/${info.project.name}-hero-${name}.png` });
  }
  expect(errors).toEqual([]);
});

for (const set of SETS) test(`${set} shows all four final forms on the items page`, async ({ page }, info) => {
  const errors = await open(page), names: string[] = [];
  for (const side of [0, 1] as const) for (const build of [0, 1] as const) {
    const name = setDef(set).builds[build].finals[side]!;
    await own(page, { runs: 30, ...roadTo(set), form: 5, side, build, ...kit(set, 5) });
    await settled(page);
    // Opens the page of the three that has news, so go to the items by name.
    await tap(page, 'tab-rusty');
    await tap(page, 'page-items');
    await expect(page.locator('.pm-form-name')).toHaveText(name);
    names.push(name);
    const robot = page.locator('.pm-stand .pm-living svg');
    await expect(robot).toBeVisible();
    // Head, body, both arms and legs at least, and nothing in the drawing that was never worked out.
    expect(await robot.locator('g[data-part]').count(), name).toBeGreaterThanOrEqual(5);
    expect(await robot.evaluate((el) => /NaN|undefined|null/.exec(el.outerHTML)?.[0]), name).toBeUndefined();
    expect(await over(page, '.pm-stand .pm-living'), name).toEqual([0]);
    await expect(page.locator('.pm-rack .pm-slot .pm-item'), name).toHaveCount(6);
    await page.screenshot({ path: `shots/${info.project.name}-final-${name.toLowerCase().replaceAll(' ', '-')}.png` });
  }
  expect(new Set(names).size).toBe(4);
  expect(errors).toEqual([]);
});
