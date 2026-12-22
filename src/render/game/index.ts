import Phaser from 'phaser';
import { robotArt } from '../../art/registry';
import { FIELD_H, FIELD_W } from '../../contracts/ids';
import type { GameView } from '../../contracts/view';
import { AimInput } from './input';
import { BattleScene } from './scene';

/** Draws the battle inside `parent`, a 9:16 box. It asks for a frame through `onFrame` and reports the thumb through `onAim`. */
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
    // One robot for now.
    prepare: () => ready,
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

  const art = robotArt[0];
  if (!art) { failed(new Error('No robot drawing found')); return view; }
  scene = new BattleScene(art, ratio, {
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
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: FIELD_W * ratio, height: FIELD_H * ratio },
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
