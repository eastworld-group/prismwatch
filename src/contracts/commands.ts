import type { CardId, Speed, Tick } from './ids';
import type { RunConfig } from './sim';

/**
 * Everything a player can do to a run. Each command names the tick it applies on, so the same
 * seed and command list replay exactly at x1, x2 and x4.
 */
export type CommandBody =
  /** Selected clock speed, for hand assistance and Auto-aim yield. Each step still advances one tick. */
  | { readonly kind: 'speed'; readonly speed: Speed }
  /** Turns the gun towards a point and leaves it there. Nothing is held. Rounded to whole world units. */
  | { readonly kind: 'aim'; readonly x: number; readonly y: number }
  /** Hands off: the robot aims, fires its Power Shot and uses its skill by itself. The game always turns this on. */
  | { readonly kind: 'auto-aim'; readonly enabled: boolean }
  /** The skill lands on this point, in whole world units. Without one it lands in the middle of the field. */
  | { readonly kind: 'skill'; readonly x?: number; readonly y?: number }
  | { readonly kind: 'pick'; readonly card: CardId }
  | { readonly kind: 'ban'; readonly card: CardId }
  | { readonly kind: 'reroll' }
  /** Take no card. Repairs the base a little. */
  | { readonly kind: 'skip' };

export type Command = CommandBody & { readonly tick: Tick; readonly seq: number };

/** Enough to replay a run and to report a bug. */
export interface Replay {
  readonly version: 1;
  readonly config: RunConfig;
  readonly commands: readonly Command[];
}
