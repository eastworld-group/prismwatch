import type { EnemyPool } from '../../contracts/sim';
import type { EntityId } from '../../contracts/ids';
import { ELITE, ENEMIES, FOES } from '../../data/enemies';
import { LOCK_SIZE, type Atlas, type PicName } from './atlas';
import { PAINTED, RADIUS, SHAPES, type EnemyShape } from './drawEnemies';
import { CLOSE, Fallers } from './fallers';
import { AMBER, clamp, extent, FILL, ICE, type Layers, type Pic, RED, TINT, WHITE } from './paint';
import { TUNING } from '../../data/tuning';

const WARHEAD = SHAPES.indexOf('warhead'), DART = SHAPES.indexOf('dart'), SCOUT = SHAPES.indexOf('scout'), SWARMER = SHAPES.indexOf('swarmer'), HULK = SHAPES.indexOf('hulk'), WARDEN = SHAPES.indexOf('warden'), MENDER = SHAPES.indexOf('mender'), WEAVER = SHAPES.indexOf('weaver'), BOMBER = SHAPES.indexOf('bomber');
/** Drawings nearly fill the circle that can be hit, and nothing is drawn smaller than a phone can show. */
const DRAWN = 0.95, SMALLEST = 10;
/** Seconds of game time in which an enemy drops through the sky above the field. */
const DROP = 0.9, DIVE = 1.5;
/** Seconds a bomber waits between shots. For the look only. */
const FUSE = 3;

/** How each shape moves and burns: sway speed, sway angle, engine light, spark colour. */
const LOOK: Readonly<Record<EnemyShape, readonly [number, number, number, number]>> = {
  warhead: [0, 0, 0xff8a3a, 0xffa04a], dart: [0, 0, 0xff8a3a, 0xffa04a],
  scout: [2.4, 0.07, 0xb67aff, 0xff8a5c], swarmer: [11, 0.24, 0xff9a4a, 0xffa84a], hulk: [2.4, 0.025, 0xb67aff, 0xff7a4a], warden: [1.8, 0.03, 0x5aa0ff, 0x9fd0ff],
  splitter: [3.1, 0.09, 0xffd24a, 0xffe07a], mender: [2, 0, 0xff7ac0, 0xffa8d6], weaver: [2.4, 0, 0x4af0d0, 0x8affe4], bomber: [1.6, 0.03, 0xff8a4a, 0xff8a3c],
};
const LOOKS = SHAPES.map((s) => LOOK[s]);
/** Tints for sparks and scrap light, by shape. */
export const BLOOD: readonly number[] = LOOKS.map((l) => l[3]);

/** What the picture remembers about one enemy, found by its id and never by its slot. */
export interface EnemyView {
  id: EntityId;
  shape: number;
  elite: boolean;
  boss: boolean;
  /** Real radius in field units. */
  size: number;
  /** Where it is drawn. Beams and blasts go here. */
  x: number;
  y: number;
  turn: number;
  /** 1 just after a hit, then falls to 0. */
  flash: number;
  /** Eases towards the lock state, so brackets snap on without popping. */
  lock: number;
  /** A warhead or a dart, and which of the two. */
  falls: boolean;
  small: boolean;
  /** The last place its smoke was laid. */
  trailX: number;
  trailY: number;
  /** Game time it was first seen, or -9 when it did not come from the sky. */
  born: number;
  /** Game time from which a bomber's glow grows. */
  fuse: number;
  /** The largest shield seen, and whether it is up. */
  shield: number;
  dead: boolean;
  seen: number;
  body: Pic;
  /** Health it has lost. */
  missing: number;
}

export class Enemies {
  private readonly views = new Map<EntityId, EnemyView>();
  private readonly spare: EnemyView[] = [];
  private readonly menders: EnemyView[] = [];
  private readonly hurt: EnemyView[] = [];
  private frame = 0;
  private now = 0;
  /** How many were locked in the last frame. */
  private litCount = 0;
  private readonly fallers: Fallers;
  private readonly bodies: readonly (readonly Pic[])[];
  private readonly halos: readonly Pic[];
  private readonly rims: readonly Pic[];
  private readonly locks: readonly Pic[];
  /** Hears of every shield that has just been shot away. */
  onShieldBreak: ((view: EnemyView) => void) | null = null;

