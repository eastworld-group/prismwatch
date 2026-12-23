import { expect, test, type Page, type TestInfo } from '@playwright/test';
import type { Menu, Meta, RunResult, Save } from '../../src/contracts';
import type { Session } from '../../src/game/session';
import { toText } from '../../src/meta/save';

declare global { interface Window { session: Session; meta: Meta; menu: Menu } }

const HARMLESS = 'Ignored attempt to cancel a touchcancel event';

async function open(page: Page, query = 'test&seed=11'): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith(HARMLESS)) errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(`./?${query}`);
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  return errors;
}
const shot = (info: TestInfo, name: string) => ({ path: `shots/${info.project.name}-${name}.png` });
const state = (page: Page) => page.evaluate(() => {
  const s = window.session.state;
  return { phase: s.phase, tick: s.tick, wave: s.wave, hp: s.hp, kills: s.kills, x: s.aim.x, cards: s.cards.length, weapons: s.weapons.length, enemies: s.enemies.count };
});
const toDraft = async (page: Page) => {
  await page.evaluate(() => { window.session.actions.send({ kind: 'auto-aim', enabled: true }); window.session.actions.setSpeed(4); });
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

test('a slide turns the gun, letting go keeps it, and a tap points at the spot', async ({ page, browserName }, info) => {
  test.skip(browserName !== 'chromium', 'Only Chromium can send real touches from a test.');
  const errors = await open(page);
  const box = (await page.locator('#stage').boundingBox())!, cdp = await page.context().newCDPSession(page);
  const at = (fx: number, fy: number) => [{ x: box.x + box.width * fx, y: box.y + box.height * fy }];
  const start = (await state(page)).x;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0.4, 0.6) });
  for (let i = 1; i <= 5; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(0.4 + i * 0.05, 0.6) });
  await expect.poll(async () => (await state(page)).x).toBeGreaterThan(start + 80);
  await page.screenshot(shot(info, 'aim'));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const kept = (await state(page)).x;
  await page.waitForTimeout(700);
  expect((await state(page)).x).toBe(kept);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0.1, 0.4) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(async () => (await state(page)).x).toBeLessThan(200);
  expect(errors).toEqual([]);
});

test('the gun fires without being touched', async ({ page }) => {
  await open(page);
  await expect.poll(() => page.evaluate(() => window.session.state.projectiles.count), { timeout: 8000 }).toBeGreaterThan(0);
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
  await page.evaluate(() => { window.session.actions.send({ kind: 'auto-aim', enabled: true }); window.session.actions.setSpeed(4); });
  await expect.poll(async () => (await state(page)).tick, { timeout: 25_000 }).toBeGreaterThan(1000);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height * 0.45 }] });
  await expect.poll(async () => (await state(page)).phase, { timeout: 25_000 }).toBe('draft');
  await page.waitForTimeout(700);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(200);
  expect(await state(page)).toMatchObject({ phase: 'draft', cards: 0 });
});

const press = (page: Page, name: string | RegExp) => page.getByRole('button', { name }).first().tap();
/** Pays out made-up wins, so the later screens have something to show. */
const winStages = (page: Page, count: number) => page.evaluate((n) => {
  for (let i = 0; i < 60 && window.meta.save.rusty < 5; i++) {
    const config = window.meta.runConfig({ stage: 1, endless: false, seed: i });
    window.meta.finish({ won: false, wavesCleared: 14, ticks: 9000, level: 5, kills: 90, hp: 0, maxHp: 85, bombs: { popped: 0, landed: 0 }, perfects: 0, powerDamage: 0, damageByWeapon: {}, damageByTurret: {}, fusions: [], cards: [], elites: 1, bosses: [], blocked: 0, coins: 20, config });
    window.meta.act({ kind: 'level-robot' });
  }
  window.meta.act({ kind: 'open-path', path: 'missile' });
  for (let stage = 1; stage <= n; stage++) {
    const config = window.meta.runConfig({ stage, endless: false, seed: stage });
    const result: RunResult = { won: true, wavesCleared: 15, ticks: 20000, level: 12, kills: 300, hp: 60, maxHp: 85, bombs: { popped: 0, landed: 0 }, perfects: 0, powerDamage: 0, damageByWeapon: { 'seeker-missiles': 9000 }, damageByTurret: {}, fusions: ['yellow'], cards: ['power'], elites: 2, bosses: ['rivetmaw'], blocked: 3, coins: 45, config };
    window.meta.finish(result);
    window.meta.act({ kind: 'level-robot' });
  }
}, count);

