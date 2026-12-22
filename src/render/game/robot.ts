import Phaser from 'phaser';
import { ART_H, ART_W, type CharacterArt } from '../../contracts/art';
import type { Phase } from '../../contracts/sim';
import { loadArt, makePuppet, swingArm, type Puppet } from '../artTextures';
import { clamp, lerp } from './paint';

/** Where the robot stands. It is posed at `height` and drawn at `scale` of that. Its muzzle and racks then land on TUNING.gun and TUNING.racks. */
export const STAND = { x: 270, y: 915, height: 250, scale: 0.6 } as const;
const S = STAND.scale;
const K = STAND.height / ART_H;
const UPPER = ['back', 'armBack', 'head', 'armFront', 'prop', 'glow'] as const;

export class Robot {
  private readonly puppet: Puppet;
  private readonly rest = new Map<string, { x: number; y: number }>();
  private readonly barrel: { x: number; y: number };
  readonly muzzle = { x: 0, y: 0 };
  /** Kicks fall back to 0 on their own. */
  private rack = 0;
  private gun = 0;
  private hurt = 0;
  private sway = 0;
  private lean = 0;
  private cheer = 0;
  private slump = 0;
  private tinted = false;

  /** `key` names this drawing's textures: a robot looks different at every tier. */
  static async load(scene: Phaser.Scene, art: CharacterArt, key: string, ratio: number): Promise<Robot> {
    await loadArt(scene, art, K * S * ratio, key);
    return new Robot(scene, art, key);
  }

  private constructor(private readonly scene: Phaser.Scene, private readonly art: CharacterArt, private readonly key: string) {
    this.puppet = makePuppet(scene, art, STAND.height, key).setPosition(STAND.x, STAND.y).setDepth(6);
    for (const [name, part] of this.puppet.parts) this.rest.set(name, { x: part.x, y: part.y });
    const muzzle = art.sockets?.muzzle ?? { x: ART_W / 2, y: 20 }, hand = art.parts.find((p) => p.name === 'prop')?.pivot ?? muzzle;
    this.barrel = { x: (muzzle.x - hand.x) * K, y: (muzzle.y - hand.y) * K };
    this.draw(0, 0, null, 0, 'combat');
  }

  /** Takes the drawing and its textures away, to make room for another robot. */
  destroy(): void {
    this.puppet.destroy();
    for (const part of this.art.parts) this.scene.textures.remove(`${this.key}:${part.name}`);
  }

  clear(): void {
    this.rack = this.gun = this.hurt = this.lean = this.cheer = this.slump = 0;
  }

  launch(heavy: boolean): void { this.rack = Math.min(1.6, Math.max(this.rack, heavy ? 1.6 : 0.8)); }
  shoot(force = 1): void { this.gun = Math.max(this.gun, force); }
  /** `force` 0 to 1. */
  flinch(force: number): void { this.hurt = Math.max(this.hurt, 0.45 + force * 0.55); this.sway = Math.random() < 0.5 ? -1 : 1; }

  /** `aim` is the angle from straight up that it should face, or null for nothing to face. `heat` lights the muzzle. */
  draw(time: number, dt: number, aim: number | null, heat: number, phase: Phase): void {
    const { puppet, rest } = this, p = puppet.parts;
    const ease = 1 - Math.exp(-11 * dt), won = phase === 'won', lost = phase === 'lost';
    this.lean += ((aim === null ? Math.sin(time * 0.8) * 0.12 : aim) - this.lean) * ease;
    this.cheer += ((won ? 1 : 0) - this.cheer) * (1 - Math.exp(-7 * dt));
    this.slump += ((lost ? 1 : 0) - this.slump) * (1 - Math.exp(-3.2 * dt));
    this.rack *= Math.exp(-10 * dt); this.gun *= Math.exp(-14 * dt); this.hurt *= Math.exp(-7 * dt);
    const { cheer, slump, hurt } = this, breath = Math.sin(time * 2.1) * 0.9 * (1 - slump * 0.6);
    const hop = cheer * Math.abs(Math.sin(time * 6.4)) * 15, jolt = hurt * this.sway;

    puppet.setPosition(STAND.x + jolt * 5 * S, STAND.y + (slump * 2 - hop) * S);
    // It lands with weight: a little wider and lower at the bottom of each hop.
    const squash = cheer * Math.max(0, 1 - hop / 5) * 0.045 + hurt * 0.03;
    puppet.setScale(S * (1 + squash), S * (1 - squash - slump * 0.035));
    puppet.rotation = jolt * 0.035 + cheer * Math.sin(time * 6.4) * 0.03;

    const drop = { head: slump * 13 + hurt * 5, back: slump * 5, armBack: slump * 7, armFront: slump * 9, prop: 0, glow: 0 };
    const arm = clamp(this.lean * 0.12, -0.1, 0.1) - this.gun * 0.05 + heat * Math.sin(time * 47) * 0.006 + slump * 0.2 - cheer * 0.1;
    if (p.has('armFront')) swingArm(puppet, arm);
    for (const name of UPPER) {
      const part = p.get(name), at = rest.get(name);
      if (!part || !at) continue;
      // swingArm has just placed the gun and its light. Everything else starts from rest.
      if (name !== 'prop' && name !== 'glow') part.setPosition(at.x, at.y);
      part.y += breath + drop[name];
    }
    const gunTurn = clamp(this.lean * 0.16, -0.12, 0.12) + slump * 0.42 + cheer * Math.sin(time * 6.4) * 0.08, prop = p.get('prop');
    for (const name of ['prop', 'glow'] as const) {
      const part = p.get(name);
      if (!part) continue;
      part.rotation = gunTurn;
      part.x -= Math.sin(gunTurn) * this.gun * 7; part.y += Math.cos(gunTurn) * this.gun * 7 + slump * 10;
    }
    const head = p.get('head');
    if (head) { head.rotation = lerp(clamp(this.lean * 0.42, -0.24, 0.24), 0.3, slump) + jolt * 0.22 + cheer * Math.sin(time * 12.8) * 0.06; head.x += this.lean * 3; }
    const back = p.get('back');
    if (back) { back.y += this.rack * 8; back.x -= this.rack * 2; back.rotation = -this.rack * 0.07; }
    const fist = p.get('armBack');
    if (fist) fist.rotation = cheer * (1.95 + Math.sin(time * 12.8) * 0.2) + breath * 0.012 - slump * 0.14 - hurt * 0.2;

    if (prop) {
      const c = Math.cos(gunTurn), s = Math.sin(gunTurn);
      this.muzzle.x = puppet.x + S * (prop.x + this.barrel.x * c - this.barrel.y * s);
      this.muzzle.y = puppet.y + S * (prop.y + this.barrel.x * s + this.barrel.y * c);
    }
    p.get('glow')?.setAlpha(clamp(0.55 + Math.sin(time * 2.1) * 0.12 + heat * 0.5, 0, 1) * (1 - slump * 0.85));

    const red = hurt > 0.55;
    if (red !== this.tinted) {
      this.tinted = red;
      for (const [name, part] of p) if (name !== 'glow') { if (red) part.setTint(0xff9c8c); else part.clearTint(); }
    }
  }
}
