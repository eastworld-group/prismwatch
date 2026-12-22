// Renders one character file to shots/<id>.png: large colour, large silhouette, and both at 64 px.
// Usage: node tools/sheet.mjs src/art/keepers/<file>.ts
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { tsImport } from 'tsx/esm/api';

const file = process.argv[2];
if (!file) throw new Error('Pass the path of a character file.');
const load = (p) => tsImport(pathToFileURL(resolve(p)).href, import.meta.url);
const pick = (m) => m.default?.default ?? m.default;
const art = pick(await load(file));
const { toSvg } = await load('src/art/svg.ts');
const { validateArt } = await load('src/art/validate.ts');
const problems = validateArt(art);
console.log(problems.length ? `PROBLEMS:\n- ${problems.join('\n- ')}` : 'valid');

const color = toSvg(art), sil = toSvg(art, { silhouette: true });
const cell = (svg, bg, h) => `<div style="background:${bg};padding:16px;display:flex;align-items:center"><div style="height:${h}px">${svg.replace(/width="\d+" height="\d+"/, `height="${h}"`)}</div></div>`;
const html = `<body style="margin:0;display:inline-flex;background:#07161a">${cell(color, '#07161a', 480)}${cell(sil, '#dfe9e6', 480)}<div>${cell(color, '#07161a', 64)}${cell(sil, '#dfe9e6', 64)}</div></body>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 520 } });
await page.setContent(html);
mkdirSync('shots', { recursive: true });
await page.screenshot({ path: `shots/${art.id}.png` });
await browser.close();
console.log(`shots/${art.id}.png`);
