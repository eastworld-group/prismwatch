import type { CrateId, GearKey, PartSlot, PathId, RobotId, StageId, TurretId, WeaponId } from './ids';
import type { FamilyId, RoadStep } from './content';
import type { Save, Settings } from './save';
import type { RunConfig, RunResult } from './sim';
import type { Outfit } from './view';

export type MetaAction =
  /** The family every run starts with. Opens with the first chapter. */
  | { readonly kind: 'colour'; readonly family: FamilyId }
  /** Only one that is owned. */
  | { readonly kind: 'pick-path'; readonly path: PathId }
  /** Takes this path and uses it. Costs coins, and can be bought once Rusty is level 5. It starts at level 6. */
  | { readonly kind: 'open-path'; readonly path: PathId }
  /** Buys the next thing on the road of the robot in use. */
  | { readonly kind: 'level-robot' }
  | { readonly kind: 'level-part'; readonly slot: PartSlot }
  /** Null takes it off. */
  | { readonly kind: 'wear'; readonly slot: PartSlot; readonly gear: GearKey | null }
  /** Three pieces of one slot and tier become one of the next tier. This piece decides the family. Uses spare pieces first, common families before rare finds. */
  | { readonly kind: 'merge'; readonly gear: GearKey }
  /** Every merge that is possible, and wears whatever is better than what is worn. */
  | { readonly kind: 'merge-all' }
  /** Wears the best piece in every slot. */
  | { readonly kind: 'wear-best' }
  | { readonly kind: 'buy-crate'; readonly crate: CrateId }
  | { readonly kind: 'level-weapon'; readonly weapon: WeaponId }
  | { readonly kind: 'trait'; readonly weapon: WeaponId; readonly index: number; readonly option: 0 | 1 }
  /** Weapons of other opened paths for the side slots of the path in use. */
  | { readonly kind: 'sides'; readonly weapons: readonly WeaponId[] }
  /** Index 0 is at level 11 and decides the robot. */
  | { readonly kind: 'fork'; readonly path: PathId; readonly index: 0 | 1 | 2; readonly option: 0 | 1 }
  /** Buys it and puts it on the first empty pad that is open. */
  | { readonly kind: 'buy-turret'; readonly turret: TurretId }
  | { readonly kind: 'level-turret'; readonly turret: TurretId }
  /** Null empties the pad. One that stands on another pad changes places. */
  | { readonly kind: 'place'; readonly pad: number; readonly turret: TurretId | null }
  /** Every coin spent on it comes back. */
  | { readonly kind: 'refund'; readonly what: { readonly weapon: WeaponId } | { readonly part: PartSlot } | { readonly turret: TurretId } }
  | { readonly kind: 'claim-patrol'; readonly now: number }
  | { readonly kind: 'ascension'; readonly level: number }
  | { readonly kind: 'settings'; readonly settings: Partial<Settings> }
  | { readonly kind: 'seen'; readonly id: string }
  | { readonly kind: 'reset' };

/** What the menus may show. Systems open one at a time. Parts and the robot's own level are there from the start. */
export const FEATURES = ['crates', 'orders', 'turrets', 'path', 'weapons', 'patrol', 'endless', 'colour', 'ascension'] as const;
export type Feature = (typeof FEATURES)[number];

export interface Unlock {
  readonly kind: 'trophy' | 'stage' | 'feature' | 'achievement' | 'order' | 'crate';
  readonly id: string;
  readonly title: string;
  readonly text: string;
}

export interface Rewards {
  readonly coins: number;
  /** Adds up to `coins`. */
  readonly parts: readonly { readonly label: string; readonly amount: number }[];
  /** Loose gear found in the run. Already in the save. */
  readonly gear: readonly GearKey[];
  readonly crates: readonly { readonly crate: CrateId; readonly why: string }[];
  readonly unlocks: readonly Unlock[];
  readonly newBest: boolean;
  /** The three goals of the stage just played, or empty for Endless. `fresh`: earned for the first time in this run. */
  readonly stars: readonly { readonly text: string; readonly have: boolean; readonly fresh: boolean }[];
  /** Something always close: the next milestone, unlock or useful upgrade. */
  readonly next: Goal;
}
export interface Goal { readonly text: string; readonly have: number; readonly need: number }

export interface WeaponSlot {
  readonly weapon: WeaponId | null;
  readonly kind: 'main' | 'path' | 'side';
  /** Path level that opens it, when it is still closed. */
  readonly opensAt: number | null;
}

