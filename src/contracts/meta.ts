import type { NodeId, RelicId, RobotId, StageId, WeaponId } from './ids';
import type { Save, Settings } from './save';
import type { RunConfig, RunResult } from './sim';

export type MetaAction =
  | { readonly kind: 'pick-robot'; readonly robot: RobotId }
  | { readonly kind: 'level-robot'; readonly robot: RobotId }
  | { readonly kind: 'level-weapon'; readonly weapon: WeaponId }
  | { readonly kind: 'trait'; readonly weapon: WeaponId; readonly index: number; readonly option: 0 | 1 }
  | { readonly kind: 'loadout'; readonly loadout: readonly WeaponId[] }
  | { readonly kind: 'buy-node'; readonly node: NodeId }
  /** Everything spent on it comes back. */
  | { readonly kind: 'refund'; readonly what: 'tree' | { readonly robot: RobotId } | { readonly weapon: WeaponId } }
  | { readonly kind: 'take-module'; readonly module: RelicId }
  | { readonly kind: 'equip'; readonly modules: readonly RelicId[] }
  | { readonly kind: 'ascension'; readonly level: number }
  | { readonly kind: 'settings'; readonly settings: Partial<Settings> }
  | { readonly kind: 'seen'; readonly id: string }
  | { readonly kind: 'reset' };

/** What the menus may show. Systems open one at a time. */
export const FEATURES = ['upgrades', 'loadout', 'base', 'orders', 'modules', 'mastery', 'endless', 'ascension'] as const;
export type Feature = (typeof FEATURES)[number];

export interface Unlock {
  readonly kind: 'stage' | 'robot' | 'weapon' | 'feature' | 'achievement' | 'order' | 'module-offer' | 'mastery';
  readonly id: string;
  readonly title: string;
  readonly text: string;
}

export interface Rewards {
  readonly scrap: number;
  /** Adds up to `scrap`. */
  readonly parts: readonly { readonly label: string; readonly amount: number }[];
  readonly unlocks: readonly Unlock[];
  readonly newBest: boolean;
  /** Something always close: the next unlock or the cheapest useful upgrade. */
  readonly next: Goal;
}
export interface Goal { readonly text: string; readonly have: number; readonly need: number }

/** Prices and limits the menus show, so no rule is written twice. */
export interface MetaInfo {
  readonly features: Readonly<Record<Feature, boolean>>;
  readonly stages: readonly { readonly id: StageId; readonly open: boolean; readonly won: boolean; readonly best: number }[];
  /** Null at the top level or when not owned. */
  robotCost(robot: RobotId): number | null;
  weaponCost(weapon: WeaponId): number | null;
  /** Why a node cannot be bought, or null when it can. */
  nodeBlocked(node: NodeId): 'owned' | 'order' | 'scrap' | null;
  /** How to get a robot or weapon that is not owned yet. */
  howToUnlock(id: RobotId | WeaponId): string;
  readonly moduleSlots: number;
  /** Colours missing or slots empty, in words, or null when the loadout is fine. */
  loadoutProblem(loadout: readonly WeaponId[]): string | null;
  readonly orders: readonly { readonly id: string; readonly text: string; readonly progress: number; readonly need: number; readonly scrap: number }[];
  readonly achievements: readonly { readonly id: string; readonly name: string; readonly text: string; readonly have: number; readonly need: number; readonly scrap: number; readonly done: boolean }[];
  /** How many upgrades can be bought right now, for a badge. */
  readonly affordable: number;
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
  runConfig(options: { readonly stage: StageId; readonly endless: boolean; readonly seed: number }): RunConfig;
  /** Pays out a finished run and saves. Call once per run. */
  finish(result: RunResult): Rewards;
  exportText(): string;
  /** False when the text is not a valid save. The old save is then untouched. */
  importText(text: string): boolean;
  onChange: (() => void) | null;
}

export interface MenuActions {
  play(stage: StageId, endless: boolean): void;
  /** A small sound for buttons, purchases and rewards. */
  sound(name: UiSound): void;
}
export type UiSound = 'tap' | 'back' | 'buy' | 'refuse' | 'level-up' | 'unlock' | 'count';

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
  setScene(scene: 'menu' | 'battle' | 'boss'): void;
  /** When the page is hidden or shown. */
  setSuspended(suspended: boolean): void;
}
