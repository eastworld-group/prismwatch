import { TICKS_PER_SECOND, type Speed } from '../contracts/ids';

/** Most ticks run in one frame. Past this the game slows down instead of freezing. */
export const MAX_TICKS_PER_FRAME = 8;

/**
 * Turns uneven frame times into whole, fixed-length ticks. Speed means more ticks, never longer ones.
 * 60 Hz at x4 is 4 ticks a frame, 120 Hz at x4 is 2.
 */
export class FixedClock {
  speed: Speed = 1;
  /** Seconds of game time thrown away because a frame was too slow. */
  dropped = 0;
  private debt = 0;

  /** Runs due ticks. `step` returns false to freeze at once, for example when a draft opens. */
  advance(frameSeconds: number, step: () => boolean): number {
    this.debt += Math.max(0, frameSeconds) * this.speed * TICKS_PER_SECOND;
    let ran = 0;
    // The epsilon stops a 60 Hz screen from missing a tick to rounding.
    while (this.debt >= 1 - 1e-6 && ran < MAX_TICKS_PER_FRAME) {
      this.debt -= 1;
      ran++;
      if (!step()) {
        this.debt = 0;
        return ran;
      }
    }
    if (this.debt >= 1) {
      const whole = Math.floor(this.debt);
      this.dropped += whole / TICKS_PER_SECOND;
      this.debt -= whole;
    }
    return ran;
  }

  /** How far the screen is between the last tick and the next, 0 to 1. */
  get alpha(): number {
    return Math.min(1, Math.max(0, this.debt));
  }

  /** Call when the tab was hidden, so the game does not race to catch up. */
  reset(): void {
    this.debt = 0;
  }
}
