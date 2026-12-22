import Phaser from 'phaser';
import { ART_W, type CharacterArt, type Point } from '../contracts/art';
import { FIELD_H, FIELD_W, TICKS_PER_SECOND } from '../contracts/ids';
import { loadArt, makePuppet, swingArm, type Puppet } from './artTextures';
import { FixedClock } from './clock';

const ROBOT = { x: 270, y: 930, height: 250 };
const FULL_CHARGE = 4 * TICKS_PER_SECOND;
/** An empty beam needs this much before it can start again, so it does not flicker. */
const RESTART = FULL_CHARGE / 4;
const LOCK_HALF_WIDTH = 0.15;
const GROUND = 850;
const MISSILE_EVERY = 48;
const VOLLEY = 4;
const TRAIL = 11;
const LASER_EVERY = 76;
const LASER_TICKS = 34;
const RED = 0xff5a47, GREEN = 0x6fe08a, BLUE = 0x5ab8ff, AMBER = 0xffc873;

interface Enemy { shape: Phaser.GameObjects.Container; core: Phaser.GameObjects.Arc; x: number; y: number; prevX: number; prevY: number; speed: number; hp: number; maxHp: number; sway: number; size: number; flash: number; locked: boolean }
interface Missile { shape: Phaser.GameObjects.Triangle; x: number; y: number; prevX: number; prevY: number; vx: number; vy: number; target: Enemy | null; age: number; alive: boolean; trail: number[] }

export interface SkyStatus { fps: number; ticksPerSecond: number; dropped: number; locking: boolean; empty: boolean; charge: number; aim: number; kills: number }

/** A Phase 1 check of the engine, touch and clock on a real phone. It is not the game: no waves, cards or losing. */
export class SkyTest extends Phaser.Scene {
  readonly clock = new FixedClock();
  private enemies: Enemy[] = [];
  private missiles: Missile[] = [];
  private beams!: Phaser.GameObjects.Graphics;
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private puppets: Puppet[] = [];
  private shown = 0;
  private aim = -Math.PI / 2;
  private held = false;
  private locking = false;
  private empty = false;
  private charge = FULL_CHARGE;
  private laser: { target: Enemy; ticks: number } | null = null;
  private blasts: { x: number; y: number; size: number; age: number }[] = [];
  private kick = 0;
  private rack = 0;
  private kills = 0;
  private ticks = 0;
  private window: { at: number; ticks: number }[] = [];
  private ready = false;

  constructor(private readonly arts: readonly CharacterArt[], private readonly pixelRatio: number) {
    super('sky-test');
  }

