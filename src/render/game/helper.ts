import type Phaser from 'phaser';
import { ART_H, MOODS, type CharacterArt, type Mood } from '../../contracts/art';
import type { Phase } from '../../contracts/sim';
import { loadArt, makePuppet, type Puppet } from '../artTextures';
import { AIM_LIMIT } from './aim';
import { clamp } from './paint';

/** Where the helper hovers: over the wall guns, beside Rusty's shoulder, clear of his raised gun. */
export const PERCH = { x: 152, y: 832, height: 64 } as const;
const K = PERCH.height / ART_H;

/** The small robot that flies beside Rusty. It fires its own weapon. */
export class Helper {
  private readonly puppet: Puppet;
  private readonly gun: { x: number; y: number };
  private readonly barrel: number;
  private readonly face: number;
  readonly muzzle = { x: 0, y: 0 };
  /** Where its gun points, in radians from straight up. */
  turn = 0;
  private lean = 0;
  private kick = 0;
  private hurt = 0;
  private cheer = 0;
  private slump = 0;
  private mood: Mood = 'calm';
  /** The city is close to falling. */
  worried = false;

  /** `key` names this drawing's textures: a helper looks different at every rank. */
  static async load(scene: Phaser.Scene, art: CharacterArt, key: string, ratio: number): Promise<Helper> {
    const head = art.parts.find(p => p.name === 'head'), { faces } = art;
    await Promise.all([loadArt(scene, art, K * ratio, key),
      ...(head && faces ? MOODS.map(mood => loadArt(scene, { ...art, parts: [{ ...head, svg: faces[mood] }] }, K * ratio, `${key}:${mood}`)) : [])]);
    return new Helper(scene, art, key);
  }

  private constructor(private readonly scene: Phaser.Scene, private readonly art: CharacterArt, private readonly key: string) {
    this.puppet = makePuppet(scene, art, PERCH.height, key).setDepth(6.1);
    const { x, y } = this.puppet.parts.get('prop')!;
    this.gun = { x, y };
    this.barrel = (art.parts.find(p => p.name === 'prop')!.pivot.y - art.sockets!.muzzle.y) * K;
    this.face = this.puppet.parts.get('head')?.x ?? 0;
    this.draw(0, 0, 0, 0, 'combat');
  }

  destroy(): void {
    this.puppet.destroy();
    for (const part of this.art.parts) this.scene.textures.remove(`${this.key}:${part.name}`);
    if (this.art.faces) for (const mood of MOODS) this.scene.textures.remove(`${this.key}:${mood}:head`);
  }

  /** What its face shows: the end of the run first, then pain, then an everyday blink. */
  private feel(time: number, phase: Phase, entrance: number, calm: boolean): Mood {
    if (phase === 'lost' || (phase !== 'won' && (this.hurt > 0.2 || this.worried))) return 'worried';
    if (phase === 'won' || entrance > 0.02) return 'happy';
    return !calm && time % 3.7 < 0.13 ? 'blink' : 'calm';
  }

  clear(): void { this.worried = false; this.turn = this.lean = this.kick = this.hurt = this.cheer = this.slump = 0; }
  shoot(force = 1): void { this.kick = Math.max(this.kick, Math.min(1.6, force)); }
  launch(): void { this.shoot(); }
  flinch(force: number): void { this.hurt = Math.max(this.hurt, force); }

  angleTo(x: number, y: number): number {
    // From where the gun is now: it moves while the helper hovers, tilts and flies in.
    const { puppet, gun } = this, c = Math.cos(puppet.rotation), s = Math.sin(puppet.rotation);
    return clamp(Math.atan2(x - puppet.x - gun.x * c + gun.y * s, puppet.y + gun.x * s + gun.y * c - y), -AIM_LIMIT, AIM_LIMIT);
  }

  /** `entrance` runs from 1 to 0 while it flies in from the side. `calm` leaves only the aiming and the poses. */
  draw(time: number, dt: number, aim: number, heat: number, phase: Phase, entrance = 0, calm = false): void {
    const { puppet, gun } = this, prop = puppet.parts.get('prop')!, glow = puppet.parts.get('glow');
    this.turn = aim;
    this.lean += (aim - this.lean) * (1 - Math.exp(-6 * dt));
    this.cheer += ((phase === 'won' ? 1 : 0) - this.cheer) * (1 - Math.exp(-7 * dt));
    this.slump += ((phase === 'lost' ? 1 : 0) - this.slump) * (1 - Math.exp(-3.2 * dt));
    this.kick *= Math.exp(-12 * dt);
    this.hurt *= Math.exp(-6 * dt);
    const { lean, kick, hurt, cheer, slump } = this, alive = 1 - slump, play = calm ? 0 : 1;
    // Its own rhythm, so that it never moves in step with Rusty.
    const x = PERCH.x - entrance * 150 + (Math.sin(time * 1.3) * 3 * play + lean * 5) * alive + hurt * Math.sin(time * 40) * 3 * play;
    const y = PERCH.y - entrance * 30 + Math.sin(time * 2.4) * 3.5 * alive * play - cheer * (calm ? 8 : Math.abs(Math.sin(time * 5)) * 16) + slump * 34;
    const tilt = clamp(lean * 0.22, -0.2, 0.2) * alive + entrance * 0.3 + cheer * Math.sin(time * 5) * 0.16 * play + slump * 0.35;
    puppet.setPosition(x, y);
    puppet.rotation = tilt;
    const wings = puppet.parts.get('wings');
    if (wings) wings.rotation = Math.sin(time * 9) * 0.05 * alive * play;
    const head = puppet.parts.get('head'), mood = this.feel(time, phase, entrance, calm);
    if (head) {
      if (mood !== this.mood && this.art.faces) head.setTexture(`${this.key}:${mood}:head`);
      // It looks where it aims.
      head.x = this.face + lean * 2.2 * alive;
    }
    this.mood = mood;
    // The gun keeps its line while the body tilts.
    const turn = aim - tilt, dx = Math.sin(turn), dy = -Math.cos(turn), back = kick * 3;
    for (const part of [prop, glow]) if (part) { part.setPosition(gun.x - dx * back, gun.y - dy * back); part.rotation = turn; }
    const c = Math.cos(tilt), s = Math.sin(tilt), mx = gun.x + dx * (this.barrel - back), my = gun.y + dy * (this.barrel - back);
    this.muzzle.x = x + mx * c - my * s;
    this.muzzle.y = y + mx * s + my * c;
    glow?.setAlpha(clamp(0.5 + Math.sin(time * 2.4) * 0.12 + heat * 0.5, 0, 1) * (1 - slump * 0.9));
  }
}
