import { expect, test, type Page } from '@playwright/test';
import type { ItemTier, Save } from '../../src/contracts';
import { pack, unpack } from '../../src/meta/save';
import { at, fights, kit, listen, lost, open, outside, over, own, paid, ready, saved, settled, shot, tap, twice } from './help';

/** The newest copy that is really on the device. */
const stored = async (page: Page): Promise<Save> => {
  const copies = await page.evaluate(() => ['prismwatch.v3.a', 'prismwatch.v3.b'].map((key) => localStorage.getItem(key)));
  return copies.map(unpack).filter((s) => s !== null).sort((a, b) => b.revision - a.revision)[0]!;
};

test('after two runs a new player chooses a path, wears the first weapon and fights with it', async ({ page }, info) => {
  const errors = await open(page);
  await lost(page);
  await expect(page.locator('.pm-results')).toBeVisible();
  // Not after the first run.
  await expect(page.locator('.pm-results [data-key="choose-way"]')).toHaveCount(0);
  await lost(page);
  await settled(page);
  await tap(page, 'choose-way');
  await expect(page.locator('.pm-choices .pm-way-card')).toHaveCount(3);
  await tap(page, 'way-laser');
  await expect(page.locator('.pm-choices')).toBeHidden();
  expect(await stored(page)).toMatchObject({ runs: 2, way: 'laser', robot: 0, build: 0, guns: ['juno-0'], form: 1, worn: { gun: 'juno-gun:1' }, bag: { 'juno-gun:1': 1 } });
  await expect(page.locator('.pm-head h1')).toHaveText('Laser Rusty');
  await page.screenshot(shot(info, 'first-weapon'));
  await tap(page, 'play');
  await expect(page.locator('.pm-ui')).toBeHidden({ timeout: 12_000 });
  expect(await page.evaluate(() => window.session.replay().config)).toMatchObject({ robot: 'juno', loadout: ['lance-laser'] });
  await fights(page);
  expect(errors).toEqual([]);
});

const base = { runs: 40, way: 'missile' } as const;
/** What stands before each choice of the road, and what the save must hold after it. */
const STEPS = [
  { name: 'Tin', ask: 'robot', form: 2, tier: 2, before: { ...base, form: 1 }, after: ['Little Rook', 'Little Hive'] },
  { name: 'Iron', ask: 'side', form: 3, tier: 3, before: { ...base, form: 2, robot: 0 }, after: ['Laser Rook', 'Blade Rook'] },
  { name: 'Golden', ask: 'build', form: 5, tier: 5, before: { ...base, form: 4, robot: 0, side: 1 }, after: ['Ironfang', 'Earthsplitter'] },
] as const satisfies readonly { tier: ItemTier; before: Partial<Save>; [key: string]: unknown }[];

