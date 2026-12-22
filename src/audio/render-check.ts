// With npm run dev running, use node --import tsx src/audio/render-check.ts
import { chromium } from '@playwright/test';

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('pageerror', console.error);
  await page.goto(process.argv[2] ?? 'http://localhost:5178/prismwatch/dev-audio.html');
  const rows = await page.evaluate<{name: string; pass: boolean}[]>('window.renderCheck()');
  console.table(rows);
  if (!rows.length || rows.some(r => !r.pass)) throw Error('Audio render failed');
} finally {
  await browser.close();
}
