import type { BossState } from '../../contracts/sim';
import type { Atlas } from './atlas';
import type { Effects } from './effects';
import { arc, clamp, type Layers, lerp, WHITE } from './paint';
import type { Lettering } from './text';

const TOP = -Math.PI / 2, ROUND = Math.PI * 2;
/** Danger is orange, and the lock's own pale blue fills it. The same for every boss. */
const DANGER = 0xff7a1e, URGENT = 0xff2f2f, FILL = 0x9fe2ff, INK = 0x05070d;

/** Where to aim, how much is still missing, and how long is left. Drawn over everything else. */
export class Warnings {
  private open = 0;
  private count = 0;
  private readonly marks = Array.from({ length: 6 }, () => ({ x: 0, y: 0, radius: 0, lit: 0, glow: 0, full: 0 }));

  constructor(private readonly atlas: Atlas, private readonly layers: Layers, private readonly effects: Effects, private readonly words: Lettering) {}

  clear(): void { this.open = this.count = 0; }

  /** `dx` and `dy` move the marks with the drawn boss, between two ticks. */
  draw(boss: BossState | null, x: number, y: number, radius: number, dx: number, dy: number, time: number, dt: number): void {
    const attack = boss?.attack;
    if (!attack) { this.open = this.count = 0; return; }
    if (this.open === 0) for (const m of this.marks) m.lit = m.glow = m.full = 0;
    this.open = Math.min(1, this.open + dt * 5);
    const { warn } = this.layers, { solid } = this.atlas, left = clamp(1 - attack.tick / attack.warnTicks, 0, 1), hurry = left < 0.34;
    const tint = hurry ? (Math.sin(time * 26) > 0.2 ? 0xffc9a0 : URGENT) : DANGER, r = radius + 20 + (1 - this.open) * 60;
    // The clock: a ring round the boss that burns down.
    arc(warn, solid, x, y, r - 5.5, r + 5.5, 0, ROUND, 56, INK, 0.62 * this.open);
    arc(warn, solid, x, y, r - 2.8, r + 2.8, TOP, TOP + ROUND * left, 56, tint, this.open);
    const tip = TOP + ROUND * left;
    warn.sprite(this.atlas.spark, x + Math.cos(tip) * r, y + Math.sin(tip) * r, 1.9, 1.9, 0, WHITE, this.open);

    this.count = Math.min(this.marks.length, attack.marks.length);
    let hint = -1;
    for (let i = 0; i < this.count; i++) {
      const from = attack.marks[i]!, m = this.marks[i]!, share = clamp(from.lit / from.need, 0, 1);
      m.glow = from.lit > m.lit ? 1 : Math.max(0, m.glow - dt * 6);
      m.x = from.x + dx; m.y = from.y + dy; m.radius = from.radius; m.lit = from.lit;
      if (share >= 1) { if (m.full === 0) { this.effects.pop(this.atlas.ring, m.x, m.y, 0.3, 0.95, 0.35, FILL, 1, 0.2, warn); this.effects.shatter(m.x, m.y, 6, 240, 0.7, FILL, warn); } m.full = Math.min(1, m.full + dt * 6); }
      else if (hint < 0) hint = i;
      this.mark(m, share, tint, time + i * 0.4, i === hint);
    }
  }

