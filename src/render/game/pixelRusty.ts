import type Phaser from 'phaser';
import { SPRITES } from '../../art/pixel/manifest';
import { throwsIt } from '../../art/pixel/looks';
import { mouth, opal, OPAL_LIGHT, pieces, type Move, type Piece } from '../../art/pixel/pose';
import type { PixelSprite } from '../../art/pixel/types';
import type { Phase } from '../../contracts/sim';
import type { Atlas } from './atlas';
import { FILL, TINT, WHITE } from './paint';
import { grid, loadSheet, piece, snap, sprite, stamp } from './pixels';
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
/** How long the pose of a shot holds at least, so that a fast weapon does not flicker. */
const HOLD = 0.13;
/** Some throw what they hold: the hand stays empty a little longer, and then full for at least as long as `REST`. */
const EMPTY = 0.26, REST = 0.5;

/** Rusty as one sprite of true pixels. He stands, breathes, kicks back and hops in whole sprite pixels, and never turns or stretches. */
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
  /** Seconds the pose of the shot still holds, and seconds since the last great shot. */
  private firing = 0;
  private rested = 9;
  private leap = 9;
  private kick = 0;
  private hurt = 0;
  private cheer = 0;
  private slump = 0;
  private flash = 9;
  private beam = 0;
  private readonly parts: Piece[] = [];
  private readonly layer: QuadLayer;

  static async load(scene: Phaser.Scene, name: string, atlas: Atlas, atlasKey: string, calm: () => boolean, shimmers = false): Promise<PixelRusty | null> {
    const look = SPRITES[name];
    if (!look || !await loadSheet(scene, look.sheet)) return null;
    if (look.scarf && !await loadSheet(scene, look.scarf.sheet)) return null;
    const fire = SPRITES[`${name}!`];
    if (fire) await loadSheet(scene, fire.sheet);
    return new PixelRusty(scene, sprite(name)!, sprite(`${name}!`), throwsIt(name), atlas, atlasKey, calm, shimmers);
  }

  private constructor(scene: Phaser.Scene, private readonly rest: PixelSprite, private readonly fire: PixelSprite | null, private readonly throws: boolean, private readonly atlas: Atlas, atlasKey: string, private readonly calm: () => boolean, private readonly shimmers: boolean) {
    this.layer = new QuadLayer(scene, atlasKey, 90, 6, false);
    this.draw(0, 0, 0, 0, 'combat');
  }

  destroy(): void { this.layer.destroy(); }
  clear(): void { this.kick = this.hurt = this.cheer = this.slump = this.turn = this.beam = this.lit = this.firing = 0; this.flash = this.leap = 9; }
  shoot(force = 1): void { this.kick = Math.max(this.kick, Math.min(1.8, force)); this.flash = 0; this.pose(); if (force > 2.4) this.leap = 0; }
  private pose(): void {
    if (!this.throws) this.firing = HOLD;
    else if (this.firing <= 0 && this.rested > REST) { this.firing = EMPTY; this.rested = 0; }
  }
  launch(heavy: boolean): void { this.shoot(heavy ? 1.6 : 0.8); }
  skill(): void { this.shoot(1.8); }
  flinch(force: number): void { this.hurt = Math.max(this.hurt, 0.45 + force * 0.55); }

  draw(time: number, dt: number, aim: number, heat: number, phase: Phase): void {
    this.firing -= dt;
    if (this.firing <= 0) this.rested += dt;
    if (heat > 0.1) this.pose();
    this.leap += dt;
    const { layer, parts } = this, look = this.fire && this.firing > 0 && phase === 'combat' ? this.fire : this.rest, won = phase === 'won', lost = phase === 'lost', faces = look.faces ?? -1;
    this.turn = aim;
    if (Math.abs(aim) > TURN && !lost) this.facing = Math.sign(aim) === faces ? 1 : -1;
    this.cheer += ((won ? 1 : 0) - this.cheer) * (1 - Math.exp(-7 * dt));
    this.slump += ((lost ? 1 : 0) - this.slump) * (1 - Math.exp(-3.2 * dt));
    this.kick *= Math.exp(-13 * dt);
    this.hurt *= Math.exp(-7 * dt);
    this.lit *= Math.exp(-9 * dt);
    this.flash += dt;
    if (heat > 0.1 && (this.beam += dt) > FLICKER * 2) { this.beam = 0; this.flash = Math.min(this.flash, FLASH_LIFE / 3); }
    const { unit } = grid, { facing } = this, x0 = snap(STAND.x), y0 = snap(STAND.y);
    const move: Move = { time, kick: Math.max(this.kick, heat > 0.1 ? 0.3 : 0), cheer: this.cheer, slump: this.slump, hurt: this.hurt, calm: this.calm(), leap: this.leap };
    pieces(look, move, 1, parts);
    layer.clear();
    const red = this.hurt > 0.5, tint = red ? 0xff9c8c : lost && this.slump > 0.5 ? 0xb4b4c4 : this.lit > 0.2 ? WHITE : this.shade;
    for (const p of parts) stamp(layer, piece(p.sheet, p.x, p.y, p.w, p.h, facing < 0), x0 + (facing > 0 ? p.dx : -p.dx - p.w) * unit, y0 + p.dy * unit, tint, 1, TINT);
    // Over him, but not over the strips of his scarf.
    if (this.shimmers && !lost) for (const p of parts) {
      if (p.w > 6) opal(p.y, p.h, move.calm ? 0 : time, 1, (y, h, light) =>
        stamp(layer, piece(p.sheet, p.x, y, p.w, h, facing < 0), x0 + (facing > 0 ? p.dx : -p.dx - p.w) * unit, y0 + (p.dy + y - p.y) * unit, light, OPAL_LIGHT, FILL));
    }
    const at = mouth(look, move);
    this.muzzle.x = x0 + at.x * facing * unit;
    this.muzzle.y = y0 + at.y * unit;
    const step = Math.floor((this.flash / FLASH_LIFE) * FLASH.length);
    if (step < FLASH.length && !lost) this.star(step);
  }

  private star(step: number): void {
    const { unit } = grid, { layer, atlas: { solid } } = this, mx = snap(this.muzzle.x), my = snap(this.muzzle.y);
    FLASH[step]!.forEach(([x, y, w, h], i) => {
      const tint = step === 2 ? 0xffb347 : i === 0 ? 0xfffbe0 : 0xffd45e;
      layer.sprite(solid, mx + (x + w / 2) * unit, my + (y + h / 2) * unit, (w * unit) / solid.w, (h * unit) / solid.h, 0, tint, 1, FILL);
    });
  }
}
