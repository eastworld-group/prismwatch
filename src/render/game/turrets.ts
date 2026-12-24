import { registerCanvas } from '../artTextures';
import type Phaser from 'phaser';
import { svgDataUri } from '../../art/svg';
import { TURRET_BOX, TURRET_PIVOT, turretArt, turretLook, turretPart } from '../../art/turrets';
import type { PixelSprite } from '../../art/pixel/types';
import type { TurretId } from '../../contracts/ids';
import type { Phase, RunConfig, TurretState } from '../../contracts/sim';
import type { Atlas } from './atlas';
import type { Effects } from './effects';
import type { Enemies } from './enemies';
import { AMBER, clamp, GREEN, ICE, type Layers, LIGHT, WHITE, WORLD } from './paint';
import { grid, piece, snap, sprite, stamp } from './pixels';
import type { QuadLayer } from './quads';

/** Field units for one unit of the drawing: the greatest gun is about 57 tall, the robot about 105. */
const K = 0.48;
/** Behind the robot, and over the shots, so each one comes out of the muzzle and not out of the joint. */
const DEPTH = 4.5;
/** How far the head jumps back when it fires. */
const KICK: Readonly<Record<TurretId, number>> = { 'missile-rack': 3, 'chatter-gun': 2.2, 'cold-lamp': 0, 'spark-pole': 1.5, 'repair-crane': 1.5, 'scrap-mortar': 7 };
/** The mouth of each gun in its sprite, in sprite pixels from the middle of its top edge. */
const MOUTH: Readonly<Record<TurretId, readonly [number, number]>> = { 'missile-rack': [0, 2], 'chatter-gun': [5, 1], 'cold-lamp': [0, 8], 'spark-pole': [0, 3], 'repair-crane': [-12, 16], 'scrap-mortar': [0, 4] };
/** A sprite leans in three bands: its foot stands, the middle moves one pixel, the top two. */
const BANDS = [[0, 0.4, 2], [0.4, 0.66, 1], [0.66, 1, 0]] as const, FOOT = (TURRET_BOX - TURRET_PIVOT.y) * 0.42;
const MEND = 0x6ff5c8, WIDEST = 1.45;

interface Gun {
  readonly id: TurretId; readonly look: number; readonly x: number; readonly y: number;
  readonly base: Phaser.GameObjects.Image | null; readonly head: Phaser.GameObjects.Image | null; readonly look16: PixelSprite | null;
  /** From the joint to the muzzle. */
  readonly reach: number;
  readonly muzzle: { x: number; y: number };
  shots: number; turn: number; kick: number; cooldown: number; age: number;
}

/** The guns on the city wall. They are read from the run itself, so nobody has to announce them. */
export class Turrets {
  private guns: Gun[] = [];
  private config: RunConfig | null = null;
  private worn = '';

  constructor(private readonly scene: Phaser.Scene, private readonly ratio: number, private readonly atlas: Atlas, private readonly layers: Layers, private readonly effects: Effects, private readonly pixels: QuadLayer | null = null) {}

  /** The muzzle of the gun a shot seen here came from, or null. The rules let it start at the joint, and at x4 it has flown a little already. */
  muzzleAt(x: number, y: number): { readonly x: number; readonly y: number } | null {
    for (const g of this.guns) if (Math.abs(g.x - x) < 28 && Math.abs(g.y - y) < 45) return g.muzzle;
    return null;
  }