for (const [width, height, choice] of [[390, 664, 0], [320, 568, 1]] as const) for (const { name, ask, form, tier, before, after } of STEPS) {
  test(`evolving to ${name} asks, reveals and compares inside ${width}x${height}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    const errors = await open(page), id = `evolve-${name.toLowerCase()}-${width}`;
    await own(page, { ...before, ...kit('rook', tier) });
    await settled(page);
    const from = await page.evaluate(() => window.meta.info.road.name);
    await tap(page, 'tab-rusty');
    await tap(page, 'evolve');

    // The choice: two answers, and nothing happens before one is taken.
    await expect(page.locator('.pm-fork-card')).toHaveCount(2);
    await expect(page.locator('.pm-fork-card .pm-living svg')).toHaveCount(2);
    await expect(at(page, 'choose')).toBeDisabled();
    await page.screenshot(shot(info, `${id}-choice`));
    expect(await over(page, '.pm-choices :is(h2, .pm-fork-card, [data-key=choose], [data-key=choice-back])')).toEqual([0, 0, 0, 0, 0]);
    expect(await page.locator('.pm-fork-card').evaluateAll((all) => all.map((c) => c.scrollHeight - c.clientHeight <= 1))).toEqual([true, true]);
    await tap(page, `choice-${choice}`);
    await expect(at(page, `choice-${choice}`)).toHaveAttribute('aria-pressed', 'true');
    expect((await saved(page)).form).toBe(form - 1);
    await at(page, 'choose').tap();

    // The reveal, then both robots side by side.
    const scene = page.locator('.pm-moment[data-size="evolve"] .pm-evolution');
    await expect(scene).toBeVisible();
    await expect(scene).not.toHaveClass(/compared/);
    await expect(scene).toHaveClass(/compared/, { timeout: 8000 });
    await expect(scene.locator('.pm-evo-old strong')).toHaveText(from);
    await expect(scene.locator('.pm-evo-new strong')).toHaveText(after[choice]);
    await expect(scene.locator('h2')).toHaveText(after[choice]);
    await page.screenshot(shot(info, `${id}-compared`));
    expect(await over(page, '.pm-evo-old .pm-living')).toEqual([0]);
    expect(await over(page, '.pm-evo-new .pm-living')).toEqual([0]);
    expect(await over(page, '.pm-evolution :is(div > strong, h2, .pm-moment-text, [data-key=nice])')).toEqual([0, 0, 0, 0, 0]);
    // One under the other, never over each other.
    const tops = await scene.evaluate((el) => ['.pm-evo-new strong', 'h2', '.pm-moment-text', '[data-key=nice]'].map((s) => el.querySelector(s)!.getBoundingClientRect()).map((b) => [Math.round(b.top), Math.round(b.bottom)]));
    for (let i = 1; i < tops.length; i++) expect(tops[i]![0], JSON.stringify(tops)).toBeGreaterThanOrEqual(tops[i - 1]![1]! - 1);

    await tap(page, 'nice');
    await expect(page.locator('.pm-moment')).toBeHidden();
    await expect(page.locator('.pm-form-name')).toHaveText(after[choice]);
    expect(await stored(page)).toMatchObject({ ...before, form, [ask]: choice });
    expect(errors).toEqual([]);
  });
}

test('a double tap evolves once, even when the items are good enough for two steps', async ({ page }) => {
  const errors = await open(page);
  await own(page, { ...base, form: 1, ...kit('rook', 3) });
  await settled(page);
  await tap(page, 'tab-rusty');
  await tap(page, 'evolve');
  await tap(page, 'choice-1');
  await twice(page, at(page, 'choose'));
  await tap(page, 'nice');
  expect(await stored(page)).toMatchObject({ form: 2, robot: 1, side: null });
  expect(errors).toEqual([]);
});

test('a change on the road costs its price once, and only after a yes', async ({ page }, info) => {
  const errors = await open(page), road = { runs: 40, way: 'missile', robot: 0, side: 0, form: 3 } as const;
  await own(page, { ...road, coins: 1000, ...kit('rook', 3) });
  await paid(page);
  await settled(page);
  const before = { ...road, coins: (await saved(page)).coins };
  const price = await page.evaluate(() => window.meta.info.road.price);
  expect(price).toBeGreaterThan(0);
  await tap(page, 'tab-rusty');
  await tap(page, 'form-bar');
  await tap(page, 'road-side-1');
  await expect(page.locator('.pm-ask')).toContainText(`${price} coins`);
  await page.screenshot(shot(info, 'road-change'));
  expect(await outside(page)).toEqual([]);
  await tap(page, 'cancel');
  expect(await saved(page)).toMatchObject(before);
  await tap(page, 'road-side-1');
  await twice(page, at(page, 'change'));
  await settled(page);
  expect(await stored(page)).toMatchObject({ ...road, side: 1, coins: before.coins - price });
  expect(errors).toEqual([]);
});

test('a change that cannot be paid is not offered', async ({ page }) => {
  await open(page);
  await own(page, { runs: 40, way: 'missile', robot: 0, side: 0, form: 3, ...kit('rook', 3) });
  await paid(page);
  await own(page, { coins: await page.evaluate(() => window.meta.info.road.price) - 1 });
  await settled(page);
  await tap(page, 'tab-rusty');
  await tap(page, 'form-bar');
  await tap(page, 'road-side-1');
  await expect(at(page, 'change')).toBeDisabled();
  await expect(at(page, 'change')).toHaveText('Need 1 more coin');
});

/** A save as the version before the six items wrote it. */
const V3 = {
  version: 3, revision: 41, coins: 310, runs: 24, stagesWon: [1, 2, 3], bestWave: { 1: 15, 2: 15, 3: 15, 4: 9 }, losses: { 4: 2 }, bestEndless: 0, stars: { 1: [0, 2], 2: [0], 3: [0] },
  path: 'blade', rusty: 5, paths: { blade: 12, missile: 6 }, forks: { blade: [1] }, sides: { blade: ['seeker-missiles'] },
  weapons: { 'buzz-blade': { level: 6, traits: [0, 1] }, 'seeker-missiles': { level: 2, traits: [] } },
  turrets: { 'cold-lamp': 4 }, pads: ['cold-lamp', null, null, null],
  parts: { barrel: { level: 9, gear: 'thumper:2' }, loader: { level: 7, gear: 'belt-feed:1' }, plating: { level: 8, gear: 'bank-door:3' }, generator: { level: 5, gear: 'boiler:2' }, optics: { level: 4, gear: null }, toolkit: { level: 3, gear: 'weld-kit:1' } },
  gear: { 'thumper:2': 1, 'belt-feed:1': 2, 'bank-door:3': 1, 'boiler:2': 1, 'weld-kit:1': 3 },
  crates: { salvage: 1, prime: 0 }, opened: 12, sinceEpic: 2, milestones: ['1:3'], patrolSince: 0, orders: [{ id: 'kills-150', progress: 10 }], ordersDone: 4,
  achievements: [], counts: { kills: 4000 }, colour: null, ascension: 0, ascensionBest: 0, seen: ['feature-crates'],
  settings: { speed: 2, sound: 0.5, music: 0, track: 'neon', vibration: false, shake: true, flashes: true, effects: 1, textSize: 'normal', leftHanded: false },
};

test('a save from the version before the items opens without errors and can play', async ({ page }, info) => {
  await page.addInitScript((text) => { localStorage.setItem('prismwatch.v2.b', localStorage.getItem('prismwatch.v2.b') ?? text); }, pack(V3 as unknown as Save));
  const errors = listen(page);
  // First as the player opens it, without any help from the test page.
  await page.goto('./');
  await ready(page);
  await expect(at(page, 'play')).toHaveText('Play');
  await expect(at(page, 'map')).toContainText('Stage 4');
  await page.screenshot(shot(info, 'old-save'));
  await expect(page.locator('#notice')).toHaveCount(0);
  await tap(page, 'tab-rusty');
  await tap(page, 'page-items');
  await expect(page.locator('.pm-rack .pm-slot .pm-item')).toHaveCount(5);
  await page.goto('./?test&seed=11');
  await ready(page);
  const save = await saved(page);
  // What was earned is still there: stages, levels, the robot, its weapon and the wall. Weapon levels came back as coins.
  expect(save).toMatchObject({
    version: 4, runs: 24, stagesWon: [1, 2, 3], way: 'blade', robot: 1, turrets: { 'cold-lamp': 4 }, crates: { salvage: 1 },
    levels: { gun: 9, pack: 7, armour: 8, core: 5, helmet: 4, glove: 3 }, worn: { gun: 'bram-gun:4', armour: 'rook-armour:3', helmet: null }, settings: { track: 'neon', music: 0 },
  });
  expect(save.coins).toBeGreaterThan(V3.coins);
  await page.evaluate(() => { window.session.actions.setPaused(true); window.menu.showHome(); });
  await settled(page);
  await tap(page, 'play');
  await expect(page.locator('.pm-ui')).toBeHidden({ timeout: 12_000 });
  expect(await page.evaluate(() => window.session.replay().config)).toMatchObject({ stage: 4, robot: 'bram' });
  await fights(page);
  expect(errors).toEqual([]);
});
