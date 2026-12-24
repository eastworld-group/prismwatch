import { picture, sheetFile } from '../../art/pixel/files';
import { SPRITES } from '../../art/pixel/manifest';
import { opal, OPAL_LIGHT, pieces, POSES, REST, trail, type Move, type Piece } from '../../art/pixel/pose';
import type { PixelSprite } from '../../art/pixel/types';
import { h } from '../game/dom';

/** Where his soles are in the box, and how much of it he may fill. */
const FLOOR = 0.95, FILL = 0.93;
/** Room around him for jumps and the scarf, in sprite pixels of the battle. */
const OVER = 16, BESIDE = 8;
/** How long he cheers. After that he stands proudly. */
const CHEER = 3.1;

interface Doll {
  readonly el: HTMLElement; readonly canvas: HTMLCanvasElement; readonly name: string; readonly shimmers: boolean;
  readonly sheets: Map<string, CanvasImageSource>; readonly parts: Piece[];
  since: number; look: PixelSprite | null; size: number; cell: number; x: number; y: number;
}
/** Only those that can be seen: a hidden page and one that was replaced cost nothing. */
const dolls = new Map<Element, Doll>(), all = new WeakMap<Element, Doll>();
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let last = 0, next = 0, watch: ResizeObserver | null = null;

/** Hiding an element, or taking it out of the page, brings its size to nothing, and the browser tells. */
function sized(entries: readonly ResizeObserverEntry[]): void {
  for (const { target } of entries) {
    const d = all.get(target);
    if (!d) continue;
    if (target.isConnected && target.clientWidth && target.clientHeight) { dolls.set(target, d); fit(d); }
    else { dolls.delete(target); if (!target.isConnected) watch?.unobserve(target); }
  }
  if (dolls.size && !next) next = requestAnimationFrame(tick);
  if (!dolls.size && next) { cancelAnimationFrame(next); next = 0; }
}
/** From the moment its pictures are there. */
function wake(d: Doll): void {
  all.set(d.el, d);
  watch ??= new ResizeObserver(sized);
  watch.observe(d.el);
}

function tick(now: number): void {
  next = requestAnimationFrame(tick);
  if (now - last < 1000 / POSES - 4) return;
  last = now;
  const quiet = still();
  for (const d of dolls.values()) {
    if (!d.since) d.since = now;
    if (!quiet) paint(d, (now - d.since) / 1000, false);
  }
}

/** Chooses the finer or the coarser drawing and how many screen pixels one of its pixels gets: always a whole number. */
function fit(d: Doll): void {
  const wide = d.el.clientWidth, tall = d.el.clientHeight, dpr = window.devicePixelRatio || 1;
  if (!wide || !tall) return;
  let best = 0;
  for (const [name, size] of [[`${d.name}@menu`, 2], [d.name, 1]] as const) {
    const look = SPRITES[name];
    if (!look) continue;
    const [, , w, high] = look.box as [number, number, number, number], px = look.pivot[0]!, tail = look.scarf;
    const top = tail ? Math.max(high, high - tail.at[1]!) : high, side = Math.max(px, w - px, tail ? px - tail.at[0]! : 0, tail ? tail.at[0]! + tail.box[2]! - px : 0);
    const cell = Math.min(Math.floor((tall * dpr * FILL) / top), Math.floor((wide * dpr) / 2 / side));
    // The finer one wins as soon as its pixels are at least two screen pixels wide.
    if (cell < 1 || cell * top < best * 1.25) continue;
    d.look = look; d.size = size; d.cell = cell; best = cell * top;
    if (cell > 1) break;
  }
  if (!d.look) return;
  const { canvas, cell } = d, box = d.el.getBoundingClientRect(), { style } = canvas;
  const over = OVER * d.size, beside = BESIDE * d.size;
  canvas.width = Math.ceil((wide * dpr) / cell) + 2 * beside; canvas.height = Math.ceil((tall * dpr) / cell) + over;
  style.width = `${(canvas.width * cell) / dpr}px`; style.height = `${(canvas.height * cell) / dpr}px`;
  // Onto a whole screen pixel, or its rows come out unequal.
  style.left = `${(Math.round(box.left * dpr) - box.left * dpr - beside * cell) / dpr}px`; style.top = `${(Math.round(box.top * dpr) - box.top * dpr - over * cell) / dpr}px`;
  d.x = Math.round((wide * dpr) / cell / 2) + beside; d.y = Math.round((tall * dpr * FLOOR) / cell) + over;
  paint(d, 0, still());
}

const move: Move = { ...REST };
let shown: Doll, pen: CanvasRenderingContext2D;
const dot = (x: number, y: number, w: number, tall: number, tint: number): void => {
  pen.fillStyle = `#${tint.toString(16).padStart(6, '0')}`;
  pen.fillRect(shown.x + Math.round(x), shown.y + Math.round(y), w, tall);
};

function paint(d: Doll, time: number, calm: boolean): void {
  const { look, canvas, el } = d, c = canvas.getContext('2d');
  if (!look || !c) return;
  move.time = time; move.calm = calm;
  move.cheer = el.classList.contains('cheer') && time < CHEER ? 1 : 0; move.slump = el.classList.contains('slump') ? calm ? 1 : Math.min(1, time * 1.6) : 0;
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.imageSmoothingEnabled = false;
  shown = d; pen = c;
  trail(look, move, d.size, dot);
  for (const p of pieces(look, move, d.size, d.parts)) {
    const sheet = d.sheets.get(p.sheet);
    if (sheet) c.drawImage(sheet, p.x, p.y, p.w, p.h, d.x + p.dx, d.y + p.dy, p.w, p.h);
  }
  if (!d.shimmers) return;
  // Only where he already is.
  c.globalCompositeOperation = 'source-atop';
  c.globalAlpha = OPAL_LIGHT;
  opal(0, canvas.height, calm ? 0 : time, d.size, (y, tall, light) => { c.fillStyle = `#${light.toString(16)}`; c.fillRect(0, y, canvas.width, tall); });
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
}

/** Rusty as a sprite of true pixels in a menu. `instead` draws the older picture if this one cannot be loaded. `shimmers`: with the light of opal over him. */
export function pixelRusty(name: string, className: string, instead: () => HTMLElement, shimmers = false): HTMLElement {
  const canvas = h('canvas', ''), el = h('span', `pm-living pm-pixel ${className}`, canvas);
  el.setAttribute('aria-hidden', 'true');
  el.dataset['look'] = name;
  const doll: Doll = { el, canvas, name, shimmers, sheets: new Map(), parts: [], since: 0, look: null, size: 1, cell: 1, x: 0, y: 0 };
  const wanted = new Set([name, `${name}@menu`].flatMap((n) => { const s = SPRITES[n]; return s ? [s.sheet, ...(s.scarf ? [s.scarf.sheet] : [])] : []; }));
  Promise.all([...wanted].map(async (sheet) => { doll.sheets.set(sheet, await picture(sheetFile(sheet)!)); })).then(() => {
    wake(doll);
    el.dataset['ready'] = 'true';
  }).catch(() => { if (el.isConnected) el.replaceWith(instead()); });
  return el;
}
