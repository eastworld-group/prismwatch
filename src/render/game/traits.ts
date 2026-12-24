import type { BossTrait, BossTraitKind } from '../../contracts/content';
import type { WeaponId } from '../../contracts/ids';
import type { BossState, SimState } from '../../contracts/sim';
import { ascensionRules } from '../../data/ascension';
import { ENEMIES } from '../../data/enemies';
import { WEAPONS } from '../../data/weapons';
import type { PicName } from './atlas';
import type { Effects } from './effects';
import { AMBER, clamp, extent, GREEN, LIGHT, RED, WHITE } from './paint';
import type { Pose, Rig } from './rig';
import { ease } from './rigs';

const GLASS = 0x93ebff, MINT = 0x65ffbe;
const icons = {
  popgun: 'slug', 'seeker-missiles': 'missile', 'siege-rocket': 'rocket', 'buzz-blade': 'blade',
  'lance-laser': 'flare', 'cryo-beam': 'crystal', 'scorch-jet': 'flame', 'rail-driver': 'bolt',
  'arc-coil': 'star', 'gravity-charge': 'charge', 'shield-pylon': 'shield', 'ray-gun': 'ring', 'sonic-horn': 'shock',
} as const satisfies Record<WeaponId, PicName>;
const colours = new Map(WEAPONS.map(w => [w.id, LIGHT[w.colour]]));
const machines = ENEMIES.map(e => e.id !== 'warhead' && e.id !== 'dart');

/** One set per rig. Event accents use real seconds, even when several ticks pass per frame. */
export class Traits {
  private readonly kinds = new Set<BossTraitKind>();
  private plated = false;
  private blink = -1;
  private overtime = 0;
  private trailX = 0;
  private trailY = 0;
  private tracking = false;
  private brood = 0;

  constructor(private readonly rig: Rig, private readonly effects: Effects) {}

  reset(defs: readonly BossTrait[] = []): void {
    this.kinds.clear();
    for (const def of defs) this.kinds.add(def.kind);
    this.plated = this.tracking = false;
    this.blink = -1;
    this.overtime = this.brood = 0;
  }

  event(kind: BossTraitKind, on: boolean, x: number, y: number, calm: boolean, counting: boolean): void {
    const { atlas } = this.rig, fx = this.effects;
    if (kind === 'brood' && !this.brood) {
      this.brood = 0.45;
      fx.pop(atlas.glow, x, y, 1, calm ? 1 : 2, 0.4, AMBER, 0.7, 0, this.rig.layers.foeLight);
      if (!calm) fx.jet(x, y, 9, 330, 0.42, 5, AMBER, Math.PI / 2, 2.1);
    } else if (kind === 'shell' && !on && !calm) {
      fx.pop(atlas.flare, x, y, 2, 4, 0.38, WHITE, 0.95, 0, this.rig.layers.foeLight);
    } else if (kind === 'countdown' && !(on && counting)) {
      const tint = on ? RED : MINT;
      fx.pop(atlas.ring, x, y, 1.7, calm ? 1.7 : on ? 4 : 0.3, 0.48, tint, 0.9, 0, this.rig.layers.foeLight);
      if (!calm && !on) fx.burst(x, y, 5, 270, 0.4, 5, tint);
      if (on) fx.pop(atlas.glow, x, 876, 2, calm ? 2 : 4, 0.5, RED, 0.7);
    }
  }

  /** Use the authoritative position through the jump and the following interpolated frame. */
  snap(t: BossState['trait'], tick: number, x: number, y: number, calm: boolean): boolean {
    if (t.blinked < 0) return false;
    const fresh = this.blink !== t.blinked;
    if (fresh && !calm && tick - t.blinked <= 8) {
      const { atlas, x: oldX, y: oldY } = this.rig;
      for (let i = -1; i <= 1; i++) {
        this.effects.pop(atlas.flare, oldX, oldY + i * 38, 2, 0.1, 0.26, GLASS, 1, 0, this.rig.layers.foeLight);
        this.effects.pop(atlas.flare, x, y + i * 38, 0.4, 2, 0.3, GLASS, 1, 0, this.rig.layers.foeLight);
      }
    }
    this.blink = t.blinked;
    return fresh || tick - t.blinked <= 8;
  }

