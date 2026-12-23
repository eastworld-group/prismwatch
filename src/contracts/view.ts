import type { CommandBody } from './commands';
import type { SimEvent } from './events';
import type { GearTier, PartSlot, RobotId, Speed, WeaponId } from './ids';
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

/** 1 is the first option of a fork, 2 the second. */
export type Choice = 0 | 1 | 2;

/** Everything that changes how the robot looks. */
export interface Outfit {
  readonly robot: RobotId;
  readonly level: number;
  /** Tier of the gear in each slot, 0 for none. */
  readonly gear: Readonly<Record<PartSlot, GearTier | 0>>;
  /** What it carries besides its main gun: second and third weapon on the shoulders, then the two hips. Null is an empty place. */
  readonly weapons: readonly (WeaponId | null)[];
  /** Which way the main gun was rebuilt, and what the robot is for. 0 is not chosen yet. */
  readonly rebuild: Choice;
  readonly purpose: Choice;
}

/** Owned by src/render/game. The session never touches Phaser, and the view never touches the sim. */
export interface GameView {
  readonly ready: Promise<void>;
  /** Called by the view once per screen frame with the raw, unsmoothed seconds since the last one. */
  onFrame: ((seconds: number) => RenderFrame | null) | null;
  /** The player turned the gun. Called with whole field units, at most once a frame. */
  onAim: ((x: number, y: number) => void) | null;
  /** How far the gun turns for the same slide, 0.5 to 2. */
  aimSpeed: number;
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
