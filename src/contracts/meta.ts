import type { CrateId, GunId, ItemKey, ItemSlot, ItemTier, SetId, StageId, TurretId, WayId, WeaponId } from './ids';
import type { Ask, FamilyId } from './content';
import type { Save, Settings } from './save';
import type { RunConfig, RunResult } from './sim';
import type { Form, HeroRank, Outfit } from './view';

export type MetaAction =
  /** The family every run starts with. Opens with the first chapter. */
  | { readonly kind: 'colour'; readonly family: FamilyId }
  /** Rusty's path, and with it his first real weapon. Free, once, when the feature `gun` is open. */
  | { readonly kind: 'choose-way'; readonly way: WayId }
  | { readonly kind: 'level-slot'; readonly slot: ItemSlot }
  /** Takes another of the weapons he has found into his hands, free, at any time. Tier and level stay. His path, suit and backpack follow. */
  | { readonly kind: 'arm'; readonly gun: GunId }
  /** Null takes it off. */
  | { readonly kind: 'wear'; readonly slot: ItemSlot; readonly item: ItemKey | null }
  /** Three items of the slot and tier of this one become one of the next tier, of the set of `goal`. Weapons and backpacks always have the set of Rusty's robot. Uses spare ones first. */
  | { readonly kind: 'merge'; readonly item: ItemKey }
  /** Every merge that is possible, worn items too. Wears what is better. */
  | { readonly kind: 'merge-all' }
  /** Wears the best item in every slot. The set of `goal` breaks ties. */
  | { readonly kind: 'wear-best' }
  /** Rusty's next form. All six worn items must have its tier. Free, for good, one step at a time. `choice` answers what the form asks, see `FormInfo.asks`. */
  /** `from`: the form the question was asked for, so a second tap cannot answer the next one. */
  | { readonly kind: 'evolve'; readonly choice?: 0 | 1; readonly from?: Form }
  /** Takes the other side path. Costs `road.price`. Everything else changes with the weapon, see `arm`. */
  | { readonly kind: 'change'; readonly ask: 'side'; readonly to: 0 | 1 }
  /** Which set merging makes, and which robot to build next. */
  | { readonly kind: 'goal'; readonly set: SetId }
  /** Builds the robot of a set, or raises its rank as far as the pieces allow. Needs its four pieces of gear, and any weapon and backpack, each at least of the tier of that rank. Never the robot that Rusty is himself. Nothing is used up. The first one becomes the partner. */
  | { readonly kind: 'build-hero'; readonly set: SetId }
  /** Who fights beside Rusty. Null is nobody. */
  | { readonly kind: 'partner'; readonly set: SetId | null }
  | { readonly kind: 'buy-crate'; readonly crate: CrateId }
  /** Buys it and puts it on the first empty pad that is open. */
  | { readonly kind: 'buy-turret'; readonly turret: TurretId }
  | { readonly kind: 'level-turret'; readonly turret: TurretId }
  /** Null empties the pad. One that stands on another pad changes places. */
  | { readonly kind: 'place'; readonly pad: number; readonly turret: TurretId | null }
  /** Every coin spent on it comes back. */
  | { readonly kind: 'refund'; readonly what: { readonly slot: ItemSlot } | { readonly turret: TurretId } }
  | { readonly kind: 'claim-patrol'; readonly now: number }
  | { readonly kind: 'ascension'; readonly level: number }
  | { readonly kind: 'settings'; readonly settings: Partial<Settings> }
  | { readonly kind: 'seen'; readonly id: string }
  | { readonly kind: 'reset' };

/** What the menus may show. Systems open one at a time. Rusty and his six places are there from the start. */
export const FEATURES = ['crates', 'gun', 'orders', 'heroes', 'turrets', 'patrol', 'endless', 'colour', 'ascension'] as const;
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
  /** Items found in the run, the boss's last. Already in the save. */
  readonly items: readonly ItemKey[];
  readonly crates: readonly { readonly crate: CrateId; readonly why: string }[];
  readonly unlocks: readonly Unlock[];
  readonly newBest: boolean;
  /** When the boss of the stage was met and still stands: how much health it had left, the least before this run or null, and the share it starts the next try without. */
  readonly boss: { readonly left: number; readonly before: number | null; readonly scar: number } | null;
  /** The three goals of the stage just played, or empty for Endless. `fresh`: earned for the first time in this run. */
  readonly stars: readonly { readonly text: string; readonly have: boolean; readonly fresh: boolean }[];
  /** The weapon taken from the boss, the first time a stage is won that holds one he does not have. */
  readonly gun: GunId | null;
  /** Something always close: the next milestone, unlock or useful upgrade. */
  readonly next: Goal;
}
export interface Goal {
  readonly text: string; readonly have: number; readonly need: number;
  /** It can be done right now, on the page with the items. */
  readonly now?: true;
}

/** A robot that is built from a full set. */
export interface HeroInfo {
  readonly set: SetId;
  readonly rank: HeroRank | 0;
  /** Tier that every piece needs for the next rank, or null at the top. */
  readonly needs: ItemTier | null;
  /** Best tier owned in each slot, 0 for none. Any weapon and backpack count. */
  readonly have: Readonly<Record<ItemSlot, ItemTier | 0>>;
  /** How many of the six are good enough for the next rank. */
  readonly done: number;
  /** It can be built or raised now. */
  readonly ready: boolean;
}