test('losing pays out, upgrades can be bought, and all of it is still there after a reload', async ({ page }, info) => {
  const errors = await open(page, 'seed=11&test');
  await page.evaluate(() => { (window.session.state as { hp: number }).hp = 1; window.session.actions.setSpeed(4); });
  // Nobody shoots back: the first thing that lands ends the run.
  await expect.poll(async () => {
    const s = await state(page);
    if (s.phase === 'draft') await page.evaluate(() => window.session.actions.send({ kind: 'skip' }));
    if (s.phase === 'combat') await page.evaluate(() => { (window.session.state as { hp: number }).hp = 1; });
    return s.phase;
  }, { timeout: 40_000, intervals: [50] }).toBe('lost');
  await expect(page.locator('.pm-results')).toBeVisible({ timeout: 8000 });
  await page.waitForTimeout(3500);
  await page.screenshot(shot(info, 'results'));
  const before = await page.evaluate(() => ({ coins: window.meta.save.coins, power: window.meta.info.power, cost: window.meta.info.parts.barrel.cost! }));
  expect(before.coins).toBeGreaterThanOrEqual(before.cost);
  await press(page, 'Home');
  await page.waitForTimeout(700);
  await page.screenshot(shot(info, 'upgrade'));
  expect(await page.evaluate(() => window.meta.act({ kind: 'level-part', slot: 'barrel' }))).toBe(true);
  await page.goto('./?seed=11');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot(shot(info, 'home'));
  await open(page);
  expect(await page.evaluate(() => [window.meta.save.runs, window.meta.save.parts.barrel.level, window.meta.save.coins])).toEqual([1, 2, before.coins - before.cost]);
  expect(await page.evaluate(() => window.meta.info.power)).toBeGreaterThan(before.power);
  expect(errors).toEqual([]);
});

test('a first visit starts at home with a weak robot and nothing owned', async ({ page }, info) => {
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  await expect(page.locator('body')).toContainText('Rusty');
  await page.waitForTimeout(700);
  await page.screenshot(shot(info, 'first-home'));
});

test('every menu opens once the campaign has gone far enough, and a new robot can fight', async ({ page }, info) => {
  const errors = await open(page);
  await winStages(page, 6);
  await page.evaluate(() => { window.session.actions.setPaused(true); window.menu.showHome(); });
  for (const tab of ['Rewards', 'Goals', 'Crates', 'Upgrades', 'Path', 'Parts', 'Weapons', 'Wall', 'Home']) {
    await press(page, new RegExp(`^${tab}`));
    await page.waitForTimeout(450);
    await page.screenshot(shot(info, `menu-${tab.toLowerCase()}`));
  }
  await press(page, 'Play');
  await expect.poll(() => page.evaluate(() => window.session.replay().config.robot), { timeout: 12_000 }).toBe('rook');
  await expect.poll(async () => (await state(page)).enemies, { timeout: 12_000 }).toBeGreaterThan(0);
  await page.screenshot(shot(info, 'rook'));
  expect(errors).toEqual([]);
});

