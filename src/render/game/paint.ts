/** Shared drawing types. No Phaser here, so everything that only fills quads can be unit tested. */

/** One picture in the atlas. `w` and `h` are its size in field units at scale 1. */
export interface Pic {
  readonly uv: { u0: number; v0: number; u1: number; v1: number };
  readonly w: number;
  readonly h: number;
}

/** How a tint is applied. The numbers are Phaser's tint modes. */
export const TINT = 0, FILL = 1;

/** A list of quads that is emptied and filled again every frame. Positions are field units. */
export interface Painter {
  sprite(pic: Pic, x: number, y: number, sx: number, sy: number, rotation: number, tint: number, alpha: number, mode?: number): void;
  /** A straight strip from one point to another. The picture's u axis runs along it. */
  line(pic: Pic, x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, tint: number, a0: number, a1: number): void;
  /** Four free corners: start left, start right, end right, end left. */
  quad(pic: Pic, ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number, tint: number, a0: number, a1: number): void;
}

/** The drawing order of the battle, back to front. Light layers add to what is under them. */
export interface Layers {
  /** Light behind the enemies: target lock, elite glow, engines. */
  readonly under: Painter;
  readonly bodies: Painter;
  /** Light: trails. */
  readonly trails: Painter;
  readonly shots: Painter;
  /** Light: beams, blasts, sparks. */
  readonly fx: Painter;
  /** Brackets, health bars, numbers and the wave banner. In front of the robot. */
  readonly marks: Painter;
  /** Full-screen light. */
  readonly screen: Painter;
}

export const RED = 0xff5a47, GREEN = 0x6fe08a, BLUE = 0x5ab8ff, AMBER = 0xffc873, ICE = 0xaee8ff, WHITE = 0xffffff;

/** Colours of light, by the names the sim uses. */
export const LIGHT: Readonly<Record<string, number>> = { red: RED, green: GREEN, blue: BLUE, yellow: 0xffe14d, cyan: 0x4df0ee, magenta: 0xff62dc };

export const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
