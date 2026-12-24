import { expect, test } from '@playwright/test';
import { SETS, type Save } from '../../src/contracts';
import { kit, open, over, own, setDef, settled, tap } from './help';

type Look = readonly [name: string, change: Partial<Save>];
const LOOKS: readonly Look[] = [
  ['rusty', { form: 1, guns: [], worn: { gun: null, pack: null, armour: null, core: null, helmet: null, glove: null }, bag: {} }],
  ...SETS.flatMap((set): Look[] => [
    [`${set}-tin`, kit(set, 2)],
    ...([0, 1, 2] as const).map((build): Look => [`${set}-prism-${build}`, kit(set, 7, set, build)]),
  ]),
];

/** Every robot must fit on the home screen, small at first and in its greatest form at the end. */
test('all robots fit on the home screen', async ({ page }, info) => {
  test.setTimeout(90_000);
  const errors = await open(page);
  for (const [name, change] of LOOKS) {
    await own(page, { runs: 30, ...change });
    await expect(page.locator('.pm-hero .pm-robot [data-ready]')).toBeVisible();
    await page.waitForTimeout(150);
    const room = await page.evaluate(() => {
      const hero = document.querySelector('.pm-hero')!.getBoundingClientRect();
      // Where the picture has paint: its canvas is as large as the place it stands in.
      const canvas = document.querySelector<HTMLCanvasElement>('.pm-hero .pm-robot canvas')!, box = canvas.getBoundingClientRect(), { width, height } = canvas, k = box.width / width;
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, width, height);
      let left = width, right = 0, top = height;
      for (let i = 3; i < data.length; i += 4) if (data[i]) { const x = (i >> 2) % width; left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, Math.floor((i >> 2) / width)); }
      return Math.round(Math.min(box.left + left * k - hero.left, hero.right - box.left - (right + 1) * k, box.top + top * k - hero.top));
    });
    expect.soft(room, name).toBeGreaterThanOrEqual(0);
    await page.waitForTimeout(150);
    await page.locator('.pm-hero').screenshot({ path: `shots/${info.project.name}-hero-${name}.png` });
  }
  expect(errors).toEqual([]);
});

for (const set of SETS) test(`${set} shows all three weapons at S and SSS on the items page`, async ({ page }, info) => {
  const errors = await open(page), names: string[] = [];
  for (const tier of [5, 7] as const) for (const build of [0, 1, 2] as const) {
    const name = `${tier === 5 ? 'Golden' : 'Prism'} ${setDef(set).builds[build].name} Rusty`;
    await own(page, { runs: 30, ...kit(set, tier, set, build) });
    await settled(page);
    // Opens the page of the three that has news, so go to the items by name.
    await tap(page, 'tab-rusty');
    await tap(page, 'page-items');
    await expect(page.locator('.pm-form-name')).toHaveText(name);
    names.push(name);
    // He is a picture of the sheets, loaded and painted.
    await expect(page.locator('.pm-stand .pm-pixel[data-ready] canvas'), name).toBeVisible();
    expect(await over(page, '.pm-stand .pm-living'), name).toEqual([0]);
    await expect(page.locator('.pm-rack .pm-slot .pm-item'), name).toHaveCount(6);
    await page.screenshot({ path: `shots/${info.project.name}-final-${name.toLowerCase().replaceAll(' ', '-')}.png` });
  }
  expect(new Set(names).size).toBe(6);
  expect(errors).toEqual([]);
});
