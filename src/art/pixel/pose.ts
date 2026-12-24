import type { PixelSprite } from './types';

/** One upright piece of a sprite: where it lies on its sheet, and where its top left goes, counted from the pivot. */
export interface Piece { sheet: string; x: number; y: number; w: number; h: number; dx: number; dy: number }

/** Everything Rusty can do. All of it moves whole sprite pixels: he is never turned, stretched or blurred. */
export interface Move {
  /** Seconds. */
  readonly time: number;
  /** 0 to 1 and a little over: how hard the last shot kicks. */
  readonly kick: number;
  /** 0 to 1. */
  readonly cheer: number;
  readonly slump: number;
  /** 0 to 1: a hit he has just taken. */
  readonly hurt: number;
  /** Seconds since a great shot: it lifts him off his feet, and he lands in a crouch. */
  readonly leap?: number;
  /** No movement of its own, for players who asked for less. */
  readonly calm: boolean;
}
export const REST: Move = { time: 0, kick: 0, cheer: 0, slump: 0, hurt: 0, calm: true };

/** Width of the strips a scarf is waved in. */
const STRIP = 3;
const HOP = 9, BEAT = 0.52;
/** Seconds a great shot keeps him in the air. */
const FLUNG = 0.24;

/** How far his upper half is down, how far it is back, and how high he jumps. */
export function posture(sprite: PixelSprite, { time, kick, cheer, slump, hurt, calm, leap = 9 }: Move, size = 1) {
  const breath = calm ? 0 : (time / 2.6) % 1 < 0.46 ? 1 : 0;
  const phase = (time / BEAT) % 1, jump = calm ? 0 : cheer > 0.5 ? Math.max(0, Math.sin(phase * Math.PI * 1.25)) : 0;
  const flung = !calm && leap < FLUNG ? Math.sin((leap / FLUNG) * Math.PI) * 5 : 0, landed = !calm && leap >= FLUNG && leap < FLUNG + 0.14;
  const hop = Math.round(Math.max(jump * HOP, flung) * size), crouch = !calm && ((cheer > 0.5 && hop === 0) || landed) ? 2 * size : 0;
  return {
    down: Math.round(slump > 0.5 ? 3 * size : crouch + breath * (cheer > 0.5 ? 0 : 1) + (kick > 1.4 ? size : 0)),
    back: Math.round(((kick > 0.75 ? 2 : kick > 0.2 ? 1 : 0) * -(sprite.faces ?? -1) + (hurt > 0.35 ? 1 : 0)) * size) || 0,
    hop,
  };
}

/** The pieces of Rusty for this moment, back to front, facing the way he is drawn. */
export function pieces(sprite: PixelSprite, move: Move, size = 1, out: Piece[] = []): Piece[] {
  const { down, back, hop } = posture(sprite, move, size), [bx, by, w, h] = sprite.box as [number, number, number, number], [px, py] = sprite.pivot as [number, number];
  const belt = sprite.belt ?? 0, { scarf } = sprite;
  let n = 0;
  const add = (sheet: string, x: number, y: number, wide: number, tall: number, dx: number, dy: number) => {
    const p = (out[n++] ??= { sheet, x, y, w: wide, h: tall, dx, dy });
    p.sheet = sheet; p.x = x; p.y = y; p.w = wide; p.h = tall; p.dx = dx; p.dy = dy;
  };
  if (scarf) {
    const [sx, sy, sw, sh] = scarf.box as [number, number, number, number], [ax, ay] = scarf.at as [number, number];
    // Loose at its end and tied at the knot, so the wave grows on the way out.
    const wide = STRIP * size, limp = move.slump > 0.5;
    for (let at = 0; at < sw; at += wide) {
      const far = (scarf.side < 0 ? sw - at : at) / sw;
      const wave = move.calm || limp ? 0 : Math.round(Math.sin(move.time * 5.2 - far * 4.4) * far * 1.7 * size);
      add(scarf.sheet, sx + at, sy, Math.min(wide, sw - at), sh, ax + at - px + back, ay - py + down - hop + wave);
    }
  }
  if (belt > 0) add(sprite.sheet, bx, by + belt, w, h - belt, -px, belt - py - hop);
  add(sprite.sheet, bx, by, w, belt > 0 ? belt : h, -px + back, down - py - hop);
  out.length = n;
  return out;
}

/** The colours of opal, a band of `BAND` sprite pixels each. They climb over him one band at a time. */
const OPAL = [0xffb8e4, 0xfff0b0, 0xb4ffd6, 0xb0e2ff, 0xd8c2ff], BAND = 5;
export const OPAL_LIGHT = 0.2;
export function opal(top: number, tall: number, time: number, size: number, draw: (y: number, h: number, tint: number) => void): void {
  const band = BAND * size, step = Math.floor(time * 5);
  for (let y = 0; y < tall; y += band) draw(top + y, Math.min(band, tall - y), OPAL[(y / band + step) % OPAL.length]!);
}

/** The mouth of his weapon in the same count, for shots and flashes. */
export function mouth(sprite: PixelSprite, move: Move): { x: number; y: number } {
  const { down, back, hop } = posture(sprite, move), [x, y] = sprite.muzzle ?? sprite.pivot;
  const low = y! >= (sprite.belt ?? 0);
  return { x: x! + 0.5 - sprite.pivot[0]! + (low ? 0 : back), y: y! + 0.5 - sprite.pivot[1]! + (low ? 0 : down) - hop };
}
