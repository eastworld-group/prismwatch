import type Phaser from 'phaser';
import { SPRITES } from '../../art/pixel/manifest';
import { throwsIt } from '../../art/pixel/looks';
import { lenses, mouth, opal, OPAL_LIGHT, pieces, POSES, REST, trail, type Move, type Piece } from '../../art/pixel/pose';
import type { PixelSprite } from '../../art/pixel/types';
import type { Phase } from '../../contracts/sim';
import type { Atlas } from './atlas';
import { FILL, TINT, WHITE, type Pic } from './paint';
import { flipped, grid, loadSheet, slice, snap, sprite, stamp } from './pixels';
import { QuadLayer } from './quads';
import { type Robot, STAND } from './robot';

/** He looks the other way only when the aim has clearly crossed over, in radians. */
const TURN = 0.16;
/** Seconds between two flashes that a steady beam draws at the muzzle. */
const FLICKER = 0.06;
/** The flash of a shot, in sprite pixels: a core and a cross that grows and breaks up. */
const FLASH: readonly (readonly (readonly [number, number, number, number])[])[] = [
  [[-2, -2, 4, 4], [-5, -1, 10, 2], [-1, -5, 2, 10]],
  [[-3, -3, 6, 6], [-7, -1, 14, 2], [-1, -7, 2, 14], [-4, -4, 2, 2], [2, -4, 2, 2], [-4, 2, 2, 2], [2, 2, 2, 2]],
  [[-8, -1, 3, 2], [5, -1, 3, 2], [-1, -8, 2, 3], [-1, 5, 2, 3], [-5, -5, 2, 2], [3, -5, 2, 2], [-5, 3, 2, 2], [3, 3, 2, 2]],
];
const FLASH_LIFE = 0.11;
/** How long the pose of a shot holds. */
const SHOT = 0.14;
/** Shots closer together than this make him rattle, and before slower ones than `CALM` he gets ready for `WIND` seconds. */
const RAPID = 0.22, CALM = 0.45, WIND = 0.17;
/** Some throw what they hold: the hand stays empty a little longer, and then full for at least as long as `FULL`. */
const EMPTY = 0.26, FULL = 0.5;

/** Rusty as one sprite of true pixels. All he does is a row of clear poses in whole sprite pixels, see `posture`. */
export class PixelRusty {
  readonly muzzle = { x: 0, y: 0 };
  turn = 0;
  /** The weapons he carries besides are part of the picture. */
  readonly mounts: Pick<Robot['mounts'], 'carry' | 'clear'> = { carry() {}, clear() {} };
  /** Which way he looks: 1 as he is drawn, -1 mirrored. */
  facing = 1;
  /** Light on him from his own shots, 0 to 1. */
  lit = 0;
  /** The colour of the world's shadows, laid over him very lightly. */
  shade = WHITE;
  /** True for the last moment before his skill is ready: his lenses blink. */
  soon = false;
  private readonly move: Move = { ...REST };
  /** Seconds the hand of a thrower stays empty, and seconds since it was. */
  private empty = 0;
  private full = 9;
  /** The rhythm of the weapon he wears: seconds since its last shot, between the last two, and between the two before. */
  private beat = 9;
  private gap = 9;
  private before = 0;
  private flash = 9;
  private beam = 0;
  private blink = 9;
  private x0 = 0;
  private y0 = 0;
  private part: Piece | null = null;
  private readonly parts: Piece[] = [];
  private readonly at = { x: 0, y: 0 };
  /** Every cut of his pictures is made once: by sheet, then by place, height and side. */
  private readonly cuts = new Map<string, Map<number, Pic>>();
  private readonly layer: QuadLayer;

  static async load(scene: Phaser.Scene, name: string, atlas: Atlas, atlasKey: string, calm: () => boolean, shimmers = false): Promise<PixelRusty | null> {
    const look = SPRITES[name];
    if (!look || !await loadSheet(scene, look.sheet)) return null;
    if (look.scarf && !await loadSheet(scene, look.scarf.sheet)) return null;
    const fire = SPRITES[`${name}!`];
    if (fire) { await loadSheet(scene, fire.sheet); if (fire.scarf) await loadSheet(scene, fire.scarf.sheet); }
    return new PixelRusty(scene, sprite(name)!, sprite(`${name}!`), throwsIt(name), atlas, atlasKey, calm, shimmers);
  }

  private constructor(scene: Phaser.Scene, private readonly rest: PixelSprite, private readonly fire: PixelSprite | null, private readonly throws: boolean, private readonly atlas: Atlas, atlasKey: string, private readonly calm: () => boolean, private readonly shimmers: boolean) {
    this.layer = new QuadLayer(scene, atlasKey, 200, 6, false);
    this.draw(0, 0, 0, 0, 'combat');
  }

  destroy(): void { this.layer.destroy(); }
  clear(): void {
    const { move } = this;
    move.cheer = move.slump = move.hurt = move.force = this.turn = this.beam = this.lit = this.empty = 0;
    move.since = move.leap = this.flash = this.full = this.beat = this.gap = this.blink = 9;
    this.before = 0;
    move.rapid = false;
  }
  /** Comes just before `shoot` when it is the weapon in his hands that fires. Only that one gives him his rhythm and leaves his hand. */
  main(): void {
    const { move } = this;
    if (this.beat > 0.02) { this.before = this.gap; this.gap = this.beat; this.beat = 0; move.rapid = this.gap < RAPID; }
    if (this.throws && this.empty <= 0 && this.full > FULL) { this.empty = EMPTY; this.full = 0; }
  }
  shoot(force = 1): void {
    const { move } = this;
    // A second weapon does not make a strong kick smaller.
    if (move.since > 0.05 || force > move.force) move.force = force;
    move.since = this.flash = 0;
    if (force > 2.4) move.leap = 0;
  }
  launch(heavy: boolean): void { this.shoot(heavy ? 1.6 : 0.8); }
  skill(): void { this.shoot(2.8); }
  flinch(force: number): void { this.move.hurt = Math.max(this.move.hurt, 0.75 + force * 0.25); }

