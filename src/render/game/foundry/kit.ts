import type { Ctx } from '../canvas';
import type { Pic } from '../paint';
import type { Pose, Rig } from '../rig';

export interface Piece { readonly w: number; readonly h: number; readonly draw: (c: Ctx) => void }
/** A boss of the later chapters: its light, its pieces, and how they are put together and move. */
export interface BossArt {
  readonly tint: number;
  readonly pieces: Readonly<Record<string, Piece>>;
  readonly draw: (r: Rig, p: Pose, pic: Readonly<Record<string, Pic>>) => void;
}
/** Keeps the names of the pieces checked. `w` and `h` are field units, with the origin in the middle and room for the outline. */
export const bossArt = <N extends string>(tint: number, pieces: Readonly<Record<N, Piece>>, draw: (r: Rig, p: Pose, pic: Readonly<Record<N, Pic>>) => void): BossArt =>
  ({ tint, pieces, draw: draw as BossArt['draw'] });

/** The share of the texture one boss gets, in pixels at full sharpness. A test checks that all of them fit. */
export const SLOT = { width: 2048, height: 620, pad: 3, scale: 1.6 } as const;

/** Tallest first, in rows. Null when they do not fit. */
export function packPieces(art: BossArt, scale: number, width: number, height: number): Map<string, { x: number; y: number; w: number; h: number }> | null {
  const size = (n: number) => Math.ceil(n * scale) + SLOT.pad * 2, places = new Map<string, { x: number; y: number; w: number; h: number }>();
  let x = 0, y = 0, row = 0;
  for (const [name, piece] of Object.entries(art.pieces).sort((a, b) => b[1].h - a[1].h)) {
    const w = size(piece.w), h = size(piece.h);
    if (x + w > width) { x = 0; y += row; row = 0; }
    if (w > width || y + h > height) return null;
    places.set(name, { x, y, w, h });
    x += w; row = Math.max(row, h);
  }
  return places;
}
