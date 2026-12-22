import type { EntityId } from '../../contracts/ids';
import type { FocusState, WeaponState } from '../../contracts/sim';
import { TUNING } from '../../data/tuning';
import { WEAPONS } from '../../data/weapons';
import type { Atlas } from './atlas';
import type { Effects } from './effects';
import type { Enemies } from './enemies';
import { BLUE, clamp, ICE, type Layers, lerp, noise, RED, WHITE } from './paint';

/** Half the opening of the lock beam, from the same number the rules use. */
const HALF = Math.acos(TUNING.focus.halfAngleCos);
const LENGTH = 1400;
/** Scorch Jet's reach, and its half angle at each rank, from the numbers the rules use. */
const JET = WEAPONS.find((w) => w.id === 'scorch-jet'), JET_REACH = JET?.range ?? 330;
const JET_HALF = [0, 1, 2, 3].map((rank) => Math.acos(JET?.ranks[rank]?.stats['cone'] ?? 0.92));
const TONGUES = 76;

interface Muzzle { readonly x: number; readonly y: number }

export class Beams {
  /** 0 closed, 1 open. */
  private open = 0;
  private aim = -Math.PI / 2;
  private sparkIn = 0;
  /** The enemy the hottest beam is on, for the robot to look at. */
  target: EntityId = 0;
  heat = 0;
  /** The flame: 0 out, 1 burning, and where it points. */
  private flame = 0;
  private jet = -Math.PI / 2;
  private jetHalf = 0.4;

  constructor(private readonly atlas: Atlas, private readonly layers: Layers, private readonly effects: Effects) {}

  clear(): void { this.open = this.flame = 0; this.target = 0; this.heat = 0; }

  /** The lock beam. Its shape is exactly what the rules test, so what looks lit is lit. */
  cone(focus: FocusState, time: number, dt: number): void {
    const { gun } = TUNING, { under } = this.layers, { solid, soft, glow } = this.atlas;
    if (focus.active) this.aim = Math.atan2(focus.y - gun.y, focus.x - gun.x);
    this.open = focus.active ? Math.min(1, this.open + dt * 12) : Math.max(0, this.open - dt * 8);
    if (this.open <= 0) return;
    const wide = HALF * (0.35 + 0.65 * this.open), low = focus.capacity > 0 && focus.light / focus.capacity < 0.2;
    const power = this.open * (focus.byAuto ? 0.7 : 1) * (low ? 0.72 + 0.28 * Math.sin(time * 26) : 1);
    const lx = Math.cos(this.aim - wide), ly = Math.sin(this.aim - wide), rx = Math.cos(this.aim + wide), ry = Math.sin(this.aim + wide);
    const strip = (from: number, to: number, a0: number, a1: number) =>
      under.quad(solid, gun.x + lx * from, gun.y + ly * from, gun.x + rx * from, gun.y + ry * from, gun.x + rx * to, gun.y + ry * to, gun.x + lx * to, gun.y + ly * to, BLUE, a0 * power, a1 * power);
    strip(0, 420, 0.42, 0.2);
    strip(420, LENGTH, 0.2, 0.11);
    // Bars running outward show which way it reaches.
    for (let i = 0; i < 4; i++) {
      const f = (time * 0.75 + i / 4) % 1, at = 60 + f * 1000;
      strip(at, at + 16 + f * 26, 0, 0.17 * (1 - f));
    }
    for (const [x, y] of [[lx, ly], [rx, ry]] as const) {
      under.line(soft, gun.x, gun.y, gun.x + x * LENGTH, gun.y + y * LENGTH, 7, 9, BLUE, 0.8 * power, 0.45 * power);
      under.line(soft, gun.x, gun.y, gun.x + x * LENGTH, gun.y + y * LENGTH, 1.6, 2.4, WHITE, 0.6 * power, 0.22 * power);
    }
    under.sprite(glow, gun.x, gun.y, 0.9, 0.9, 0, BLUE, power);
  }

