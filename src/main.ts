import './ui/page.css';
import type { GameAudio, RunConfig, StageId, UiSound } from './contracts';
import { createAudio } from './audio';
import { STAGES } from './data';
import { Session } from './game/session';
import { createMeta } from './meta';
import { clearRun, loadRun, storeRun } from './meta/run';
import { keepFresh, startOffline } from './offline';
import type { Box } from './meta/save';
import { createSim } from './sim';
import { createGameUi } from './ui/game';
import { createMenu } from './ui/menu';

const params = new URLSearchParams(location.search);
const stage = document.querySelector<HTMLElement>('#stage')!;
const message = document.querySelector<HTMLElement>('#message')!;

/** Private browsing can refuse storage, even by throwing when it is named. The save handles that and says so. */
const storage: Box = { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };

/** A line over everything. An empty text takes it away. */
function notice(text: string): void {
  let note = document.querySelector<HTMLElement>('#notice');
  if (!text) { note?.remove(); return; }
  if (!note) {
    note = document.createElement('p');
    note.id = 'notice';
    note.setAttribute('role', 'status');
    stage.append(note);
  }
  if (note.textContent !== text) note.textContent = text;
}
/** Shown while progress cannot be stored, so nobody finds out by losing it. */
const UNSAVED = 'This browser is not saving your progress. Copy your save in Settings.';
const UNKEPT = 'This browser has no room to keep your run. Finish it before you close the game.';

async function start(): Promise<void> {
  if (await startOffline()) return;
  const meta = createMeta(storage), audio: GameAudio = createAudio();
  const { createGameView, setViewSettings } = await import('./render/game');
  let where: { stage: StageId; endless: boolean } = { stage: 1, endless: false };
  const newRun = (): RunConfig => meta.runConfig({ ...where, seed: params.has('seed') ? Number(params.get('seed')) >>> 0 : crypto.getRandomValues(new Uint32Array(1))[0]! });

  // Test pages keep no run, so each starts clean. `keep` turns it on.
  const keeps = !params.has('test') || params.has('keep');
  /** The run that can be continued. Only a run on the screen may replace it. */
  let waiting = keeps ? loadRun(storage) : null, live = false, kept = true, outfit = meta.info.outfit;
  const forget = () => { waiting = null; if (keeps) clearRun(storage); };

  const session = new Session({
    createSim, newRun, settings: () => ({ speed: meta.save.settings.speed }),
    onSettings: ({ speed }) => { meta.act({ kind: 'settings', settings: { speed } }); },
    onSnapshot: (run) => {
      if (!live || !keeps) return;
      if (!run) return forget();
      waiting = { ...run, outfit };
      kept = storeRun(storage, waiting);
      status();
    },
    onFrame: (frame) => {
      audio.frame(frame);
      if (!menu.visible) audio.setScene(frame.state.boss ? 'boss' : 'battle');
    },
    onResult: (result) => {
      // Saved at once, so closing the game now loses nothing.
      live = false;
      const rewards = meta.finish(result);
      // A dying boss gets its moment before the numbers come.
      window.setTimeout(() => { audio.setScene('menu'); menu.showResult(result, rewards); }, result.won ? 3400 : 1500);
    },
    onLeave: () => { live = false; audio.setScene('menu'); menu.showHome(); },
  });

  const view = createGameView(stage), ui = createGameUi(stage, session.actions, meta);
  const settings = () => {
    const s = meta.save.settings;
    audio.setVolumes(s.sound, s.music);
    audio.setTrack(s.track);
    setViewSettings({ shake: s.shake, flashes: s.flashes, effects: s.effects });
  };
  const status = () => notice(!meta.saved ? UNSAVED : kept ? '' : UNKEPT);
  let starting = false;
  const play = async (next: StageId, endless: boolean) => {
    if (starting || !meta.info.stages.some((s) => s.id === next && s.open) || (endless && !meta.info.features.endless)) return;
    starting = true;
    try {
      where = { stage: next, endless };
      outfit = meta.info.outfit;
      await view.prepare(outfit, STAGES.find((s) => s.id === next)?.look ?? 'night');
      menu.hide();
      live = true;
      session.actions.restart();
      status();
      // The player may have left while the robot was loading.
      if (document.hidden) session.actions.setPaused(true);
    } catch {
      if (!menu.visible) menu.showHome();
      notice('That robot could not be loaded. Try again.');
    } finally { starting = false; }
  };
  /** The same fight again, up to the moment it was left. It waits paused. */
  const resume = async () => {
    if (starting || !waiting) return;
    // Another tab may have finished it.
    if (keeps && !loadRun(storage)) { forget(); menu.showHome(); notice('That run has already ended.'); return; }
    starting = true;
    const run = waiting, { config } = run;
    try {
      where = { stage: config.stage, endless: config.endless };
      outfit = run.outfit ?? meta.info.outfit;
      await view.prepare(outfit, STAGES.find((s) => s.id === config.stage)?.look ?? 'night');
      if (await session.resume(run)) { menu.hide(); live = true; status(); return; }
      forget();
      menu.showHome();
      notice('That run is from an older version, so it cannot go on.');
    } catch {
      notice('That robot could not be loaded. Try again.');
    } finally { starting = false; }
  };
  const menu = createMenu(stage, meta, {
    play: (id, endless) => { void play(id, endless); }, resume: () => { void resume(); },
    waiting: () => waiting && { stage: waiting.config.stage, wave: waiting.wave }, 
    sound: (name: UiSound) => audio.ui(name),
  });
  meta.onChange = () => { settings(); status(); };
  // The run that waits belongs to the progress that was there before.
  meta.onReplaced = forget;
  settings();
  status();

  await view.ready;
  await view.prepare(meta.info.outfit, 'night');
  session.attach(view, ui);
  // Home first, always: this is your robot, and this is what it could become.
  if (params.has('test')) await play(1, false);
  else { session.actions.setPaused(true); menu.showHome(); }

  const wake = () => audio.unlock();
  for (const kind of ['pointerup', 'touchend', 'keydown'] as const) window.addEventListener(kind, wake, { passive: true });
  document.addEventListener('visibilitychange', () => {
    audio.setSuspended(document.hidden);
    // Never lose a run to a phone call.
    if (document.hidden && !menu.visible) session.actions.setPaused(true);
  });
  // Only from the menu, with everything saved and no run waiting to be continued.
  keepFresh(() => menu.visible && !starting && !live && !waiting && meta.saved);
  message.remove();
  document.documentElement.dataset['ready'] = 'true';
  if (params.has('test')) Object.assign(window, { session, meta, menu });
}

stage.addEventListener('contextmenu', (e) => e.preventDefault());
start().catch((error: unknown) => {
  message.textContent = `The game could not start on this browser: ${error instanceof Error ? error.message : String(error)}`;
});