  private async dress(turrets: readonly TurretState[]): Promise<void> {
    const worn = turrets.map((t) => `${t.turret}-${turretLook(t.level)}@${t.pad}`).join();
    if (worn === this.worn) { for (const g of this.guns) { g.kick = g.turn = 0; g.cooldown = Infinity; } return; }
    this.worn = worn;
    this.strip();
    const looks = turrets.map((t) => this.pixels && sprite(`wall/${t.turret}`));
    if (looks.every(Boolean)) {
      this.guns = turrets.map((t, i) => ({ id: t.turret, look: turretLook(t.level), x: t.x, y: t.y, base: null, head: null, look16: looks[i]!, reach: 0, muzzle: { x: t.x, y: t.y }, shots: 0, turn: 0, kick: 0, cooldown: Infinity, age: 0 }));
      return;
    }
    // The frame is borrowed, so what is needed later is copied now.
    const list = turrets.map((t) => ({ id: t.turret, look: turretLook(t.level), pad: t.pad, x: t.x, y: t.y, art: turretArt(t.turret, t.level) }));
    const size = Math.ceil(TURRET_BOX * K * this.ratio);
    const paint = async (svg: string) => {
      const image = new Image(TURRET_BOX, TURRET_BOX), canvas = document.createElement('canvas');
      image.src = svgDataUri(turretPart(svg));
      await image.decode();
      canvas.width = canvas.height = size;
      canvas.getContext('2d')!.drawImage(image, 0, 0, size, size);
      return canvas;
    };
    const pictures = await Promise.all(list.map(async ({ art }) => [await paint(art.base), await paint(art.head)] as const));
    // Another run may have begun, or the view may be gone.
    if (this.worn !== worn || !this.scene.sys.isActive()) return;
    this.guns = list.map(({ id, look, pad, x, y, art }, i) => {
      const [base, head] = pictures[i]!.map((canvas, part) => {
        const key = `turret-${pad}-${part}`;
        registerCanvas(this.scene, key, canvas);
        return this.scene.add.image(x, y, key).setOrigin(TURRET_PIVOT.x / TURRET_BOX, TURRET_PIVOT.y / TURRET_BOX).setDepth(DEPTH).setScale(0);
      }) as [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
      return { id, look, x, y, base, head, look16: null, shots: 0, reach: (TURRET_PIVOT.y - art.muzzle.y) * K, muzzle: { x, y }, turn: 0, kick: 0, cooldown: Infinity, age: 0 };
    });
  }

  private strip(): void {
    for (const g of this.guns) for (const image of [g.base, g.head]) if (image) { const { key } = image.texture; image.destroy(); this.scene.textures.remove(key); }
    this.guns = [];
  }

  draw(turrets: readonly TurretState[], config: RunConfig, enemies: Enemies, phase: Phase, time: number, dt: number): void {
    if (config !== this.config) {
      this.config = config;
      // One that cannot be painted is only missing from the picture. The next run tries again.
      this.dress(turrets).catch(() => { this.worn = ''; });
    }
    this.pixels?.clear();
    for (let i = 0; i < this.guns.length; i++) { const t = turrets[i]; if (t) this.one(this.guns[i]!, t, enemies, phase, time, dt); }
  }

  private one(g: Gun, t: TurretState, enemies: Enemies, phase: Phase, time: number, dt: number): void {
    const fired = phase === 'combat' && g.id !== 'cold-lamp' && t.cooldown > g.cooldown, lost = phase === 'lost';
    g.cooldown = t.cooldown;
    // The crane has nothing to aim at: it looks over the roofs.
    const dx = t.aimX - g.x, dy = t.aimY - g.y, aim = lost ? (g.x < 270 ? -1.3 : 1.3) : g.id === 'repair-crane' ? Math.sin(time * 0.8 + g.x) * 0.5 : dx * dx + dy * dy < 1 ? 0 : clamp(Math.atan2(dx, -dy), -WIDEST, WIDEST);
    g.turn += (aim - g.turn) * (1 - Math.exp(-(lost ? 3 : fired ? 40 : 13) * dt));
    g.kick = fired ? 1 : g.kick * Math.exp(-11 * dt);
    g.age += dt;
    // It snaps into place on the wall, a little too large at first.
    const f = Math.min(1, g.age / 0.3), size = (1 + 2.2 * (f - 1) ** 3 + 1.2 * (f - 1) ** 2) / this.ratio;
    const s = Math.sin(g.turn), c = -Math.cos(g.turn), back = g.kick * KICK[g.id];
    if (fired) g.shots++;
    if (g.look16) this.stand(g, g.look16, lost);
    if (g.base && g.head) {
    g.base.setScale(size * (1 + g.kick * 0.03), size * (1 - g.kick * 0.03));
    g.head.setScale(size).setPosition(g.x - s * back, g.y - c * back).setRotation(g.turn);
    g.muzzle.x = g.head.x + s * g.reach; g.muzzle.y = g.head.y + c * g.reach;
    }
    if (lost) return;
    if (fired) this.flash(g);
    this.light(g, t, enemies, phase, time);
  }

  /** The gun as a sprite: it leans to where it aims, sinks back when it fires, and a lamp at its foot tells every step of its level. */
  private stand(g: Gun, s: PixelSprite, lost: boolean): void {
    const { unit } = grid, on = this.pixels!, [x, y, w, h] = s.box as [number, number, number, number], left = snap(g.x - (w * unit) / 2), top = snap(g.y + FOOT) - h * unit;
    const lean = g.id === 'repair-crane' ? 0 : Math.round(clamp(g.turn * 1.4, -1, 1)), drop = Math.round(g.kick * Math.min(2, KICK[g.id])), tint = lost ? 0x7f8496 : WHITE, rise = g.age < 0.3 ? Math.round((1 - g.age / 0.3) * 10) : 0;
    for (const [from, to, far] of BANDS) {
      const a = Math.round(from * h), b = Math.round(to * h);
      stamp(on, piece(s.sheet, x, y + a, w, b - a), left + lean * far * unit, top + (a + (far ? drop : 0) + rise) * unit, tint);
    }
    const { solid } = this.atlas, k = unit / solid.w;
    for (let i = 0; i < g.look; i++) { const at = snap(g.x + (i - (g.look - 1) / 2) * 6 * unit), foot = top + (h + rise + 1) * unit; on.sprite(solid, at, foot, 5 * k, 4 * k, 0, 0x08060c, 1); on.sprite(solid, at, foot, 3 * k, 2 * k, 0, lost ? 0x5a5040 : 0xffc95e, 1); }
    const [mx, my] = MOUTH[g.id];
    g.muzzle.x = left + (w / 2 + (g.shots % 2 ? -mx : mx) * (g.id === 'repair-crane' ? 0 : 1) + (g.id === 'repair-crane' ? mx : 0) + lean * 2) * unit; g.muzzle.y = top + my * unit;
  }

  /** What leaves a tube gets its puff of smoke in the scene, with its shot. */
  private flash(g: Gun): void {
    const { effects, atlas } = this, { x, y } = g.muzzle, k = WORLD * (0.7 + g.look * 0.12);
    switch (g.id) {
      case 'chatter-gun': effects.pop(atlas.star, x, y, 0.8 * k, 1.4 * k, 0.07, 0xfff0c0, 1, 0.4, undefined, Math.random() * 3); effects.pop(atlas.glow, x, y, 0.35 * k, 0.7 * k, 0.1, AMBER, 0.9, 0.2); break;
      case 'spark-pole': effects.pop(atlas.star, x, y, 1.2 * k, 2.6 * k, 0.13, 0xffe0ff, 1, 0.3, undefined, Math.random() * 3); effects.pop(atlas.glow, x, y, 0.7 * k, 1.5 * k, 0.2, LIGHT['magenta']!, 1, 0.2); break;
      case 'scrap-mortar':
        effects.pop(atlas.glow, x, y, 0.8 * k, 2 * k, 0.2, 0xff8a3a, 1, 0.2);
        for (let i = 0; i < 3; i++) effects.pop(atlas.smoke, x + (i - 1) * 7, y - i * 4, 0.3 * k, 1.1 * k, 0.6, 0x8f8a86, 0.6, 0.1, this.layers.bodies, i * 2);
        break;
      case 'repair-crane':
        effects.pop(atlas.glow, x, y, 0.5 * k, 1.5 * k, 0.5, MEND, 0.9, 0.3); effects.pop(atlas.ring, g.x, g.y, 0.1, 0.5 * k, 0.5, MEND, 0.7, 0.2);
        for (let i = 0; i < 2 + (g.look >> 1); i++) effects.pop(atlas.plus, g.x + ((i * 17) % 40) - 18, g.y - 30 - i * 9, 0.7, 0.95, 0.5, MEND, 1, 0.5, this.layers.marks, 0, 0, i * 0.09);
        break;
      default: effects.pop(atlas.glow, x, y, 0.4 * k, 0.9 * k, 0.14, GREEN, 0.8, 0.2);
    }
  }

  /** Steady light: the lamp's beams, and the glow of guns that hold energy. */
  private light(g: Gun, t: TurretState, enemies: Enemies, phase: Phase, time: number): void {
    const { fx } = this.layers, { soft, glow, frost, spark } = this.atlas, { x, y } = g.muzzle, beat = 0.85 + 0.15 * Math.sin(time * 4 + g.x);
    if (g.id === 'spark-pole') { if (g.look > 1) fx.sprite(glow, x, y, 0.5 * beat, 0.5 * beat, 0, LIGHT['magenta']!, 0.7); return; }
    if (g.id === 'repair-crane') { fx.sprite(glow, x, y, 0.34 * beat, 0.34 * beat, 0, MEND, 0.55 * beat); return; }
    if (g.id !== 'cold-lamp') return;
    fx.sprite(glow, x, y, 0.4 + g.look * 0.07, 0.4 + g.look * 0.07, 0, ICE, 0.7 * beat);
    if (phase !== 'combat') return;
    // Four beams side by side must not add up to white.
    const share = 1 / Math.sqrt(Math.max(1, t.targets.length));
    for (const id of t.targets) {
      const e = enemies.find(id);
      if (!e || e.dead) continue;
      // Wide, soft and full of snow, unlike a weapon's beam: this is a lamp, and it lights all of what it holds.
      const wide = Math.max(26, e.size * 2.6), from = 10 + g.look * 2;
      fx.line(soft, x, y, e.x, e.y, from * 1.5, wide * 1.5, 0x3f9fff, 0.4 * beat * share, 0.36 * share);
      fx.line(soft, x, y, e.x, e.y, from * 0.7, wide * 0.8, 0x8fd8ff, 0.36 * share, 0.24 * beat * share);
      for (let i = 0; i < 5; i++) { const f = (time * 0.35 + i * 0.2 + g.look * 0.1) % 1, aside = Math.sin(i * 2.4 + time * 2) * 0.3 * wide * f; fx.sprite(spark, x + (e.x - x) * f + aside, y + (e.y - y) * f, 0.42, 0.42, 0, 0xffffff, Math.min(1, f * 6, (1 - f) * 6) * 0.85); }
      fx.sprite(frost, e.x, e.y, wide / 110, wide / 110, time * 0.5, ICE, 0.75);
    }
  }
}
