import { expect, test } from '@playwright/test';
import { lost, open, own, settled, tap } from './help';

for (const [width, height] of [[390, 664], [320, 568]] as const) for (const textSize of ['normal', 'large'] as const) {
  test(`No label is covered at ${width} px with ${textSize} text`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors = await open(page);
    await page.evaluate((size) => window.meta.act({ kind: 'settings', settings: { textSize: size } }), textSize);
    await own(page, { runs: 5 });
    await settled(page);
    await tap(page, 'settings');
    const cut = (selector: string) => page.locator(selector).evaluateAll(all => all
      .filter(el => (el as HTMLElement).offsetParent && el.scrollWidth > el.clientWidth + 1).map(el => el.textContent));
    expect(await cut('.pm-setting-words, .pm-mode')).toEqual([]);
    await lost(page);
    await page.waitForTimeout(3500);
    expect(await cut('.pm-fell, .pm-fell > span, .pm-goal, .pm-found-why')).toEqual([]);
    expect(errors).toEqual([]);
  });
}
