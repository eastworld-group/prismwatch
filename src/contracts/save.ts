import type { CrateId, GearKey, PartSlot, PathId, Speed, StageId, TurretId, WeaponId } from './ids';
import type { FamilyId } from './content';

export const SAVE_VERSION = 3;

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

export interface SaveV3 {
  readonly version: 3;
  /** Goes up on every write. The higher valid copy wins when loading. */
  readonly revision: number;
  readonly coins: number;
  readonly runs: number;
  readonly stagesWon: readonly StageId[];
  readonly bestWave: Readonly<Partial<Record<StageId, number>>>;
  /** Lost tries on each stage not won yet. The robot learns from them. Missing in older saves. */
  readonly losses: Readonly<Partial<Record<StageId, number>>>;
  readonly bestEndless: number;
  /** Stars earned on each stage, as the numbers of the goals in STAR_GOALS that were met, 0 to 2. Kept from different runs. Missing in older saves. */
  readonly stars: Readonly<Partial<Record<StageId, readonly number[]>>>;
  /** The path in use. Null while the robot is still Rusty. */
  readonly path: PathId | null;
  /** Rusty's level, 1 to 5. */
  readonly rusty: number;
  /** Level of every path owned, 6 to 20. Empty until Rusty has become something. */
  readonly paths: Readonly<Partial<Record<PathId, number>>>;
  /** Weapon levels, 1 to 20, and A (0) or B (1) for each trait reached. Kept for every weapon ever owned. */
  readonly weapons: Readonly<Partial<Record<WeaponId, { readonly level: number; readonly traits: readonly (0 | 1)[] }>>>;
  /** Extra weapons from other opened paths, in the side slots of each path. */
  readonly sides: Readonly<Partial<Record<PathId, readonly WeaponId[]>>>;
  /** The choice made at each of the three forks of a path, A (0) or B (1). Missing in older saves, which means none yet. */
  readonly forks: Readonly<Partial<Record<PathId, readonly (0 | 1)[]>>>;
  /** Level of every wall gun owned, 1 to 20. Missing in older saves. */
  readonly turrets: Readonly<Partial<Record<TurretId, number>>>;
  /** What stands on each of the four pads of the wall. */
  readonly pads: readonly (TurretId | null)[];
  readonly parts: Readonly<Record<PartSlot, { readonly level: number; readonly gear: GearKey | null }>>;
  /** Every piece owned, worn ones included. */
  readonly gear: Readonly<Partial<Record<GearKey, number>>>;
  readonly crates: Readonly<Record<CrateId, number>>;
  /** Crates opened in all. Also seeds what the next one holds. */
  readonly opened: number;
  /** Prime crates since the last Epic. */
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
  readonly seen: readonly string[];
  readonly settings: Settings;
}

export type Save = SaveV3;

export const DEFAULT_SETTINGS: Settings = {
  speed: 1, sound: 0.8, music: 0.6, track: 'march', vibration: true, shake: true, flashes: true, effects: 1, textSize: 'normal', leftHanded: false,
};
