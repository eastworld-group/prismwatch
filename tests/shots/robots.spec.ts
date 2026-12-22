import { expect, test } from '@playwright/test';
import type { Menu, Meta } from '../../src/contracts';

/** Every robot must fit on the home screen, at its first and last look. */
test('all robots fit on the home screen', async ({ page }, info) => {
  await page.goto('./?test&seed=11');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  for (const level of [1, 10]) for (const robot of ['rook', 'juno', 'bram', 'hive', 'isla', 'nix'] as const) {
    await page.evaluate(([id, l]) => {
      const { meta, menu, session } = window as unknown as { meta: Meta; menu: Menu; session: { actions: { setPaused(on: boolean): void } } };
      session.actions.setPaused(true);
      Object.assign(meta.save, { robot: id, robots: { [id as string]: l } });
      menu.showHome();
    }, [robot, level] as const);
    const room = await page.evaluate(() => {
      const hero = document.querySelector('.pm-hero')!.getBoundingClientRect();
      const parts = [...document.querySelectorAll('.pm-hero .pm-living g[data-part]:not([data-part=glow])')].map((p) => p.getBoundingClientRect());
      return Math.min(...parts.map((b) => b.left - hero.left), ...parts.map((b) => hero.right - b.right), ...parts.map((b) => b.top - hero.top));
    });
    expect.soft(room, `${robot} at level ${level}`).toBeGreaterThanOrEqual(0);
    await page.waitForTimeout(150);
    await page.locator('.pm-hero').screenshot({ path: `shots/${info.project.name}-hero-${robot}-${level}.png` });
  }
});