  constructor(private readonly atlas: Atlas, private readonly layers: Layers) {
    this.bodies = SHAPES.map((s) => [0, 1, 2].map((d) => atlas[`${s}${d}` as PicName]!));
    this.halos = SHAPES.map((s) => atlas[`halo-${s}`]);
    this.rims = SHAPES.map((s) => atlas[`rim-${s}`]);
    this.fallers = new Fallers(atlas, layers);
    this.locks = [atlas.lock0, atlas.lock1, atlas.lock2, atlas.lock3];
  }

  clear(): void {
    this.views.clear();
    this.fallers.clear();
    this.litCount = 0;
  }

  find(id: EntityId): EnemyView | undefined {
    return this.views.get(id);
  }

  /** Something is Locked. */
  get locked(): boolean { return this.litCount > 0; }

  scaleOf(v: EnemyView): number {
    return Math.max(SMALLEST, v.size * DRAWN) / (RADIUS[SHAPES[v.shape]!] * PAINTED);
  }

  /** A bolt was born here. The closest bomber fired it, so its glow starts again. */
  fired(x: number, y: number): void {
    let best: EnemyView | null = null, near = 60 * 60;
    for (const v of this.views.values()) {
      const d = (v.x - x) * (v.x - x) + (v.y - y) * (v.y - y);
      if (v.shape === BOMBER && d < near) { best = v; near = d; }
    }
    if (best) { best.fuse = this.now; best.flash = 0.7; }
  }

  private meet(pool: EnemyPool, i: number, time: number, boss: boolean): EnemyView {
    const v = this.spare.pop() ?? { id: 0, shape: 0, elite: false, boss: false, size: 0, x: 0, y: 0, turn: 0, flash: 0, lock: 0, falls: false, small: false, trailX: 0, trailY: 0, born: 0, fuse: 0, shield: 0, dead: false, seen: 0, body: this.bodies[0]![0]!, missing: 0 };
    const def = ENEMIES[pool.kind[i]!];
    v.id = pool.id[i]!; v.elite = pool.elite[i] === 1; v.boss = boss; v.size = (def?.radius ?? 15) * (v.elite ? ELITE.radius : 1);
    // Anything without a drawing borrows the closest one by size.
    const named = SHAPES.indexOf(def?.id as EnemyShape);
    v.shape = named >= 0 ? named : v.size > 20 ? HULK : v.size < 11 ? SWARMER : SCOUT;
    v.falls = v.shape === WARHEAD || v.shape === DART; v.small = v.shape === DART;
    v.flash = v.lock = v.shield = 0; v.dead = false; v.fuse = time; v.trailX = v.trailY = 0;
    v.turn = v.falls ? Math.atan2(-pool.vx[i]!, ((def?.speed ?? 50) * FOES.fallFrom) / 60) : 0;
    v.born = pool.y[i]! < 40 ? time : -9;
    this.views.set(v.id, v);
    return v;
  }