  draw(state: Readonly<SimState>, pose: Pose, radius: number, shield: number, dt: number, calm: boolean): void {
    const { rig, kinds } = this, { x, y, atlas, layers } = rig, { foes, under, foeLight } = layers;
    const b = state.boss!, t = b.trait, r = radius + 28;
    this.brood = Math.max(0, this.brood - dt);
    pose.shut = ease(pose.shut, t.shut, dt, 17);
    pose.sunk = ease(pose.sunk, t.sunk, dt, 18);
    pose.count = ease(pose.count, t.count, dt, 24);
    if (pose.shut > 0.5) rig.shade = 0x8297aa;
    if (shield > 0) {
      const k = r / 78;
      foes.sprite(atlas.ring, x, y, k * 1.3, k, 0, GLASS, calm ? 0.8 : 0.8 + 0.16 * Math.sin(pose.t * 5));
      if (kinds.has('plates')) {
        foes.sprite(atlas.disc, x, y, k * 1.3, k, 0, GLASS, 0.18);
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          foes.sprite(atlas.cell, x + Math.cos(a) * r * 1.12, y + Math.sin(a) * r * 0.86, 0.74, 0.74, a, GLASS, 0.85);
        }
      }
    } else if (this.plated && !calm) {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        this.effects.burst(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r, 3, 390, 0.46, 6, GLASS);
      }
    }
    this.plated = shield > 0 && kinds.has('plates');

    if (t.count > 0) {
      this.dial(r + 12, pose.count, t.count > 0.7 ? RED : AMBER, 9);
      this.dial(r, t.stopped, MINT, 6);
    }
    if (pose.sunk > 0.01) {
      const k = pose.sunk, tint = t.sunk > 0.7 ? RED : AMBER;
      for (let side = -1; side <= 1; side += 2) {
        const at = x + side * radius * 0.7;
        under.line(atlas.soft, at, -extent.sky, at, y, 10, 36, tint, 0.2, 0.85);
      }
      layers.ground.sprite(atlas.disc, x, 872, 0.6 + 2 * k, 0.15 + k * 0.44, 0, 0x110b1c, 0.8);
      foes.sprite(atlas.ring, x, 872, 0.6 + 2 * k, 0.15 + k * 0.44, 0, tint, 0.9);
    }
    if (kinds.has('helpers') && !b.stunned && pose.health < 1) {
      this.overtime ||= ascensionRules(state.config.ascension).overtime;
      const p = state.enemies;
      if (state.waveTick < this.overtime) for (let i = 0, n = 0; i < p.count && n < 8; i++) {
        if (p.id[i] === b.id || p.hp[i]! <= 0 || !machines[p.kind[i]!]) continue;
        under.line(atlas.solid, p.x[i]!, p.y[i]!, x, y, 2, 3, GREEN, 0.65, 1);
        n++;
      }
    }
    if (kinds.has('engine')) {
      const heat = 1 - pose.health;
      foeLight.sprite(atlas.glow, x, y, 2 + heat * 4, 1 + heat * 3, 0, 0xff4812, heat);
      for (let i = -1; i <= 1; i++) foeLight.sprite(atlas.flame, x + i * radius * 0.6, y - radius * 0.7, 1.4, 1 + heat * 2, 0, AMBER, heat);
    }
    if (calm) this.tracking = false;
    if (kinds.has('orbit') && !calm) {
      // Extend the wake past the hull even at normal speed, and cap its length at x4.
      if (this.tracking) {
        const dx = this.trailX - x, dy = this.trailY - y, d = Math.hypot(dx, dy);
        if (d > 3) {
          const far = (radius + Math.min(d * 2, 90)) / d, near = radius * 0.6 / d;
          under.line(atlas.soft, x + dx * far, y + dy * far, x + dx * near, y + dy * near, 6, 68, GLASS, 0, 0.95);
        }
      }
      this.trailX = this.tracking ? ease(this.trailX, x, dt, 3) : x;
      this.trailY = this.tracking ? ease(this.trailY, y, dt, 3) : y;
      this.tracking = true;
    }
  }

  /** Two concentric tracks. One quad per division, including unlit divisions. */
  private dial(r: number, share: number, tint: number, width: number): void {
    const { x, y, layers, atlas } = this.rig, step = Math.PI / 7;
    for (let i = 0; i < 14; i++) {
      const a = (i + 0.5) * step, light = clamp(share * 14 - i, 0, 1);
      layers.foes.sprite(atlas.solid, x + r * Math.sin(a), y - r * Math.cos(a), r * 0.42 / 8, width / 8, a, light ? tint : 0x202436, light ? 0.45 + 0.55 * light : 0.78);
    }
  }

  badge(weapon: WeaponId, y: number, alpha: number): void {
    const { atlas, layers: { warn } } = this.rig, icon = atlas[icons[weapon]], k = 24 / Math.max(icon.w, icon.h);
    warn.sprite(atlas.disc, 482, y, 0.28, 0.28, 0, colours.get(weapon) ?? WHITE, alpha);
    warn.sprite(atlas.disc, 482, y, 0.22, 0.22, 0, 0x080e20, alpha);
    warn.sprite(icon, 482, y, k, k, weapon === 'lance-laser' ? -0.8 : 0, WHITE, alpha);
  }
}
