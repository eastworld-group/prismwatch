import { expect, test, type Page, type TestInfo } from '@playwright/test';
import type { Session } from '../../src/game/session';

declare global { interface Window { session: Session } }

const HARMLESS = 'Ignored attempt to cancel a touchcancel event';

async function open(page: Page, query = 'seed=11'): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith(HARMLESS)) errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(`./?test&${query}`);
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  return errors;
}
const shot = (info: TestInfo, name: string) => ({ path: `shots/${info.project.name}-${name}.png` });
const state = (page: Page) => page.evaluate(() => {
  const s = window.session.state;
  return { phase: s.phase, tick: s.tick, wave: s.wave, hp: s.hp, kills: s.kills, focus: s.focus.active, x: s.focus.x, cards: s.cards.length, weapons: s.weapons.length, enemies: s.enemies.count };
});
const toDraft = async (page: Page) => {
  await page.evaluate(() => window.session.actions.setSpeed(4));
  await expect.poll(async () => (await state(page)).phase, { timeout: 25_000 }).toBe('draft');
};

test('the battle starts at once and the page cannot scroll', async ({ page }, info) => {
  const errors = await open(page);
  await expect.poll(async () => (await state(page)).enemies, { timeout: 8000 }).toBeGreaterThan(0);
  expect(await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight])).toEqual([0, 0]);
  await page.waitForTimeout(3500);
  await page.screenshot(shot(info, 'battle'));
  expect(errors).toEqual([]);
});

test('holding the sky aims Target Lock and letting go ends it', async ({ page, browserName }, info) => {
  test.skip(browserName !== 'chromium', 'WebKit under Playwright reports wrong mouse positions on this Mac.');
  const errors = await open(page);
  const box = (await page.locator('#stage').boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.35);
  await page.mouse.down();
  await expect.poll(async () => (await state(page)).focus).toBe(true);
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.3, { steps: 4 });
  await expect.poll(async () => (await state(page)).x).toBeGreaterThan(360);
  await page.screenshot(shot(info, 'lock'));
  await page.mouse.up();
  await expect.poll(async () => (await state(page)).focus).toBe(false);
  expect(errors).toEqual([]);
});

test('a wave ends in a card choice, and a picked card counts', async ({ page, browserName }, info) => {
  const errors = await open(page);
  await toDraft(page);
  await page.waitForTimeout(700);
  await page.screenshot(shot(info, 'cards'));
  const before = await state(page);
  const card = page.locator('.pw-card').first();
  // Playwright's WebKit misplaces the mouse on this Mac. Taps land correctly.
  await (browserName === 'webkit' ? card.tap() : card.click());
  await expect.poll(async () => (await state(page)).cards).toBe(before.cards + 1);
  expect(errors).toEqual([]);
});

test('a finger held through the end of a wave cannot pick a card', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium can send real touches from a test.');
  await open(page);
  const box = (await page.locator('#stage').boundingBox())!;
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(() => window.session.actions.setSpeed(4));
  await expect.poll(async () => (await state(page)).tick, { timeout: 25_000 }).toBeGreaterThan(1000);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height * 0.45 }] });
  await expect.poll(async () => (await state(page)).phase, { timeout: 25_000 }).toBe('draft');
  await page.waitForTimeout(700);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(200);
  expect(await state(page)).toMatchObject({ phase: 'draft', cards: 0 });
});
