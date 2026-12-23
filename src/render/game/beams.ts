import type { WeaponState } from '../../contracts/sim';
import { TUNING } from '../../data/tuning';
import { WEAPONS } from '../../data/weapons';
import type { Atlas } from './atlas';
import type { Effects } from './effects';
import type { Enemies } from './enemies';
import { BLUE, clamp, extent, ICE, type Layers, lerp, noise, RED, WORLD } from './paint';

/** Scorch Jet's usual reach. */
const SIDES = [-1, 1] as const;
const JET = WEAPONS.find((w) => w.id === 'scorch-jet'), JET_REACH = JET?.range ?? 330;
const TONGUES = 76;

interface Muzzle { readonly x: number; readonly y: number }
/** How far a point lies from the line between two others. */
const beside = (a: Muzzle, b: Muzzle, x: number, y: number) => {
  const dx = b.x - a.x, dy = b.y - a.y, f = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(x - a.x - dx * f, y - a.y - dy * f);
};

export class Beams {
  private sparkIn = 0;
  /** How hard the gun is burning, for its light. */
  heat = 0;
  /** The flames: 0 out, 1 burning, and where each points. */
  private readonly cones = [0, 1, 2].map(() => ({ flame: 0, at: -Math.PI / 2, lit: false }));
  /** Half the angle of a cone, and how many there are, from gear and cards. */
  half = 0.4;
  jets = 1;
  /** How much further the flame reaches than usual. */
  far = 0;

  constructor(private readonly atlas: Atlas, private readonly layers: Layers, private readonly effects: Effects) {}

  clear(): void { this.heat = 0; for (const cone of this.cones) cone.flame = 0; }

  draw(weapons: readonly WeaponState[], enemies: Enemies, gun: Muzzle, time: number, dt: number, partnerSlot = -1, partner = false): void {
    this.heat = 0;
    this.sparkIn -= dt;
    for (const cone of this.cones) cone.lit = false;
    const spark = this.sparkIn <= 0;
    if (spark) this.sparkIn = 0.05;
    for (let i = 0; i < weapons.length; i++) {
      if ((i === partnerSlot) !== partner) continue;
      const w = weapons[i]!;
      if (w.weapon === 'scorch-jet') { if (w.targets.length) this.point(w, enemies, gun, dt); continue; }
      if (w.weapon !== 'lance-laser' && w.weapon !== 'cryo-beam') continue;
      // A beam from his back or his hip stays thin, so the main gun is what you see.
      const { end } = w, size = i ? 0.45 : 1;
      if (end) {
        // The rules stop at the field's edge. The sky goes on.
        const from = TUNING.gun, k = w.targets.length || end.y > 2 ? 1 : (from.y + extent.sky + 30) / Math.max(1, from.y - end.y);
        this.lance(gun, from.x + (end.x - from.x) * k, from.y + (end.y - from.y) * k, w.ramp, time, spark, w.targets.length > 0, size);
        this.heat = Math.max(this.heat, 0.45 + w.ramp * 0.55);
      }
      for (const id of w.targets) {
        const e = enemies.find(id);
        // The aimed beam is drawn already. The others split off to enemies beside it.
        if (!e || e.dead || (end && beside(gun, end, e.x, e.y) < e.size + 14)) continue;
        if (w.weapon === 'lance-laser') {
          this.lance(gun, e.x, e.y, w.ramp, time, spark, true, size);
          this.heat = Math.max(this.heat, 0.45 + w.ramp * 0.55);
        } else {
          this.cryo(gun, e.x, e.y, time + id, spark);
          this.heat = Math.max(this.heat, 0.35);
        }
      }
    }
    for (const cone of this.cones) {
      cone.flame = clamp(cone.flame + (cone.lit ? dt * 7 : -dt * 4), 0, 1);
      if (cone.flame > 0) this.scorch(gun, time, spark, cone.flame, cone.at);
    }
  }

