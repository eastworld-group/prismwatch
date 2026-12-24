import type { PixelSprite } from './types';

/** One upright piece of a sprite: where it lies on its sheet, and where its top left goes, counted from the pivot. */
export interface Piece { sheet: string; x: number; y: number; w: number; h: number; dx: number; dy: number }

/**
 * Everything Rusty can do. It is animated like a figure of sixteen bits: few clear poses, each held for a moment, one after the
 * other without anything soft between them. Everything moves by whole sprite pixels: he is never turned, stretched or blurred.
 */
export interface Move {
  /** Seconds. */
  time: number;
  /** Seconds since the last shot, and how strong it was: about 0.5 for a small one, 1.8 for the strongest usual one. */
  since: number;
  force: number;
  /** Shots so close together that he does not come to rest between them. */
  rapid: boolean;
  /** A steady beam. */
  beam: boolean;
  /** Just before the next shot. */
  ready: boolean;
  /** 0 to 1. */
  cheer: number;
  slump: number;
  /** 0 to 1: a hit he has just taken. */
  hurt: number;
  /** Seconds since a great shot: it lifts him off his feet, and he lands in a crouch. */
  leap: number;
  /** No movement of its own, for players who asked for less. */
  calm: boolean;
}
export const REST: Readonly<Move> = { time: 0, since: 9, force: 0, rapid: false, beam: false, ready: false, cheer: 0, slump: 0, hurt: 0, leap: 9, calm: true };

/** Where his parts are, in whole pixels of the sprite. The feet stay, the rest leans over them. */
export interface Pose {
  /** How far his chest and his head are down. Below zero they are up. */
  down: number; head: number;
  /** How far the top of him and his hips are to the right. */
  lean: number; hip: number;
  /** How high he is in the air, and seconds since he landed. */
  hop: number; landed: number;
  /** How far his scarf is blown back. */
  gust: number;
}

/** Poses a second. */
export const POSES = 12;
/** He stands in twelve poses, three frames each: two breaths, while his weight goes from one leg to the other. */
const HOLD = 3, BREATH = [0, 0, 1, 2, 2, 1], SWAY = [2, 2, 1, 0, -1, -2, -2, -2, -1, 0, 1, 2], HIPS = [1, 1, 1, 0, 0, -1, -1, -1, -1, 0, 0, 1];
/** Now and then he tugs his weapon into place: from pose 18 of every 36. */
const TUG = [-1, -2, -2, 1];
/** A kick in three steps of `KICK` seconds, by its strength: two pixels for light weapons, three to five for heavy ones. */
const KICK = 0.07, KICKS = [[2, 1, 0], [3, 2, 1], [4, 2, 1], [5, 3, 1]];
/** A great shot: twelve steps a second of height, then a crouch. */
const FLIGHT = [5, 9, 10, 8, 4], LANDING = 0.17;
/** Joy: frames of height for one jump, the last ones on the ground. */
const JUMP = [5, 10, 13, 13, 10, 5, 0, 0];

const POSE: Pose = { down: 0, head: 0, lean: 0, hip: 0, hop: 0, landed: 9, gust: 0 };