  create(): void {
    this.cameras.main.setOrigin(0).setZoom(this.pixelRatio);
    this.drawCity();
    this.beams = this.add.graphics().setBlendMode('ADD').setDepth(3);
    this.add.graphics().fillStyle(0xffffff).fillCircle(8, 8, 8).generateTexture('dot', 16, 16).destroy();
    // Hard caps on particles, so x4 cannot flood a phone.
    this.sparks = this.add.particles(0, 0, 'dot', { lifespan: 420, scale: { start: 0.6, end: 0 }, speed: { min: 50, max: 210 }, tint: [AMBER, 0xffffff, RED], blendMode: 'ADD', maxAliveParticles: 220, emitting: false }).setDepth(4);
    for (let i = 0; i < 26; i++) this.addEnemy(-160 + Math.random() * 640);

    const point = (p: Phaser.Input.Pointer) => {
      const x = p.x / this.pixelRatio, y = Math.min(p.y / this.pixelRatio, this.gun().y - 60);
      this.aim = Math.atan2(y - this.gun().y, x - this.gun().x);
    };
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { this.held = true; point(p); });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => { if (p.isDown) point(p); });
    const release = () => { this.held = false; };
    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', release);
    this.game.events.on(Phaser.Core.Events.HIDDEN, () => { release(); this.clock.reset(); });

    void Promise.all(this.arts.map((a) => loadArt(this, a, (ROBOT.height / 240) * this.pixelRatio))).then(() => {
      this.puppets = this.arts.map((a) => makePuppet(this, a, ROBOT.height).setPosition(ROBOT.x, ROBOT.y).setDepth(5));
      this.showRobot(this.shown);
      this.ready = true;
      this.game.events.emit('sky-ready');
    }).catch((error: unknown) => this.game.events.emit('sky-failed', error));
  }

  showRobot(index: number): void {
    this.shown = index;
    this.puppets.forEach((p, i) => p.setVisible(i === index));
  }

  status(): SkyStatus {
    const first = this.window[0], last = this.window[this.window.length - 1];
    const span = first && last ? last.at - first.at : 0;
    return {
      fps: this.game.loop.actualFps,
      ticksPerSecond: first && last && span > 0 ? ((last.ticks - first.ticks) * 1000) / span : 0,
      dropped: this.clock.dropped,
      locking: this.locking, empty: this.empty, charge: this.charge / FULL_CHARGE, aim: this.aim, kills: this.kills,
    };
  }

  override update(now: number): void {
    if (!this.ready) return;
    // Raw delta: Phaser's smoothed one would make game time drift.
    this.clock.advance(this.game.loop.rawDelta / 1000, () => { this.tick(); return true; });
    this.window.push({ at: now, ticks: this.ticks });
    while (this.window.length > 2 && now - this.window[0]!.at > 1000) this.window.shift();
    this.draw(now);
  }

  /** Where the main gun's light is, so beams start at the muzzle of whichever robot is shown. */
  private gun(): { x: number; y: number } {
    const muzzle = this.arts[this.shown]?.sockets?.muzzle ?? { x: 100, y: 10 };
    const p = this.toField(muzzle), prop = this.puppets[this.shown]?.parts.get('prop');
    const rest = prop?.getData('rest') as Point | undefined;
    return prop && rest ? { x: p.x + prop.x - rest.x, y: p.y + prop.y - rest.y + this.kick * 3 } : p;
  }

  private toField(p: Point): { x: number; y: number } {
    const k = ROBOT.height / 240;
    return { x: ROBOT.x + (p.x - ART_W / 2) * k, y: ROBOT.y + (p.y - 228) * k };
  }

  private tick(): void {
    this.ticks++;
    if (this.empty && this.charge >= RESTART) this.empty = false;
    this.locking = this.held && !this.empty && this.charge > 0;
    if (this.locking) {
      this.charge = Math.max(0, this.charge - 1);
      if (this.charge <= 0) this.empty = true;
    } else this.charge = Math.min(FULL_CHARGE, this.charge + 0.5);

    const gun = this.gun();
    for (const e of this.enemies) {
      e.prevX = e.x; e.prevY = e.y;
      e.y += e.speed / TICKS_PER_SECOND;
      e.x += Math.sin(this.ticks / 40 + e.sway) * 0.35;
      e.flash = Math.max(0, e.flash - 0.12);
      const angle = Math.atan2(e.y - gun.y, e.x - gun.x);
      e.locked = this.locking && e.y > -10 && Math.abs(Phaser.Math.Angle.Wrap(angle - this.aim)) < LOCK_HALF_WIDTH + 0.02;
      if (e.y > GROUND) { this.sparks.explode(5, e.x, e.y); this.recycle(e); }
    }
    if (this.ticks % MISSILE_EVERY === 0) this.volley();
    if (this.ticks % LASER_EVERY === 0) { const target = this.pick(); if (target) { this.laser = { target, ticks: LASER_TICKS }; this.kick = 1; } }
    if (this.laser) {
      const { target } = this.laser;
      if (--this.laser.ticks <= 0) this.laser = null;
      else this.damage(target, 0.09);
    }
    this.kick *= 0.9;
    for (const b of this.blasts) b.age++;
    if (this.blasts[0] && this.blasts[0].age > 16) this.blasts.shift();
    for (const m of this.missiles) this.fly(m);
    if (this.missiles.some((m) => !m.alive)) this.missiles = this.missiles.filter((m) => m.alive);
  }

  /** Only locked enemies while any are locked, otherwise those closest to the ground. A volley spreads over the group. */
  private pick(index = 0): Enemy | null {
    const live = this.enemies.filter((e) => e.y > 0), locked = live.filter((e) => e.locked);
    const group = (locked.length ? locked : live).sort((a, b) => b.y - a.y);
    return group.length ? group[index % group.length]! : null;
  }

  private volley(): void {
    if (this.missiles.length > 60) return;
    const racks = this.arts[this.shown]?.sockets?.racks ?? [{ x: 50, y: 60 }, { x: 150, y: 60 }];
    for (let i = 0; i < VOLLEY; i++) {
      const target = this.pick(i);
      if (!target) return;
      const { x, y } = this.toField(racks[this.rack++ % racks.length]!);
      const side = x < ROBOT.x ? -1 : 1;
      const shape = this.add.triangle(x, y, 0, 20, 5.5, 0, 11, 20, 0xf4eddb).setDepth(4);
      this.missiles.push({ shape, x, y, prevX: x, prevY: y, vx: side * (1 + i * 0.9), vy: -4 - i * 0.5, target, age: 0, alive: true, trail: [] });
    }
  }

  private fly(m: Missile): void {
    m.prevX = m.x; m.prevY = m.y;
    m.trail.push(m.x, m.y);
    if (m.trail.length > TRAIL * 2) m.trail.splice(0, 2);
    m.age++;
    m.target ??= this.pick();
    const target = m.target;
    let hit = false;
    if (target) {
      const dx = target.x - m.x, dy = target.y - m.y, d = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      const speed = Math.min(8.5, 3.4 + m.age * 0.11), turn = Math.min(0.2, 0.03 + m.age * 0.004);
      m.vx += ((dx / d) * speed - m.vx) * turn;
      m.vy += ((dy / d) * speed - m.vy) * turn;
      hit = d < target.size + 8;
    }
    m.x += m.vx; m.y += m.vy;
    // With nothing to chase it flies on and burns out.
    if (hit || m.age > 260) {
      m.alive = false;
      m.shape.destroy();
      if (hit && target) this.damage(target, 1);
      this.blast(m.x, m.y, 17);
      this.sparks.explode(6, m.x, m.y);
    }
  }

  private damage(e: Enemy, amount: number): void {
    e.hp -= amount * (e.locked ? 1.6 : 1);
    e.flash = 1;
    if (e.hp > 0) return;
    this.kills++;
    this.blast(e.x, e.y, e.size * 2.1);
    this.sparks.explode(e.maxHp > 2 ? 26 : 14, e.x, e.y);
    this.recycle(e);
  }

  private blast(x: number, y: number, size: number): void {
    if (this.blasts.length < 24) this.blasts.push({ x, y, size, age: 0 });
  }

  private draw(now: number): void {
    const a = this.clock.alpha;
    for (const e of this.enemies) {
      e.shape.setPosition(e.prevX + (e.x - e.prevX) * a, e.prevY + (e.y - e.prevY) * a).setScale(1 + e.flash * 0.14);
      e.core.setFillStyle(e.locked || e.flash > 0.3 ? 0xfff2c8 : RED);
    }
    const gun = this.gun(), g = this.beams.clear();
    for (const m of this.missiles) {
      m.shape.setPosition(m.prevX + (m.x - m.prevX) * a, m.prevY + (m.y - m.prevY) * a).setRotation(Math.atan2(m.vy, m.vx) + Math.PI / 2);
      const t = m.trail, n = t.length / 2;
      for (let i = 1; i < n; i++) {
        const f = i / n;
        g.lineStyle(1 + 5 * f, GREEN, 0.6 * f * f).lineBetween(t[i * 2 - 2]!, t[i * 2 - 1]!, t[i * 2]!, t[i * 2 + 1]!);
      }
      g.fillStyle(0xe9ffe9, 0.9).fillCircle(m.shape.x - m.vx * 1.4, m.shape.y - m.vy * 1.4, 3.6);
    }
    for (const b of this.blasts) {
      const f = Math.min(1, b.age / 16);
      g.fillStyle(0xfff3d6, 0.75 * (1 - f) * (1 - f)).fillCircle(b.x, b.y, b.size * (0.5 + f * 0.5));
      g.lineStyle(3 * (1 - f) + 0.5, AMBER, 1 - f).strokeCircle(b.x, b.y, b.size * (0.6 + f));
    }
    if (this.locking) {
      const length = 1100;
      g.fillStyle(BLUE, 0.13).fillTriangle(gun.x, gun.y,
        gun.x + Math.cos(this.aim - LOCK_HALF_WIDTH) * length, gun.y + Math.sin(this.aim - LOCK_HALF_WIDTH) * length,
        gun.x + Math.cos(this.aim + LOCK_HALF_WIDTH) * length, gun.y + Math.sin(this.aim + LOCK_HALF_WIDTH) * length);
      g.lineStyle(2, BLUE, 0.7);
      for (const side of [-1, 1]) g.lineBetween(gun.x, gun.y, gun.x + Math.cos(this.aim + side * LOCK_HALF_WIDTH) * length, gun.y + Math.sin(this.aim + side * LOCK_HALF_WIDTH) * length);
      for (const e of this.enemies) if (e.locked) {
        const r = e.size + 9 + Math.sin(now / 90) * 2;
        g.lineStyle(2.5, 0xbfe4ff, 0.95);
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
          g.lineBetween(e.shape.x + sx * r, e.shape.y + sy * r, e.shape.x + sx * r * 0.5, e.shape.y + sy * r);
          g.lineBetween(e.shape.x + sx * r, e.shape.y + sy * r, e.shape.x + sx * r, e.shape.y + sy * r * 0.5);
        }
      }
    }
    if (this.laser) {
      const { shape } = this.laser.target, w = 1 + Math.sin(now / 30) * 0.2;
      g.lineStyle(13 * w, RED, 0.28).lineBetween(gun.x, gun.y, shape.x, shape.y);
      g.lineStyle(6 * w, RED, 0.7).lineBetween(gun.x, gun.y, shape.x, shape.y);
      g.lineStyle(2.2, 0xffe9e2, 1).lineBetween(gun.x, gun.y, shape.x, shape.y);
      g.fillStyle(RED, 0.6).fillCircle(gun.x, gun.y, 9 * w).fillCircle(shape.x, shape.y, 11 * w);
    }

    const robot = this.puppets[this.shown];
    if (!robot) return;
    const p = robot.parts, pulse = Math.sin(now / 480);
    const ease = (name: string, to: number) => { const part = p.get(name); if (part) part.rotation += (to - part.rotation) * 0.18; };
    const lean = Phaser.Math.Clamp((this.aim + Math.PI / 2) * 0.15, -0.12, 0.12);
    ease('head', this.locking ? lean : pulse * 0.02);
    ease('armBack', pulse * 0.02);
    const arm = p.get('armFront');
    if (arm) swingArm(robot, arm.rotation + ((this.locking ? lean : 0) + pulse * 0.02 - this.kick * 0.08 - arm.rotation) * 0.18);
    robot.y = ROBOT.y + this.kick * 3;
    p.get('glow')?.setAlpha(this.laser ? 1 : 0.6 + pulse * 0.12);
  }

  private addEnemy(y: number): void {
    const big = Math.random() < 0.22, size = big ? 25 : Phaser.Math.Between(12, 16);
    const hull = this.add.graphics();
    const poly = (pts: number[][], fill: number) => hull.fillStyle(fill).fillPoints(pts.map(([x = 0, y = 0]) => new Phaser.Math.Vector2(x * size, y * size)), true);
    if (big) {
      poly([[-1, -0.7], [-0.4, -1], [0.4, -1], [1, -0.7], [1, 0.4], [0.45, 1], [-0.45, 1], [-1, 0.4]], 0x4a3f52);
      poly([[-0.8, -0.55], [-0.3, -0.8], [0.3, -0.8], [0.8, -0.55], [0.3, -0.2], [-0.3, -0.2]], 0x7a6780);
    } else {
      poly([[0, 1.15], [-1.1, -0.7], [-0.35, -0.4], [0, -0.85], [0.35, -0.4], [1.1, -0.7]], 0x5d4c66);
      poly([[0, 1.15], [-1.1, -0.7], [-0.35, -0.4]], 0x7f6a88);
    }
    const core = this.add.circle(0, big ? 0.25 * size : 0, size * 0.26, RED);
    const shape = this.add.container(0, y, [hull, core]).setDepth(1);
    const x = Phaser.Math.Between(50, 490), maxHp = big ? 5 : 1.5;
    this.enemies.push({ shape, core, x, y, prevX: x, prevY: y, speed: big ? 26 : Phaser.Math.Between(38, 66), hp: maxHp, maxHp, sway: Math.random() * 6, size, flash: 0, locked: false });
  }

  /** The object is reused for a new enemy, so everything aimed at the old one must let go. */
  private recycle(e: Enemy): void {
    if (this.laser?.target === e) this.laser = null;
    for (const m of this.missiles) if (m.target === e) m.target = null;
    e.x = e.prevX = Phaser.Math.Between(50, 490);
    e.y = e.prevY = -40 - Math.random() * 130;
    e.hp = e.maxHp;
    e.flash = 0;
    e.locked = false;
  }

  private drawCity(): void {
    const g = this.add.graphics();
    g.fillGradientStyle(0x07161a, 0x07161a, 0x12313a, 0x12313a, 1).fillRect(0, 0, FIELD_W, FIELD_H);
    for (let i = 0; i < 46; i++) g.fillStyle(0x9fc3c6, 0.15 + (i % 5) * 0.09).fillRect((i * 197) % FIELD_W, (i * 131) % 700, 2, 2);
    const row = (heights: number[], colour: number, base: number) => {
      const w = FIELD_W / heights.length;
      g.fillStyle(colour);
      heights.forEach((h, i) => g.fillRect(i * w, base - h, w - 3, h + 200));
    };
    row([70, 128, 92, 160, 60, 110, 148, 84, 132, 64, 104], 0x0d262d, 880);
    row([46, 84, 40, 66, 30, 34, 72, 50, 92, 44], 0x13343c, 900);
    for (let i = 0; i < 34; i++) g.fillStyle(AMBER, 0.34).fillRect((i * 83) % FIELD_W, 838 + ((i * 29) % 58), 3, 5);
    g.fillStyle(0x1b434c).fillRect(0, 922, FIELD_W, 40);
    g.fillStyle(0x2d626c).fillRect(0, 922, FIELD_W, 3);
  }
}

export function startSkyTest(parent: HTMLElement, arts: readonly CharacterArt[]): { game: Phaser.Game; scene: SkyTest } {
  // Above 2 the extra pixels cost graphics memory and are hard to see.
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const scene = new SkyTest(arts, ratio);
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
