// Draws character sheets into shots/.
//   node tools/sheet.mjs                                every robot at every tier: colour, silhouette, and 140 px tall
//   node tools/sheet.mjs docs/art/robots.png            the same, written there
//   node tools/sheet.mjs src/art/robots/<file>.ts       one robot, large
//   node tools/sheet.mjs src/art/robots/<file>.ts joints   the same, new and as the final machine, with its joints turned as far as the game turns them
// It also reports broken art and anything cut off by the edge of the canvas.
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { tsImport } from 'tsx/esm/api';

const [arg = '', mode = ''] = process.argv.slice(2);
const load = async (p) => {
  const m = await tsImport(pathToFileURL(resolve(p)).href, import.meta.url);
  return m.default?.default ? m.default : m;
};
const one = arg.endsWith('.ts');
const arts = one ? (arg.includes('rusty') ? [0, 1, 2] : [0, 1, 2, 3, 4]).map(((draw) => (t) => draw(t))((await load(arg)).default)) : (await load('src/art/registry.ts')).robotArt;
const { toSvg, sortedParts } = await load('src/art/svg.ts');
const { validateArt } = await load('src/art/validate.ts');
for (const art of arts) {
  const problems = validateArt(art), bytes = art.parts.reduce((sum, p) => sum + p.svg.length, 0);
  console.log(`${art.id}: ${problems.length ? problems.join('; ') : 'valid'}, ${bytes} bytes`);
}

const NIGHT = '#07161a', PAPER = '#dfe9e6';
const cell = (svg, bg, h) => `<div style="background:${bg};padding:${h > 200 ? 12 : 8}px">${svg.replace(/width="\d+" height="\d+"/, `height="${h}" style="display:block"`)}</div>`;
const row = (cells) => `<div style="display:flex">${cells.join('')}</div>`;
// The game never clips a turned part, so the poses have a margin.
// The largest turns in src/render/game/robot.ts: aim, launch kick, cheer.
const pose = (art, turns) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-45 -45 290 330" width="290" height="330">${sortedParts(art).map((p) => {
  const arm = art.parts.find((q) => q.name === 'armFront').pivot, turn = turns[p.name] ?? 0;
  const carried = p.name === 'prop' || p.name === 'glow' ? `rotate(${turns.armFront ?? 0} ${arm.x} ${arm.y}) ` : '';
  return `<g transform="${carried}rotate(${turn} ${p.pivot.x} ${p.pivot.y})"${p.blend ? ' style="mix-blend-mode:screen"' : ''}>${p.svg}</g>`;
}).join('')}</svg>`;
const POSES = [
  { head: -14, armFront: -6, prop: -7, glow: -7, back: -6 },
  { head: 14, armFront: 6, prop: 7, glow: 7, armBack: -12 },
  { armBack: 112, armFront: -6, prop: 5, glow: 5 },
];

let html;
if (mode === 'joints') html = [0, arts.length - 1].map((t) => row(POSES.map((p) => cell(pose(arts[t], p), NIGHT, 400)))).join('');
else if (one) html = row(arts.map((a) => cell(toSvg(a), NIGHT, 560))) + row(arts.map((a) => cell(toSvg(a, { silhouette: true }), PAPER, 300)).concat(arts.map((a) => cell(toSvg(a), NIGHT, 140))));
else {
  const rows = [];
  for (const looks of Object.values(Object.groupBy(arts, (a) => a.name))) {
    const small = (o, bg) => row(looks.map((a) => cell(toSvg(a, o), bg, 140)));
    rows.push(row([...looks.map((a) => cell(toSvg(a), NIGHT, 240)), `<div>${small({ silhouette: true }, PAPER)}${small({}, NIGHT)}</div>`]));
  }
  html = rows.join('');
}

const out = one ? `shots/${arts[0].id}${mode ? `-${mode}` : ''}.png` : arg || 'shots/robots.png';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
await page.setContent(`<body style="margin:0;display:inline-block;background:${NIGHT}">${html}</body>`);
mkdirSync(dirname(out), { recursive: true });
await page.locator('body').screenshot({ path: out });

const outside = await page.evaluate(async (list) => {
  const found = [];
  for (const [name, inner] of list) {
    const img = new Image();
    img.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 280 320" width="280" height="320">${inner}</svg>`)}`;
    await img.decode();
    const c = document.createElement('canvas'); c.width = 280; c.height = 320;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, 280, 320).data;
    let count = 0;
    for (let y = 0; y < 320; y++) for (let x = 0; x < 280; x++) if ((x < 40 || x >= 240 || y < 40 || y >= 280) && d[(y * 280 + x) * 4 + 3] > 8) count++;
    if (count) found.push(`${name}: ${count} pixels`);
  }
  return found;
}, arts.flatMap((a) => a.parts.map((p) => [`${a.id} ${p.name}`, p.svg])));
await browser.close();
console.log(outside.length ? `CUT OFF: ${outside.join(', ')}` : 'nothing cut off');
console.log(out);
