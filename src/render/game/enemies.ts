import type { EnemyPool } from '../../contracts/sim';
import type { EntityId } from '../../contracts/ids';
import { ELITE, ENEMIES } from '../../data/enemies';
import { LOCK_SIZE, type Atlas, type EnemyShape, type PicName } from './atlas';
import { AMBER, clamp, FILL, ICE, type Layers, type Pic, RED, TINT, WHITE } from './paint';

const SHAPES: readonly EnemyShape[] = ['scout', 'swarmer', 'hulk'];
/** Bodies are painted at elite size. */
const PAINTED = 1.6;

/** What the picture remembers about one enemy, found by its id and never by its slot. */
export interface EnemyView {
  id: EntityId;
  shape: number;
  elite: boolean;
  /** Real radius in field units. */
  size: number;
  x: number;
  y: number;
  turn: number;
  /** 1 just after a hit, then falls to 0. */
  flash: number;
  /** Eases towards the lock state, so brackets snap on without popping. */
  lock: number;
  dead: boolean;
  seen: number;
  body: Pic;
}

/** Tints for sparks and scrap light, by shape. */
export const BLOOD = [0xff8a5c, 0xffa84a, 0xff7a4a] as const;

export class Enemies {
  private readonly views = new Map<EntityId, EnemyView>();
  private readonly spare: EnemyView[] = [];
  private frame = 0;
  /** How many were locked in the last frame. */
  private litCount = 0;
  private readonly bodies: readonly (readonly Pic[])[];
  private readonly halos: readonly Pic[];
  private readonly rims: readonly Pic[];
  private readonly locks: readonly Pic[];

  constructor(private readonly atlas: Atlas, private readonly layers: Layers) {
    this.bodies = SHAPES.map((s) => [0, 1, 2].map((d) => atlas[`${s}${d}` as PicName]!));
    this.halos = SHAPES.map((s) => atlas[`halo-${s}`]);
    this.rims = SHAPES.map((s) => atlas[`rim-${s}`]);
    this.locks = [atlas.lock0, atlas.lock1, atlas.lock2, atlas.lock3];
  }

  clear(): void {
    this.views.clear();
  }

  find(id: EntityId): EnemyView | undefined {
    return this.views.get(id);
  }

  scaleOf(v: EnemyView): number {
    return (v.elite ? ELITE.radius : 1) / PAINTED;
  }