for (const [stage, boss] of [[1, 'rivetmaw'], [6, 'siege-parliament'], [7, 'shuttlewight'], [10, 'hollow-crown']] as const) test(`a full stage ${stage} run reaches ${boss} and ends`, async ({ page }, info) => {
  test.setTimeout(110_000);
  const errors = await open(page);
  if (stage > 1) {
    await winStages(page, stage - 1);
    await page.evaluate(() => { window.session.actions.setPaused(true); window.menu.showHome(); });
    await press(page, 'Play');
    await expect.poll(async () => page.evaluate(() => window.session.replay().config.stage), { timeout: 10_000 }).toBe(stage);
  }
  // A tireless player: takes the first card and cannot lose. Everything before the boss is run through without drawing.
  await page.evaluate(() => {
    const run = window.session as unknown as { state: { phase: string; hp: number; maxHp: number; tick: number; boss: { mini: boolean } | null; draft: { offers: string[] } | null }; stepOnce(): void; actions: Session['actions'] };
    const help = () => {
      const s = run.state;
      if (s.phase === 'draft') run.actions.send({ kind: 'pick', card: s.draft!.offers[0]! });
      else if (s.phase === 'combat') { s.hp = s.maxHp; if (s.tick % 60 === 0) run.actions.send({ kind: 'skill' }); }
    };
    run.actions.send({ kind: 'auto-aim', enabled: true });
    for (let n = 0; n < 60_000 && (!run.state.boss || run.state.boss.mini); n++) { help(); if (run.state.phase === 'combat') run.stepOnce(); }
    window.setInterval(help, 60);
  });
  expect(await page.evaluate(() => window.session.state.boss?.boss)).toBe(boss);
  for (let i = 1; i <= 3; i++) {
    await page.waitForFunction(() => window.session.state.boss?.attack || window.session.state.phase !== 'combat', null, { timeout: 30_000 });
    await page.waitForTimeout(500);
    await page.screenshot(shot(info, `${boss}-${i}`));
    await page.waitForTimeout(1500);
  }
  // Its last bit of health, so the end comes from a real shot. Then the rewards must show.
  await page.evaluate(() => {
    const s = window.session.state, e = s.enemies as { count: number; id: ArrayLike<number>; hp: Float64Array; shield: Float64Array };
    for (let i = 0; i < e.count; i++) if (e.id[i] === s.boss?.id) { e.hp[i] = 1; e.shield[i] = 0; }
    window.session.actions.setSpeed(4);
  });
  await expect(page.locator('.pm-results')).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(2500);
  await page.screenshot(shot(info, `${boss}-won`));
  expect(await page.evaluate(() => [window.session.state.phase, window.meta.save.stagesWon.at(-1)])).toEqual(['won', stage]);
  expect(errors).toEqual([]);
});

test('once opened it plays without a connection', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Playwright cannot cut the connection for a WebKit service worker.');
  await open(page);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  await expect.poll(async () => (await state(page)).enemies, { timeout: 8000 }).toBeGreaterThan(0);
});

test('says so when the browser refuses to store progress', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('refused'); }; });
  await open(page);
  await page.evaluate(() => window.meta.act({ kind: 'seen', id: 'x' }));
  await expect(page.locator('#notice')).toContainText('not saving');
});

test('a robot that fails to load leaves the player in the menu, and settings made there count', async ({ page }) => {
  await open(page);
  await winStages(page, 2);
  await page.evaluate(() => {
    window.session.actions.setPaused(true);
    window.menu.showHome();
    window.meta.act({ kind: 'pick-path', path: 'laser' });
    window.meta.act({ kind: 'settings', settings: { speed: 4, autoAim: true } });
    const real = Image.prototype.decode;
    Image.prototype.decode = () => Promise.reject(new Error('broken'));
    window.addEventListener('mend', () => { Image.prototype.decode = real; });
  });
  await press(page, 'Play');
  await expect(page.locator('#notice')).toContainText('could not be loaded');
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('mend')));
  await press(page, 'Play');
  await expect(page.locator('#notice')).toHaveCount(0, { timeout: 10_000 });
  await expect(page.getByRole('button', { name: 'Speed x4' })).toBeVisible();
  expect(await page.evaluate(() => window.session.replay().commands.slice(0, 2).map((c) => c.kind))).toEqual(['speed', 'auto-aim']);
});

