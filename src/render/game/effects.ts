import { AMBER, clamp, type Painter, type Pic, TINT, WHITE } from './paint';
import type { Atlas } from './atlas';

export const SPARKS = 420, CHUNKS = 150, POPS = 220;

interface Spark { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; tint: number }
interface Chunk { pic: Pic; layer: Painter; tint: number; fall: number; x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; turn: number; spin: number }
/** A picture that grows and fades: a flash, a ring, a puff, or the white ghost of something just destroyed. */
interface Pop { pic: Pic; layer: Painter; x: number; y: number; from: number; to: number; age: number; life: number; tint: number; alpha: number; turn: number; mode: number; hold: number }

/**
 * Every short-lived bit of light and scrap. Three fixed pools: when one is full the oldest is reused,
 * so no number of explosions can slow a phone down.
 */
export class Effects {
  private readonly sparks: Spark[] = Array.from({ length: SPARKS }, () => ({ x: 0, y: 0, vx: 0, vy: 0, age: 1, life: 0, size: 0, tint: 0 }));
  private readonly chunks: Chunk[];
  private readonly pops: Pop[];
  private nextSpark = 0;
  private nextChunk = 0;
  private nextPop = 0;
  /** What small hits may still add this frame. Deaths and splashes always show. */
  private budget = 0;
  private pace = 1;
  /** Full explosions left this frame. After that kills get a small one, so a wiped-out swarm is not one white blur. */
  private blasts = 0;
  /** 0 to 1: how fast things are dying. A build that runs wild throws more sparks. */
  wild = 0;

  constructor(private readonly atlas: Atlas, private readonly fx: Painter, private readonly bodies: Painter) {
    this.chunks = Array.from({ length: CHUNKS }, () => ({ pic: atlas.chunk, layer: bodies, tint: WHITE, fall: 420, x: 0, y: 0, vx: 0, vy: 0, age: 1, life: 0, size: 0, turn: 0, spin: 0 }));
    this.pops = Array.from({ length: POPS }, () => ({ pic: atlas.glow, layer: fx, x: 0, y: 0, from: 0, to: 0, age: 1, life: 0, tint: 0, alpha: 0, turn: 0, mode: 0, hold: 0 }));
  }

  clear(): void {
    for (const list of [this.sparks, this.chunks, this.pops]) for (const e of list) e.age = e.life = 0;
  }

  beginFrame(pace: number): void {
    this.pace = pace;
    this.blasts = pace < 1.5 ? 8 : 4;
    this.budget = pace < 1.5 ? 12 : pace < 3 ? 9 : 6;
  }

  /** `hold` is the share of its life a pop stays at full strength before it fades. `wait` delays it, in seconds. */
  pop(pic: Pic, x: number, y: number, from: number, to: number, life: number, tint: number, alpha: number, hold = 0, layer: Painter = this.fx, turn = 0, mode = TINT, wait = 0): void {
    const p = this.pops[this.nextPop]!;
    this.nextPop = (this.nextPop + 1) % POPS;
    p.pic = pic; p.layer = layer; p.x = x; p.y = y; p.from = from; p.to = to; p.age = -wait; p.life = life; p.tint = tint; p.alpha = alpha; p.turn = turn; p.mode = mode; p.hold = hold;
  }

  burst(x: number, y: number, count: number, speed: number, life: number, size: number, tint: number): void {
    for (let i = 0; i < count; i++) {
      const s = this.sparks[this.nextSpark]!;
      this.nextSpark = (this.nextSpark + 1) % SPARKS;
      const turn = Math.random() * Math.PI * 2, v = speed * (0.35 + Math.random() * 0.65);
      s.x = x; s.y = y; s.vx = Math.cos(turn) * v; s.vy = Math.sin(turn) * v; s.age = 0; s.life = life * (0.6 + Math.random() * 0.4); s.size = size;
      s.tint = i % 3 === 0 ? WHITE : tint;
    }
  }

  /** A spray of sparks inside a wedge around `turn`. */
  jet(x: number, y: number, count: number, speed: number, life: number, size: number, tint: number, turn: number, spread: number): void {
    const from = this.nextSpark;
    this.burst(x, y, count, speed, life, size, tint);
    for (let i = 0; i < count; i++) {
      const s = this.sparks[(from + i) % SPARKS]!, v = Math.sqrt(s.vx * s.vx + s.vy * s.vy), a = turn + (Math.random() - 0.5) * spread;
      s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v;
    }
  }