  draw(time: number, dt: number, aim: number, heat: number, phase: Phase): void {
    const { layer, parts, move, throws } = this, won = phase === 'won', lost = phase === 'lost', combat = phase === 'combat';
    move.time = time;
    move.calm = this.calm();
    move.since += dt; move.leap += dt; this.beat += dt; this.flash += dt; this.blink += dt;
    if (this.empty > 0) this.empty -= dt; else this.full += dt;
    if (this.beat > RAPID * 1.5) move.rapid = false;
    move.beam = heat > 0.1;
    move.ready = combat && this.gap > CALM && this.gap < 4 && Math.abs(this.gap - this.before) < 0.15 && this.beat > this.gap - WIND && this.beat < this.gap + 0.1;
    move.cheer += ((won ? 1 : 0) - move.cheer) * (1 - Math.exp(-7 * dt));
    move.slump += ((lost ? 1 : 0) - move.slump) * (1 - Math.exp(-3.2 * dt));
    move.hurt *= Math.exp(-7 * dt);
    this.lit *= Math.exp(-9 * dt);
    const odd = Math.floor(time * POSES + 1e-6) % 2 === 1;
    const firing = throws ? this.empty > 0 : move.beam || (move.rapid ? odd : move.since < SHOT) || move.leap < 0.4;
    // In his joy he fires into the air at the top of each jump.
    const joy = won && !throws && move.cheer > 0.5 && Math.floor(time * POSES + 1e-6) % 8 < 6;
    const look = this.fire && ((combat && firing) || joy) ? this.fire : this.rest, faces = look.faces ?? -1;
    this.turn = aim;
    if (Math.abs(aim) > TURN && !lost) this.facing = Math.sign(aim) === faces ? 1 : -1;
    if (move.beam && (this.beam += dt) > FLICKER * 2) { this.beam = 0; this.flash = Math.min(this.flash, FLASH_LIFE / 3); }
    const { unit } = grid, { facing } = this, x0 = this.x0 = snap(STAND.x), y0 = this.y0 = snap(STAND.y);
    pieces(look, move, 1, parts);
    layer.clear();
    trail(look, move, 1, this.dot);
    const red = move.hurt > 0.5, tint = red ? 0xff9c8c : lost && move.slump > 0.5 ? 0xb4b4c4 : this.lit > 0.2 ? WHITE : this.shade;
    for (const p of parts) stamp(layer, this.cut(p, p.y, p.h), x0 + (facing > 0 ? p.dx : -p.dx - p.w) * unit, y0 + p.dy * unit, tint, 1, TINT);
    // Over him, but not over the strips of his scarf.
    if (this.shimmers && !lost) for (const p of parts) if (p.w > 6) { this.part = p; opal(p.y, p.h, move.calm ? 0 : time, 1, this.gleam); }
    if (this.soon) { if (this.blink > 8) this.blink = 0; } else if (this.blink < 8 && this.blink > 0.5) this.blink = 9;
    if (!lost && !move.calm && (this.blink < 0.16 || (this.blink > 0.28 && this.blink < 0.44))) lenses(look, move, 1, this.dot);
    mouth(look, move, this.at);
    this.muzzle.x = x0 + this.at.x * facing * unit;
    this.muzzle.y = y0 + this.at.y * unit;
    const step = Math.floor((this.flash / FLASH_LIFE) * FLASH.length);
    if (step < FLASH.length && !lost) this.star(step);
  }

  private cut(p: Piece, y: number, h: number): Pic {
    let sheet = this.cuts.get(p.sheet);
    if (!sheet) this.cuts.set(p.sheet, sheet = new Map<number, Pic>());
    const flip = this.facing < 0, key = ((y * 4096 + p.x) * 512 + h) * 2 + (flip ? 1 : 0);
    let pic = sheet.get(key);
    if (!pic) { pic = slice(p.sheet, p.x, y, p.w, h); sheet.set(key, pic = flip ? flipped(pic) : pic); }
    return pic;
  }

  private readonly gleam = (y: number, h: number, light: number): void => {
    const p = this.part!, { unit } = grid;
    stamp(this.layer, this.cut(p, y, h), this.x0 + (this.facing > 0 ? p.dx : -p.dx - p.w) * unit, this.y0 + (p.dy + y - p.y) * unit, light, OPAL_LIGHT, FILL);
  };

  private readonly dot = (x: number, y: number, w: number, h: number, tint: number): void => {
    const { unit } = grid, { solid } = this.atlas, left = Math.round(this.facing > 0 ? x : -x - w), top = Math.round(y);
    this.layer.sprite(solid, this.x0 + (left + w / 2) * unit, this.y0 + (top + h / 2) * unit, (w * unit) / solid.w, (h * unit) / solid.h, 0, tint, 1, FILL);
  };

  private star(step: number): void {
    const { unit } = grid, { layer, atlas: { solid } } = this, mx = snap(this.muzzle.x), my = snap(this.muzzle.y);
    FLASH[step]!.forEach(([x, y, w, h], i) => {
      const tint = step === 2 ? 0xffb347 : i === 0 ? 0xfffbe0 : 0xffd45e;
      layer.sprite(solid, mx + (x + w / 2) * unit, my + (y + h / 2) * unit, (w * unit) / solid.w, (h * unit) / solid.h, 0, tint, 1, FILL);
    });
  }
}
