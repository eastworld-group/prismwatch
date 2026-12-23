import { expect, test } from '@playwright/test';
import { at, open, outside, settled, tap } from './help';

test('Your runs shows one early exit and copies only its report, with a selected fallback', async ({ page }) => {
  const errors = await open(page, 'test&keep&seed=11');
  await page.evaluate(() => {
    window.session.actions.leave();
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async (value: string) => { document.body.dataset['copied'] = value; },
    } });
  });
  await settled(page);
  await tap(page, 'settings');
  await tap(page, 'history');
  const sheet = at(page, 'sheet');
  await expect(sheet.getByRole('heading', { name: 'Your runs' })).toBeVisible();
  await expect(sheet).toContainText('0 won out of 1');
  await expect(sheet).toContainText('Stage 1 · 1 try');
  await tap(page, 'copy-report');
  const copied = await page.locator('body').getAttribute('data-copied');
  expect(copied).toContain('1 left early');
  expect(copied).not.toMatch(/seed|timestamp|revision|commands/i);
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); });
  await tap(page, 'copy-report');
  const fallback = sheet.getByLabel('Run report');
  await expect(fallback).toBeVisible();
  await expect(fallback).toHaveValue(copied!);
  expect(await fallback.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(copied);
  expect(await outside(page)).toEqual([]);
  expect(errors).toEqual([]);
});