  /** Reads the pool and draws it. `flash` is how white a hit turns an enemy. The boss is only followed: it has its own drawing. */
  draw(pool: EnemyPool, alpha: number, time: number, dt: number, flash: number, boss: EntityId = 0): void {
    const frame = ++this.frame, { views, layers, atlas, menders, hurt } = this;
    const crowded = pool.count > 220, pulse = 0.75 + Math.sin(time * 7) * 0.25;
    // Brackets on a whole crowd would hide it, so they get fainter as they multiply.
    const mark = 0.85 * (this.litCount > 10 ? Math.max(0.38, 1 - (this.litCount - 10) / 60) : 1);
    // A new run starts its clock again.
    this.fallers.draw(clamp(time - this.now, 0, 0.2));
    this.litCount = 0; this.now = time;
    menders.length = hurt.length = 0;
    for (let i = 0; i < pool.count; i++) {
      const id = pool.id[i]!, px = pool.prevX[i]!, py = pool.prevY[i]!;
      let x = pool.x[i]!, y = pool.y[i]!, v = views.get(id);
      const still = Math.abs(y - py) < 0.01;
      if (v) {
        // A known id carries its own last position. Anything that jumped far was moved by a rule, not by walking.
        if (Math.abs(x - px) + Math.abs(y - py) < 40) { x = px + (x - px) * alpha; y = py + (y - py) * alpha; }
      } else v = this.meet(pool, i, time, id === boss);
      const fresh = 1 - (time - v.born) / (v.boss ? 1.5 : v.falls ? DIVE : DROP), drop = fresh > 0 && extent.sky > 0 ? fresh * fresh * (v.falls ? 1 : fresh) * (extent.sky + (v.boss ? 60 : 30)) : 0;
      // How it moved in the last tick. The nose of a missile follows its path.
      const vx = pool.x[i]! - px, vy = pool.y[i]! - py;
      if (v.falls && vy > 0.01) v.turn = Math.atan2(-vx, vy);
      if (drop > 0) { y -= drop; if (v.falls) x += Math.tan(v.turn) * drop; }
      v.seen = frame; v.x = x; v.y = y;
      const lit = pool.lit[i] === 1;
      if (v.boss) { v.flash = Math.max(0, v.flash - dt * 9); continue; }

      const s = v.shape, look = LOOKS[s]!, slow = pool.slow[i]!, frozen = slow <= 0.01, cold = slow < 0.98, health = pool.hp[i]! / (pool.maxHp[i]! || 1);
      const wobble = frozen ? 0 : Math.sin(time * look[0] + id * 1.7);
      if (v.falls) { if (v.trailX === 0) { v.trailX = x; v.trailY = y; } }
      else if (s === WEAVER) v.turn += (clamp((pool.x[i]! - px) * -0.42, -0.75, 0.75) - v.turn) * Math.min(1, dt * 9);
      else v.turn = s === MENDER ? (frozen ? v.turn : time * 0.8 + id) : wobble * look[1];
      let scale = this.scaleOf(v) * (1 + v.flash * 0.12);
      const turn = v.turn, body = v.body = this.bodies[s]![health < 0.34 ? 2 : health < 0.7 ? 1 : 0]!;

      const share = v.falls ? clamp(y / TUNING.baseLine, 0, 1) : 0;
      if (v.falls) this.fallers.fly(v, share, vx, vy, time, frozen);
      else if (drop > 4) layers.under.line(atlas.soft, x, y - Math.min(190, drop * 0.9) - v.size, x, y, v.size * 0.3, v.size * 1.5, look[2], 0, 0.75);
      if (v.elite) {
        layers.under.sprite(this.halos[s]!, x, y, scale * 1.06, scale * 1.06, turn, cold ? ICE : 0xff7a3a, 0.65 + pulse * 0.35);
        layers.under.sprite(atlas.glow, x, y, v.size / 26, v.size / 26, 0, RED, 0.28 * pulse);
      } else if (!v.falls && (!crowded || s === HULK)) {
        layers.under.sprite(atlas.glow, x, y - v.size * 0.8, v.size / 58, v.size / 34, 0, cold ? ICE : look[2], 0.5 + wobble * 0.1);
      }
      if (s === BOMBER) {
        if (!still || frozen) v.fuse = Math.max(v.fuse, time - FUSE * 0.2);
        const heat = clamp((time - v.fuse) / FUSE, 0, 1);
        if (still && heat > 0.25) {
          const hot = (heat - 0.25) / 0.75, blink = hot > 0.75 ? 0.6 + 0.4 * Math.sin(time * 40) : 1, by = y + v.size * 0.4;
          scale *= 1 + hot * 0.05 * blink;
          layers.foeLight.sprite(atlas.glow, x, by, 0.2 + hot * (v.size / 24), 0.2 + hot * (v.size / 24), 0, 0xff6a2a, hot * blink);
          layers.foeLight.sprite(atlas.flare, x, by, hot * 0.9, hot * 0.9, time * 2, 0xffe2b0, hot * hot * blink);
          // It aims: a thin line down to where the bolt will go.
          layers.foes.line(atlas.soft, x, by + 8, x, by + 8 + hot * 90, 3, 1, 0xff5a3a, hot * 0.8, 0);
        }
      }
      layers.bodies.sprite(body, x, y, scale, scale, turn, WHITE, 1, TINT);
      if (cold) layers.bodies.sprite(body, x, y, scale, scale, turn, frozen ? 0xd6f4ff : 0x4fb4ff, frozen ? 0.66 : clamp(0.24 + (1 - slow) * 0.34, 0, 0.55), FILL);
      if (v.elite || cold) layers.bodies.sprite(this.rims[s]!, x, y, scale, scale, turn, cold ? ICE : AMBER, v.elite ? 1 : 0.85);
      if (share > CLOSE && !cold) layers.bodies.sprite(body, x, y, scale, scale, turn, 0xff3a22, 0.2, FILL);
      if (v.flash > 0.02) layers.bodies.sprite(body, x, y, scale, scale, turn, WHITE, v.flash * flash, FILL);

      const shield = pool.shield[i]!;
      if (shield > 0) {
        v.shield = Math.max(v.shield, shield);
        const share = shield / v.shield, k = ((v.size + 7) / 40) * (1 + v.flash * 0.06);
        if (s === WARDEN) layers.foes.sprite(atlas.shield, x, y, k, k, wobble * 0.12, v.flash > 0.4 ? WHITE : 0x86c6ff, 0.42 + 0.58 * share);
        else layers.foes.sprite(atlas.ring, x, y, (v.size + 7) / 80, (v.size + 7) / 80, 0, 0x86c6ff, 0.4 + 0.5 * share);
      } else if (v.shield > 0) { v.shield = 0; this.onShieldBreak?.(v); }
      v.flash = Math.max(0, v.flash - dt * 11);

      if (s === MENDER && !frozen) menders.push(v);
      v.missing = pool.maxHp[i]! - pool.hp[i]!;
      if (v.missing > 0) hurt.push(v);
      if (lit) this.litCount++;
      v.lock = lit ? Math.min(1, v.lock + dt * 9) : Math.max(0, v.lock - dt * 12);
      if (v.lock > 0) {
        const reach = Math.max(SMALLEST, v.size) + 3.5, pick = reach < 20 ? 0 : reach < 29 ? 1 : reach < 44 ? 2 : 3;
        const size = (reach / LOCK_SIZE[pick]!) * (1.55 - v.lock * 0.55) * (1 + Math.sin(time * 9 + id) * 0.025);
        layers.marks.sprite(this.locks[pick]!, x, y, size, size, 0, 0xc6e8ff, v.lock * mark);
      }
      if (y >= TUNING.baseLine * 0.75) {
        // Steady, outlined downward triangle above the machine and its health bar.
        const tip = y - v.size * (v.falls ? 1.9 : 1) - (v.elite ? 18 : 6);
        layers.warn.line(atlas.solid, x, tip - 15, x, tip + 2, 24, 1, 0x160e19, 1, 1);
        layers.warn.line(atlas.solid, x, tip - 13, x, tip - 2, 16, 1, RED, 1, 1);
      }
      if (v.elite) this.bar(x, y - v.size * (v.falls ? 1.9 : 1) - 12, v.size * 1.9, health);
    }
    for (let i = 0; i < menders.length && i < 12; i++) this.tether(menders[i]!, time);
    for (const [id, v] of views) if (v.seen !== frame) {
      views.delete(id);
      this.spare.push(v);
    }
  }

