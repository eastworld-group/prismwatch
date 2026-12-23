import { expect, test, type Page } from '@playwright/test';
import { DEFAULT_SETTINGS, type RunResult } from '../../src/contracts';
import { RACK } from '../../src/meta/road';
import { at, kit, open, outside, own, ready, saved, settled, tap, twice } from './help';

const base = { runs: 10, coins: 500, way: 'missile', robot: 0, build: 0, form: 1 } as const;
const close = async (page: Page) => { await page.locator('.pm-sheet .pm-close').tap(); await settled(page); };
const picture = async (page: Page, name: string) => {
  await page.screenshot({ path: `shots/v9-rack-${page.viewportSize()!.width}-${name}.png` });
  expect(await outside(page)).toEqual([]);
};

async function win(page: Page) {
  await page.evaluate(() => {
    const config = window.meta.runConfig({ stage: 1, endless: false, seed: 1 });
    const result: RunResult = {
      config, won: true, wavesCleared: 15, ticks: 20000, level: 12, kills: 300, hp: 60, maxHp: 85,
      bombs: { popped: 0, landed: 0 }, perfects: 0, powerDamage: 0, damageByTurret: {},
      damageByWeapon: { 'seeker-missiles': 9000 }, fusions: [], cards: [], elites: 2, bosses: ['rivetmaw'], blocked: 3, coins: 45,
    };
    window.menu.showResult(result, window.meta.finish(result));
  });
  await expect(page.locator('.pm-results .revealed')).toBeVisible({ timeout: 10_000 });
}

test('preview is free, a missing weapon stays locked and a double tap swaps once', async ({ page }) => {
  const errors = await open(page);
  await own(page, { ...base, ...kit('rook', 5), guns: ['rook-0', 'isla-1'], seen: ['gun-rook-0'] });
  await settled(page);
  await expect(at(page, 'offer')).toContainText('Frost Lamp');
  await tap(page, 'tab-rusty');
  await expect(at(page, 'slot-gun').locator('.pm-dot')).toBeVisible();
  await tap(page, 'slot-gun');
  const before = await saved(page);
  expect(before.seen).toContain('gun-isla-1');
  await expect(at(page, 'arm')).toBeDisabled();
  await tap(page, 'gun-rook-1');
  await expect(at(page, 'arm')).toHaveText('Beat stage 12');
  await expect(at(page, 'arm')).toBeDisabled();
  await twice(page, at(page, 'arm'));
  await tap(page, 'gun-isla-1');
  await expect(page.locator('.pm-gun-preview h3')).toHaveText('Frost Lamp');
  await expect(at(page, 'arm')).toHaveText('Use this weapon');
  expect(await saved(page)).toEqual(before);
  await twice(page, at(page, 'arm'));
  await expect(page.locator('.pm-sheet')).toBeHidden();
  await expect(at(page, 'slot-gun')).toHaveAccessibleName(/Frost Lamp/);
  await expect(at(page, 'slot-gun').locator('.pm-dot')).toHaveCount(0);
  expect(await saved(page)).toMatchObject({
    revision: before.revision + 1, coins: before.coins, levels: before.levels,
    way: 'laser', robot: 1, build: 1, worn: { gun: 'isla-gun:5', pack: 'isla-pack:5' },
  });
  await settled(page);
  await tap(page, 'tab-home');
  await expect(page.locator('.pm-offer')).not.toContainText('New weapon');
  expect(errors).toEqual([]);
});

test('a boss prize can be used on results and stays equipped after reload', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  const errors = await open(page);
  await own(page, { ...base, ...kit('rook', 1) });
  await win(page);
  await expect(page.locator('.pm-new-weapon')).toHaveCount(1);
  await expect(page.locator('.pm-new-weapon h2')).toHaveText('Swarm Launcher');
  await expect(at(page, 'use-it')).toBeInViewport({ ratio: 1 });
  if (browserName === 'webkit') await picture(page, 'results');
  await twice(page, at(page, 'use-it'));
  await expect(at(page, 'use-it')).toHaveText('In use');
  await expect(at(page, 'use-it')).toBeDisabled();
  await page.reload();
  await ready(page);
  expect(await saved(page)).toMatchObject({ way: 'missile', robot: 1, build: 0, worn: { gun: 'hive-gun:1' } });
  expect(await page.evaluate(() => window.meta.info.guns.find(g => g.held)?.gun)).toBe('hive-0');
  expect(errors).toEqual([]);
});

test('same suit swaps update spare parts and the merge without offering a downgrade', async ({ page }) => {
  await open(page);
  const { worn, bag } = kit('rook', 4);
  await own(page, { ...base, worn, bag: { ...bag, 'rook-gun:2': 3, 'rook-gun:4': 2 }, guns: ['rook-0', 'rook-1'] });
  await settled(page);
  await tap(page, 'tab-rusty');
  await tap(page, 'slot-gun');
  await tap(page, 'gun-rook-1');
  await tap(page, 'arm');
  for (const tier of [2, 4]) {
    const key = `item-rook-gun:${tier}`;
    await expect(at(page, key)).toHaveAccessibleName(/Weapon part, Boulder Thrower/);
    await tap(page, key);
    await expect(page.locator('.pm-sheet h2')).toHaveText('Weapon part');
    await expect(at(page, 'wear')).toHaveCount(0);
    if (tier === 2) await expect(page.locator('.pm-recipe')).toHaveAccessibleName(/Boulder Thrower/);
    await close(page);
  }
});

