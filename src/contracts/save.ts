import type { CrateId, GunId, ItemKey, ItemSlot, SetId, Speed, StageId, TurretId, WayId } from './ids';
import type { FamilyId } from './content';
import type { Form, HeroRank } from './view';

export const SAVE_VERSION = 4;

/** The three soundtracks. All play the same theme. */
export const TRACKS = ['march', 'neon', 'drone'] as const;
export type Track = (typeof TRACKS)[number];

export interface Settings {
  readonly speed: Speed;
  readonly sound: number;
  readonly music: number;
  readonly track: Track;
  readonly vibration: boolean;
  readonly shake: boolean;
  readonly flashes: boolean;
  /** Strength of weapon effects, 0.3 to 1, so boss warnings stay readable. */
  readonly effects: number;
  readonly textSize: 'normal' | 'large';
  readonly leftHanded: boolean;
}

/** A mission is a small goal that pays coins. Three are active, and a finished one is replaced at once. No timers. */
export interface OrderState { readonly id: string; readonly progress: number }

export interface SaveV4 {
  readonly version: 4;
  /** Goes up on every write. The higher valid copy wins when loading. */
  readonly revision: number;
  readonly coins: number;
  readonly runs: number;
  readonly stagesWon: readonly StageId[];
  readonly bestWave: Readonly<Partial<Record<StageId, number>>>;
  /** Lost tries on each stage not won yet. The robot learns from them. Missing in older saves. */
  readonly losses: Readonly<Partial<Record<StageId, number>>>;
  /** Of the boss of each stage not won yet: the share of health it has lost for good, and the least it ever had left at the end of a run. Missing in older saves. */
  readonly scars: Readonly<Partial<Record<StageId, number>>>;
  readonly bossLeft: Readonly<Partial<Record<StageId, number>>>;
  readonly bestEndless: number;
  /** Stars earned on each stage, as the numbers of the goals in STAR_GOALS that were met, 0 to 2. Kept from different runs. Missing in older saves. */
  readonly stars: Readonly<Partial<Record<StageId, readonly number[]>>>;
  /** Level of every wall gun owned, 1 to 20. Missing in older saves. */
  readonly turrets: Readonly<Partial<Record<TurretId, number>>>;
  /** What stands on each of the four pads of the wall. */
  readonly pads: readonly (TurretId | null)[];
  /** Level of each of the six places, 1 to 60. */
  readonly levels: Readonly<Record<ItemSlot, number>>;
  readonly worn: Readonly<Record<ItemSlot, ItemKey | null>>;
  /** Every item owned, worn ones included. */
  readonly bag: Readonly<Partial<Record<ItemKey, number>>>;
  /** Rusty's evolution. Never goes back. */
  readonly form: Form;
  /** Rusty's path. Null until the first real weapon is chosen. */
  readonly way: WayId | null;
  /** Every weapon found, in the order he got them. Never lost. They share one tier and one level. Missing in older saves. */
  readonly guns: readonly GunId[];
  /** `robot` and `build` say which weapon he holds, `side` which of the two other paths he took beside it, once its form is reached. */
  readonly robot: 0 | 1 | null;
  readonly side: 0 | 1 | null;
  readonly build: 0 | 1 | null;
  /** Robots built from a full set, with their rank. */
  readonly heroes: Readonly<Partial<Record<SetId, HeroRank>>>;
  /** Which of them fights beside Rusty. */
  readonly partner: SetId | null;
  /** Merging makes gear of this set. Starts as the other robot of the path, so that it can fight beside Rusty. */
  readonly goal: SetId;
  readonly crates: Readonly<Record<CrateId, number>>;
  /** Crates opened in all. Also seeds what the next one holds. */
  readonly opened: number;
  /** Prime chests since the last sure piece, see `SURE`. */
  readonly sinceEpic: number;
  /** Milestone crates already paid, as "stage:wave". */
  readonly milestones: readonly string[];
  /** When the patrol was last emptied, in milliseconds, or 0 before it opens. */
  readonly patrolSince: number;
  readonly orders: readonly OrderState[];
  readonly ordersDone: number;
  /** One-time goals already paid. */
  readonly achievements: readonly string[];
  /** Lifetime counts that achievements read. */
  readonly counts: Readonly<Record<string, number>>;
  /** The family every run starts with, once the first chapter is won. Missing in older saves. */
  readonly colour: FamilyId | null;
  readonly ascension: number;
  readonly ascensionBest: number;
  /** Hints and unlock notices already shown. */
  /** Numbers of the last runs that were paid, newest first. */
  readonly paid: readonly number[];
  readonly seen: readonly string[];
  readonly settings: Settings;
}

export type Save = SaveV4;

export const DEFAULT_SETTINGS: Settings = {
  speed: 1, sound: 0.8, music: 0.6, track: 'march', vibration: true, shake: true, flashes: true, effects: 1, textSize: 'normal', leftHanded: false,
};
