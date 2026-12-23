// Draws the home screen icons from Rusty's own art into public/. Run with: npm run icons
import { chromium } from '@playwright/test';
import { SLOTS } from '../src/contracts';
import { figure } from '../src/art/steam/base';
import { rook } from '../src/art/steam/suits/rook';

const amber = '<radialGradient id="amber"><stop stop-color="#fff68a" stop-opacity=".45"/><stop offset=".53" stop-color="#ffbe28" stop-opacity=".27"/><stop offset="1" stop-color="#ff7400" stop-opacity="0"/></radialGradient>';
const tiers = Object.fromEntries(SLOTS.map((slot) => [slot, 5])) as Parameters<typeof figure>[0]['tiers'];
const art = figure({ suit: rook, tiers, build: 0, flying: true });
const rusty = `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 720" overflow="visible" stroke-linecap="round" stroke-linejoin="round"><defs>${amber}</defs>${art}</svg>`).toString('base64')}`;
const rays = Array.from({ length: 12 }, (_, i) => `<path d="M50 56 L${i * 16 - 46} -40 h8Z" fill="#ffd884" opacity=".28"/>`).join('');
const browser = await chromium.launch();
const page = await browser.newPage();
for (const size of [180, 192, 512]) {
  await page.setViewportSize({ width: size, height: size });
  // Everything that matters stays inside the middle 80%, which Android may crop to a circle.
  await page.setContent(`<body style="margin:0;width:100vw;height:100vh;overflow:hidden;position:relative;background:linear-gradient(#17205a,#7a3a6e 52%,#ff8a4a 82%,#ffc76a)">
<svg viewBox="0 0 100 100" style="position:absolute;inset:0"><circle cx="50" cy="52" r="35" fill="#ffd98a"/>${rays}</svg>
<img src="${rusty}" style="position:absolute;width:190%;left:-54%;top:-6%"></body>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `public/icon-${size}.png` });
}
await browser.close();