export interface ForkInfo {
  readonly ask: Ask;
  /** The form that asks. */
  readonly form: Form;
  readonly options: readonly { readonly name: string; readonly text: string; /** The robot it leads to. For a side path the first one of that path. */ readonly set: SetId }[];
  /** Which weapon he holds, or which side path he took. `robot` and `build` are known before his form asks for them. */
  readonly taken: 0 | 1 | null;
}
/** The road of the path he is on, or of the first one before he has chosen. */
export interface RoadInfo {
  readonly way: WayId | null;
  /** The robot he is now, or null before the path. */
  readonly set: SetId | null;
  readonly forks: readonly [robot: ForkInfo, side: ForkInfo, build: ForkInfo];
  /** Who Rusty is now: "Scrap Rusty", "Missile Rusty", "Little Rook", "Laser Rook", and from form 5 on one of the 24 final forms. */
  readonly name: string;
  /** What a change costs. */
  readonly price: number;
}
/** One of the twelve weapons on the rack, in a fixed order: by path, then by suit. */
export interface GunInfo {
  readonly gun: GunId;
  readonly way: WayId;
  readonly name: string;
  /** One word for how it fights: "Rocket", "Frost". */
  readonly type: string;
  readonly text: string;
  readonly found: boolean;
  readonly held: boolean;
  /** The stage whose boss holds it. */
  readonly stage: StageId;
}
/** How far Rusty is from his next form. */
export interface FormInfo {
  readonly form: Form;
  /** Tier that all six worn items need, or null at the top. */
  readonly needs: ItemTier | null;
  /** What the player chooses on the way into the next form, or null. */
  readonly asks: Ask | null;
  /** The places that are good enough already. */
  readonly met: Readonly<Record<ItemSlot, boolean>>;
  readonly done: number;
  readonly ready: boolean;
}

/** Prices and limits the menus show, so no rule is written twice. */
export interface MetaInfo {
  readonly features: Readonly<Record<Feature, boolean>>;
  readonly stages: readonly { readonly id: StageId; readonly open: boolean; readonly won: boolean; readonly best: number; /** The weapon its boss still holds, or null when he has it or there is none. */ readonly gun: GunId | null; /** Which of the three stars are owned. */ readonly stars: readonly boolean[] }[];
  /** One number for how strong the robot is. Goes up with every upgrade. */
  readonly power: number;
  /** What `power` would be after an action, or null when it is not allowed or cannot be paid. */
  powerAfter(action: MetaAction): number | null;
  /** `now`, `after` and `top` are the whole bonus in words: "+20%", after one level "+30%", and at the last level. `better`: an item in the bag that beats the worn one, or null. */
  readonly slots: Readonly<Record<ItemSlot, { readonly level: number; readonly max: number; readonly cost: number | null; readonly now: string; readonly after: string; readonly top: string; readonly item: ItemKey | null; readonly better: ItemKey | null }>>;
  /** Pieces worn of each set, most first. Only sets with at least one. */
  readonly sets: readonly { readonly set: SetId; readonly pieces: number }[];
  /** Every kind of item owned: best tier first, then by slot. `spare` leaves out a worn one. */
  readonly bag: readonly { readonly item: ItemKey; readonly count: number; readonly spare: number; readonly worn: boolean; readonly merges: boolean }[];
  readonly form: FormInfo;
  readonly road: RoadInfo;
  readonly guns: readonly GunInfo[];
  /** In the order of SETS. */
  readonly heroes: readonly HeroInfo[];
  /** The bonus of all ranks together: "+12%". */
  readonly heroBonus: string;
  readonly outfit: Outfit;
  /** What fires in battle: main gun, backpack, third, partner. */
  readonly loadout: readonly WeaponId[];
  /** In the order of the data. `cost` buys it or its next level, null at the top. `now`, `after` and `top` are its strength in words. */
  readonly turrets: readonly { readonly id: TurretId; readonly level: number | null; readonly cost: number | null; readonly pad: number | null; readonly now: string; readonly after: string; readonly top: string }[];
  /** The four places on the wall. `opensAt` is the stage that opens it, or null when it is open. */
  readonly pads: readonly { readonly turret: TurretId | null; readonly opensAt: StageId | null }[];
  /** How many merges are possible now. */
  readonly merges: number;
  readonly crateCost: Readonly<Record<CrateId, number>>;
  /** Chests get better with progress. `better`: how many stages must be won for the next level, or null at the best. `odds`: chance of each tier in percent, lowest first. `sure`: the tier that `pity` promises. */
  readonly chests: { readonly level: number; readonly better: number | null; readonly odds: Readonly<Record<CrateId, readonly number[]>>; readonly sure: ItemTier };
  /** Prime chests until a piece of the tier `chests.sure` is certain. */
  readonly pity: number;
  patrol(now: number): { readonly coins: number; readonly full: boolean; readonly perHour: number };
  /** The crates a stage pays the first time each of these waves is cleared. */
  milestones(stage: StageId): readonly { readonly wave: number; readonly crate: CrateId; readonly done: boolean }[];
  readonly orders: readonly { readonly id: string; readonly text: string; readonly progress: number; readonly need: number; readonly coins: number }[];
  readonly achievements: readonly { readonly id: string; readonly name: string; readonly text: string; readonly have: number; readonly need: number; readonly coins: number; readonly done: boolean }[];
  /** Upgrades that can be bought right now, for badges. */
  readonly affordable: { readonly slots: readonly ItemSlot[]; readonly turrets: readonly TurretId[] };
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
  /** Opens one crate that is owned. Its items are in the save before this returns. Null when there is none. */
  openCrate(crate: CrateId): readonly ItemKey[] | null;
  runConfig(options: { readonly stage: StageId; readonly endless: boolean; readonly seed: number }): RunConfig;
  /** Pays out a finished run and saves. With a run number it pays once, whichever tab finishes first, and gives null after that. */
  finish(result: RunResult): Rewards;
  finish(result: RunResult, run: number | undefined): Rewards | null;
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
