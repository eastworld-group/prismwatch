import type { CardId, Speed, Tick, WeaponId } from './ids';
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
  | { readonly kind: 'auto-aim'; readonly enabled: boolean }
  /** The skill lands on this point, in whole world units. Without one it lands in the middle of the field. */
  | { readonly kind: 'skill'; readonly x?: number; readonly y?: number }
  /** The thumb is down: a full Power Shot starts to swing. `fire` lets it go along the aim, `lower` puts it away unused. */
  | { readonly kind: 'draw' }
  | { readonly kind: 'fire' }
  | { readonly kind: 'lower' }
  | { readonly kind: 'pick'; readonly card: CardId }
  | { readonly kind: 'ban'; readonly card: CardId }
  | { readonly kind: 'reroll' }
  /** The weapon to build around. While one is set, every choice holds a card for it if there is one left. Set during a choice, it counts from the next. */
  | { readonly kind: 'focus'; readonly weapon: WeaponId | null }
  /** Take no card. Repairs the base a little. */
  | { readonly kind: 'skip' };

export type Command = CommandBody & { readonly tick: Tick; readonly seq: number };

/** Enough to replay a run and to report a bug. */
export interface Replay {
  readonly version: 1;
  readonly config: RunConfig;
  readonly commands: readonly Command[];
}
