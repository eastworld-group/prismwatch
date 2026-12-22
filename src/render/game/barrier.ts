import { FIELD_W } from '../../contracts/ids';
import type { BarrierState } from '../../contracts/sim';
import type { Atlas } from './atlas';
import type { Effects } from './effects';
import { AMBER, type Layers, noise, WHITE } from './paint';

const PARTS = 24, LEFT = -14, WIDTH = FIELD_W + 28, FOOT = 853, RISE = 52;
/** Height of the arc over the city at x. */
export const crest = (x: number) => { const f = (x - FIELD_W / 2) / (FIELD_W / 2); return FOOT - RISE * (1 - f * f); };

/** The shield over the city, from Shield Pylon and Bulwark. */
export class Barrier {
  private shown = 0;
  private hit = 0;
  private readonly ripples = Array.from({ length: 6 }, () => ({ x: 0, age: 9 }));
  private next = 0;

  constructor(private readonly atlas: Atlas, private readonly layers: Layers, private readonly effects: Effects) {}

  clear(): void { this.shown = this.hit = 0; for (const r of this.ripples) r.age = 9; }

  struck(x: number): void {
    const r = this.ripples[this.next]!;
    this.next = (this.next + 1) % this.ripples.length;
    r.x = x; r.age = 0; this.hit = 1;
    this.effects.burst(x, crest(x), 8, 260, 0.3, 4, 0x9fdcff);
  }

  /** It is gone: the whole arc flies apart and hits back. */
  burst(): void {
    this.shown = 0;
    const { effects, atlas } = this;
    for (let i = 0; i < 13; i++) { const x = 20 + i * 42; effects.shatter(x, crest(x), 3, 420, 1.1, i % 2 ? 0xbfe8ff : 0x6cc4ff); effects.pop(atlas.glow, x, crest(x), 0.7, 1.7, 0.3, 0x6cc4ff, 0.9, 0.1, undefined, 0, 0, Math.abs(i - 6) * 0.018); }
    effects.pop(atlas.shock, FIELD_W / 2, 800, 0.8, 4.4, 0.5, 0x8fd4ff, 1, 0.15);
    effects.pop(atlas.ring, FIELD_W / 2, 800, 0.6, 3.4, 0.6, WHITE, 0.9, 0.2);
  }

  draw(state: BarrierState | null, golden: boolean, time: number, dt: number): void {
    const share = state && state.maxHp > 0 ? Math.max(0, Math.min(1, state.hp / state.maxHp)) : 0;
    this.shown += ((share > 0 ? 1 : 0) - this.shown) * (1 - Math.exp(-dt * 9));
    this.hit = Math.max(0, this.hit - dt * 4);
    for (const r of this.ripples) r.age += dt;
    if (this.shown < 0.02 || share <= 0) return;
    const { fx, foeLight } = this.layers, { solid, soft, cell } = this.atlas, tint = golden ? AMBER : 0x58b8ff;
    // It stutters when it is nearly spent.
    const weak = share < 0.34, power = this.shown * (0.5 + 0.5 * share) * (weak ? 0.75 + 0.25 * Math.sign(Math.sin(time * 31) + Math.sin(time * 13)) : 1);
    let px = LEFT, py = crest(LEFT);
    for (let i = 1; i <= PARTS; i++) {
      const x = LEFT + (WIDTH * i) / PARTS, y = crest(x);
      fx.quad(solid, px, py, x, y, x, y + 58, px, py + 58, tint, 0.3 * power + this.hit * 0.2, 0);
      foeLight.line(soft, px, py, x, y, 15, 15, tint, 0.65 * power + this.hit * 0.3, 0.65 * power + this.hit * 0.3);
      foeLight.line(soft, px, py, x, y, 4.4, 4.4, WHITE, 0.5 + 0.5 * power, 0.5 + 0.5 * power);
      px = x; py = y;
    }
    for (let i = 0; i < 20; i++) {
      const x = 7 + i * 27.6, y = crest(x) + 15 + (i % 2) * 14;
      let light = 0.2 + 0.1 * Math.sin(time * 2.2 + i * 0.9);
      for (const r of this.ripples) if (r.age < 0.7) { const d = Math.abs(Math.abs(x - r.x) - r.age * 420); if (d < 46) light += (1 - d / 46) * (1 - r.age / 0.7); }
      foeLight.sprite(cell, x, y, 0.5, 0.5, 0, light > 0.6 ? WHITE : tint, light * power);
    }
    // Cracks: none when whole, everywhere when it is about to go.
    const cracks = Math.round((1 - share) * 15);
    for (let k = 0; k < cracks; k++) {
      let x = 20 + noise(k * 7 + 3) * (FIELD_W - 40), y = crest(x);
      for (let j = 0; j < 4; j++) {
        const qx = x + (noise(k * 11 + j) - 0.5) * 30, qy = y + 8 + noise(k * 5 + j) * 9;
        foeLight.line(soft, x, y, qx, qy, 4.6 - j, 3.6 - j, WHITE, 0.95, 0.95);
        x = qx; y = qy;
      }
    }
  }
}
