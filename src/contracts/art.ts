/** Character art is code: layered SVG parts that share one coordinate space and move separately. */

export const ART_W = 200;
export const ART_H = 240;

export const PART_NAMES = ['glow', 'back', 'body', 'armBack', 'head', 'armFront', 'prop'] as const;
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
  /** 'add' parts are light. They are left out of the silhouette. */
  readonly blend?: 'normal' | 'add';
}

export interface CharacterArt {
  /** Unique, e.g. "rook-claude". Prefix every gradient id with it. */
  readonly id: string;
  readonly name: string;
  readonly author: 'claude' | 'codex';
  /** One sentence: the idea behind the silhouette. */
  readonly idea: string;
  readonly parts: readonly ArtPart[];
  /** Where shots leave, in the shared space. The lead sets these after the drawing is final. */
  readonly sockets?: { readonly muzzle: Point; readonly racks: readonly [Point, ...Point[]] };
}
