// Draws the home screen icons from the painting of Rusty into public/. Run with: npm run icons
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const rusty = `data:image/svg+xml;base64,${readFileSync('docs/design/style-d/3-iron.svg').toString('base64')}`;
const rays = Array.from({ length: 12 }, (_, i) => `<path d="M50 56 L${i * 16 - 46} -40 h8Z" fill="#ffd884" opacity=".28"/>`).join('');
const browser = await chromium.launch();
const page = await browser.newPage();
for (const size of [180, 192, 512]) {
  await page.setViewportSize({ width: size, height: size });
  // Everything that matters stays inside the middle 80%, which Android may crop to a circle.
  await page.setContent(`<body style="margin:0;width:100vw;height:100vh;overflow:hidden;position:relative;background:linear-gradient(#2a2058,#b4465a 52%,#ff9a4a 78%,#ffc76a)">
<svg viewBox="0 0 100 100" style="position:absolute;inset:0"><circle cx="50" cy="52" r="33" fill="#ffd98a"/>${rays}</svg>
<img src="${rusty}" style="position:absolute;width:225%;left:-51%;top:-8%"></body>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `public/icon-${size}.png` });
}
await browser.close();
