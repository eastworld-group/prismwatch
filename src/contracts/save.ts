import type { NodeId, RelicId, RobotId, Speed, StageId, WeaponId } from './ids';

export const SAVE_VERSION = 1;

export interface Settings {
  readonly speed: Speed;
  readonly autoFocus: boolean;
  readonly sound: number;
  readonly music: number;
  readonly vibration: boolean;
  readonly shake: boolean;
  readonly flashes: boolean;
  /** Strength of weapon effects, 0.3 to 1, so boss warnings stay readable. */
  readonly effects: number;
  readonly textSize: 'normal' | 'large';
  readonly leftHanded: boolean;
}

/** An order is a small goal that pays Scrap. Three are active, and a finished one is replaced at once. No timers. */
export interface OrderState { readonly id: string; readonly progress: number }

export interface SaveV1 {
  readonly version: 1;
  /** Goes up on every write. The higher valid copy wins when loading. */
  readonly revision: number;
  readonly scrap: number;
  readonly runs: number;
  readonly stagesWon: readonly StageId[];
  readonly bestWave: Readonly<Partial<Record<StageId, number>>>;
  readonly bestEndless: number;
  readonly robot: RobotId;
  /** Owned robots and their level, 1 to 10. */
  readonly robots: Readonly<Partial<Record<RobotId, number>>>;
  /** Owned weapons: level 1 to 20, and A (0) or B (1) for each trait reached. */
  readonly weapons: Readonly<Partial<Record<WeaponId, { readonly level: number; readonly traits: readonly (0 | 1)[] }>>>;
  /** The first starts in hand. */
  readonly loadout: readonly WeaponId[];
  readonly tree: readonly NodeId[];
  readonly modules: readonly RelicId[];
  readonly equipped: readonly RelicId[];
  /** Three modules to choose one from, waiting for the player. */
  readonly moduleOffer: readonly RelicId[] | null;
  /** Waves survived with each. Pays cosmetic marks. */
  readonly mastery: Readonly<Record<string, number>>;
  readonly orders: readonly OrderState[];
  readonly ordersDone: number;
  /** One-time goals already paid. */
  readonly achievements: readonly string[];
  /** Lifetime counts that achievements read. */
  readonly counts: Readonly<Record<string, number>>;
  /** Losses in a row on the newest stage. Each gives a little damage there until it is won. */
  readonly losses: number;
  readonly ascension: number;
  readonly ascensionBest: number;
  /** Hints and unlock notices already shown. */
  readonly seen: readonly string[];
  readonly settings: Settings;
}

export type Save = SaveV1;

export const DEFAULT_SETTINGS: Settings = {
  speed: 1, autoFocus: false, sound: 0.8, music: 0.6, vibration: true, shake: true, flashes: true, effects: 1, textSize: 'normal', leftHanded: false,
};
