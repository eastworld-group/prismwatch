import './ui/page.css';
import type { GameAudio, RunConfig, StageId, UiSound } from './contracts';
import { createAudio } from './audio';
import { STAGES } from './data';
import { Session } from './game/session';
import { createMeta } from './meta';
import { startOffline } from './offline';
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

async function start(): Promise<void> {
  if (await startOffline()) return;
  const meta = createMeta(storage), audio: GameAudio = createAudio();
  const { createGameView, setViewSettings } = await import('./render/game');
  let where: { stage: StageId; endless: boolean } = { stage: 1, endless: false };
  const newRun = (): RunConfig => meta.runConfig({ ...where, seed: params.has('seed') ? Number(params.get('seed')) >>> 0 : crypto.getRandomValues(new Uint32Array(1))[0]! });

  const session = new Session({
    createSim, newRun, settings: () => ({ speed: meta.save.settings.speed, autoLock: meta.save.settings.autoFocus }),
    onSettings: ({ speed, autoLock }) => { meta.act({ kind: 'settings', settings: { speed, autoFocus: autoLock } }); },
    onFrame: (frame) => {
      audio.frame(frame);
      if (!menu.visible) audio.setScene(frame.state.boss ? 'boss' : 'battle');
    },
    onResult: (result) => {
      // Saved at once, so closing the game now loses nothing.
      const rewards = meta.finish(result);
      // A dying boss gets its moment before the numbers come.
      window.setTimeout(() => { audio.setScene('menu'); menu.showResult(result, rewards); }, result.won ? 3400 : 1500);
    },
    onLeave: () => { audio.setScene('menu'); menu.showHome(); },
  });

  const view = createGameView(stage), ui = createGameUi(stage, session.actions, meta);
  const settings = () => {
    const s = meta.save.settings;
    audio.setVolumes(s.sound, s.music);
    setViewSettings({ shake: s.shake, flashes: s.flashes, effects: s.effects });
  };
  const status = () => notice(meta.saved ? '' : UNSAVED);
  let starting = false;
  const play = async (next: StageId, endless: boolean) => {
    if (starting || !meta.info.stages.some((s) => s.id === next && s.open) || (endless && !meta.info.features.endless)) return;
    starting = true;
    try {
      where = { stage: next, endless };
      await view.prepare(meta.save.robot, meta.save.robots[meta.save.robot] ?? 1, STAGES.find((s) => s.id === next)?.look ?? 'night');
      menu.hide();
      session.actions.restart();
      status();
      // The player may have left while the robot was loading.
      if (document.hidden) session.actions.setPaused(true);
    } catch {
      if (!menu.visible) menu.showHome();
      notice('That robot could not be loaded. Try again.');
    } finally { starting = false; }
  };
  const menu = createMenu(stage, meta, { play: (id, endless) => { void play(id, endless); }, sound: (name: UiSound) => audio.ui(name) });
  meta.onChange = () => { settings(); status(); };
  settings();
  status();

  await view.ready;
  await view.prepare(meta.save.robot, meta.save.robots[meta.save.robot] ?? 1, 'night');
  session.attach(view, ui);
  // The very first launch goes straight into battle. After that, home.
  if (meta.save.runs === 0 || params.has('test')) await play(1, false);
  else { session.actions.setPaused(true); menu.showHome(); }

  const wake = () => audio.unlock();
  for (const kind of ['pointerup', 'touchend', 'keydown'] as const) window.addEventListener(kind, wake, { passive: true });
  document.addEventListener('visibilitychange', () => {
    audio.setSuspended(document.hidden);
    // Never lose a run to a phone call.
    if (document.hidden && !menu.visible) session.actions.setPaused(true);
  });
  message.remove();
  document.documentElement.dataset['ready'] = 'true';
  if (params.has('test')) Object.assign(window, { session, meta, menu });
}

stage.addEventListener('contextmenu', (e) => e.preventDefault());
start().catch((error: unknown) => {
  message.textContent = `The game could not start on this browser: ${error instanceof Error ? error.message : String(error)}`;
});