/** His pose in this moment. `size` 2 is the finer drawing of the menus. Without `out` the answer is the same object every time. */
export function posture(sprite: PixelSprite, move: Move, size = 1, out: Pose = POSE): Pose {
  const faces = sprite.faces ?? -1, frame = Math.floor(move.time * POSES + 1e-6), { since, force } = move;
  let down = 0, head = 0, lean = 0, hip = 0, hop = 0, landed = 9, gust = 0;
  if (move.slump > 0.05) {
    // Down onto his knees in a few steps, his head last.
    const s = move.slump;
    down = s > 0.85 ? 9 : s > 0.6 ? 7 : s > 0.3 ? 4 : 1;
    head = down + (s > 0.85 ? (!move.calm && frame % 24 < 6 ? 5 : 4) : s > 0.6 ? 1 : 0);
    lean = faces * (s > 0.85 ? 3 : s > 0.3 ? 2 : 1);
    hip = faces * (s > 0.6 ? 1 : 0);
  } else if (move.calm) {
    // Not a pixel of his own.
  } else if (move.cheer > 0.5) {
    const at = frame % (JUMP.length * 2), beat = at % JUMP.length;
    hop = JUMP[beat]!;
    down = head = hop > 9 ? -2 : hop > 0 ? 0 : 3;
    lean = (at < JUMP.length ? 2 : -2) * (hop > 0 ? 1 : 0);
    if (hop === 0) landed = (beat - 6) / POSES;
  } else {
    const pose = Math.floor(frame / HOLD), at = pose % 12, tug = (pose % 36) - 18;
    down = BREATH[at % 6]!; head = BREATH[(at + 5) % 6]!; lean = SWAY[at]!; hip = HIPS[at]!;
    if (tug >= 0 && tug < 4) down = head = TUG[tug]!;
    if (move.ready) { down = 2; head = 1; lean = faces * 2; hip = faces; }
    if (move.beam) {
      const odd = frame % 2;
      lean = -faces * (1 + odd); hip = 0; down = head = odd; gust = 2 + odd;
    } else if (move.rapid && since < 0.3) {
      // Never frozen in one pose: he rattles between two.
      const odd = frame % 2;
      lean = odd ? -faces * 2 : 0; hip = 0; down = head = 1 - odd; gust = 2 + odd * 2;
    } else {
      const step = Math.floor(since / KICK + 1e-6), kick = step < 3 ? KICKS[force < 1.2 ? 0 : force < 1.5 ? 1 : force < 1.8 ? 2 : 3]![step]! : 0;
      if (kick) {
        lean = -faces * kick; hip = -faces * (kick > 3 ? 2 : kick > 1 ? 1 : 0);
        down = head = kick > 3 ? 2 : kick > 2 ? 1 : 0;
        if (step === 0 && kick > 2) head--;
      }
      gust = kick;
    }
    const flight = Math.floor(move.leap * POSES + 1e-6), over = FLIGHT.length / POSES;
    if (flight < FLIGHT.length) { hop = FLIGHT[flight]!; down = head = flight < 3 ? -1 : 0; gust = 5; }
    else if (move.leap < over + 1) {
      landed = move.leap - over;
      if (landed < LANDING) { down = 4; head = 3; lean = hip = 0; }
    }
    if (move.hurt > 0.12) {
      // Thrown back, too far forward again, and caught.
      const hit = move.hurt > 0.5 ? 4 : move.hurt > 0.28 ? -2 : 1;
      lean = -faces * hit; hip = hit > 3 ? -faces * 2 : 0; down = hit > 3 ? 1 : 2; head = hit > 3 ? 0 : 2; gust = 3;
    }
  }
  out.down = down * size; out.head = head * size; out.lean = lean * size; out.hip = hip * size; out.hop = hop * size; out.landed = landed; out.gust = gust * size;
  return out;
}

/** From his crown to his soles, in the battle and in the finer drawing. */
const tallOf = (size: number) => size > 1 ? 124 : 70;
const crown = (sprite: PixelSprite, size: number) => sprite.pivot[1]! - tallOf(size);
/** The row between his chin and his chest. */
const neckOf = (sprite: PixelSprite, size: number) => Math.min(sprite.belt ?? 0, Math.max(0, Math.round(crown(sprite, size) + tallOf(size) * 0.24)));

/** Where his boots begin. They stay on the ground, and what he sinks is taken out of his shins right above them. */
const bootsOf = (sprite: PixelSprite, size: number) => sprite.box[3]! - 9 * size;

/** How far a row of him is to the right: nothing at his boots, all of it at his crown. */
function aside(sprite: PixelSprite, { lean, hip }: Pose, size: number, row: number): number {
  const belt = sprite.belt ?? 0, top = Math.max(0, crown(sprite, size)), boots = bootsOf(sprite, size);
  if (row >= boots) return 0;
  if (row >= belt) return Math.round((hip * (boots - row)) / (boots - belt)) || 0;
  return Math.round(hip + (lean - hip) * Math.min(1, (belt - row) / (belt - top))) || 0;
}

