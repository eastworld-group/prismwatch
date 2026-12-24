import { picture, sheetFile } from '../../art/pixel/files';
import { SPRITES } from '../../art/pixel/manifest';
import { h, pic } from '../game/dom';

/** One picture of the sheets in a menu, as a canvas whose pixels each cover the same whole number of screen pixels. */
interface Shown { readonly canvas: HTMLCanvasElement; readonly w: number; readonly h: number; readonly roomW: number; readonly roomH: number }
const shown = new WeakMap<Element, Shown>(), ready = new Map<string, HTMLImageElement>();
let watch: ResizeObserver | null = null;

/** Screen pixels for one pixel of the picture. Below one it has to shrink, which only happens in very small places. */
export function cellOf(wide: number, tall: number, w: number, h: number, dpr: number): number {
  const room = Math.min((wide * dpr) / w, (tall * dpr) / h);
  // A place that is a hair too small for the next whole step still gets it.
  return room < 1 ? room : Math.floor(room + 0.06);
}

function fit(el: Element): void {
  const s = shown.get(el), wide = el.clientWidth, tall = el.clientHeight, dpr = window.devicePixelRatio || 1;
  if (!s || !wide || !tall) return;
  const cell = cellOf(wide, tall, s.roomW, s.roomH, dpr);
  s.canvas.style.width = `${(s.w * cell) / dpr}px`;
  s.canvas.style.height = `${(s.h * cell) / dpr}px`;
}

function draw(canvas: HTMLCanvasElement, image: HTMLImageElement, [x, y, w, tall]: readonly number[]): void {
  canvas.getContext('2d')?.drawImage(image, x!, y!, w!, tall!, 0, 0, w!, tall!);
}

export const hasSprite = (name: string): boolean => name in SPRITES;

/**
 * The picture `name` of the manifest, or `instead` while there is none.
 * `room`: the size it is fitted by, so that several pictures of one thing keep the same pixels.
 */
export function still(name: string, className: string, instead: () => HTMLElement, room?: readonly [number, number]): HTMLElement {
  const sprite = SPRITES[name], url = sprite && sheetFile(sprite.sheet);
  if (!url || typeof ResizeObserver === 'undefined') return instead();
  const [, , w, tall] = sprite.box as [number, number, number, number], canvas = h('canvas'), el = h('span', `pw-pic pm-sprite ${className}`, canvas);
  canvas.width = w;
  canvas.height = tall;
  el.setAttribute('aria-hidden', 'true');
  el.dataset['sprite'] = name;
  shown.set(el, { canvas, w, h: tall, roomW: room?.[0] ?? w, roomH: room?.[1] ?? tall });
  watch ??= new ResizeObserver((entries) => { for (const { target } of entries) fit(target); });
  watch.observe(el);
  const have = ready.get(url);
  if (have) draw(canvas, have, sprite.box);
  else picture(url).then((image) => { ready.set(url, image); draw(canvas, image, sprite.box); }).catch(() => { if (el.isConnected) el.replaceWith(instead()); });
  return el;
}

/** One of the small signs, `small/…`. `svg` is the older drawing. */
export const symbol = (name: string, svg: string, className = ''): HTMLElement => still(`small/${name}`, className, () => pic(svg, className));

/** The size of one pixel of a frame, for CSS: about one and a third, on whole screen pixels. */
export function framePixels(root: HTMLElement): void {
  const set = () => { const dpr = window.devicePixelRatio || 1; root.style.setProperty('--px', `${Math.max(1, Math.round(1.35 * dpr)) / dpr}px`); };
  set();
  window.addEventListener('resize', set);
}
