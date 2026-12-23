import Phaser from 'phaser';
import { getOutfitArt, outfitKey } from '../../art/registry';
import { FIELD_H, FIELD_W } from '../../contracts/ids';
import type { GameView, Outfit } from '../../contracts/view';
import { angleTo } from './aim';
import { lookNamed } from './city';
import { AimInput } from './input';
import { clamp, settings } from './paint';
import { BattleScene, type Costume } from './scene';

const costume = (outfit: Outfit, look: string): Costume => ({ art: getOutfitArt(outfit), key: outfitKey(outfit), look: lookNamed(look) });
/** Shown until the first `prepare`. */
const BARE: Outfit = { robot: 'rusty', level: 1, gear: { barrel: 0, loader: 0, plating: 0, generator: 0, optics: 0, toolkit: 0 }, weapons: [], rebuild: 0, purpose: 0 };

/** What the player may turn down. It works at once, also in the middle of a battle. `effects` fades weapon light from 0.3 to 1, never enemies or warnings. */
export function setViewSettings(next: { readonly shake?: boolean; readonly flashes?: boolean; readonly effects?: number }): void {
  if (next.shake !== undefined) settings.shake = next.shake;
  if (next.flashes !== undefined) settings.flashes = next.flashes;
  if (next.effects !== undefined) settings.effects = clamp(next.effects, 0.3, 1);
}

/** Draws the battle inside `parent`, a box between 9:16 and 9:20. It asks for a frame through `onFrame` and reports the player's aim through `onAim`. */
export function createGameView(parent: HTMLElement): GameView & { readonly quads: Readonly<Record<string, number>> } {
  // Above 2 the extra pixels cost graphics memory and are hard to see.
  const ratio = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
  let game: Phaser.Game | null = null, input: AimInput | null = null, scene: BattleScene | null = null;
  /** Where the gun pointed in the last frame. */
  let angle = 0;
  let done!: () => void, failed!: (error: unknown) => void;
  const ready = new Promise<void>((resolve, reject) => { done = resolve; failed = reject; });

  const view = {
    ready,
    onFrame: null as GameView['onFrame'],
    onAim: null as GameView['onAim'],
    aimSpeed: 1,
    /** Quads drawn in the last frame by layer, for the test page. */
    get quads() { return scene?.quads ?? {}; },
    get fps() { return game?.loop.actualFps ?? 0; },
    async prepare(outfit: Outfit, look: string) {
      await ready;
      await scene?.dress(costume(outfit, look));
    },
    reset() {
      input?.release();
      scene?.reset();
    },
    destroy() {
      input?.destroy();
      game?.destroy(true);
      game = null; input = null; scene = null;
    },
  };

  scene = new BattleScene(costume(BARE, 'night'), ratio, {
    frame: (seconds) => {
      input?.flush(seconds);
      const frame = view.onFrame?.(seconds) ?? null;
      if (frame) {
        angle = angleTo(frame.state.aim.x, frame.state.aim.y);
        // A slide ends where the battle stops. Its rest would never reach the gun.
        if (frame.paused || frame.state.phase !== 'combat') input?.release();
      }
      return frame;
    },
    ready: () => {
      if (!game) return;
      input = new AimInput(game.canvas, { angle: () => angle, speed: () => view.aimSpeed, send: (x, y) => view.onAim?.(x, y) });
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
