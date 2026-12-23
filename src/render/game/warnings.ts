import type { AimState, BossState } from '../../contracts/sim';
import { TUNING } from '../../data/tuning';
import type { Atlas } from './atlas';
import type { Effects } from './effects';
import { arc, clamp, type Layers, lerp, WHITE } from './paint';
import type { Lettering } from './text';

const TOP = -Math.PI / 2, ROUND = Math.PI * 2;
/** Danger is orange, and the aim's own pale blue fills it. The same for every boss. */
const DANGER = 0xff7a1e, URGENT = 0xff2f2f, FILL = 0x9fe2ff, INK = 0x05070d, SHUT = 0x93a3b8;
/** Ticks in which the real one of several marks shows itself: two flashes. */
const SHOWN = 56;

interface Mark {
  x: number; y: number; radius: number; lit: number; glow: number; full: number;
  /** 0 to 1: how far it has opened, and whether it ever was open. */
  open: number; seen: boolean;
  /** Its way in one tick, apart from the boss's own. */
  vx: number; vy: number; fromX: number; fromY: number;
}

/** Where to aim, how much is still missing, and how long is left. Drawn over everything else. */
export class Warnings {
  private open = 0;
  private count = 0;
  private tick = 0;
  private readonly marks: Mark[] = Array.from({ length: 6 }, () => ({ x: 0, y: 0, radius: 0, lit: 0, glow: 0, full: 0, open: 0, seen: false, vx: 0, vy: 0, fromX: 0, fromY: 0 }));

  constructor(private readonly atlas: Atlas, private readonly layers: Layers, private readonly effects: Effects, private readonly words: Lettering) {}

  clear(): void { this.open = this.count = 0; }

  /** `x` and `y` are the drawn boss, `middle` its true middle. `dx` and `dy` move the marks with it, between two ticks. */
  draw(boss: BossState | null, aim: Pick<AimState, 'x' | 'y'>, x: number, y: number, radius: number, middle: number, dx: number, dy: number, time: number, dt: number): void {
    const attack = boss?.attack;
    if (!attack) { this.open = this.count = 0; return; }
    const fresh = this.open === 0;
    if (fresh) for (const m of this.marks) { m.lit = m.glow = m.full = m.open = m.vx = m.vy = 0; m.seen = false; }
    this.open = Math.min(1, this.open + dt * 5);
    const { warn } = this.layers, { solid } = this.atlas, left = clamp(1 - attack.tick / attack.warnTicks, 0, 1), hurry = left < 0.34;
    const tint = hurry ? (Math.sin(time * 26) > 0.2 ? 0xffc9a0 : URGENT) : DANGER, r = radius + 20 + (1 - this.open) * 60;
    // The clock: a ring round the boss that burns down.
    arc(warn, solid, x, y, r - 5.5, r + 5.5, 0, ROUND, 56, INK, 0.62 * this.open);
    arc(warn, solid, x, y, r - 2.8, r + 2.8, TOP, TOP + ROUND * left, 56, tint, this.open);
    const tip = TOP + ROUND * left;
    warn.sprite(this.atlas.spark, x + Math.cos(tip) * r, y + Math.sin(tip) * r, 1.9, 1.9, 0, WHITE, this.open);

    this.count = Math.min(this.marks.length, attack.marks.length);
    const ran = attack.tick - this.tick, choice = attack.rule === 'true-one', mirror = attack.rule === 'mirror', showing = choice && attack.tick < SHOWN;
    this.tick = attack.tick;
    let hint = -1, next = -1;
    for (let i = 0; i < this.count; i++) {
      const from = attack.marks[i]!, m = this.marks[i]!, ox = from.x + dx - middle;
      m.glow = from.lit > m.lit ? 1 : Math.max(0, m.glow - dt * 6);
      if (fresh || ran < 0) { m.fromX = ox; m.fromY = from.y; }
      else if (ran > 0) { m.vx = lerp(m.vx, (ox - m.fromX) / ran, 0.3); m.vy = lerp(m.vy, (from.y - m.fromY) / ran, 0.3); m.fromX = ox; m.fromY = from.y; }
      m.x = from.x + dx; m.y = from.y + dy; m.radius = from.radius; m.lit = from.lit;
      if (from.open) {
        // It opens with a bang, so the eye goes there.
        if (m.open === 0 && !fresh) { this.effects.pop(this.atlas.ring, m.x, m.y, 1.1, 0.4, 0.3, WHITE, 1, 0.3, warn); this.effects.pop(this.atlas.flare, m.x, m.y, 3.4, 1.2, 0.3, WHITE, 1, 0.2, warn); }
        m.open = Math.min(1, m.open + dt * 6); m.seen = true;
      } else m.open = 0;
      if (from.lit >= from.need) { if (m.full === 0) { this.effects.pop(this.atlas.ring, m.x, m.y, 0.3, 0.95, 0.35, FILL, 1, 0.2, warn); this.effects.shatter(m.x, m.y, 6, 240, 0.7, FILL, warn); } m.full = Math.min(1, m.full + dt * 6); }
      else if (from.open && hint < 0) hint = i;
      else if (!m.seen && next < 0) next = i;
    }
    // Marks that stand close together are drawn smaller, so each ring can still be read.
    for (let i = 0; i < this.count; i++) for (let k = 0; k < this.count; k++) if (k !== i) {
      const m = this.marks[i]!, o = this.marks[k]!;
      m.radius = Math.min(m.radius, Math.max(attack.marks[i]!.radius * 0.62, Math.hypot(o.x - m.x, o.y - m.y) / 2 - 1.5));
    }
    if (mirror && hint >= 0) this.reflect(aim, middle, this.marks[hint]!, time);
    for (let i = 0; i < this.count; i++) {
      const from = attack.marks[i]!, m = this.marks[i]!, share = clamp(from.lit / from.need, 0, 1), beat = time + (choice ? 0 : i * 0.4);
      if (showing) this.show(m, i === attack.real, attack.tick, tint);
      else if (m.full === 0 && !from.open) this.shut(m, i === next && hint < 0);
      else {
        if (m.full === 0) this.arrows(m, tint, time);
        if (attack.rule === 'part' && m.full === 0) this.gauge(m, share, tint, beat);
        else this.mark(m, share, tint, beat, i !== hint || choice ? '' : mirror ? 'MIRROR' : 'AIM');
      }
    }
  }

