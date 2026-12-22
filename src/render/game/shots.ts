import type { EntityId } from '../../contracts/ids';
import { PROJECTILE_KINDS, type ProjectilePool } from '../../contracts/sim';
import type { Atlas } from './atlas';
import { GREEN, type Layers, type Pic, WHITE } from './paint';

const POINTS = 10;
/** Trails that may go on glowing after their missile is gone. */
const EMBERS = 120;
const FADE = 0.14;

/** Trail look by projectile kind. `gap` is the distance between two remembered points. */
const LOOK = [
  { gap: 11, width: 8, tint: GREEN, hot: 0xd9ffe0, flame: 0.34 },
  { gap: 6, width: 4.5, tint: 0x9af5b4, hot: 0xeafff0, flame: 0.2 },
  { gap: 11, width: 13, tint: 0xff7a3c, hot: 0xffe2b0, flame: 0.62 },
] as const;

interface ShotView { id: EntityId; kind: number; x: number; y: number; turn: number; seen: number; age: number; fade: number; n: number; head: number; readonly tx: Float32Array; readonly ty: Float32Array }

export class Shots {
  private readonly views = new Map<EntityId, ShotView>();
  private readonly embers: ShotView[] = [];
  private readonly spare: ShotView[] = [];
  private readonly bodies: readonly Pic[];
  private frame = 0;
  // Working copy of one trail, tail first.
  private readonly px = new Float32Array(POINTS + 1);
  private readonly py = new Float32Array(POINTS + 1);

  constructor(private readonly atlas: Atlas, private readonly layers: Layers) {
    this.bodies = PROJECTILE_KINDS.map((k) => (k in atlas ? atlas[k as 'missile'] : atlas.missile));
  }

  clear(): void {
    this.views.clear();
    this.embers.length = 0;
  }

  get tracked(): number {
    return this.views.size;
  }

  draw(pool: ProjectilePool, alpha: number, dt: number, launched: (x: number, y: number, kind: number) => void): void {
    const frame = ++this.frame, { views, layers, atlas } = this;
    // Past a few hundred, trails are drawn with fewer pieces. In such a crowd nobody can tell.
    const step = pool.count > 380 ? 3 : pool.count > 160 ? 2 : 1;
    // Many trails lie on top of each other and add up, so each one gets dimmer.
    const light = pool.count > 60 ? Math.max(0.42, 1 - (pool.count - 60) / 260) : 1;
    for (let i = 0; i < pool.count; i++) {
      const id = pool.id[i]!, px = pool.prevX[i]!, py = pool.prevY[i]!, vx = pool.vx[i]!, vy = pool.vy[i]!;
      let x = pool.x[i]!, y = pool.y[i]!, v = views.get(id);
      if (v) {
        if (Math.abs(x - px) + Math.abs(y - py) < 60) { x = px + (x - px) * alpha; y = py + (y - py) * alpha; }
      } else {
        v = this.spare.pop() ?? { id: 0, kind: 0, x: 0, y: 0, turn: 0, seen: 0, age: 0, fade: 1, n: 0, head: 0, tx: new Float32Array(POINTS), ty: new Float32Array(POINTS) };
        v.id = id; v.kind = Math.min(pool.kind[i]!, LOOK.length - 1); v.n = v.head = 0; v.age = 0; v.fade = 1;
        views.set(id, v);
        this.remember(v, x, y);
        launched(x, y, v.kind);
      }
      v.seen = frame; v.x = x; v.y = y; v.age += dt;
      if (vx !== 0 || vy !== 0) v.turn = Math.atan2(vy, vx) + Math.PI / 2;
      const look = LOOK[v.kind]!, last = (v.head + POINTS - 1) % POINTS, dx = x - v.tx[last]!, dy = y - v.ty[last]!;
      if (dx * dx + dy * dy >= look.gap * look.gap) this.remember(v, x, y);

      this.trail(v, 1, step, light);
      const body = this.bodies[v.kind]!, back = body.h * 0.46, bx = x - Math.sin(v.turn) * back, by = y + Math.cos(v.turn) * back;
      const flick = 0.85 + 0.15 * Math.sin(v.age * 70 + id);
      layers.trails.sprite(atlas.glow, bx, by, look.flame * 0.62 * flick, look.flame * flick, v.turn, look.hot, 0.95);
      layers.shots.sprite(body, x, y, 1, 1, v.turn, WHITE, 1);
    }
    for (const [id, v] of views) if (v.seen !== frame) {
      views.delete(id);
      if (this.embers.length < EMBERS) this.embers.push(v); else this.spare.push(v);
    }
    let kept = 0;
    for (const v of this.embers) {
      v.fade -= dt / FADE;
      if (v.fade <= 0) { this.spare.push(v); continue; }
      this.trail(v, v.fade, step, light);
      this.embers[kept++] = v;
    }
    this.embers.length = kept;
  }

  private remember(v: ShotView, x: number, y: number): void {
    v.tx[v.head] = x; v.ty[v.head] = y;
    v.head = (v.head + 1) % POINTS;
    if (v.n < POINTS) v.n++;
  }

  /** One ribbon from tail to nose. Neighbouring pieces share their corners, so curves show no gaps. */
  private trail(v: ShotView, fade: number, step: number, light: number): void {
    const { px, py } = this, { soft } = this.atlas, { trails } = this.layers, look = LOOK[v.kind]!;
    let n = 0;
    for (let k = v.n; k > 0; k -= step) {
      const at = (v.head + POINTS - k) % POINTS;
      px[n] = v.tx[at]!; py[n] = v.ty[at]!; n++;
    }
    px[n] = v.x; py[n] = v.y; n++;
    if (n < 2) return;
    let lx = 0, ly = 0, la = 0;
    for (let i = 0; i < n; i++) {
      const a = i > 0 ? i - 1 : 0, b = i < n - 1 ? i + 1 : i, dx = px[b]! - px[a]!, dy = py[b]! - py[a]!, d = Math.sqrt(dx * dx + dy * dy) || 1;
      const f = i / (n - 1), half = look.width * (0.22 + 0.78 * f) * (0.5 + fade * 0.5), alpha = f * (0.35 + f * 0.65) * fade * light;
      const nx = (dy / d) * half, ny = (-dx / d) * half, x = px[i]!, y = py[i]!;
      if (i > 0) trails.quad(soft, px[i - 1]! + lx, py[i - 1]! + ly, px[i - 1]! - lx, py[i - 1]! - ly, x - nx, y - ny, x + nx, y + ny, look.tint, la, alpha);
      lx = nx; ly = ny; la = alpha;
    }
  }
}
