import { expect, test } from '@playwright/test';
import { at, listen, open, ready, settled, tap } from './help';

test('Play tries again after the battle could not be downloaded', async ({ page }) => {
  let broken = true, asked = 0;
  await page.route(/assets\/game-.*\.js/, (route) => { asked++; return broken ? route.abort() : route.continue(); });
  await page.goto('./');
  await ready(page);
  await settled(page);
  await tap(page, 'play');
  await expect(page.locator('#notice button')).toContainText('tap here to reload');
  expect(asked).toBeGreaterThan(0);
  broken = false;
  await page.locator('#notice button').tap();
  await ready(page);
  const errors = listen(page);
  await tap(page, 'play');
  await expect(page.locator('#notice')).toHaveCount(0);
  await expect(page.locator('.pm-ui')).toBeHidden();
  expect(errors).toEqual([]);
});

test('A run goes on after Leave, even without room to store it', async ({ page }) => {
  await page.addInitScript(() => {
    const put = Storage.prototype.setItem;
    Storage.prototype.setItem = function set(key: string, value: string) {
      if (key === 'prismwatch.run' && value) throw new DOMException('full', 'QuotaExceededError');
      put.call(this, key, value);
    };
  });
  const errors = await open(page, 'test&keep&seed=11');
  await expect.poll(() => page.evaluate(() => window.session.state.tick)).toBeGreaterThan(60);
  await page.evaluate(() => { window.session.actions.leave(); });
  await settled(page);
  await expect(at(page, 'play')).toContainText('Continue');
  const tick = await page.evaluate(() => window.session.state.tick);
  await tap(page, 'play');
  await expect(page.locator('.pm-ui')).toBeHidden();
  expect(await page.evaluate(() => window.session.state.tick)).toBeGreaterThanOrEqual(tick);
  expect(errors).toEqual([]);
});

test('The battlefield stays visible when the window changes while the game is paused', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { window.session.actions.setPaused(true); });
  await settled(page);
  // A blank field makes a far smaller picture.
  const detail = async () => (await page.screenshot({ animations: 'disabled' })).length;
  const size = page.viewportSize()!, before = await detail();
  await page.setViewportSize({ width: size.width + 60, height: size.height });
  await settled(page);
  expect(await detail()).toBeGreaterThan(before * 0.8);
});
