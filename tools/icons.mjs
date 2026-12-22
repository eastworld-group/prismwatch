// Draws the home screen icons from Rook's own art into public/. Run with: npm run icons
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { tsImport } from 'tsx/esm/api';

const load = async (p) => {
  const m = await tsImport(pathToFileURL(resolve(p)).href, import.meta.url);
  return m.default?.default ? m.default : m;
};
const rook = (await load('src/art/robots/rook.ts')).default(2);
const { toSvg } = await load('src/art/svg.ts');
const browser = await chromium.launch();
const page = await browser.newPage();
for (const size of [180, 192, 512]) {
  await page.setViewportSize({ width: size, height: size });
  // Everything that matters stays inside the middle 80%, which Android may crop to a circle.
  const art = toSvg(rook).replace(/width="\d+" height="\d+"/, 'style="position:absolute;width:86%;left:7%;top:13%;filter:drop-shadow(0 0 4vw #2c7d86)"');
  await page.setContent(`<body style="margin:0;width:100vw;height:100vh;overflow:hidden;position:relative;background:radial-gradient(circle at 50% 42%,#1d5a64,#0b2a31 52%,#07161a)">${art}</body>`);
  await page.screenshot({ path: `public/icon-${size}.png` });
}
await browser.close();