/** Moves the player to another point in the campaign, then shows home. */
const own = async (page: Page, change: Partial<Save>) => {
  const save = await page.evaluate(() => window.meta.save);
  expect(await page.evaluate((text) => {
    window.session.actions.setPaused(true);
    const done = window.meta.importText(text);
    window.menu.showHome();
    return done;
  }, toText({ ...save, ...change }))).toBe(true);
};
const twice = async (page: Page, name: RegExp) => {
  const box = (await page.getByRole('button', { name }).first().boundingBox())!, at = [box.x + box.width / 2, box.y + box.height / 2] as const;
  await page.touchscreen.tap(...at);
  await page.touchscreen.tap(...at);
};
const lost = (page: Page) => page.evaluate(() => {
  const config = window.meta.runConfig({ stage: 1, endless: false, seed: 5 });
  const result: RunResult = { won: false, wavesCleared: 3, ticks: 5000, level: 3, kills: 60, hp: 0, maxHp: 85, bombs: { popped: 0, landed: 0 }, perfects: 0, powerDamage: 0, damageByWeapon: {}, damageByTurret: {}, fusions: [], cards: [], elites: 0, bosses: [], blocked: 0, coins: 0, config };
  window.session.actions.setPaused(true);
  window.menu.showResult(result, window.meta.finish(result));
});

test('a path chosen in a hurry leaves a menu that still works', async ({ page }, info) => {
  const errors = await open(page);
  await own(page, { rusty: 4, runs: 3, coins: 5000 });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    // As fast as nobody can tap: level 5, the chooser and the answer before the hop is over.
    const hit = (name: string) => { const el = [...document.querySelectorAll<HTMLElement & { onPress?: () => void }>('.pm-ui .pw-btn')].find((b) => b.textContent!.includes(name) && b.offsetParent); if (!el?.onPress) throw new Error(name); el.onPress(); };
    hit('Upgrades'); hit('Path'); hit('NextA coat of paint'); hit('Choose a path'); hit('Missile'); hit('Rebuild Rusty');
  });
  await page.waitForTimeout(3600);
  await expect(page.locator('.pm-choice-page')).toBeHidden();
  await press(page, /^Hello/);
  await page.waitForTimeout(400);
  await press(page, /^Upgrades/);
  await expect(page.locator('.pm-frame')).toHaveAttribute('data-place', 'paths');
  await page.screenshot(shot(info, 'after-path'));
  expect(errors).toEqual([]);
});

test('home shows one upgrade, one place and Play, and never scrolls', async ({ page }) => {
  await open(page);
  await own(page, { runs: 4, rusty: 3, coins: 60 });
  await page.waitForTimeout(500);
  const names = () => page.locator('.pm-frame .pw-btn:visible').evaluateAll((all) => all.map((b) => (b.getAttribute('aria-label') ?? b.textContent ?? '').split(/[.,]/)[0]!));
  const seen = await names();
  expect(seen).toHaveLength(8);
  expect(seen).toEqual(expect.arrayContaining(['Settings', 'Stage 1', 'Play', 'Upgrades', 'Home', 'Rewards']));
  for (const [width, height, textSize] of [[375, 548, 'normal'], [390, 664, 'large'], [320, 568, 'large']] as const) {
    await page.setViewportSize({ width, height });
    await page.evaluate((size) => { window.meta.act({ kind: 'settings', settings: { textSize: size } }); window.menu.showHome(); }, textSize);
    // The page slides in when it opens, and counts as taller until it has landed.
    await page.evaluate(() => Promise.all([...document.querySelectorAll('.pm-frame > .pm-scroll > *')].flatMap((el) => el.getAnimations()).map((a) => a.finished)));
    expect(await page.locator('.pm-frame > .pm-scroll').evaluate((el) => el.scrollHeight - el.clientHeight), `${width}x${height} ${textSize}`).toBeLessThanOrEqual(1);
  }
});

