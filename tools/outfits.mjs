// Draws Rusty in his items, to see a change to src/art.
//   node tools/outfits.mjs --check-finals   (check texture bounds and compare black silhouettes)
//   node tools/outfits.mjs shots/outfits.png 300 3 000000 r1r1r1r1r1r1 r5j5n5h5i5b5:right hero:rook:3 item:rook-gun:5
//   node tools/outfits.mjs shots/helpers.png 220 3 helper:hive:3 helper:hive:3:happy helper:hive:3:sil
// An outfit is six items in the order gun, pack, armour, core, helmet, glove: the first letter of the set (rook, juno, nix, hive, isla, bram) and the tier, or 0 for nothing. `r3` alone is a full set.
// Add @1 through @7 for the form (r3@4) and his road (r7@7.rook.laser.0), then :sil, :left or :right for a silhouette or a pose. The backpack brings its weapon, and a weapon from tier 5 its third.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { tsImport } from 'tsx/esm/api';
const load = async (p) => { const m = await tsImport(pathToFileURL(resolve(p)).href, import.meta.url); return m.default?.default ? m.default : m; };
const { getOutfitArt, getHeroArt, getItemArt } = await load('src/art/registry.ts');
const { getHelperArt } = await load('src/art/steam/helpers.ts');
const { SET_DEFS, WAY_DEFS } = await load('src/data/items.ts');
const { toSvg, sortedParts, wrapSvg } = await load('src/art/svg.ts');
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
  const [, form = '1', road = ''] = text.match(/@([1-7])(?:\.(.*))?$/) ?? [], [own, beside, end] = road.split('.');
  const robot = own || items.gun?.set || null;
  const pack = items.pack && set((robot ?? items.pack.set)[0]).weapons[1];
  const gun = items.gun?.tier >= 5 && set(robot[0]).weapons;
  const third = gun ? gun[pack === gun[2] ? 3 : 2] : null;
  const side = beside ? WAY_DEFS.find(d => d.id === beside).side.weapon : null;
  return { form: Number(form), robot, side: beside || null, build: end ? Number(end) : null,
    items, weapons: [pack, third, side], partner: null };
}
// Test each texture separately, with space to see any pixels that would be lost.
if (out === '--check-finals') {
  const finals = SET_DEFS.flatMap(({ id }) => WAY_DEFS.filter(w => !w.sets.includes(id)).flatMap(side =>
    [0, 1].map(build => {
      const spec = `${id[0]}7@7.${id}.${side.id}.${build}`;
      const art = getOutfitArt(outfit(spec));
      return { spec, parts: art.parts.map(p => ({ name: p.name, svg: wrapSvg(p.svg, 40), bleed: p.bleed ?? 0 })) };
    })));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.evaluate(async list => {
      const canvas = document.createElement('canvas');
      const w = canvas.width = 280, h = canvas.height = 320;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      let previous;
      for (const [i, { spec, parts }] of list.entries()) {
        const mask = new Uint8Array(w * h);
        for (const { name, svg, bleed } of parts) {
          const img = new Image();
          img.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
          await img.decode();
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0);
          const { data } = ctx.getImageData(0, 0, w, h);
          const margin = 40 - bleed;
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const j = y * w + x, alpha = data[j * 4 + 3];
            if (alpha > 8 && (x < margin || x >= w - margin || y < margin || y >= h - margin)) {
              throw new Error(`${spec} clips ${name} at ${x - 40},${y - 40}`);
            }
            if (name !== 'glow' && alpha > 127) mask[j] = 1;
          }
        }
        if (i % 2 && mask.every((v, j) => v === previous[j])) throw new Error(`${spec} repeats the first silhouette`);
        previous = mask;
      }
    }, finals);
  } finally {
    await browser.close();
  }
  console.log(`Checked ${finals.length} final forms`);
  process.exit(0);
}
function helper(set, rank, mode) {
  const art = getHelperArt(set, rank);
  if (!mode || mode === 'sil') return art;
  if (!Object.hasOwn(art.faces, mode)) throw new Error(`Unknown helper mood: ${mode}`);
  return { ...art, parts: art.parts.map(p => p.name === 'head' ? { ...p, svg: art.faces[mode] } : p) };
}
const cells = specs.map((s, i) => {
  const [what, a, b, mode] = s.split(':');
  if (what === 'item') return `<div style="padding:6px;color:#9bb;font:12px sans-serif"><svg viewBox="0 0 100 100" height="${h * 0.6}">${getItemArt(`${a}:${b}`, `i${i}`)}</svg></div>`;
  const art = what === 'helper' ? helper(a, +b, mode) : what === 'hero' ? getHeroArt(a, +b) : getOutfitArt(outfit(what));
  const silhouette = (what === 'helper' ? mode : a) === 'sil';
  const svg = a === 'left' ? pose(art, L) : a === 'right' ? pose(art, R) : toSvg(art, { silhouette });
  return `<div style="background:${silhouette ? '#dfe9e6' : '#07161a'};padding:6px">${svg.replace(/width="\d+" height="\d+"/, `height="${h}" style="display:block"`)}</div>`;
});
const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 2400, height: 800 } });
await page.setContent(`<body style="margin:0;display:inline-grid;grid-template-columns:repeat(${cols},max-content);background:#07161a">${cells.join('')}</body>`);
await page.locator('body').screenshot({ path: out }); await b.close(); console.log(out);
