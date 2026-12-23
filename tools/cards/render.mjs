// Renders the pictures on the cards: src/ui/game/pictures.ts draws them flat, page.js gives them depth, material and light.
//   node tools/cards/render.mjs            every picture, into src/ui/game/renders/
//   node tools/cards/render.mjs burn ice   only pictures whose name holds one of these words, and a sheet in shots/cards.png
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { tsImport } from 'tsx/esm/api';

const load = async (p) => { const m = await tsImport(pathToFileURL(resolve(p)).href, import.meta.url); return m.default?.default ? m.default : m; };
const { CARDS, PLANS } = await load('src/data/index.ts'), { cardPicture, renderName } = await load('src/ui/game/pictures.ts');
const OUT = 'src/ui/game/renders', want = process.argv.slice(2), size = { width: 336, height: 504, quality: 0.82 };

// The render has room for more detail than the flat picture: eyes, bolts and jaws for machines, fins and bands for shots.
const path = (cls, d) => `<path class="${cls}" d="${d}"/>`;
const DETAIL = [
  [/<path class="(\w)" d="M-6-9H6L10-3V5L5 9H-5L-10 5V-3Z"\/><path class="k" d="M-6-2H-1.500V2H-6ZM1.500-2H6V2H1.500Z"\/>/g, (_, c) =>
    path('m', 'M-12-3H12V3H-12Z') + path('o', 'M-1-13H1V-8H-1Z') + path(c, 'M-6-9H6L10-3V5L5 9H-5L-10 5V-3Z') + path('k', 'M-8-3.500H8L7 1.800H-7Z') + path('r', 'M-6-2.600H-2V.6H-5.400ZM2-2.600H6L5.400 .6H2Z') + path('k', 'M-4 4.200H-2.600V7H-4ZM-1.700 4.200H-.3V7H-1.700ZM.6 4.200H2V7H.6ZM2.900 4.200H4.300V7H2.900Z')],
  [/<path class="(\w)" d="M0-9 4-2V8H-4V-2Z"\/>/g, (_, c) =>
    path('h', 'M-2.400 8H2.400L0 15Z') + path('m', 'M-4 2-7.500 7V10L-3 8H3L7.500 10V7L4 2Z') + path(c, 'M-3.800-3H3.800V8H-3.800Z') + path('o', 'M0-10.500C2.400-8 3.800-6 3.800-3H-3.800C-3.800-6-2.400-8 0-10.500Z') + path('k', 'M-3.800 0H3.800V1.600H-3.800Z')],
  [/<path class="k" d="M12 51h4v4h-4ZM28 52h8v8h-8ZM48 51h4v4h-4Z"\/>/g, () => path('k', 'M28 52h8v8h-8Z') + path('h', 'M11 50h3v3h-3ZM16 50h3v3h-3ZM45 50h3v3h-3ZM50 50h3v3h-3ZM30 43h4v3h-4Z')],
];
// The heart of a flame or a blast is light, not a thing.
DETAIL.push([/<path class="w" (?=d="M0(?:-13C|-14 3))/g, () => '<path class="h" ']);
// The bars around a fusion only make sense in a small icon.
DETAIL.push([/<path class="sl" stroke-width="2.4" d="M8 4H24M8 29.500H24"\/>/g, () => '']);
const rich = (svg) => DETAIL.reduce((s, [from, to]) => s.replace(from, to), svg);

const jobs = new Map();
for (const card of CARDS) {
  const name = renderName(card);
  if (!name || jobs.has(name)) continue;
  const family = card.effect.kind === 'plan' ? PLANS.find((p) => p.id === card.effect.plan).family
    : card.effect.kind === 'road' ? card.rarity === 'epic' ? 'fire' : 'city' : card.family;
  jobs.set(name, { svg: rich(cardPicture(card)), family });
}
const list = [...jobs].filter(([name]) => !want.length || want.some((w) => name.includes(w)));

const browser = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const made = [];
// Three pages share the work.
await Promise.all([0, 1, 2].map(async (n) => {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(e.message));
  await page.addScriptTag({ path: 'tools/cards/page.js' });
  for (const [i, [name, job]] of list.entries()) if (i % 3 === n) made.push([name, Buffer.from(await page.evaluate((j) => window.renderCard(j), { ...job, ...size, seed: 1 + ([...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7) / 97) }), 'base64')]);
}));
made.sort(([a], [b]) => (a < b ? -1 : 1));
if (want.length) {
  mkdirSync('shots', { recursive: true });
  const page = await browser.newPage({ viewport: { width: Math.min(8, made.length) * 226, height: Math.ceil(made.length / 8) * 340 } });
  await page.setContent(`<body style="margin:0;background:#07161a;display:flex;flex-wrap:wrap;gap:2px">${made.map(([, b]) => `<img width="224" src="data:image/webp;base64,${b.toString('base64')}">`).join('')}`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'shots/cards.png' });
} else {
  mkdirSync(OUT, { recursive: true });
  for (const file of readdirSync(OUT)) if (!jobs.has(file.replace('.webp', ''))) rmSync(`${OUT}/${file}`);
  for (const [name, bytes] of made) writeFileSync(`${OUT}/${name}.webp`, bytes);
}
await browser.close();
console.log(`${made.length} pictures, ${Math.round(made.reduce((n, [, b]) => n + b.length, 0) / 1024)} KB`);
