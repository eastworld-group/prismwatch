import { FIELD_W, type EntityId } from '../../contracts/ids';
import type { Atlas, PicName } from './atlas';
import { clamp, lerp, type Painter, type Pic, WHITE, WORLD } from './paint';

const SLOTS = 40;
const LIFE = 0.62;

export interface DamageNumber { id: EntityId; x: number; y: number; amount: number; blocked: number; focused: boolean; age: number; pop: number; side: number; live: boolean }

/** How long hits on one enemy add up into one number, and how many numbers may show, at a given game pace. */
export const mergeWindow = (pace: number) => (pace < 1.5 ? 0.15 : pace < 3 ? 0.24 : 0.36);
export const numberCap = (pace: number) => (pace < 1.5 ? SLOTS : pace < 3 ? 24 : 12);

/** Damage numbers. Hits on the same enemy join into one that keeps growing for a moment. */
export class DamageNumbers {
  readonly slots: DamageNumber[] = Array.from({ length: SLOTS }, () => ({ id: 0, x: 0, y: 0, amount: 0, blocked: 0, focused: false, age: 0, pop: 0, side: 0, live: false }));
  private count = 0;
  private side = 1;
  private readonly digits: readonly Pic[];

  constructor(private readonly atlas: Atlas, private readonly layer: Painter) {
    this.digits = Array.from({ length: 10 }, (_, d) => atlas[`n${d}` as PicName]!);
  }

  clear(): void {
    for (const s of this.slots) s.live = false;
    this.count = 0;
  }

  hit(id: EntityId, x: number, y: number, amount: number, focused: boolean, armoured: boolean, pace: number): void {
    const window = mergeWindow(pace);
    let free: DamageNumber | null = null, weakest: DamageNumber | null = null;
    for (const s of this.slots) {
      if (!s.live) { free ??= s; continue; }
      if (s.id === id && s.age < window) {
        s.amount += amount;
        if (armoured) s.blocked += amount;
        s.focused ||= focused;
        s.pop = 1; s.x = x + s.side * 6; s.y = y;
        return;
      }
      if (s.age > window && (!weakest || s.amount < weakest.amount)) weakest = s;
    }
    // Full: a bigger hit may take the place of the smallest number that has been read already.
    const slot = this.count < numberCap(pace) && free ? free : weakest && weakest.amount < amount ? weakest : null;
    if (!slot) return;
    if (!slot.live) this.count++;
    this.side = -this.side;
    slot.live = true; slot.id = id; slot.x = x + this.side * 6; slot.y = y; slot.amount = amount; slot.blocked = armoured ? amount : 0; slot.focused = focused; slot.age = 0; slot.pop = 1; slot.side = this.side;
  }

  draw(dt: number): void {
    for (const s of this.slots) {
      if (!s.live) continue;
      s.age += dt; s.pop = Math.max(0, s.pop - dt * 9);
      if (s.age >= LIFE) { s.live = false; this.count--; continue; }
      const f = s.age / LIFE, rise = 1 - (1 - f) * (1 - f), grey = s.blocked > s.amount / 2;
      const size = WORLD * (s.focused ? 1.02 : 0.86) * (grey ? 0.82 : 1) * (1 + s.pop * 0.42) * Math.min(1.35, 1 + s.amount / 400);
      const alpha = f < 0.6 ? 1 : 1 - (f - 0.6) / 0.4;
      this.write(s.amount, clamp(s.x + s.side * rise * 7, 24, FIELD_W - 24), s.y - 10 - rise * 22, size, grey ? 0x93a3ab : s.focused ? 0xffdf7a : WHITE, alpha);
    }
  }

  private write(amount: number, x: number, y: number, size: number, tint: number, alpha: number): void {
    let n = Math.max(1, Math.round(amount));
    const short = n >= 10000;
    if (short) n = Math.round(n / 1000);
    let width = short ? this.atlas.nk.w : 0;
    for (let k = n; k > 0; k = Math.floor(k / 10)) width += this.digits[k % 10]!.w;
    // Outlines overlap, so the digits sit close.
    const tight = 4.4;
    let at = x + (width * size) / 2;
    if (short) { at -= (this.atlas.nk.w / 2) * size; this.layer.sprite(this.atlas.nk, at, y, size, size, 0, tint, alpha); at -= (this.atlas.nk.w / 2 - tight) * size; }
    for (let k = n; k > 0; k = Math.floor(k / 10)) {
      const pic = this.digits[k % 10]!;
      at -= (pic.w / 2) * size;
      this.layer.sprite(pic, at, y, size, size, 0, tint, alpha);
      at -= (pic.w / 2 - tight) * size;
    }
  }
}

/** "Wave 5", written on the sky for a moment. */
export class Banner {
  private wave = 0;
  private age = 9;

  constructor(private readonly atlas: Atlas, private readonly layer: Painter) {}

  show(wave: number): void { this.wave = wave; this.age = 0; }
  clear(): void { this.age = 9; }

  draw(dt: number): void {
    const life = 1.5, { atlas, layer } = this;
    if (this.age >= life) return;
    const t = this.age, come = Math.min(1, t / 0.16), alpha = Math.min(come, (life - t) / 0.35) * 0.92, size = lerp(1.35, 1, 1 - (1 - come) * (1 - come)) * 0.76;
    this.age += dt;
    const digits = String(this.wave).split('').map((d) => atlas[`b${Number(d)}`]!);
    const space = 10, width = atlas.word.w + space + digits.reduce((sum, d) => sum + d.w - 6, 0), y = 285;
    let x = 270 - (width * size) / 2;
    const reach = 60 + 170 * Math.min(1, t / 0.3);
    for (const side of [-1, 1]) layer.line(atlas.soft, 270, y + 40, 270 + side * reach, y + 40, 5, 2, 0xffc873, alpha * 0.9, 0);
    for (const pic of [atlas.word, ...digits]) {
      layer.sprite(pic, x + (pic.w * size) / 2, y, size, size, 0, pic === atlas.word ? 0xe6ddc8 : 0xffc873, alpha);
      x += (pic === atlas.word ? pic.w + space : pic.w - 6) * size;
    }
  }
}
