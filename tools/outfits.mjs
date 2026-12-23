// Draws Rusty in his items, to see a change to src/art.
//   node tools/outfits.mjs shots/outfits.png 300 3 000000 r1r1r1r1r1r1 r5j5n5h5i5b5:right hero:rook:3 item:rook-gun:5
// An outfit is six items in the order gun, pack, armour, core, helmet, glove: the first letter of the set (rook, juno, nix, hive, isla, bram) and the tier, or 0 for nothing. `r3` alone is a full set.
// Add @1 through @7 for the form (r3@4) and his road (r7@7.rook.laser.0), then :sil, :left or :right for a silhouette or a pose. The backpack brings its weapon, and a weapon from tier 5 its third.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { tsImport } from 'tsx/esm/api';
const load = async (p) => { const m = await tsImport(pathToFileURL(resolve(p)).href, import.meta.url); return m.default?.default ? m.default : m; };
const { getOutfitArt, getHeroArt, getItemArt } = await load('src/art/registry.ts');
const { SET_DEFS, WAY_DEFS } = await load('src/data/items.ts');
const { toSvg, sortedParts } = await load('src/art/svg.ts');
const SLOTS = ['gun', 'pack', 'armour', 'core', 'helmet', 'glove'];
const [out, h, cols, ...specs] = process.argv.slice(2);
const pose = (art, t) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-45 -45 290 330" width="290" height="330">${sortedParts(art).map((p) => {
  const arm = art.parts.find((q) => q.name === 'armFront').pivot;
  const carried = p.name === 'prop' || p.name === 'glow' ? `rotate(${t.armFront} ${arm.x} ${arm.y}) ` : '';
  return `<g transform="${carried}rotate(${t[p.name] ?? 0} ${p.pivot.x} ${p.pivot.y})"${p.blend ? ' style="mix-blend-mode:screen"' : ''}>${p.svg}</g>`;
}).join('')}</svg>`;
const L = { head: -14, armFront: -6, prop: -7, glow: -7, back: -6 }, R = { head: 14, armFront: 6, prop: 7, glow: 7, armBack: 112, back: 0 };
const set = (letter) => SET_DEFS.find((s) => s.id[0] === letter);
function outfit(text) {
  let list = text.split('@')[0].match(/[rjnhib][1-7]|0/g) ?? [];
  if (list.length === 1 && list[0] !== '0') list = Array(6).fill(list[0]);
  const items = Object.fromEntries(SLOTS.map((slot, i) => [slot, !list[i] || list[i] === '0' ? null : { set: set(list[i][0]).id, tier: +list[i][1] }]));
  const weapons = [items.pack ? set(items.pack.set[0]).weapons[1] : null];
  if (items.gun?.tier >= 5) { const w = set(items.gun.set[0]).weapons; weapons.push(weapons[0] === w[2] ? w[3] : w[2]); }
  const [, form = '1', road = ''] = text.match(/@([1-7])(?:\.(.*))?$/) ?? [], [own, beside, end] = road.split('.');
  if (beside) weapons[2] = WAY_DEFS.find((d) => d.id === beside).side.weapon;
  return { form: Number(form), robot: own || (items.gun?.set ?? null), side: beside || null, build: end ? Number(end) : null, items, weapons: Array.from(weapons, (w) => w ?? null), partner: null };
}
const cells = specs.map((s, i) => {
  const [what, a, b] = s.split(':');
  if (what === 'item') return `<div style="padding:6px;color:#9bb;font:12px sans-serif"><svg viewBox="0 0 100 100" height="${h * 0.6}">${getItemArt(`${a}:${b}`, `i${i}`)}</svg></div>`;
  const art = what === 'hero' ? getHeroArt(a, +b) : getOutfitArt(outfit(what));
  const svg = a === 'left' ? pose(art, L) : a === 'right' ? pose(art, R) : toSvg(art, { silhouette: a === 'sil' });
  return `<div style="background:${a === 'sil' ? '#dfe9e6' : '#07161a'};padding:6px">${svg.replace(/width="\d+" height="\d+"/, `height="${h}" style="display:block"`)}</div>`;
});
const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 2400, height: 800 } });
await page.setContent(`<body style="margin:0;display:inline-grid;grid-template-columns:repeat(${cols},max-content);background:#07161a">${cells.join('')}</body>`);
await page.locator('body').screenshot({ path: out }); await b.close(); console.log(out);
