import type Phaser from 'phaser';
import type { PixelSprite } from '../../art/pixel/types';
import type { SetId } from '../../contracts/ids';
import type { Phase } from '../../contracts/sim';
import { AIM_LIMIT } from './aim';
import type { Atlas } from './atlas';
import { PERCH } from './helper';
import { clamp, FILL, WHITE } from './paint';
import { grid, loadSheet, piece, snap, sprite, stamp } from './pixels';
import { QuadLayer } from './quads';

/** From the middle of the helper to where its shots begin, in field units. */
const REACH = 22;

/** The small round robot beside Rusty as one sprite. It hovers in whole pixels and never turns. */
export class PixelHelper {
  readonly muzzle: { x: number; y: number } = { x: PERCH.x, y: PERCH.y };
  turn = 0;
  worried = false;
  private kick = 0;
  private hurt = 0;
  private flash = 9;
  private readonly layer: QuadLayer;

  static async load(scene: Phaser.Scene, set: SetId, atlas: Atlas, atlasKey: string): Promise<PixelHelper | null> {
    const ready = await loadSheet(scene, 'battle'), look = ready ? sprite(`helper/${set}`) : null;
    return look && new PixelHelper(scene, look, atlas, atlasKey);
  }

  private constructor(scene: Phaser.Scene, private readonly look: PixelSprite, private readonly atlas: Atlas, atlasKey: string) { this.layer = new QuadLayer(scene, atlasKey, 12, 6.1, false); }

  destroy(): void { this.layer.destroy(); }
  clear(): void { this.worried = false; this.turn = this.kick = this.hurt = 0; this.flash = 9; }
  shoot(force = 1): void { this.kick = Math.max(this.kick, Math.min(1.6, force)); this.flash = 0; }
  launch(): void { this.shoot(); }
  flinch(force: number): void { this.hurt = Math.max(this.hurt, force); }
  angleTo(x: number, y: number): number { return clamp(Math.atan2(x - PERCH.x, PERCH.y - y), -AIM_LIMIT, AIM_LIMIT); }

  /** `entrance` runs from 1 to 0 while it flies in from the side. */
  draw(time: number, dt: number, aim: number, heat: number, phase: Phase, entrance = 0, calm = false): void {
    const { layer, look, atlas } = this, { unit } = grid, [x, y, w, h] = look.box as [number, number, number, number], [px, py] = look.pivot as [number, number];
    this.turn = aim;
    this.kick *= Math.exp(-12 * dt);
    this.hurt *= Math.exp(-6 * dt);
    this.flash += dt;
    const won = phase === 'won', lost = phase === 'lost', play = calm ? 0 : 1, dx = Math.sin(aim), dy = -Math.cos(aim), back = Math.round(this.kick * 2) * unit;
    const hover = lost ? 26 : Math.sin(time * 2.4) * 3.5 * play - (won ? (calm ? 8 : Math.abs(Math.sin(time * 5)) * 16) : 0);
    const cx = snap(PERCH.x - entrance * 150 + Math.sin(time * 1.3) * 3 * play - dx * back + (this.hurt > 0.2 ? Math.sign(Math.sin(time * 40)) * unit * play : 0)), cy = snap(PERCH.y - entrance * 30 + hover - dy * back);
    layer.clear();
    const tint = lost ? 0x7f8496 : this.hurt > 0.4 ? 0xff9c8c : this.worried && Math.sin(time * 8) > 0.4 ? 0xffc0b0 : WHITE;
    stamp(layer, piece(look.sheet, x, y, w, h, aim < -0.16), cx - px * unit, cy - py * unit, tint);
    this.muzzle.x = cx + dx * REACH;
    this.muzzle.y = cy + dy * REACH;
    // One bright block and a small cross where the shot leaves.
    if (lost || (this.flash > 0.08 && heat < 0.1)) return;
    const big = this.flash < 0.04 ? 3 : 2, mx = snap(this.muzzle.x), my = snap(this.muzzle.y), k = unit / atlas.solid.w;
    layer.sprite(atlas.solid, mx, my, big * 4 * k, 2 * k, 0, 0xffd45e, 1, FILL);
    layer.sprite(atlas.solid, mx, my, 2 * k, big * 4 * k, 0, 0xffd45e, 1, FILL);
    layer.sprite(atlas.solid, mx, my, 4 * k, 4 * k, 0, 0xfffbe0, 1, FILL);
  }
}
