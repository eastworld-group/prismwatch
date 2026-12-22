/** Small seeded generator (mulberry32). Whole-number maths only, so it is identical in every engine. */
export class Rng {
  private s: number;
  constructor(seed: number) {
    this.s = seed >>> 0;
  }
  /** 0 up to, not including, 1. */
  float(): number {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** Whole number from 0 up to, not including, n. */
  int(n: number): number {
    return Math.floor(this.float() * n);
  }
  /** For the state hash. */
  get state(): number {
    return this.s;
  }
}
