import type { CardId, Tick } from './ids';
import type { RunConfig } from './sim';

/**
 * Everything a player can do to a run. Each command names the tick it applies on, so the same
 * seed and command list replay exactly at x1, x2 and x4. Speed is not a command: the sim never knows it.
 */
export type CommandBody =
  /** Aim is rounded to whole world units before it is recorded. */
  | { readonly kind: 'focus-start'; readonly x: number; readonly y: number }
  | { readonly kind: 'focus-aim'; readonly x: number; readonly y: number }
  /** Harmless when Focus is already off, for example because a draft ended it. */
  | { readonly kind: 'focus-end' }
  | { readonly kind: 'auto-focus'; readonly enabled: boolean }
  | { readonly kind: 'skill' }
  | { readonly kind: 'pick'; readonly card: CardId }
  | { readonly kind: 'ban'; readonly card: CardId }
  | { readonly kind: 'reroll' }
  /** Take no card. Repairs the lighthouse a little. */
  | { readonly kind: 'skip' };

export type Command = CommandBody & { readonly tick: Tick; readonly seq: number };

/** Enough to replay a run and to report a bug. */
export interface Replay {
  readonly version: 1;
  readonly config: RunConfig;
  readonly commands: readonly Command[];
}