  draw(weapons: readonly WeaponState[], enemies: Enemies, gun: Muzzle, time: number, dt: number): void {
    this.target = 0; this.heat = 0;
    this.sparkIn -= dt;
    let burning = false;
    const spark = this.sparkIn <= 0;
    if (spark) this.sparkIn = 0.05;
    for (const w of weapons) {
      if (w.weapon === 'scorch-jet') { if (w.targets.length) burning = this.point(w, enemies, gun, dt) || burning; continue; }
      if (w.weapon !== 'lance-laser' && w.weapon !== 'cryo-beam') continue;
      for (const id of w.targets) {
        const e = enemies.find(id);
        if (!e || e.dead) continue;
        if (w.weapon === 'lance-laser') {
          this.lance(gun, e.x, e.y, w.ramp, time, spark);
          if (!this.target || w.ramp > this.heat) { this.target = id; this.heat = 0.45 + w.ramp * 0.55; }
        } else {
          this.cryo(gun, e.x, e.y, time + id, spark);
          if (!this.target) { this.target = id; this.heat = 0.35; }
        }
      }
    }
    this.flame = clamp(this.flame + (burning ? dt * 7 : -dt * 4), 0, 1);
    if (this.flame > 0) this.scorch(gun, time, spark);
  }

  /** Turns the flame to the nearest enemy it burns. */
  private point(w: WeaponState, enemies: Enemies, gun: Muzzle, dt: number): boolean {
    let near = Infinity, at = this.jet;
    for (const id of w.targets) {
      const e = enemies.find(id);
      if (!e || e.dead) continue;
      const dx = e.x - gun.x, dy = e.y - gun.y, d = dx * dx + dy * dy;
      if (d < near) { near = d; at = Math.atan2(dy, dx); }
    }
    if (near === Infinity) return false;
    this.jet += (at - this.jet) * (this.flame > 0.05 ? Math.min(1, dt * 14) : 1);
    this.jetHalf = JET_HALF[clamp(w.rank - 1, 0, 3)]!;
    if (!this.target) { this.target = w.targets[0]!; this.heat = 0.8; }
    return true;
  }

  /** A roaring wedge: white at the muzzle, orange tongues, then red and smoke where its reach ends. */
  private scorch(gun: Muzzle, time: number, spark: boolean): void {
    const { fx, trails, shots } = this.layers, { soft, glow, flame, smoke } = this.atlas, reach = JET_REACH * (0.45 + 0.55 * this.flame), half = this.jetHalf;
    const c = Math.cos(this.jet), s = Math.sin(this.jet);
    trails.sprite(glow, gun.x + c * reach * 0.55, gun.y + s * reach * 0.55, reach / 62, reach / 62, 0, 0xff5a1e, 0.5 * this.flame);
    // The body of the flame: a filled wedge under the tongues, so it reads as one jet.
    const wedge = (k: number, to: number, tint: number, a0: number) => { const l = this.jet - half * k, r = this.jet + half * k, d = reach * to; fx.quad(this.atlas.solid, gun.x - s * -5, gun.y - c * 5, gun.x - s * 5, gun.y + c * 5, gun.x + Math.cos(r) * d, gun.y + Math.sin(r) * d, gun.x + Math.cos(l) * d, gun.y + Math.sin(l) * d, tint, a0 * this.flame, 0); };
    const roar = 0.85 + 0.15 * Math.sin(time * 37);
    wedge(0.95, 0.98, 0xff4a14, 0.75 * roar); wedge(0.62, 0.86, 0xff8a2a, 0.8 * roar); wedge(0.3, 0.62, 0xffe0a0, 0.95);
    for (let i = 0; i < TONGUES; i++) {
      const life = time * (1.5 + noise(i) * 0.7) + noise(i + 40), f = life % 1, turn = Math.floor(life);
      const lean = (noise(i * 3 + turn * 7) - 0.5) * 2, a = this.jet + lean * half * (0.45 + 0.55 * f), far = (0.04 + 0.96 * f) * reach;
      const x = gun.x + Math.cos(a) * far, y = gun.y + Math.sin(a) * far - f * f * 14, size = lerp(0.4, 2.1, f) * (0.75 + noise(i + 9) * 0.5);
      const tint = f < 0.2 ? 0xffe8a0 : f < 0.42 ? 0xffa23a : f < 0.72 ? 0xff6420 : 0xc22a16, alpha = Math.min(1, f * 7) * (f < 0.6 ? 1 : (1 - f) / 0.4) * this.flame;
      if (i % 5 === 0 && f > 0.5) shots.sprite(smoke, x, y - 12, size * 0.9, size * 0.9, i + time, 0x2a1a18, alpha * 0.6);
      fx.sprite(flame, x, y, size * 0.95, size * 1.2, a + Math.PI / 2 + Math.sin(time * 17 + i) * 0.25, tint, alpha * 0.46);
    }
    fx.line(soft, gun.x, gun.y, gun.x + c * reach * 0.5, gun.y + s * reach * 0.5, 9, 46, 0xffa03c, 0.9 * this.flame, 0);
    fx.line(soft, gun.x, gun.y, gun.x + c * reach * 0.3, gun.y + s * reach * 0.3, 6, 18, 0xfff3cf, this.flame, 0);
    fx.sprite(glow, gun.x, gun.y, 0.6, 0.6, 0, 0xffc36a, this.flame);
    if (spark && this.flame > 0.5) this.effects.jet(gun.x + c * 40, gun.y + s * 40, 2, 900, 0.42, 4, 0xffb04a, this.jet, half * 1.8);
  }

