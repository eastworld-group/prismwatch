// Cross-review helper: finds art cut off by the canvas and shows joints turned 15 degrees each way.
// Usage: node tools/joints.mjs src/art/robots/<file>.ts   (writes shots/<id>-joints.png)
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { tsImport } from 'tsx/esm/api';

const m = await tsImport(pathToFileURL(resolve(process.argv[2])).href, import.meta.url);
const art = m.default?.default ?? m.default;
const parts = [...art.parts].sort((a, b) => a.z - b.z);
const arm = parts.find((p) => p.name === 'armFront').pivot;
const pose = (deg) => parts.map((p) => {
  if (p.name === 'body') return `<g>${p.svg}</g>`;
  // The prop and its light are carried by the front arm, as in swingArm().
  const at = p.name === 'prop' || p.name === 'glow' ? arm : p.pivot;
  return `<g transform="rotate(${p.name === 'head' ? -deg : deg} ${at.x} ${at.y})">${p.svg}</g>`;
}).join('');
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 280 320" width="420" height="480">${inner}</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1260, height: 480 } });
await page.setContent(`<body style="margin:0;display:flex;background:#c03a8a">${[-15, 0, 15].map((d) => svg(pose(d))).join('')}</body>`);
mkdirSync('shots', { recursive: true });
await page.screenshot({ path: `shots/${art.id}-joints.png` });
const outside = await page.evaluate(async (list) => {
  const found = [];
  for (const [name, inner] of list) {
    const img = new Image();
    img.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 280 320" width="280" height="320">${inner}</svg>`)}`;
    await img.decode();
    const c = document.createElement('canvas'); c.width = 280; c.height = 320;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, 280, 320).data;
    let n = 0;
    for (let y = 0; y < 320; y++) for (let x = 0; x < 280; x++) if ((x < 40 || x >= 240 || y < 40 || y >= 280) && d[(y * 280 + x) * 4 + 3] > 8) n++;
    if (n) found.push(`${name}: ${n} pixels`);
  }
  return found;
}, parts.map((p) => [p.name, p.svg]));
await browser.close();
console.log(outside.length ? `CUT OFF: ${outside.join(', ')}` : 'nothing cut off');
