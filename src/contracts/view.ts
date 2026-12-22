import type { CommandBody } from './commands';
import type { SimEvent } from './events';
import type { RobotId, Speed } from './ids';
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

/** Owned by src/render/game. The session never touches Phaser, and the view never touches the sim. */
export interface GameView {
  readonly ready: Promise<void>;
  /** Called by the view once per screen frame with the raw, unsmoothed seconds since the last one. */
  onFrame: ((seconds: number) => RenderFrame | null) | null;
  /** Called with whole field units. A cancelled touch counts as an end. */
  onAim: ((kind: 'start' | 'move' | 'end', x: number, y: number) => void) | null;
  /** Loads what a run needs to draw. Call before `reset`. Quick when nothing changed. */
  prepare(robot: RobotId, robotLevel: number, look: string): Promise<void>;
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