for (const [width, height] of [[390, 844], [320, 568]] as const) {
  test(`the rack fits ${width}x${height} with ${width === 320 ? 'large' : 'normal'} text`, async ({ page, browserName }) => {
    const errors = await open(page);
    await page.setViewportSize({ width, height });
    const settings = { ...DEFAULT_SETTINGS, textSize: width === 320 ? 'large' : 'normal' } as const;
    for (const [count, tier] of [[1, 1], [5, 3], [12, 5]] as const) {
      await own(page, { ...base, ...kit('rook', tier), form: tier, settings, guns: RACK.slice(0, count) });
      await settled(page);
      await tap(page, 'tab-rusty');
      await tap(page, 'slot-gun');
      await expect(page.locator('.pm-gun-row')).toHaveCount(3);
      await expect(page.locator('.pm-gun-tile')).toHaveCount(12);
      await expect(page.locator('.pm-gun-tile:not(.missing)')).toHaveCount(count);
      if (count > 1) await tap(page, count === 5 ? 'gun-hive-1' : 'gun-bram-1');
      if (browserName === 'webkit') await picture(page, `${count}-found`);
      if (count === 5) {
        await tap(page, 'gun-isla-1');
        await expect(at(page, 'arm')).toHaveText('Beat stage 5');
        if (browserName === 'webkit') await picture(page, 'missing');
      }
      const scroll = page.locator('.pm-weapon-sheet .pm-scroll');
      await expect(at(page, 'gun-perks')).toHaveAttribute('aria-expanded', 'false');
      await tap(page, 'gun-perks');
      await expect(scroll.locator('.pm-perks')).toBeInViewport();
      const preview = await scroll.locator('.pm-gun-preview p').innerText();
      await expect(scroll.locator('.pm-perks li').first()).toContainText(preview);
      expect(await outside(page)).toEqual([]);
      expect(await scroll.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      expect(await page.locator('.pm-weapon-sheet button').evaluateAll(all =>
        all.filter(b => b.clientWidth < 44 || b.clientHeight < 44).map(b => b.outerHTML.slice(0, 80)))).toEqual([]);
      if (count === 12 && browserName === 'webkit') await picture(page, 'perks');
    }
    expect(errors).toEqual([]);
  });

  test(`map, tree and weapon choices at ${width}x${height}`, async ({ page, browserName }) => {
    const errors = await open(page);
    await page.setViewportSize({ width, height });
    const settings = { ...DEFAULT_SETTINGS, textSize: width === 320 ? 'large' : 'normal' } as const;
    const snap = async (name: string) => { if (browserName === 'webkit') await picture(page, name); };
    await own(page, { runs: 3, settings });
    await settled(page);
    await tap(page, 'offer');
    await expect(at(page, 'way-missile')).toContainText('Siege Rocket');
    await snap('paths');
    await tap(page, 'way-missile');
    await tap(page, 'map');
    await expect(at(page, 'stage-5')).toContainText('Boss has: Frost Lamp');
    await snap('map');
    await close(page);
    await win(page);
    await snap('results');
    await page.getByRole('button', { name: 'Home', exact: true }).tap();
    await settled(page);
    await tap(page, 'map');
    await expect(at(page, 'stage-1')).toContainText('Drops Rook pieces');
    await close(page);
    await own(page, { ...base, form: 5, ...kit('rook', 5) });
    await settled(page);
    await tap(page, 'tab-rusty');
    for (const [node, gun] of [['way', 'juno-0'], ['robot', 'hive-0'], ['build', 'rook-1']]) {
      await tap(page, 'form-bar');
      if (node === 'way') await snap('tree');
      await tap(page, `road-${node}-1`);
      await expect(at(page, `gun-${gun}`)).toHaveAttribute('aria-pressed', 'true');
      await close(page);
    }
    for (const [form, tier, name] of [[1, 2, 'suit'], [2, 3, 'side'], [4, 5, 'build']] as const) {
      await own(page, { ...base, form, ...kit('rook', tier), guns: ['rook-0', 'hive-0'] });
      await settled(page);
      await tap(page, 'tab-rusty');
      await tap(page, 'evolve');
      if (name !== 'side') {
        await expect(at(page, 'choice-0')).toContainText('Keep the Siege Rocket');
        await expect(at(page, 'choice-1')).toContainText(name === 'suit' ? 'Get the Lightning Coil' : 'Get the Boulder Thrower');
      }
      await snap(name);
      await tap(page, 'choice-back');
    }
    expect(errors).toEqual([]);
  });
}
