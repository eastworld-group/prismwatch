import Phaser from 'phaser';
import * as registry from '../../art/registry';
import type { CharacterArt } from '../../contracts/art';
import { FIELD_H, FIELD_W, type RobotId } from '../../contracts/ids';
import type { GameView } from '../../contracts/view';
import { lookNamed } from './city';
import { AimInput } from './input';
import { clamp, settings } from './paint';
import { BattleScene, type Outfit } from './scene';

type Tier = 0 | 1 | 2 | 3;
// The six robots are drawn by another worker. Until they arrive everyone looks like the first drawing there is.
const drawn = (registry as unknown as { getRobotArt?: (id: RobotId, tier: Tier) => CharacterArt }).getRobotArt;
const tierOf = (level: number): Tier => (level >= 10 ? 3 : level >= 7 ? 2 : level >= 4 ? 1 : 0);

function outfit(robot: RobotId, level: number, look: string): Outfit | null {
  const tier = tierOf(level), art = drawn?.(robot, tier) ?? registry.robotArt[0];
  return art ? { art, key: `${art.id}:${robot}:${tier}`, look: lookNamed(look) } : null;
}

/** What the player may turn down. It works at once, also in the middle of a battle. `effects` fades weapon light from 0.3 to 1, never enemies or warnings. */
export function setViewSettings(next: { readonly shake?: boolean; readonly flashes?: boolean; readonly effects?: number }): void {
  if (next.shake !== undefined) settings.shake = next.shake;
  if (next.flashes !== undefined) settings.flashes = next.flashes;
  if (next.effects !== undefined) settings.effects = clamp(next.effects, 0.3, 1);
}

/** Draws the battle inside `parent`, a box between 9:16 and 9:20. It asks for a frame through `onFrame` and reports the thumb through `onAim`. */
export function createGameView(parent: HTMLElement): GameView {
  // Above 2 the extra pixels cost graphics memory and are hard to see.
  const ratio = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
  let game: Phaser.Game | null = null, input: AimInput | null = null, scene: BattleScene | null = null;
  let done!: () => void, failed!: (error: unknown) => void;
  const ready = new Promise<void>((resolve, reject) => { done = resolve; failed = reject; });

  const view: GameView = {
    ready,
    onFrame: null,
    onAim: null,
    get fps() { return game?.loop.actualFps ?? 0; },
    async prepare(robot, robotLevel, look) {
      await ready;
      const next = outfit(robot, robotLevel, look);
      if (next) await scene?.dress(next);
    },
    reset() {
      input?.end();
      scene?.reset();
    },
    destroy() {
      input?.destroy();
      game?.destroy(true);
      game = null; input = null; scene = null;
    },
  };

  const first = outfit('rook', 1, 'night');
  if (!first) { failed(new Error('No robot drawing found')); return view; }
  scene = new BattleScene(first, ratio, {
    frame: (seconds) => {
      input?.flush();
      return view.onFrame?.(seconds) ?? null;
    },
    ready: () => {
      if (!game) return;
      input = new AimInput(game.canvas, (kind, x, y) => view.onAim?.(kind, x, y));
      done();
    },
    // Leaving before the drawings are ready is not a failure.
    failed: (error) => { if (game) failed(error); },
  });
  try {
    game = new Phaser.Game({
      type: Phaser.WEBGL,
      parent,
      backgroundColor: '#07161a',
      // The field always fits. A taller box gives more sky, which the scene puts above the field.
      scale: { mode: Phaser.Scale.EXPAND, autoCenter: Phaser.Scale.NO_CENTER, width: FIELD_W * ratio, height: FIELD_H * ratio, expandParent: false },
      banner: false,
      audio: { noAudio: true },
      // The view listens for one pointer itself, on the canvas.
      input: { mouse: false, touch: false, keyboard: false, gamepad: false },
      render: { powerPreference: 'high-performance' },
      scene,
    });
  } catch (error) {
    // No WebGL.
    failed(error);
  }
  return view;
}