  /** Turns each cone to the nearest enemy that no cone before it covers, as the rules do. */
  private point(w: WeaponState, enemies: Enemies, gun: Muzzle, dt: number): void {
    for (let n = 0; n < this.cones.length; n++) {
      const cone = this.cones[n]!;
      let near = Infinity, at = cone.at;
      if (n < this.jets) for (const id of w.targets) {
        const e = enemies.find(id);
        if (!e || e.dead) continue;
        const dx = e.x - gun.x, dy = e.y - gun.y, d = dx * dx + dy * dy, a = Math.atan2(dy, dx);
        if (d < near && !this.covered(n, a)) { near = d; at = a; }
      }
      cone.lit = near < Infinity;
      if (!cone.lit) continue;
      cone.at += (at - cone.at) * (cone.flame > 0.05 ? Math.min(1, dt * 14) : 1);
      this.heat = Math.max(this.heat, 0.8);
    }
  }

  private covered(n: number, a: number): boolean {
    for (let k = 0; k < n; k++) if (Math.abs(a - this.cones[k]!.at) < this.half) return true;
    return false;
  }

  /** A roaring wedge: white at the muzzle, orange tongues, then red and smoke where its reach ends. */
  private scorch(gun: Muzzle, time: number, spark: boolean, burn: number, jet: number): void {
    const { fx, trails, shots } = this.layers, { soft, glow, flame, smoke } = this.atlas, reach = (JET_REACH + this.far) * (0.45 + 0.55 * burn), half = this.half;
    const c = Math.cos(jet), s = Math.sin(jet);
    trails.sprite(glow, gun.x + c * reach * 0.55, gun.y + s * reach * 0.55, reach / 62, reach / 62, 0, 0xff5a1e, 0.5 * burn);
    // The body of the flame: a filled wedge under the tongues, so it reads as one jet.
    const wedge = (k: number, to: number, tint: number, a0: number) => { const l = jet - half * k, r = jet + half * k, d = reach * to; fx.quad(this.atlas.solid, gun.x - s * -5, gun.y - c * 5, gun.x - s * 5, gun.y + c * 5, gun.x + Math.cos(r) * d, gun.y + Math.sin(r) * d, gun.x + Math.cos(l) * d, gun.y + Math.sin(l) * d, tint, a0 * burn, 0); };
    const roar = 0.85 + 0.15 * Math.sin(time * 37);
    wedge(0.95, 0.98, 0xff4a14, 0.75 * roar); wedge(0.62, 0.86, 0xff8a2a, 0.8 * roar); wedge(0.3, 0.62, 0xffe0a0, 0.95);
    for (let i = 0; i < TONGUES; i++) {
      const life = time * (1.5 + noise(i) * 0.7) + noise(i + 40), f = life % 1, turn = Math.floor(life);
      const lean = (noise(i * 3 + turn * 7) - 0.5) * 2, a = jet + lean * half * (0.45 + 0.55 * f), far = (0.04 + 0.96 * f) * reach;
      const x = gun.x + Math.cos(a) * far, y = gun.y + Math.sin(a) * far - f * f * 14, size = lerp(0.4, 2.1, f) * (0.75 + noise(i + 9) * 0.5);
      const tint = f < 0.2 ? 0xffe8a0 : f < 0.42 ? 0xffa23a : f < 0.72 ? 0xff6420 : 0xc22a16, alpha = Math.min(1, f * 7) * (f < 0.6 ? 1 : (1 - f) / 0.4) * burn;
      if (i % 5 === 0 && f > 0.5) shots.sprite(smoke, x, y - 12, size * 0.9, size * 0.9, i + time, 0x2a1a18, alpha * 0.6);
      fx.sprite(flame, x, y, size * 0.95, size * 1.2, a + Math.PI / 2 + Math.sin(time * 17 + i) * 0.25, tint, alpha * 0.46);
    }
    fx.line(soft, gun.x, gun.y, gun.x + c * reach * 0.5, gun.y + s * reach * 0.5, 7, 46, 0xffa03c, 0.9 * burn, 0);
    fx.line(soft, gun.x, gun.y, gun.x + c * reach * 0.3, gun.y + s * reach * 0.3, 6, 18, 0xfff3cf, burn, 0);
    fx.sprite(glow, gun.x, gun.y, 0.45, 0.45, 0, 0xffc36a, burn);
    if (spark && burn > 0.5) this.effects.jet(gun.x + c * 40, gun.y + s * 40, 2, 900, 0.42, 4, 0xffb04a, jet, half * 1.8);
  }