/** Width of the strips a scarf is waved in, and how many pixels its loose end goes up and down. */
const STRIP = 2, WAVE = 6;
let count = 0;
function add(out: Piece[], sheet: string, x: number, y: number, w: number, h: number, dx: number, dy: number): void {
  if (h <= 0) return;
  const p = (out[count++] ??= { sheet, x, y, w, h, dx, dy });
  p.sheet = sheet; p.x = x; p.y = y; p.w = w; p.h = h; p.dx = dx; p.dy = dy;
}

/** The rows `from` to `to`, cut where the lean goes one pixel further. */
function rows(out: Piece[], sprite: PixelSprite, pose: Pose, size: number, from: number, to: number, down: number): void {
  const [bx, by, w] = sprite.box as [number, number, number], px = sprite.pivot[0]!, py = sprite.pivot[1]!;
  for (let start = from, side = aside(sprite, pose, size, from); start < to;) {
    let end = start + 1, next = side;
    while (end < to && (next = aside(sprite, pose, size, end)) === side) end++;
    add(out, sprite.sheet, bx, by + start, w, end - start, side - px, start - py + down - pose.hop);
    start = end; side = next;
  }
}

/** The pieces of Rusty for this moment, back to front, facing the way he is drawn. They are written into `out`, which is used again. */
export function pieces(sprite: PixelSprite, move: Move, size = 1, out: Piece[] = []): Piece[] {
  const pose = posture(sprite, move, size), { down, head, hop } = pose, px = sprite.pivot[0]!, py = sprite.pivot[1]!, tall = sprite.box[3]!, belt = sprite.belt ?? 0, { scarf } = sprite;
  count = 0;
  if (scarf) {
    const sx = scarf.box[0]!, sy = scarf.box[1]!, sw = scarf.box[2]!, sh = scarf.box[3]!, ax = scarf.at[0]!, ay = scarf.at[1]!, neck = neckOf(sprite, size), knot = aside(sprite, pose, size, neck);
    // Loose at its end and tied at the knot, so the wave grows on the way out.
    const wide = STRIP * size, limp = move.slump > 0.3, still = move.calm && !limp, time = Math.floor(move.time * POSES + 1e-6) / POSES;
    for (let at = 0; at < sw; at += wide) {
      const far = (scarf.side < 0 ? sw - at : at) / sw;
      const wave = still ? 0 : limp ? far * far * 20 : (Math.sin(time * 6.2 - far * 3.6) * WAVE - pose.gust / size * 1.4) * far ** 1.3 + hop / size * far * 0.35;
      add(out, scarf.sheet, sx + at, sy, Math.min(wide, sw - at), sh, ax + at - px + knot, ay - py + down - hop + Math.round(wave * size));
    }
  }
  if (belt > 0) {
    // What goes up leaves the rows under it behind, so no gap can open at his boots or his neck.
    const neck = neckOf(sprite, size), boots = bootsOf(sprite, size), shins = boots - Math.max(0, down);
    rows(out, sprite, pose, size, boots + Math.min(0, down), tall, 0);
    if (head === down) rows(out, sprite, pose, size, 0, shins, down);
    else {
      rows(out, sprite, pose, size, 0, neck + Math.max(0, down - head), head);
      rows(out, sprite, pose, size, neck, shins, down);
    }
  } else add(out, sprite.sheet, sprite.box[0]!, sprite.box[1]!, sprite.box[2]!, tall, -px, -py - hop);
  out.length = count;
  return out;
}

/** The mouth of his weapon in the same count, for shots and flashes. It is written into `out`. */
export function mouth(sprite: PixelSprite, move: Move, out: { x: number; y: number } = { x: 0, y: 0 }): { x: number; y: number } {
  const pose = posture(sprite, move), at = sprite.muzzle ?? sprite.pivot, x = at[0]!, y = at[1]!;
  out.x = x + 0.5 - sprite.pivot[0]! + aside(sprite, pose, 1, y);
  out.y = y + 0.5 - sprite.pivot[1]! + (y >= bootsOf(sprite, 1) ? 0 : y < neckOf(sprite, 1) ? pose.head : pose.down) - pose.hop;
  return out;
}