  /** Reads the pool and draws it. `gone` hears of everything that left without being destroyed. `flash` is how white a hit turns an enemy. */
  draw(pool: EnemyPool, alpha: number, time: number, dt: number, gone: (view: EnemyView) => void, flash: number): void {
    const frame = ++this.frame, { views, layers, atlas } = this;
    const crowded = pool.count > 220, pulse = 0.75 + Math.sin(time * 7) * 0.25;
    // Brackets on a whole crowd would hide it, so they get fainter as they multiply.
    const mark = this.litCount > 18 ? Math.max(0.38, 1 - (this.litCount - 18) / 60) : 1;
    this.litCount = 0;
    for (let i = 0; i < pool.count; i++) {
      const id = pool.id[i]!, px = pool.prevX[i]!, py = pool.prevY[i]!;
      let x = pool.x[i]!, y = pool.y[i]!, v = views.get(id);
      if (v) {
        // A known id carries its own last position. Anything that jumped far was moved by a rule, not by walking.
        if (Math.abs(x - px) + Math.abs(y - py) < 40) { x = px + (x - px) * alpha; y = py + (y - py) * alpha; }
      } else {
        v = this.spare.pop() ?? { id: 0, shape: 0, elite: false, size: 0, x: 0, y: 0, turn: 0, flash: 0, lock: 0, dead: false, seen: 0, body: atlas.scout0 };
        const def = ENEMIES[pool.kind[i]!];
        v.id = id; v.elite = pool.elite[i] === 1; v.size = (def?.radius ?? 15) * (v.elite ? ELITE.radius : 1);
        // Enemies this view has no drawing for yet borrow the closest one by size.
        const named = SHAPES.indexOf(def?.id as EnemyShape);
        v.shape = named >= 0 ? named : v.size > 20 ? 2 : v.size < 12 ? 1 : 0;
        v.flash = v.lock = 0; v.dead = false;
        views.set(id, v);
      }
      v.seen = frame; v.x = x; v.y = y;

      const s = v.shape, slow = pool.slow[i]!, cold = slow < 0.98, health = pool.hp[i]! / (pool.maxHp[i]! || 1);
      const wobble = slow <= 0.01 ? 0 : Math.sin(time * (s === 1 ? 11 : 2.4) + id * 1.7);
      const turn = v.turn = wobble * (s === 1 ? 0.24 : s === 0 ? 0.07 : 0.025);
      const scale = this.scaleOf(v) * (1 + v.flash * 0.12);
      const body = v.body = this.bodies[s]![health < 0.34 ? 2 : health < 0.7 ? 1 : 0]!;

      if (v.elite) {
        layers.under.sprite(this.halos[s]!, x, y, scale * 1.06, scale * 1.06, turn, cold ? ICE : 0xff7a3a, 0.65 + pulse * 0.35);
        layers.under.sprite(atlas.glow, x, y, v.size / 26, v.size / 26, 0, RED, 0.28 * pulse);
      } else if (!crowded || s === 2) {
        layers.under.sprite(atlas.glow, x, y - v.size * 0.95, v.size / 58, v.size / 34, 0, cold ? ICE : s === 1 ? 0xff9a4a : 0xb67aff, 0.5 + wobble * 0.1);
      }
      layers.bodies.sprite(body, x, y, scale, scale, turn, WHITE, 1, TINT);
      if (cold) layers.bodies.sprite(body, x, y, scale, scale, turn, slow <= 0.01 ? 0xd6f4ff : 0x4fb4ff, slow <= 0.01 ? 0.66 : clamp(0.24 + (1 - slow) * 0.34, 0, 0.55), FILL);
      if (v.elite || cold) layers.bodies.sprite(this.rims[s]!, x, y, scale, scale, turn, cold ? ICE : AMBER, v.elite ? 1 : 0.85);
      if (v.flash > 0.02) layers.bodies.sprite(body, x, y, scale, scale, turn, WHITE, v.flash * flash, FILL);
      v.flash = Math.max(0, v.flash - dt * 11);

      const lit = pool.lit[i] === 1;
      if (lit) this.litCount++;
      v.lock = lit ? Math.min(1, v.lock + dt * 9) : Math.max(0, v.lock - dt * 12);
      if (v.lock > 0) {
        const reach = v.size + 8, pick = reach < 20 ? 0 : reach < 29 ? 1 : reach < 44 ? 2 : 3;
        const size = (reach / LOCK_SIZE[pick]!) * (1.55 - v.lock * 0.55) * (1 + Math.sin(time * 9 + id) * 0.025);
        layers.marks.sprite(this.locks[pick]!, x, y, size, size, 0, 0xc6e8ff, v.lock * mark);
      }
      if (pool.shield[i]! > 0) layers.fx.sprite(atlas.ring, x, y, (v.size + 7) / 80, (v.size + 7) / 80, 0, 0x5ab8ff, 0.8);
      if (v.elite) this.bar(x, y - v.size - 15, v.size * 1.9, health);
    }
    for (const [id, v] of views) if (v.seen !== frame) {
      if (!v.dead) gone(v);
      views.delete(id);
      this.spare.push(v);
    }
  }

  private bar(x: number, y: number, width: number, share: number): void {
    const { solid } = this.atlas, { marks } = this.layers, w = width * clamp(share, 0, 1);
    marks.sprite(solid, x, y, (width + 5) / 8, 10 / 8, 0, 0x060d16, 0.9);
    marks.sprite(solid, x, y, width / 8, 5 / 8, 0, 0x3a2a30, 1);
    if (w > 0.5) marks.sprite(solid, x - (width - w) / 2, y, w / 8, 5 / 8, 0, share < 0.34 ? RED : AMBER, 1);
  }
}