  private lance(gun: Muzzle, x: number, y: number, ramp: number, time: number, spark: boolean, hits: boolean, size: number): void {
    const { fx } = this.layers, { soft, glow, flare } = this.atlas;
    const w = size * WORLD * lerp(6, 17, ramp) * (1 + Math.sin(time * 61) * 0.1), hot = lerp(0.62, 1, ramp);
    fx.line(soft, gun.x, gun.y, x, y, w * 2.6, w * 3.2, RED, 0.42 * hot, 0.5 * hot);
    fx.line(soft, gun.x, gun.y, x, y, w * 1.25, w * 1.4, RED, hot, hot);
    fx.line(soft, gun.x, gun.y, x, y, w * 0.55, w * 0.62, 0xffe2d2, 1, 1);
    // Pulses of heat run up the beam, faster as it ramps.
    const dx = x - gun.x, dy = y - gun.y;
    for (let i = 0; i < 3; i++) {
      const f = (time * (1.6 + ramp * 2) + i / 3) % 1;
      fx.sprite(glow, gun.x + dx * f, gun.y + dy * f, w / 26, w / 26, 0, 0xffa07a, 0.7);
    }
    fx.sprite(glow, gun.x, gun.y, 0.3 + w / 34, 0.3 + w / 34, 0, RED, 0.9);
    if (!hits) return;
    fx.sprite(glow, x, y, 0.35 + w / 22, 0.35 + w / 22, 0, RED, 0.9);
    fx.sprite(flare, x, y, 0.3 + ramp * 0.5, 0.3 + ramp * 0.5, time * 5, 0xffe9d8, 1);
    if (spark) this.effects.burst(x, y, ramp > 0.5 ? 3 : 1, 150 + ramp * 120, 0.26, 2.4 + ramp * 1.4, 0xff8a5c);
  }

  /** Two strands that wind round each other: told from the laser by shape, not only by colour. */
  private cryo(gun: Muzzle, x: number, y: number, time: number, spark: boolean): void {
    const { fx } = this.layers, { soft, glow } = this.atlas, dx = x - gun.x, dy = y - gun.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = -dy / d, ny = dx / d, parts = 14;
    fx.line(soft, gun.x, gun.y, x, y, 13 * WORLD, 17 * WORLD, 0x3f9fff, 0.36, 0.32);
    fx.line(soft, gun.x, gun.y, x, y, 2, 2.4, ICE, 0.5, 0.5);
    for (const side of SIDES) {
      let px = gun.x, py = gun.y;
      for (let i = 1; i <= parts; i++) {
        const f = i / parts, bend = Math.sin(f * d * 0.045 - time * 15) * 5.5 * WORLD * side * Math.min(1, (1 - f) * 6);
        const qx = gun.x + dx * f + nx * bend, qy = gun.y + dy * f + ny * bend;
        fx.line(soft, px, py, qx, qy, 2.4, 2.4, 0x86cdf5, 0.62, 0.62);
        px = qx; py = qy;
      }
    }
    fx.sprite(glow, gun.x, gun.y, 0.3, 0.3, 0, BLUE, 0.8);
    fx.sprite(glow, x, y, 0.5, 0.5, 0, 0x7fd0ff, 0.85);
    if (spark && Math.random() < 0.6) this.effects.burst(x, y, 1, 70, 0.4, 2.6, ICE);
  }
}
