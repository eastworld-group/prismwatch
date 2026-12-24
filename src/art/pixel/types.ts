/** One true-pixel sprite. Every number counts sprite pixels, from the top left of the sprite. */
export interface PixelSprite {
  /** The file in `sheets/`, without its ending. */
  readonly sheet: string;
  /** Where it lies on the sheet: left, top, width, height. */
  readonly box: readonly number[];
  /** Rusty's soles, or the middle of anything that flies. */
  readonly pivot: readonly number[];
  /** Which way the weapon points: -1 left, 1 right. */
  readonly faces?: number;
  /** The row where his upper half slides over the lower one. */
  readonly belt?: number;
  /** Where shots leave. */
  readonly muzzle?: readonly number[];
  /** Whether the shot leaves his hand empty, or he swings the weapon. */
  readonly throws?: boolean;
  readonly strikes?: boolean;
  /** Width of the strip beside the legs that moves with the weapon, in sprite pixels. */
  readonly grip?: number;
  /** A wind-up in the raised picture slot. */
  readonly wind?: boolean;
  /** The middle of Rusty's two lenses. */
  readonly lens?: readonly number[];
  /** The light of a boss that comes on in a warning. */
  readonly lamp?: readonly number[];
  /** Where a boss is scorched in the second half of the fight: left, top, width, height. */
  readonly soot?: readonly (readonly number[])[];
  /** The loose end of the scarf, cut out so that it can wave. `side` is where it blows to: -1 left, 1 right. */
  readonly scarf?: { readonly sheet: string; readonly box: readonly number[]; readonly at: readonly number[]; readonly side: number };
}

/** The soft background of a world. */
export interface World {
  /** The file in `worlds/`, without its ending. */
  readonly image: string;
  /** How far down the picture Rusty stands, 0 to 1. */
  readonly floor: number;
  /** How much the sky behind the fight is darkened, 0 to 1. */
  readonly dim: number;
  /** The colour of its shadows. */
  readonly shade: number;
  /** The colour of its light, and the side it comes from: -1 left and above, 1 right and below. */
  readonly light: number;
  readonly from: readonly number[];
  /** What drifts in its air. */
  readonly motes: string;
}
