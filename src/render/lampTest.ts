import Phaser from 'phaser';
import type { CharacterArt } from '../contracts/art';
import { FIELD_H, FIELD_W, TICKS_PER_SECOND } from '../contracts/ids';
import { loadArt, makePuppet, swingArm, type Puppet } from './artTextures';
import { FixedClock } from './clock';

const LAMP = { x: 270, y: 742 };
const WICK = { x: 128, y: 936, height: 210 };
const FULL_LIGHT = 4 * TICKS_PER_SECOND;
/** An empty lamp needs this much before it can be lit again, so it does not flicker. */
const RELIGHT = FULL_LIGHT / 4;
const BEAM_HALF_ANGLE = 0.17;
const BEAM_LENGTH = 1100;

interface Shard { shape: Phaser.GameObjects.Polygon; y: number; prevY: number; speed: number; heat: number; spin: number }

export interface LampStatus { fps: number; ticksPerSecond: number; dropped: number; lit: boolean; empty: boolean; meter: number; aim: number }

/** A Phase 1 check of the engine, touch and clock on a real phone. It is not the game and will be replaced. */
export class LampTest extends Phaser.Scene {
  readonly clock = new FixedClock();
  private shards: Shard[] = [];
  private beam!: Phaser.GameObjects.Graphics;
  private lamp!: Phaser.GameObjects.Arc;
  private puppets: Puppet[] = [];
  private shown = 0;
  private aim = -Math.PI / 2;
  private held = false;
  private lit = false;
  private empty = false;
  private meter = FULL_LIGHT;
  private ticks = 0;
  private tickWindow: { at: number; ticks: number }[] = [];
  private ready = false;

  constructor(private readonly arts: readonly CharacterArt[], private readonly pixelRatio: number) {
    super('lamp-test');
  }

