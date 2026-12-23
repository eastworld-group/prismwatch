import { expect, test } from '@playwright/test';
import type { Menu, Meta, RobotId } from '../../src/contracts';

const PATH = { rusty: null, rook: 'missile', juno: 'laser', bram: 'blade', hive: 'missile', isla: 'laser', nix: 'blade' } as const satisfies Record<RobotId, string | null>;
const SLOTS = { barrel: 'thumper', loader: 'belt-feed', plating: 'bank-door', generator: 'boiler', optics: 'opera-glasses', toolkit: 'weld-kit' } as const;

/** Every robot must fit on the home screen, bare at first and in full gear at the end. */
test('all robots fit on the home screen', async ({ page }, info) => {
  await page.goto('./?test&seed=11');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  for (const level of [6, 20]) for (const robot of Object.keys(PATH) as RobotId[]) {
    await page.evaluate(([id, l, path, slots]) => {
      const { meta, menu, session } = window as unknown as { meta: Meta; menu: Menu; session: { actions: { setPaused(on: boolean): void } } };
      session.actions.setPaused(true);
      const parts = Object.fromEntries(Object.entries(slots).map(([slot, family]) => [slot, { level: l, gear: l > 6 ? `${family}:5` : null }]));
      const second = ['hive', 'isla', 'bram'].includes(id);
      Object.assign(meta.save, { path, rusty: 5, paths: path ? { [path]: second ? Math.max(11, l) : l } : {}, forks: path && second ? { [path]: [1, 0, 0] } : {}, parts });
      // Any change makes the rules read the save again.
      meta.act({ kind: 'seen', id: `shown-${id}-${l}` });
      menu.showHome();
    }, [robot, level, PATH[robot], SLOTS] as const);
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
