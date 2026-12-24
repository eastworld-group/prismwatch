import type { GameAudio, StageId, Track } from '../contracts';
import { mixer } from './mixer';
import type { Scene } from './music';
import type { Effect } from './synth';

export function createAudio(): GameAudio {
  return player();
}

export function player(): GameAudio & { preview(key: Effect): void; readonly voices: number } {
  let ctx: AudioContext | undefined, mix: ReturnType<typeof mixer> | undefined;
  let scene: Scene = 'menu', track: Track = 'march', sound = .8, music = .6, suspended = false;
  let stage: StageId = 1;
  let timer: number | undefined, touched = false, interrupted = false;

  const wanted = () => !suspended && !document.hidden && (sound > 0 || music > 0);
  // State can change before the corresponding event reaches us.
  const running = () => ctx?.state === 'running' && wanted();
  function tick() { if (running() && music) mix?.schedule(scene, track); }

  function sync() {
    const active = running();
    if (!active) interrupted = true;
    if (!active || !music) {
      window.clearInterval(timer);
      timer = undefined;
    }
    if (!ctx || ctx.state === 'closed') return;
    if (!wanted()) {
      if (ctx.state === 'running') void ctx.suspend().catch(() => {});
      return;
    }
    // A phone call may leave resume pending until the next gesture.
    if (ctx.state !== 'running') {
      void ctx.resume().catch(() => {});
      return;
    }
    if (!mix) { mix = mixer(ctx, sound, music); mix.move(stage); }
    mix.volumes(sound, music);
    // The last frame before sleep may have been a beam or a whistle.
    if (interrupted) { mix.stopLoops(); interrupted = false; }
    if (music && timer === undefined) {
      tick();
      timer = window.setInterval(tick, 100);
    }
  }

  function unlock() {
    touched = true;
    if (!wanted()) return;
    if (!ctx || ctx.state === 'closed') {
      if (ctx) { ctx.onstatechange = null; mix = undefined; sync(); }
      const Context = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return;
      try { ctx = new Context(); } catch { return; }
      ctx.onstatechange = sync;
    }
    sync();
  }

  return {
    unlock,
    frame(f) { if (running()) mix?.frame(f); },
    ui(k) { if (running() && sound) mix?.play(k); },
    setVolumes(s, m) {
      if (s === sound && m === music) return;
      sound = s;
      music = m;
      if (ctx?.state === 'running' && !s && !m) mix?.volumes(0, 0);
      if (touched && !ctx && wanted()) unlock();
      else sync();
    },
    setScene(name) {
      if (name === scene) return;
      scene = name;
      if (running()) mix?.schedule(scene, track);
    },
    setStage(value) { stage = value; mix?.move(stage); },
    setTrack(name) {
      if (name === track) return;
      track = name;
      tick();
    },
    setSuspended(value) { suspended = value; sync(); },
    get voices() { return mix?.voices ?? 0; },
    preview(k) { if (running() && sound) mix?.play(k); },
  };
}