  private mark(m: Mark, share: number, tint: number, time: number, word: string): void {
    const { warn } = this.layers, { solid, disc, lock2, tick } = this.atlas, { x, y } = m, a = this.open, pulse = Math.sin(time * 7), r = m.radius * (1.5 - 0.5 * a) * (m.full > 0 ? 1 : 1.35 - 0.35 * m.open);
    warn.sprite(disc, x, y, (r + 13) / 80, (r + 13) / 80, 0, INK, 0.42 * a);
    arc(warn, solid, x, y, r - 7.5, r + 2.5, 0, ROUND, 30, INK, 0.95 * a);
    if (m.full > 0) {
      arc(warn, solid, x, y, r - 6, r + 1, 0, ROUND, 30, FILL, a);
      const size = (1.1 + (1 - m.full) * 0.8) * Math.min(1, r / 24);
      warn.sprite(tick, x, y, size, size, 0, FILL, a);
      return;
    }
    // Empty is orange. What is filled is pale blue and runs clockwise from the top.
    if (share < 1) arc(warn, solid, x, y, r - 6, r + 1, TOP + ROUND * share, TOP + ROUND, Math.max(2, Math.round(30 * (1 - share))), tint, a);
    if (share > 0) { arc(warn, solid, x, y, r - 8.5, r + 3.5, TOP, TOP + ROUND * share, Math.max(2, Math.round(30 * share)), m.glow > 0.5 ? WHITE : FILL, a); const tip = TOP + ROUND * share; warn.sprite(this.atlas.spark, x + Math.cos(tip) * (r - 2.5), y + Math.sin(tip) * (r - 2.5), 2.1, 2.1, 0, WHITE, a); }
    // Brackets that close in and open again: point here.
    const grip = ((r + 11 + pulse * 3 - m.glow * 4) / 36), fill = m.glow > 0.3 ? FILL : WHITE;
    warn.sprite(lock2, x, y, grip, grip, 0, fill, a);
    warn.sprite(disc, x, y, 0.075 + m.glow * 0.03, 0.075 + m.glow * 0.03, 0, fill, a);
    if (word) this.say(m, r, word, 1.12 + 0.06 * pulse, fill);
  }