  /** A pink line to the one it heals, with crosses running along it. The same choice as in the rules: the most health lost, within reach. */
  private tether(m: EnemyView, time: number): void {
    const { foes, foeLight } = this.layers, { soft, plus, glow } = this.atlas;
    let best: EnemyView | null = null, most = 0;
    for (const v of this.hurt) {
      if (v === m) continue;
      const d = (v.x - m.x) * (v.x - m.x) + (v.y - m.y) * (v.y - m.y);
      if (d <= FOES.healRadius * FOES.healRadius && (v.missing > most || (v.missing === most && best && v.id < best.id))) { best = v; most = v.missing; }
    }
    foeLight.sprite(glow, m.x, m.y, 0.42, 0.42, 0, 0xff7ac0, 0.5 + 0.2 * Math.sin(time * 5 + m.id));
    if (!best) return;
    const dx = best.x - m.x, dy = best.y - m.y;
    foes.line(soft, m.x, m.y, best.x, best.y, 9, 9, 0x5a1240, 0.55, 0.55);
    foes.line(soft, m.x, m.y, best.x, best.y, 4.5, 4.5, 0xff8acb, 0.95, 0.95);
    for (let i = 0; i < 3; i++) {
      const f = (time * 1.1 + i / 3) % 1;
      foes.sprite(plus, m.x + dx * f, m.y + dy * f, 0.65, 0.65, 0, 0xffd6ec, 1);
    }
    foeLight.sprite(glow, best.x, best.y, best.size / 30, best.size / 30, 0, 0xff7ac0, 0.32);
  }

  private bar(x: number, y: number, width: number, share: number): void {
    const { solid } = this.atlas, { marks } = this.layers, w = width * clamp(share, 0, 1);
    marks.sprite(solid, x, y, (width + 4) / 8, 7.5 / 8, 0, 0x060d16, 0.9);
    marks.sprite(solid, x, y, width / 8, 3.5 / 8, 0, 0x3a2a30, 1);
    if (w > 0.5) marks.sprite(solid, x - (width - w) / 2, y, w / 8, 3.5 / 8, 0, share < 0.34 ? RED : AMBER, 1);
  }
}