  private mark(m: { x: number; y: number; radius: number; glow: number; full: number }, share: number, tint: number, time: number, next: boolean): void {
    const { warn } = this.layers, { solid, disc, lock2, tick } = this.atlas, { x, y } = m, a = this.open, pulse = Math.sin(time * 7), r = m.radius * (1.5 - 0.5 * a);
    warn.sprite(disc, x, y, (r + 13) / 80, (r + 13) / 80, 0, INK, 0.42 * a);
    arc(warn, solid, x, y, r - 7.5, r + 2.5, 0, ROUND, 30, INK, 0.95 * a);
    if (m.full > 0) {
      arc(warn, solid, x, y, r - 6, r + 1, 0, ROUND, 30, FILL, a);
      warn.sprite(tick, x, y, 1.1 + (1 - m.full) * 0.8, 1.1 + (1 - m.full) * 0.8, 0, FILL, a);
      return;
    }
    // Empty is orange. What has been held is pale blue and runs clockwise from the top.
    if (share < 1) arc(warn, solid, x, y, r - 6, r + 1, TOP + ROUND * share, TOP + ROUND, Math.max(2, Math.round(30 * (1 - share))), tint, a);
    if (share > 0) { arc(warn, solid, x, y, r - 8.5, r + 3.5, TOP, TOP + ROUND * share, Math.max(2, Math.round(30 * share)), m.glow > 0.5 ? WHITE : FILL, a); const tip = TOP + ROUND * share; warn.sprite(this.atlas.spark, x + Math.cos(tip) * (r - 2.5), y + Math.sin(tip) * (r - 2.5), 2.1, 2.1, 0, WHITE, a); }
    // Brackets that close in and open again: hold here.
    const grip = ((r + 11 + pulse * 3 - m.glow * 4) / 36), fill = m.glow > 0.3 ? FILL : WHITE;
    warn.sprite(lock2, x, y, grip, grip, 0, fill, a);
    warn.sprite(disc, x, y, 0.075 + m.glow * 0.03, 0.075 + m.glow * 0.03, 0, fill, a);
    if (next) this.words.write(warn, 'HOLD', x, y + (y > 780 ? -1 : 1) * (r + 27), 1.12 + 0.06 * pulse, m.glow > 0.3 ? FILL : WHITE, a, true, 1.5);
  }

  /** The attack was broken off: every ring flies to pieces. */
  shatter(): void {
    const { warn } = this.layers, { shock, glow, flare } = this.atlas;
    for (let i = 0; i < this.count; i++) {
      const m = this.marks[i]!;
      this.effects.shatter(m.x, m.y, 14, 460, 1.15, i % 2 ? WHITE : FILL, warn);
      this.effects.pop(shock, m.x, m.y, 0.4, 1.7, 0.4, FILL, 1, 0.2, warn); this.effects.pop(glow, m.x, m.y, 1, 2.4, 0.4, FILL, 0.9, 0.1); this.effects.pop(flare, m.x, m.y, 1.4, 3.4, 0.3, WHITE, 1, 0.2, warn);
    }
  }

  /** Where the marks of the last warning were. */
  places(): readonly { readonly x: number; readonly y: number }[] { return this.marks.slice(0, this.count); }

  /** The middle of the marks of the last warning, or null. */
  centre(): { x: number; y: number } | null {
    if (!this.count) return null;
    let x = 0, y = 0;
    for (let i = 0; i < this.count; i++) { x += this.marks[i]!.x; y += this.marks[i]!.y; }
    return { x: x / this.count, y: y / this.count };
  }
}

/** One loud word at a time, slammed onto the sky. */
export class Shout {
  private text = '';
  private tint = WHITE;
  private y = 0;
  private age = 9;
  private life = 1;

  constructor(private readonly atlas: Atlas, private readonly layers: Layers, private readonly words: Lettering) {}

  clear(): void { this.age = 9; }
  say(text: string, y: number, tint: number, life = 1.1): void { this.text = text; this.y = y; this.tint = tint; this.age = 0; this.life = life; }

  draw(dt: number): void {
    if (this.age >= this.life) return;
    const { warn } = this.layers, t = this.age, slam = clamp(t / 0.12, 0, 1), fit = Math.min(1.3, 470 / this.words.width(this.text, 1)), size = fit * lerp(Math.min(2.1, 540 / (this.words.width(this.text, 1) * fit)), 1, slam * slam) * (1 + 0.04 * Math.max(0, 1 - t / 0.3)), alpha = Math.min(slam, (this.life - t) / 0.25);
    this.age += dt;
    warn.line(this.atlas.soft, 270 - 290 * slam, this.y, 270, this.y, 76, 84, INK, 0, 0.8 * alpha); warn.line(this.atlas.soft, 270, this.y, 270 + 290 * slam, this.y, 84, 76, INK, 0.8 * alpha, 0);
    this.words.write(warn, this.text, 270, this.y, size, this.tint, alpha);
  }
}