  /** Below the mark, or above it when the city or its own way lies there. */
  private say(m: Mark, r: number, word: string, size: number, tint: number): void {
    this.words.write(this.layers.warn, word, clamp(m.x, 48, 492), m.y + (m.y > 780 || m.vy > 0.3 ? -1 : 1) * (r + 27), size, tint, this.open, true, 1.5);
  }

  /** Not yet, or no more: small, grey and broken, with a lock on it, or a cross once the chance is gone. */
  private shut(m: Mark, next: boolean): void {
    const { warn } = this.layers, { solid, disc } = this.atlas, { x, y } = m, a = this.open * (m.seen ? 0.6 : 1), r = m.radius * 0.72;
    warn.sprite(disc, x, y, (r + 9) / 80, (r + 9) / 80, 0, INK, 0.62 * a);
    for (let i = 0; i < 8; i++) arc(warn, solid, x, y, r - 4, r, (i + 0.2) * (ROUND / 8), (i + 0.75) * (ROUND / 8), 2, SHUT, a);
    if (m.seen) { for (const [w, tint] of [[8, INK], [4, SHUT]] as const) for (const s of [-1, 1]) warn.line(solid, x - 8, y - 8 * s, x + 8, y + 8 * s, w, w, tint, a, a); return; }
    arc(warn, solid, x, y - 3, 5.5, 9, Math.PI, ROUND, 8, SHUT, a);
    warn.sprite(solid, x, y + 4, 21 / 8, 15 / 8, 0, SHUT, a); warn.sprite(solid, x, y + 4, 3.6 / 8, 7 / 8, 0, INK, a);
    if (next) this.say(m, r, 'WAIT', 0.95, SHUT);
  }

  /** The start of a choice. The real one flashes twice, with a star and a word. The others wait in the dark. */
  private show(m: Mark, real: boolean, tick: number, tint: number): void {
    const { warn } = this.layers, { solid, disc, star } = this.atlas, { x, y, radius: r } = m, a = this.open, half = SHOWN / 2, on = real ? clamp(Math.sin(((tick % half) / half) * Math.PI) * 1.8, 0, 1) : 0;
    warn.sprite(disc, x, y, (r + 13) / 80, (r + 13) / 80, 0, INK, 0.6 * a);
    arc(warn, solid, x, y, r - 4, r + 1, 0, ROUND, 30, real ? tint : 0x6b5a58, a);
    if (!real) return;
    const big = r * (1 + 0.3 * on);
    warn.sprite(disc, x, y, big / 80, big / 80, 0, WHITE, 0.85 * on); arc(warn, solid, x, y, big, big + 9, 0, ROUND, 30, WHITE, on);
    warn.sprite(star, x, y, 1 + on * 1.4, 1 + on * 1.4, 0, on > 0.4 ? 0xc02a10 : WHITE, a);
    this.say(m, big, 'THIS ONE', 1.1 + on * 0.15, WHITE);
  }

  /** A tank that fills from below, with a line at the half that already counts. */
  private gauge(m: Mark, share: number, tint: number, time: number): void {
    const { warn } = this.layers, { solid, disc, tick } = this.atlas, { x, y } = m, a = this.open, r = m.radius * (1.5 - 0.5 * a), turn = Math.PI * share, half = share >= 0.5, bars = 16, level = y + r * (1 - 2 * share), line = half ? FILL : WHITE, long = r + 13, out = x > 270 ? 1 : -1, side = x + out * (long + 56) > 0 && x + out * (long + 56) < 540 ? out : -out;
    warn.sprite(disc, x, y, (r + 13) / 80, (r + 13) / 80, 0, INK, 0.6 * a);
    for (let i = 0; i < bars; i++) {
      const top = Math.max(level, y - r + (2 * r * i) / bars), end = y - r + (2 * r * (i + 1)) / bars, mid = (top + end) / 2;
      if (end > level) warn.sprite(solid, x, mid, Math.sqrt(Math.max(0, (r - 6) * (r - 6) - (mid - y) * (mid - y))) / 4, (end - top) / 8, 0, FILL, 0.5 * a);
    }
    arc(warn, solid, x, y, r - 7.5, r + 2.5, 0, ROUND, 34, INK, 0.95 * a);
    arc(warn, solid, x, y, r - 6, r + 1, Math.PI / 2 + turn, Math.PI * 2.5 - turn, 30, tint, a);
    if (share > 0) arc(warn, solid, x, y, r - 8.5, r + 3.5, Math.PI / 2 - turn, Math.PI / 2 + turn, 30, m.glow > 0.5 ? WHITE : FILL, a);
    for (const [w, colour] of [[7, INK], [3, line]] as const) warn.line(solid, x - long, y, x + long, y, w, w, colour, a, a);
    if (half) warn.sprite(tick, x, y - r * 0.42, 0.95, 0.95, 0, FILL, a); else warn.sprite(disc, x, y - r * 0.42, 0.075 + m.glow * 0.03, 0.075 + m.glow * 0.03, 0, WHITE, a);
    this.words.write(warn, 'HALF', x + side * (long + 27), y, 0.95, line, a, true, 1);
    this.say(m, r, 'AIM', 1.12 + 0.06 * Math.sin(time * 7), m.glow > 0.3 ? FILL : WHITE);
  }