/** Prices and limits the menus show, so no rule is written twice. */
export interface MetaInfo {
  readonly features: Readonly<Record<Feature, boolean>>;
  readonly stages: readonly { readonly id: StageId; readonly open: boolean; readonly won: boolean; readonly best: number; /** Which of the three stars are owned. */ readonly stars: readonly boolean[] }[];
  /** One number for how strong the robot is. Goes up with every upgrade. */
  readonly power: number;
  /** What `power` would be after an action, or null when it is not allowed or cannot be paid. */
  powerAfter(action: MetaAction): number | null;
  /** Level, limit and next price of the robot in use. Price is null at the top. */
  readonly robot: { readonly id: RobotId; readonly path: PathId | null; readonly level: number; readonly max: number; readonly cost: number | null; readonly road: readonly RoadStep[]; readonly next: RoadStep | null };
  /** Every path in the order of the data. Level is 0 for one that is not owned. */
  readonly paths: readonly { readonly id: PathId; readonly robot: RobotId; readonly level: number; readonly open: boolean; /** Price to open it. */ readonly cost: number; /** Why it cannot be opened, in words, or null. */ readonly blocked: string | null }[];
  readonly parts: Readonly<Record<PartSlot, { readonly level: number; readonly max: number; readonly cost: number | null; /** Total bonus now and after one level, for "+20% → +30%". */ readonly now: string; readonly after: string; /** The same at the top level. */ readonly top: string; readonly gear: GearKey | null; /** A better piece is lying around. */ readonly better: boolean }>>;
  readonly outfit: Outfit;
  /** The five weapon slots of the robot in use. Rusty has one. */
  readonly slots: readonly WeaponSlot[];
  /** Weapons that may go into a side slot now. */
  readonly sideChoices: readonly WeaponId[];
  weaponCost(weapon: WeaponId): number | null;
  /** In the order of the data. `cost` buys it or its next level, null at the top. `now`, `after` and `top` are its strength in words. */
  readonly turrets: readonly { readonly id: TurretId; readonly level: number | null; readonly cost: number | null; readonly pad: number | null; readonly now: string; readonly after: string; readonly top: string }[];
  /** The four places on the wall. `opensAt` is the stage that opens it, or null when it is open. */
  readonly pads: readonly { readonly turret: TurretId | null; readonly opensAt: StageId | null }[];
  canMerge(gear: GearKey): boolean;
  readonly merges: number;
  readonly crateCost: Readonly<Record<CrateId, number>>;
  /** Prime crates until an Epic is certain. */
  readonly pity: number;
  patrol(now: number): { readonly coins: number; readonly full: boolean; readonly perHour: number };
  /** The crates a stage pays the first time each of these waves is cleared. */
  milestones(stage: StageId): readonly { readonly wave: number; readonly crate: CrateId; readonly done: boolean }[];
  readonly orders: readonly { readonly id: string; readonly text: string; readonly progress: number; readonly need: number; readonly coins: number }[];
  readonly achievements: readonly { readonly id: string; readonly name: string; readonly text: string; readonly have: number; readonly need: number; readonly coins: number; readonly done: boolean }[];
  /** Upgrades that can be bought right now, for badges. */
  readonly affordable: { readonly robot: boolean; readonly parts: readonly PartSlot[]; readonly weapons: readonly WeaponId[]; readonly turrets: readonly TurretId[] };
  readonly next: Goal;
}

/** Owned by src/meta. Pure rules plus a store that saves after every change. */
export interface Meta {
  readonly save: Save;
  readonly info: MetaInfo;
  /** False when the last change could not be stored on this device. The game must say so. */
  readonly saved: boolean;
  /** False when it is not allowed or cannot be paid. Nothing changes then. */
  act(action: MetaAction): boolean;
  /** Opens one crate that is owned. Its gear is in the save before this returns. Null when there is none. */
  openCrate(crate: CrateId): readonly GearKey[] | null;
  runConfig(options: { readonly stage: StageId; readonly endless: boolean; readonly seed: number }): RunConfig;
  /** Pays out a finished run and saves. Call once per run. */
  finish(result: RunResult): Rewards;
  exportText(): string;
  /** False when the text is not a valid save. The old save is then untouched. */
  importText(text: string): boolean;
  onChange: (() => void) | null;
  /** All progress was swapped for another: a reset, or a loaded save. */
  onReplaced: (() => void) | null;
}

export interface MenuActions {
  /** Starts a new run. One that waits is lost. */
  play(stage: StageId, endless: boolean): void;
  /** A run that was left in the middle, or null. */
  waiting(): { readonly stage: StageId; readonly wave: number } | null;
  /** Goes on with the run that waits. */
  resume(): void;
  /** A small sound for buttons, purchases and rewards. */
  sound(name: UiSound): void;
}
export type UiSound = 'tap' | 'back' | 'buy' | 'refuse' | 'level-up' | 'unlock' | 'count' | 'merge' | 'crate' | 'evolve';

/** Owned by src/ui/menu. Everything outside the battle. */
export interface Menu {
  showHome(): void;
  /** The result of a run, its rewards, and the way on: play again, next stage, or upgrade. */
  showResult(result: RunResult, rewards: Rewards): void;
  hide(): void;
  readonly visible: boolean;
}

/** Owned by src/audio. Every sound is made in code. */
export interface GameAudio {
  /** Call from a real tap. Phones block sound before that. */
  unlock(): void;
  /** Once per screen frame during a battle. */
  frame(frame: import('./view').RenderFrame): void;
  ui(name: UiSound): void;
  setVolumes(sound: number, music: number): void;
  /** Which soundtrack plays. A change is heard at once. */
  setTrack(track: import('./save').Track): void;
  setScene(scene: 'menu' | 'battle' | 'boss'): void;
  /** When the page is hidden or shown. */
  setSuspended(suspended: boolean): void;
}