/** A square of light, smoke or dust, counted from the pivot like the pieces. */
export type Dot = (x: number, y: number, w: number, h: number, tint: number) => void;
const SMOKE = [0xe8e0d2, 0xc9c2ba, 0x9a96a0, 0x6d6a7a], PUFF = [3, 5, 5, 3], DUST = [6, 5, 4, 2];

/** A small round cloud: a square without its corners. */
function cloud(dot: Dot, x: number, y: number, side: number, corner: number, tint: number): void {
  x = Math.floor(x); y = Math.floor(y);
  if (side < 3 * corner) { dot(x, y, side, side, tint); return; }
  dot(x + corner, y, side - 2 * corner, side, tint); dot(x, y + corner, side, side - 2 * corner, tint);
}

/** What comes out behind him: puffs and flames of the rocket on his back, and the dust of a landing. */
export function trail(sprite: PixelSprite, move: Move, size: number, dot: Dot): void {
  if (move.calm || move.slump > 0.05) return;
  const pose = posture(sprite, move, size), frame = Math.floor(move.time * POSES + 1e-6), away = -(sprite.faces ?? -1), s = size;
  if (pose.hop > 0) {
    // From his back down past his boots, flickering between two lengths.
    const x = away * 3 * s, y = -30 * s - pose.hop, more = (frame % 2) * 4 * s;
    dot(x - 4 * s, y, 8 * s, 22 * s + more, 0xff7a1e); dot(x - 3 * s, y, 6 * s, 28 * s + more, 0xff7a1e); dot(x - s, y, 2 * s, 33 * s + more, 0xff7a1e);
    dot(x - 2 * s, y, 4 * s, 25 * s + more, 0xffc23e); dot(x - s, y, 2 * s, 20 * s, 0xfff3b8);
  } else {
    // One puff in every three breaths, blown out and away.
    const at = frame % 54;
    if (at < 8) { const step = at >> 1, side = PUFF[step]! * s; cloud(dot, away * (22 + step * 3) * s - side / 2, -(34 + step * 4) * s - side, side, s, SMOKE[step]!); }
  }
  const step = Math.floor(pose.landed * POSES + 1e-6);
  if (step >= 0 && step < 4) for (let i = 0; i < 6; i++) {
    const side = i < 3 ? -1 : 1, k = i % 3, big = Math.max(1, DUST[step]! - (k === 1 ? 1 : 0)) * s;
    cloud(dot, side * (15 + k * 5 + step * 4) * s - big / 2, -((k === 1 ? 4 : 0) + (k ? step : 0)) * s - big, big, s, SMOKE[Math.min(3, step + (k === 2 ? 1 : 0))]!);
  }
}

/** His lenses light up: twice, just before his skill is ready. */
export function lenses(sprite: PixelSprite, move: Move, size: number, dot: Dot): void {
  const { lens } = sprite;
  if (!lens) return;
  const pose = posture(sprite, move, size), row = lens[1]!, x = lens[0]! - sprite.pivot[0]! + aside(sprite, pose, size, row), y = row - sprite.pivot[1]! + pose.head - pose.hop;
  for (let i = 0; i < 2; i++) {
    const at = x + (i ? 1 : -5) * size;
    dot(at, y - size, 4 * size, 3 * size, 0x4fe9ff); dot(at + size, y, 2 * size, size, 0xffffff);
  }
}

/** The colours of opal, a band of `BAND` sprite pixels each. They climb over him one band at a time. */
const OPAL = [0xffb8e4, 0xfff0b0, 0xb4ffd6, 0xb0e2ff, 0xd8c2ff], BAND = 5;
export const OPAL_LIGHT = 0.2;
export function opal(top: number, tall: number, time: number, size: number, draw: (y: number, h: number, tint: number) => void): void {
  const band = BAND * size, step = Math.floor(time * 5);
  for (let y = 0; y < tall; y += band) draw(top + y, Math.min(band, tall - y), OPAL[(y / band + step) % OPAL.length]!);
}