test('a double tap buys or merges once', async ({ page }) => {
  await open(page);
  await own(page, { runs: 3, coins: 500, gear: { 'thumper:1': 3, 'thumper:2': 2 } });
  await lost(page);
  await page.waitForTimeout(3500);
  const levels = () => page.evaluate(() => { const s = window.meta.save; return s.rusty + Object.values(s.parts).reduce((n, p) => n + p.level, 0) + Object.values(s.weapons).reduce((n, w) => n + w.level, 0); });
  const before = await levels();
  await twice(page, / coins$/);
  expect(await levels()).toBe(before + 1);
});

test('results open only the crates of this run, and one at a time is fine', async ({ page }, info) => {
  const errors = await open(page);
  await own(page, { runs: 1, crates: { salvage: 2, prime: 1 } });
  await lost(page);
  await page.waitForTimeout(3500);
  const crates = () => page.evaluate(() => ({ ...window.meta.save.crates })), had = await crates();
  expect(had.salvage).toBeGreaterThan(2);
  const opening = page.locator('.pm-opening'), tap = (name: string) => opening.getByRole('button', { name, exact: true }).tap();
  await page.locator('.pm-found-list').getByRole('button', { name: 'Open' }).tap();
  await page.waitForTimeout(500);
  await page.screenshot(shot(info, 'crate'));
  await tap('Open');
  expect(await opening.locator('.pm-foot-row').evaluate((el: HTMLElement) => el.inert)).toBe(true);
  await page.waitForTimeout(2600);
  await page.screenshot(shot(info, 'loot'));
  await tap('Done');
  await expect(page.locator('.pm-found-list .crates')).toHaveCount(0);
  expect(await crates()).toEqual({ ...had, salvage: 2 });
  await page.waitForTimeout(500);
  await press(page, 'Home');
  await page.waitForTimeout(500);
  await press(page, /^Rewards/);
  await page.waitForTimeout(500);
  await page.locator('.pm-crate').first().getByRole('button', { name: 'Open' }).tap();
  await page.waitForTimeout(500);
  await tap('Open');
  await page.waitForTimeout(2600);
  await tap('Done');
  expect((await crates()).salvage).toBe(1);
  expect(errors).toEqual([]);
});

test('the three paths fit, also with large text on a short phone', async ({ page }, info) => {
  await open(page);
  await own(page, { rusty: 5, runs: 3, coins: 200 });
  await page.waitForTimeout(500);
  await press(page, /Choose a path/);
  await page.waitForTimeout(400);
  await page.screenshot(shot(info, 'choice'));
  await page.evaluate(() => { window.meta.act({ kind: 'settings', settings: { textSize: 'large' } }); window.menu.showHome(); });
  await page.setViewportSize({ width: 375, height: 640 });
  await page.waitForTimeout(500);
  await press(page, /Choose a path/);
  await page.waitForTimeout(400);
  await page.screenshot(shot(info, 'choice-large'));
  expect(await page.locator('.pm-path-card').evaluateAll((cards) => cards.map((c) => c.scrollHeight - c.clientHeight <= 1))).toEqual([true, true, true]);
});

test('a run left in the middle goes on after the page was closed', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./?test&keep&seed=11');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  await expect.poll(async () => (await state(page)).tick, { timeout: 20_000 }).toBeGreaterThan(200);
  await page.evaluate(() => window.session.actions.setPaused(true));
  const left = await state(page);
  await page.goto('./?keep');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  await page.waitForTimeout(500);
  await page.screenshot(shot(info, 'continue'));
  await press(page, /^Continue/);
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('.pw-menu')).toContainText(`Wave ${left.wave}`);
  await page.screenshot(shot(info, 'continued'));
  expect(errors).toEqual([]);
});