  create(): void {
    this.cameras.main.setOrigin(0).setZoom(this.pixelRatio);
    this.drawBackdrop();
    this.beam = this.add.graphics().setBlendMode('ADD').setDepth(2);
    this.lamp = this.add.circle(LAMP.x, LAMP.y, 13, 0xffd28a).setDepth(4);
    for (let i = 0; i < 26; i++) this.addShard(-Math.random() * FIELD_H * 0.9 + 420);

    const point = (p: Phaser.Input.Pointer) => {
      const x = p.x / this.pixelRatio, y = Math.min(p.y / this.pixelRatio, LAMP.y - 60);
      this.aim = Math.atan2(y - LAMP.y, x - LAMP.x);
    };
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { this.held = true; point(p); });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => { if (p.isDown) point(p); });
    const release = () => { this.held = false; };
    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', release);
    this.game.events.on(Phaser.Core.Events.HIDDEN, () => { release(); this.clock.reset(); });

    void Promise.all(this.arts.map((a) => loadArt(this, a, (WICK.height / 240) * this.pixelRatio))).then(() => {
      this.puppets = this.arts.map((a) => makePuppet(this, a, WICK.height).setPosition(WICK.x, WICK.y).setDepth(5));
      this.showWick(this.shown);
      this.ready = true;
      this.game.events.emit('lamp-ready');
    }).catch((error: unknown) => this.game.events.emit('lamp-failed', error));
  }

  showWick(index: number): void {
    this.shown = index;
    this.puppets.forEach((p, i) => p.setVisible(i === index));
  }

  status(): LampStatus {
    const first = this.tickWindow[0], last = this.tickWindow[this.tickWindow.length - 1];
    const span = first && last ? last.at - first.at : 0;
    return {
      fps: this.game.loop.actualFps,
      ticksPerSecond: first && last && span > 0 ? ((last.ticks - first.ticks) * 1000) / span : 0,
      dropped: this.clock.dropped,
      lit: this.lit,
      empty: this.empty,
      meter: this.meter / FULL_LIGHT,
      aim: this.aim,
    };
  }

  override update(now: number): void {
    if (!this.ready) return;
    // Raw delta: Phaser's smoothed one would make game time drift.
    this.clock.advance(this.game.loop.rawDelta / 1000, () => { this.tick(); return true; });
    this.tickWindow.push({ at: now, ticks: this.ticks });
    while (this.tickWindow.length > 2 && now - this.tickWindow[0]!.at > 1000) this.tickWindow.shift();
    this.draw(now);
  }

  private tick(): void {
    this.ticks++;
    if (this.empty && this.meter >= RELIGHT) this.empty = false;
    this.lit = this.held && !this.empty && this.meter > 0;
    if (this.lit) {
      this.meter -= 1;
      if (this.meter <= 0) this.empty = true;
    } else this.meter = Math.min(FULL_LIGHT, this.meter + 0.5);

    for (const s of this.shards) {
      s.prevY = s.y;
      s.y += s.speed / TICKS_PER_SECOND;
      const angle = Math.atan2(s.y - LAMP.y, s.shape.x - LAMP.x);
      const inBeam = this.lit && Math.abs(Phaser.Math.Angle.Wrap(angle - this.aim)) < BEAM_HALF_ANGLE + 0.03;
      s.heat = Phaser.Math.Clamp(s.heat + (inBeam ? 1 / 45 : -1 / 120), 0, 1);
      if (s.heat >= 1) { this.burst(s.shape.x, s.y); this.recycle(s); }
      else if (s.y > 800) this.recycle(s);
    }
  }

  private draw(now: number): void {
    const a = this.clock.alpha;
    for (const s of this.shards) {
      s.shape.y = s.prevY + (s.y - s.prevY) * a;
      s.shape.rotation = s.spin * s.shape.y * 0.01;
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(COLD, HOT, 100, s.heat * 100);
      s.shape.setFillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
    }
    this.beam.clear();
    const on = this.lit;
    if (on) {
      for (const [spread, alpha] of [[1, 0.1], [0.66, 0.12], [0.33, 0.16]] as const) {
        const w = BEAM_HALF_ANGLE * spread;
        this.beam.fillStyle(0xffc873, alpha).fillTriangle(
          LAMP.x, LAMP.y,
          LAMP.x + Math.cos(this.aim - w) * BEAM_LENGTH, LAMP.y + Math.sin(this.aim - w) * BEAM_LENGTH,
          LAMP.x + Math.cos(this.aim + w) * BEAM_LENGTH, LAMP.y + Math.sin(this.aim + w) * BEAM_LENGTH,
        );
      }
    }
    const pulse = Math.sin(now / 420);
    this.lamp.setScale(on ? 1.5 : 1 + pulse * 0.06).setAlpha(this.empty ? 0.35 : 1);

    const wick = this.puppets[this.shown];
    if (!wick) return;
    const p = wick.parts;
    const lift = on ? 1 : 0;
    const ease = (name: string, to: number) => { const part = p.get(name); if (part) part.rotation += (to - part.rotation) * 0.18; };
    ease('head', on ? Phaser.Math.Clamp((this.aim + Math.PI / 2) * 0.12, -0.12, 0.12) : pulse * 0.02);
    const arm = p.get('armFront');
    if (arm) swingArm(wick, arm.rotation + (-0.16 * lift + pulse * 0.025 - arm.rotation) * 0.18);
    ease('armBack', 0.1 * lift - pulse * 0.02);
    ease('body', pulse * 0.006);
    p.get('glow')?.setAlpha(on ? 1 : 0.62 + pulse * 0.1);
  }

  private addShard(y: number): void {
    const r = Phaser.Math.Between(9, 21);
    const pts: number[] = [];
    const n = Phaser.Math.Between(5, 7);
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2, d = r * Phaser.Math.FloatBetween(0.65, 1.1);
      pts.push(Math.cos(t) * d + r, Math.sin(t) * d + r);
    }
    const shape = this.add.polygon(Phaser.Math.Between(40, 500), y, pts, 0x4a6b74).setDepth(1);
    this.shards.push({ shape, y, prevY: y, speed: Phaser.Math.Between(26, 60), heat: 0, spin: Phaser.Math.FloatBetween(-1.4, 1.4) });
  }

  private recycle(s: Shard): void {
    s.y = s.prevY = -30 - Math.random() * 160;
    s.shape.x = Phaser.Math.Between(40, 500);
    s.heat = 0;
  }

  private burst(x: number, y: number): void {
    for (let i = 0; i < 7; i++) {
      const t = Math.random() * Math.PI * 2, d = Phaser.Math.Between(26, 62);
      const bit = this.add.triangle(x, y, 0, 8, 5, 0, 10, 8, 0xffd99a).setBlendMode('ADD').setDepth(3);
      this.tweens.add({ targets: bit, x: x + Math.cos(t) * d, y: y + Math.sin(t) * d, angle: 200, alpha: 0, duration: 420, ease: 'Cubic.easeOut', onComplete: () => bit.destroy() });
    }
  }

  private drawBackdrop(): void {
    const g = this.add.graphics();
    g.fillStyle(0x07161a).fillRect(0, 0, FIELD_W, FIELD_H);
    // The shattered moon: one large piece, with the rest drifting off to the upper right.
    g.fillStyle(0x17343b).fillCircle(392, 132, 68);
    const cut = (points: number[][], colour: number) => g.fillStyle(colour).fillPoints(points.map(([x, y]) => new Phaser.Math.Vector2(x, y)), true);
    cut([[404, 56], [420, 88], [410, 112], [438, 128], [430, 156], [472, 176], [480, 50]], 0x07161a);
    cut([[424, 62], [450, 70], [440, 96], [428, 90]], 0x17343b);
    cut([[452, 92], [476, 112], [470, 134], [446, 116]], 0x17343b);
    cut([[446, 146], [468, 148], [464, 168]], 0x17343b);
    cut([[486, 74], [500, 82], [490, 94]], 0x17343b);
    g.fillStyle(0x0b2127).fillPoints([[0, 800], [120, 760], [240, 812], [380, 770], [540, 818], [540, 960], [0, 960]].map(([x, y]) => new Phaser.Math.Vector2(x, y)), true);
    g.fillStyle(0x1c3d44).fillPoints([[238, 770], [302, 770], [326, 960], [214, 960]].map(([x, y]) => new Phaser.Math.Vector2(x, y)), true);
    g.fillStyle(0x2a545c).fillRect(228, 762, 84, 10).fillTriangle(236, 722, 304, 722, 270, 694);
    g.fillStyle(0x0e2a30).fillRect(244, 722, 52, 40);
    g.fillStyle(0x0f2a30).fillPoints([[0, 926], [190, 916], [350, 932], [540, 914], [540, 960], [0, 960]].map(([x, y]) => new Phaser.Math.Vector2(x, y)), true);
  }
}

const COLD = Phaser.Display.Color.ValueToColor(0x4a6b74);
const HOT = Phaser.Display.Color.ValueToColor(0xffd99a);

export function startLampTest(parent: HTMLElement, arts: readonly CharacterArt[]): { game: Phaser.Game; scene: LampTest } {
  // Above 2 the extra pixels cost graphics memory and are hard to see.
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const scene = new LampTest(arts, ratio);
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    parent,
    backgroundColor: '#07161a',
    scale: { mode: Phaser.Scale.FIT, width: FIELD_W * ratio, height: FIELD_H * ratio },
    banner: false,
    audio: { noAudio: true },
    scene,
  });
  return { game, scene };
}