  private lance(gun: Muzzle, x: number, y: number, ramp: number, time: number, spark: boolean): void {
    const { fx } = this.layers, { soft, glow, flare } = this.atlas;
    const w = lerp(5, 17, ramp) * (1 + Math.sin(time * 61) * 0.1), hot = lerp(0.62, 1, ramp);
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
    fx.sprite(glow, x, y, 0.35 + w / 22, 0.35 + w / 22, 0, RED, 0.9);
    fx.sprite(flare, x, y, 0.35 + ramp * 0.75, 0.35 + ramp * 0.75, time * 5, 0xffe9d8, 1);
    if (spark) this.effects.burst(x, y, ramp > 0.5 ? 3 : 1, 200 + ramp * 160, 0.26, 3 + ramp * 2, 0xff8a5c);
  }

  /** Two strands that wind round each other: told from the laser by shape, not only by colour. */
  private cryo(gun: Muzzle, x: number, y: number, time: number, spark: boolean): void {
    const { fx } = this.layers, { soft, glow } = this.atlas, dx = x - gun.x, dy = y - gun.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = -dy / d, ny = dx / d, parts = 14;
    fx.line(soft, gun.x, gun.y, x, y, 13, 17, 0x3f9fff, 0.36, 0.32);
    fx.line(soft, gun.x, gun.y, x, y, 2.4, 3, ICE, 0.5, 0.5);
    for (const side of [-1, 1]) {
      let px = gun.x, py = gun.y;
      for (let i = 1; i <= parts; i++) {
        const f = i / parts, bend = Math.sin(f * d * 0.045 - time * 15) * 5.5 * side * Math.min(1, (1 - f) * 6);
        const qx = gun.x + dx * f + nx * bend, qy = gun.y + dy * f + ny * bend;
        fx.line(soft, px, py, qx, qy, 3.2, 3.2, 0x86cdf5, 0.62, 0.62);
        px = qx; py = qy;
      }
    }
    fx.sprite(glow, gun.x, gun.y, 0.42, 0.42, 0, BLUE, 0.8);
    fx.sprite(glow, x, y, 0.62, 0.62, 0, 0x7fd0ff, 0.85);
    if (spark && Math.random() < 0.6) this.effects.burst(x, y, 1, 90, 0.4, 3.4, ICE);
  }
}
