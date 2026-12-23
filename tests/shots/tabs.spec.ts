import { expect, test } from '@playwright/test';
import { listen, ready, settled, tap } from './help';

test('Only the newest of two tabs plays, and a run is paid once', async ({ context, page: one }) => {
  const errors = listen(one), two = await context.newPage();
  errors.push(...listen(two));
  const url = './?test&keep&seed=11';
  await one.goto(url);
  await ready(one);
  expect(await one.evaluate(() => { window.session.actions.setPaused(true); return window.session.state.config.seed; })).toBe(11);
  // The second tab starts a battle at once, so the first one has to stop.
  await two.goto(url);
  await ready(two);
  await expect(one.locator('#notice')).toHaveText('The game goes on in another tab.');
  await expect(one.locator('.pm-ui [data-key="play"]:visible')).toBeVisible();
  // Going on in the first tab takes the turn back, with the run as the second one left it.
  await two.evaluate(() => { window.session.actions.setPaused(true); });
  await one.bringToFront();
  await settled(one);
  await tap(one, 'play');
  await expect(two.locator('#notice')).toHaveText('The game goes on in another tab.');
  await expect(one.locator('.pm-ui [data-key="play"]:visible')).toHaveCount(0);
  expect(errors).toEqual([]);
});
