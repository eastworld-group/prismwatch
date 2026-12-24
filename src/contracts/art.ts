/** Character art is code: layered SVG parts that share one coordinate space and move separately. */

export const ART_W = 200;
export const ART_H = 240;

/**
 * `wings` is the big shape behind everything (wings, a halo, flames) and may leave the canvas.
 * `back` carries the weapons on the shoulders. `legs` is whatever it stands on: feet, wheels, a skirt, a rift.
 */
export const PART_NAMES = ['wings', 'glow', 'back', 'legs', 'body', 'armBack', 'head', 'armFront', 'prop'] as const;
export type PartName = (typeof PART_NAMES)[number];

/** Parts every playable robot must have. */
export const REQUIRED_PARTS: readonly PartName[] = ['glow', 'body', 'armBack', 'head', 'armFront', 'prop'];

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface ArtPart {
  readonly name: PartName;
  /** Inner SVG markup, drawn in the shared 200 x 240 space. No outer <svg> tag. */
  readonly svg: string;
  /** Joint the part rotates around, in the shared space. */
  readonly pivot: Point;
  /** Lower draws first. */
  readonly z: number;
  /** How far the drawing may leave the canvas on every side, in canvas units. */
  readonly bleed?: number;
  /** 'add' parts are light. They are left out of the silhouette. */
  readonly blend?: 'normal' | 'add';
}

/** Where a carried weapon is bolted on. Weapons are drawn around their own foot at 0 0, pointing up. */
export interface Mount extends Point {
  readonly part: PartName;
  readonly scale: number;
  /** Degrees, clockwise. */
  readonly turn: number;
}
/** `left` and `right` are the shoulders: second and third weapon. The hips carry weapons of other paths. */
export const MOUNTS = ['left', 'right', 'hipLeft', 'hipRight'] as const;
export type MountName = (typeof MOUNTS)[number];

/** Where a weapon picked in the run is bolted on, and the part it lies on. */
export interface Bolt extends Point {
  readonly turn: number;
  readonly over: PartName;
}

/** How a robot carries itself. The battle and the menus both read it. */
export interface Motion {
  /** What the legs do: bend, roll, sway like cloth, step like an insect, or float. */
  readonly base: 'walk' | 'roll' | 'sway' | 'crawl' | 'float' | 'stand';
  /** What the wings do. */
  readonly wings: 'beat' | 'flicker' | 'spin' | 'fan' | 'still';
  /** 0.5 is light and quick, 1 is normal, 2 is a building. Heavy robots breathe slowly, kick less and land hard. */
  readonly weight: number;
}

/** What a small helper's face can show. */
export const MOODS = ['calm', 'blink', 'happy', 'worried'] as const;
export type Mood = (typeof MOODS)[number];

export interface CharacterArt {
  /** Unique, e.g. "rook-claude". Prefix every gradient id with it. */
  readonly id: string;
  readonly name: string;
  readonly author: 'claude' | 'codex';
  /** One sentence: the idea behind the silhouette. */
  readonly idea: string;
  readonly parts: readonly ArtPart[];
  /** Where shots leave, in the shared space. The lead sets these after the drawing is final. */
  readonly mounts?: Readonly<Record<MountName, Mount>>;
  /** One for each weapon picked in the run, in this order. */
  readonly bolts?: readonly Bolt[];
  /** The middle of the fire in the chest. */
  readonly badge?: Mount;
  readonly motion?: Motion;
  /** The `head` part once for each mood, in the same place. `calm` is the one in `parts`. */
  readonly faces?: Readonly<Record<Mood, string>>;
  readonly sockets?: { readonly muzzle: Point; readonly racks: readonly [Point, ...Point[]] };
}
