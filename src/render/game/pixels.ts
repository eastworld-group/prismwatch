import type Phaser from 'phaser';
import { picture, sheetFile } from '../../art/pixel/files';
import { SPRITES } from '../../art/pixel/manifest';
import type { PixelSprite } from '../../art/pixel/types';
import type { Painter, Pic } from './paint';

/** Field units covered by one sprite pixel, as near as whole screen pixels allow. The same for everything in battle. */
export const PIXEL = 1.35;
/** `unit`: field units for one sprite pixel now. `zoom`: pixels of the canvas for one field unit. */
export const grid = { unit: PIXEL, zoom: 1 };

/** How many canvas pixels one sprite pixel is wide. Always a whole number, so every one of them is equally large. */
export function wholePixel(zoom: number, wanted = PIXEL): number {
  const low = Math.max(1, Math.floor(wanted * zoom)), high = low + 1;
  return (wanted * zoom) / low < high / (wanted * zoom) ? low : high;
}

/** The canvas is as fine as the screen. A coarse screen gets twice as many pixels, which the browser melts together evenly. */
export function backing(cssWidth: number, dpr: number): number {
  const device = Math.max(1, cssWidth * dpr);
  return device / 540 < 1.3 ? Math.round(device * 2) : device > 1800 ? Math.round(device / 2) : Math.round(device);
}

export function setGrid(zoom: number): void {
  grid.zoom = zoom;
  grid.unit = wholePixel(zoom) / zoom;
}
/** Moves a place onto the common grid of sprite pixels. */
export const snap = (v: number) => Math.round(v / grid.unit) * grid.unit;
/** Moves a place onto a pixel of the screen: finer, for things that glide. */
export const fine = (v: number) => Math.round(v * grid.zoom) / grid.zoom;

export const sheetKey = (sheet: string) => `px-${sheet}`;
const sizes = new Map<string, { w: number; h: number }>();

/** Puts a sheet of sprites on the graphics chip, with hard pixels. False when there is none or it could not be loaded. */
export async function loadSheet(scene: Phaser.Scene, sheet: string): Promise<boolean> {
  const url = sheetFile(sheet), key = sheetKey(sheet);
  if (!url) return false;
  if (scene.textures.exists(key)) return true;
  try {
    const image = await picture(url);
    if (!scene.sys.isActive() && !scene.sys.isVisible()) return false;
    if (!scene.textures.exists(key)) scene.textures.addImage(key, image)?.setFilter(1);
    setSheet(sheet, image.width, image.height);
    return true;
  } catch { return false; }
}
export function setSheet(sheet: string, w: number, h: number): void { sizes.set(sheet, { w, h }); }
export const hasSheet = (sheet: string) => sizes.has(sheet);

/** A rectangle of a sheet as a picture. Its size counts sprite pixels, so it is drawn at the scale `grid.unit`. */
export function slice(sheet: string, x: number, y: number, w: number, h: number): Pic {
  const { w: wide, h: tall } = sizes.get(sheet) ?? { w: 1, h: 1 };
  // Phaser 4 counts v from the bottom.
  return { uv: { u0: x / wide, v0: 1 - y / tall, u1: (x + w) / wide, v1: 1 - (y + h) / tall }, w, h, sheet: sheetKey(sheet) };
}
export const flipped = (pic: Pic): Pic => ({ ...pic, uv: { ...pic.uv, u0: pic.uv.u1, u1: pic.uv.u0 } });

const pics = new Map<string, Pic>();
/** A cut that is asked for again and again. */
export function piece(sheet: string, x: number, y: number, w: number, h: number, flip = false): Pic {
  const key = `${sheet} ${x} ${y} ${w} ${h} ${flip}`;
  let pic = pics.get(key);
  if (!pic) pics.set(key, pic = flip ? flipped(slice(sheet, x, y, w, h)) : slice(sheet, x, y, w, h));
  return pic;
}

export interface Ready extends PixelSprite { readonly name: string }
/** The sprite with this name, if there is one and its sheet has been loaded. */
export function sprite(name: string): PixelSprite | null {
  const s = SPRITES[name];
  return s && sizes.has(s.sheet) ? s : null;
}

/** Draws a cut with its top left corner at (x, y) in field units. */
export function stamp(on: Painter, pic: Pic, x: number, y: number, tint = 0xffffff, alpha = 1, mode = 0): void {
  const { unit } = grid;
  on.sprite(pic, x + (pic.w * unit) / 2, y + (pic.h * unit) / 2, unit, unit, 0, tint, alpha, mode);
}
