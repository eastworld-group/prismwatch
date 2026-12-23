// Draws robots in their gear, to see a change to src/art/gear.ts.
//   node tools/outfits.mjs shots/outfits.png 300 3 rusty:1:000000 rusty:5:333333 rook:20:555555:right
// Each robot is id:level:gear, gear being the six tiers (0 is bare) in the order below. Add :sil, :left or :right for a silhouette or a pose, and then :01 for the options taken for the gun and the purpose (0 or 1 each).
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { tsImport } from 'tsx/esm/api';
const load = async (p) => { const m = await tsImport(pathToFileURL(resolve(p)).href, import.meta.url); return m.default?.default ? m.default : m; };
const { getOutfitArt, builtOutfit } = await load('src/art/registry.ts');
const { toSvg, sortedParts } = await load('src/art/svg.ts');
const SLOTS = ['barrel', 'loader', 'plating', 'generator', 'optics', 'toolkit'];
const [out, h, cols, ...specs] = process.argv.slice(2);
const pose = (art, t) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-45 -45 290 330" width="290" height="330">${sortedParts(art).map((p) => {
  const arm = art.parts.find((q) => q.name === 'armFront').pivot;
  const carried = p.name === 'prop' || p.name === 'glow' ? `rotate(${t.armFront} ${arm.x} ${arm.y}) ` : '';
  return `<g transform="${carried}rotate(${t[p.name] ?? 0} ${p.pivot.x} ${p.pivot.y})"${p.blend ? ' style="mix-blend-mode:screen"' : ''}>${p.svg}</g>`;
}).join('')}</svg>`;
const L = { head: -14, armFront: -6, prop: -7, glow: -7, back: -6 }, R = { head: 14, armFront: 6, prop: 7, glow: 7, armBack: 112, back: 0 };
const cells = specs.map((s) => {
  const [robot, level, gear, mode, forks = ''] = s.split(':');
  const art = getOutfitArt(builtOutfit(robot, +level, [forks[0] ?? 0, forks[1] ?? 0].map(Number), Object.fromEntries(SLOTS.map((k, i) => [k, +gear[i]]))));
  const svg = mode === 'left' ? pose(art, L) : mode === 'right' ? pose(art, R) : toSvg(art, { silhouette: mode === 'sil' });
  return `<div style="background:${mode === 'sil' ? '#dfe9e6' : '#07161a'};padding:6px">${svg.replace(/width="\d+" height="\d+"/, `height="${h}" style="display:block"`)}</div>`;
});
const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 2400, height: 800 } });
await page.setContent(`<body style="margin:0;display:inline-grid;grid-template-columns:repeat(${cols},max-content);background:#07161a">${cells.join('')}</body>`);
await page.locator('body').screenshot({ path: out }); await b.close(); console.log(out);
