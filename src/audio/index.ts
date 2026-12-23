import type { GameAudio, Track } from '../contracts';
import { mixer } from './mixer';
import type { Scene } from './music';
import type { Effect } from './synth';

export function createAudio(): GameAudio {
  return player();
}

export function player(): GameAudio & { preview(key: Effect): void; readonly voices: number } {
  let ctx: AudioContext | undefined, mix: ReturnType<typeof mixer> | undefined;
  let scene: Scene = 'menu', track: Track = 'march', sound = .8, music = .6, suspended = false;
  let timer: number | undefined;

  function tick() { mix?.schedule(scene, track); }

  function sync() {
    if (!ctx) return;
    if (suspended || document.hidden || ctx.state === 'closed') {
      window.clearInterval(timer);
      timer = undefined;
      if (ctx.state !== 'closed') void ctx.suspend().catch(() => {});
      return;
    }
    // Safari can enter "interrupted" during a phone call. Retry on the next tap too.
    if (ctx.state !== 'running') void ctx.resume().catch(() => {});
    if (timer === undefined) {
      tick();
      timer = window.setInterval(tick, 100);
    }
  }

  return {
    unlock() {
      if (!ctx) {
        try {
          const Context = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (!Context) return;
          ctx = new Context();
          mix = mixer(ctx, sound, music);
          ctx.onstatechange = () => {
            if (ctx?.state !== 'running' || document.hidden || suspended) sync();
          };
          document.addEventListener('visibilitychange', sync);
        } catch {
          void ctx?.close().catch(() => {});
          ctx = undefined;
          return;
        }
      }
      sync();
    },
    frame(f) { if (timer !== undefined) mix?.frame(f); },
    ui(k) { if (timer !== undefined) mix?.play(k); },
    setVolumes(s, m) {
      sound = s;
      music = m;
      mix?.volumes(s, m);
    },
    setScene(name) {
      if (name === scene) return;
      scene = name;
      if (timer !== undefined) tick();
    },
    setTrack(name) {
      if (name === track) return;
      track = name;
      if (timer !== undefined) tick();
    },
    setSuspended(value) { suspended = value; sync(); },
    get voices() { return mix?.voices ?? 0; },
    preview(k) { mix?.play(k); },
  };
}