  private chevron(x: number, y: number, dx: number, dy: number, size: number, tint: number, alpha: number): void {
    const { solid } = this.atlas, { warn } = this.layers;
    for (const [w, colour] of [[size * 0.75 + 3, INK], [size * 0.42, tint]] as const) for (const s of [-1, 1]) warn.line(solid, x - dx * size * 0.55 - dy * s * size * 0.85, y - dy * size * 0.55 + dx * s * size * 0.85, x + dx * size * 0.4, y + dy * size * 0.4, w, w, colour, alpha, alpha);
  }

  /** The way a moving mark goes. Not where the next mark already stands. */
  private arrows(m: Mark, tint: number, time: number): void {
    const v = Math.hypot(m.vx, m.vy);
    if (v < 0.12) return;
    const dx = m.vx / v, dy = m.vy / v, far = m.radius + 34;
    for (let i = 0; i < this.count; i++) { const o = this.marks[i]!; if (o !== m && Math.hypot(o.x - m.x - dx * far, o.y - m.y - dy * far) < o.radius + 16) return; }
    for (let i = 0; i < 3; i++) { const f = (time * 0.9 + i / 3) % 1, d = m.radius + 16 + f * 40; this.chevron(m.x + dx * d, m.y + dy * d, dx, dy, 9, tint, this.open * Math.sin(f * Math.PI)); }
  }

  /** The same gun the other way round. Its dotted line has to reach the mark, and the arrows by the real gun say which way to turn. */
  private reflect(aim: Pick<AimState, 'x' | 'y'>, middle: number, m: Mark, time: number): void {
    const { warn } = this.layers, { disc, ghost, solid } = this.atlas, { gun } = TUNING, a = this.open, x = 2 * middle - gun.x, wx = gun.x - aim.x, wy = aim.y - gun.y, long = Math.hypot(wx, wy) || 1, dx = wx / long, dy = Math.min(-0.17, wy / long);
    const end = Math.min(1100, (m.y - gun.y) / dy), hx = x + dx * end, hy = gun.y + dy * end, off = (m.x - x) * dy - (m.y - gun.y) * dx, hit = Math.abs(off) <= m.radius, tint = hit ? FILL : WHITE;
    for (let d = 66 + ((time * 70) % 24); d < end - 12; d += 24) { warn.sprite(disc, x + dx * d, gun.y + dy * d, 0.105, 0.105, 0, INK, 0.95 * a); warn.sprite(disc, x + dx * d, gun.y + dy * d, 0.066, 0.066, 0, tint, a); }
    warn.sprite(ghost, x, gun.y - 6, 0.72, 0.72, Math.atan2(dx, -dy), WHITE, 0.8 * a);
    arc(warn, solid, hx, hy, 6, 16, 0, ROUND, 18, INK, 0.9 * a); arc(warn, solid, hx, hy, 8.5, 13.5, 0, ROUND, 18, tint, a);
    if (hit) return;
    const way = off < 0 ? 1 : -1, room = Math.abs(m.x - hx) - m.radius - 30;
    for (let i = 0; i < 3; i++) {
      const f = (time * 1.1 + i / 3) % 1, on = a * Math.sin(f * Math.PI);
      if (room > 0) this.chevron(hx + way * (22 + f * Math.min(room, 60)), hy, way, 0, 8, WHITE, on);
      this.chevron(gun.x - way * (64 + f * 62), gun.y - 40, -way, 0, 17, 0xffe07a, on);
    }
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