  /** Splinters of glass or ice. Drawn where told, so a broken warning flies in front of everything. */
  shatter(x: number, y: number, count: number, speed: number, size: number, tint: number, layer: Painter = this.bodies): void {
    const from = this.nextChunk;
    this.scrap(x, y, count, speed, size);
    for (let i = 0; i < count; i++) { const s = this.chunks[(from + i) % CHUNKS]!; s.pic = this.atlas.shard; s.tint = tint; s.layer = layer; }
  }

  scrap(x: number, y: number, count: number, speed: number, size: number): void {
    for (let i = 0; i < count; i++) {
      const s = this.chunks[this.nextChunk]!;
      this.nextChunk = (this.nextChunk + 1) % CHUNKS;
      s.pic = this.atlas.chunk; s.tint = WHITE; s.layer = this.bodies;
      const turn = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.6);
      s.x = x; s.y = y; s.vx = Math.cos(turn) * v; s.vy = Math.sin(turn) * v - speed * 0.3; s.age = 0; s.life = 0.5 + Math.random() * 0.4; s.size = size * (0.6 + Math.random() * 0.7); s.turn = turn; s.spin = (Math.random() - 0.5) * 18;
    }
  }

  hit(x: number, y: number, tint: number, focused: boolean): void {
    if (this.budget <= 0) return;
    this.budget--;
    this.pop(this.atlas.flare, x, y, focused ? 0.5 : 0.36, focused ? 0.9 : 0.62, 0.11, tint, 1, 0.3, this.fx, Math.random() * 1.5);
    this.burst(x, y, focused ? 4 : 2, 230, 0.22, 3.4, tint);
  }

  splash(x: number, y: number, radius: number, tint: number): void {
    // The ring opens to the true radius almost at once and stays there while it fades, so its size can be read.
    const k = radius / 80;
    this.pop(this.atlas.ring, x, y, k * 0.55, k, 0.36, tint, 0.95, 0.35);
    this.pop(this.atlas.glow, x, y, (radius / 48) * 0.8, (radius / 48) * 1.25, 0.32, tint, 0.85, 0.2);
    this.pop(this.atlas.glow, x, y, radius / 110, radius / 60, 0.16, 0xffe6c4, 0.9, 0.3);
    this.burst(x, y, 7, radius * 4.2, 0.26, 4.5, tint);
  }

  /** `size` is the enemy's radius. The white ghost, gone in a few frames, is what makes the kill land. */
  death(x: number, y: number, size: number, elite: boolean, body: Pic, scale: number, turn: number, tint: number): void {
    const k = size / 48, { atlas } = this, busy = this.pace > 1.5;
    this.pop(body, x, y, scale, scale * 1.12, elite ? 0.06 : 0.055, busy ? 0xffd9b0 : WHITE, busy ? 0.75 : 1, 0.5, this.bodies, turn, 1);
    if (!elite && --this.blasts < 0) {
      this.pop(atlas.glow, x, y, k * 1.2, k * 2, 0.16, tint, 0.6, 0.1);
      this.burst(x, y, 3, 160 + size * 8, 0.28, 4, tint);
      return;
    }
    this.pop(atlas.glow, x, y, k * 1.8, k * (elite ? 4.4 : 3.1), elite ? 0.5 : 0.24, tint, 1, 0.2);
    this.pop(atlas.glow, x, y, k * 1.1, k * (elite ? 2.4 : 1.6), elite ? 0.26 : 0.13, 0xffe9c8, 1, 0.3);
    this.pop(atlas.shock, x, y, (size / 80) * 0.7, (size / 80) * (elite ? 4.2 : 2), elite ? 0.4 : 0.24, tint, elite ? 1 : 0.75);
    this.burst(x, y, elite ? 30 : Math.round(clamp(size * 0.55, 6, 16) * (1 + this.wild)), (160 + size * 11) * (1 + this.wild * 0.3), elite ? 0.6 : 0.36, elite ? 7 : 4.6, tint);
    this.scrap(x, y, elite ? 18 : clamp(Math.round(size / 6), 1, 5), 90 + size * 5, 0.55 + size / 26);
    if (!elite) return;
    // The big ones come apart: a slower ring of embers, then smaller blasts that go off after the first.
    this.burst(x, y, 26, 330, 1, 6, AMBER);
    this.pop(atlas.ring, x, y, 0.3, (size / 80) * 3.4, 0.34, 0xffe9c8, 0.9, 0.1);
    this.pop(atlas.flare, x, y, 1.8, 3.4, 0.16, WHITE, 1, 0.25);
    for (let i = 0; i < 5; i++) {
      const turn2 = i * 1.257 + Math.random() * 0.8, away = size * (0.55 + Math.random() * 0.6), bx = x + Math.cos(turn2) * away, by = y + Math.sin(turn2) * away, wait = 0.05 + i * 0.055;
      this.pop(atlas.smoke, bx, by, k * 0.9, k * 2.1, 0.8, 0x2a3140, 0.6, 0.1, this.bodies, turn2, 0, wait);
      this.pop(atlas.glow, bx, by, k * 0.5, k * 1.7, 0.26, i % 2 ? tint : AMBER, 1, 0.25, this.fx, 0, 0, wait);
    }
  }

  /** Coloured sparks high over the city after a win. */
  firework(x: number, y: number, tint: number): void {
    this.pop(this.atlas.glow, x, y, 0.6, 2.4, 0.4, tint, 0.9, 0.1);
    this.burst(x, y, 26, 420, 1, 5, tint);
  }

  puff(x: number, y: number): void {
    this.pop(this.atlas.smoke, x, y, 0.4, 1.7, 1.5, 0x8fa0a8, 0.5, 0.1, this.fx, Math.random() * 6);
  }

  /** Something reached the wall. */
  breach(x: number, y: number, size: number, tint: number): void {
    this.pop(this.atlas.glow, x, y, 0.8, 1.2 + size / 30, 0.3, tint, 1, 0.15);
    this.pop(this.atlas.flare, x, y, 1.2, 2.2, 0.16, WHITE, 0.9, 0.2);
    this.burst(x, y, 9, 300, 0.34, 5, tint);
  }

  launch(x: number, y: number, big: boolean, tint: number): void {
    this.pop(this.atlas.glow, x, y, 0.3, big ? 1 : 0.5, 0.13, tint, 0.9, 0.2);
    if (big) { this.pop(this.atlas.flare, x, y, 0.7, 1.5, 0.12, 0xffe2b0, 1, 0.3); this.jet(x, y + 14, 7, 330, 0.3, 5, 0xff9a4a, Math.PI / 2, 1.3); }
    this.pop(this.atlas.smoke, x, y + 6, 0.2, big ? 0.8 : 0.45, 0.4, 0x9fb4bb, 0.45, 0, this.bodies);
  }

  draw(dt: number): void {
    const drag = Math.exp(-4.2 * dt), slow = Math.exp(-1.8 * dt), { atlas } = this;
    for (const s of this.sparks) {
      if (s.age >= s.life) continue;
      const f = 1 - s.age / s.life;
      s.age += dt; s.vx *= drag; s.vy *= drag; s.x += s.vx * dt; s.y += s.vy * dt;
      // A streak along its path, never shorter than it is wide.
      const v = Math.sqrt(s.vx * s.vx + s.vy * s.vy) || 1, tail = Math.max(0.05, (s.size * 1.3) / v);
      this.fx.line(atlas.soft, s.x - s.vx * tail, s.y - s.vy * tail, s.x, s.y, s.size * 0.5 * f, s.size * f * 1.1, s.tint, 0.1, Math.min(1, f * 1.8));
    }
    for (const s of this.chunks) {
      if (s.age >= s.life) continue;
      const f = 1 - s.age / s.life;
      s.age += dt; s.vx *= slow; s.vy = s.vy * slow + s.fall * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.turn += s.spin * dt;
      s.layer.sprite(s.pic, s.x, s.y, s.size, s.size, s.turn, s.tint, Math.min(1, f * 2.5));
    }
    // Oldest first, so newer light lies on top.
    for (let i = 0; i < POPS; i++) {
      const p = this.pops[(this.nextPop + i) % POPS]!;
      if (p.age >= p.life) continue;
      if (p.age < 0) { p.age += dt; continue; }
      const f = p.age / p.life, open = 1 - (1 - f) * (1 - f) * (1 - f), size = p.from + (p.to - p.from) * open;
      const fade = f < p.hold ? 1 : 1 - (f - p.hold) / (1 - p.hold);
      p.layer.sprite(p.pic, p.x, p.y, size, size, p.turn, p.tint, p.alpha * fade, p.mode);
      p.age += dt;
    }
  }
}
