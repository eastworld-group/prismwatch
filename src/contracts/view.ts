import type { CommandBody } from './commands';
import type { SimEvent } from './events';
import type { ItemSlot, ItemTier, SetId, Speed, WayId, WeaponId } from './ids';
import type { SimState } from './sim';

/** What the renderer gets once per screen frame. Everything in it is borrowed and read-only. */
export interface RenderFrame {
  readonly state: Readonly<SimState>;
  /** 0 to 1 between the previous tick and the current one. */
  readonly alpha: number;
  /** Every event of every tick run this frame, oldest first. */
  readonly events: readonly SimEvent[];
  readonly speed: Speed;
  readonly paused: boolean;
}

/** Rank of a robot that was built from a full set, 1 to 5. */
export type HeroRank = 1 | 2 | 3 | 4 | 5;

/** How far Rusty himself has evolved: 1 is scrap, 7 is the end. */
export type Form = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Everything that changes how Rusty looks, and who stands beside him. */
export interface Outfit {
  readonly form: Form;
  /** The robot of his road. It decides his shape, the tiers of his items how far each part has grown. Null before he has a path. */
  readonly robot: SetId | null;
  /** The path he took beside his own, from form 3 on. */
  readonly side: WayId | null;
  /** Which weapon of the suit he holds: one of its two, or 2 for the special one that both were merged into. Null only without one. His body shows it from form 5 on. */
  readonly build: 0 | 1 | 2 | null;
  readonly items: Readonly<Record<ItemSlot, { readonly set: SetId; readonly tier: ItemTier } | null>>;
  /** What he carries besides his main gun: the weapon in the backpack, the third, and the one of the side path. Null is an empty place. */
  readonly weapons: readonly (WeaponId | null)[];
  readonly partner: { readonly set: SetId; readonly rank: HeroRank } | null;
}

/** Owned by src/render/game. The session never touches Phaser, and the view never touches the sim. */
export interface GameView {
  readonly ready: Promise<void>;
  /** Called by the view once per screen frame with the raw, unsmoothed seconds since the last one. */
  onFrame: ((seconds: number) => RenderFrame | null) | null;
  /** Loads what a run needs to draw. Call before `reset`. Quick when nothing changed. */
  prepare(outfit: Outfit, look: string): Promise<void>;
  /** Clears effects and forgets every entity, before a new run. */
  reset(): void;
  readonly fps: number;
  destroy(): void;
}

export interface UiInfo {
  readonly speed: Speed;
  readonly paused: boolean;
  readonly fps: number;
}

/** What the player can ask for from menus and buttons. The session decides what happens. */
export interface UiActions {
  send(command: CommandBody): void;
  setSpeed(speed: Speed): void;
  setPaused(paused: boolean): void;
  restart(): void;
  /** Leaves the battle for the menus. The run ends unpaid if it is not over. */
  leave(): void;
}

/** Owned by src/ui/game. Plain HTML over the canvas. */
export interface GameUi {
  /** Called every screen frame. Must only touch the page when something changed. */
  update(state: Readonly<SimState>, info: UiInfo): void;
  /** Back to a clean screen, before a new run. */
  reset(): void;
  destroy(): void;
}
