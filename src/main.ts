import './ui/page.css';
import type { RunConfig, StageId, UiSound } from './contracts';
import { createAudio } from './audio';
import { STAGES } from './data';
import { Session } from './game/session';
import { createMeta } from './meta';
import { clearRun, loadRun, storeRun, type StoredRun } from './meta/run';
import { startOffline } from './offline';
import type { Box } from './meta/save';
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
const UNSAVED = 'This browser is not saving your progress. Copy your save in Settings.';
const UNKEPT = 'This browser has no room to keep your run. Finish it before you close the game.';
const INCOMPATIBLE = 'This run can’t be continued. Your other progress is safe.';

async function start(): Promise<void> {
  const meta = createMeta(storage), audio = createAudio();
  let where: { stage: StageId; endless: boolean } = { stage: 1, endless: false };
  const newRun = (): RunConfig => meta.runConfig({ ...where, seed: params.has('seed') ? Number(params.get('seed')) >>> 0 : crypto.getRandomValues(new Uint32Array(1))[0]! });

  // Test pages keep no run, so each starts clean. `keep` turns it on.
  const test = params.has('test'), keeps = !test || params.has('keep');
  let incompatible = false;
  let waiting = keeps ? loadRun(storage, () => { incompatible = true; clearRun(storage); }) : null;
  let starting = false, live = false, kept = true, outfit = meta.info.outfit;
  const forget = () => { waiting = null; if (keeps) clearRun(storage); };
  const status = () => notice(!meta.saved ? UNSAVED : kept ? '' : UNKEPT);
  let setViewSettings: typeof import('./render/game').setViewSettings | undefined;
  const settings = () => {
    const s = meta.save.settings;
    audio.setVolumes(s.sound, s.music);
    audio.setTrack(s.track);
    setViewSettings?.({ shake: s.shake, flashes: s.flashes, effects: s.effects, largeText: s.textSize === 'large' });
  };

  const menu = createMenu(stage, meta, {
    play: (id, endless) => { void enter(id, endless); },
    resume: () => { if (waiting) void enter(waiting.config.stage, waiting.config.endless, waiting); },
    waiting: () => waiting && { stage: waiting.config.stage, wave: waiting.wave },
    sound: (name: UiSound) => audio.ui(name),
  });
  meta.onChange = () => { settings(); status(); };
  meta.onReplaced = forget;
  settings();
  status();
  if (!test) menu.showHome();
  if (incompatible) notice(INCOMPATIBLE);

  async function loadBattle() {
    const [render, { createSim }, { createGameUi }] = await Promise.all([import('./render/game'), import('./sim'), import('./ui/game')]);
    setViewSettings = render.setViewSettings;
    settings();
    const view = render.createGameView(stage, true);
    await view.ready;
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
        live = false;
        // A run can be open in two tabs. The first to finish is paid. Test pages repeat one seed.
        const rewards = meta.finish(result, params.has('seed') ? undefined : result.config.seed);
        // A dying boss gets its moment before the numbers come.
        window.setTimeout(() => {
          view.hide(); audio.setScene('menu');
          if (rewards) menu.showResult(result, rewards);
          else { menu.showHome(); notice('That run has already ended.'); }
        }, result.won ? 3400 : 1500);
      },
      onLeave: () => { live = false; view.hide(); audio.setScene('menu'); menu.showHome(); },
    });
    session.attach(view, createGameUi(stage, session.actions, meta));
    // This layer arrived after the menu covered its siblings. Keep its shortcuts quiet too.
    const controls = stage.querySelector<HTMLElement>('.pw-ui:not(.pm-ui)')!;
    controls.inert = menu.visible;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !menu.visible) session.actions.setPaused(true);
    });
    if (test) Object.assign(window, { session, meta, menu });
    // An outfit that fails to decode gets another chance on Play.
    if (!starting) await view.prepare(meta.info.outfit, 'night').catch(() => {});
    return { view, session, controls };
  }

  // Give Home a paint before fetching and booting Phaser. Early taps join the same preparation.
  const painted = new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  const battle = painted.then(loadBattle).catch(() => null);
  async function enter(next: StageId, endless: boolean, run?: StoredRun) {
    if (starting || (!run && (!meta.info.stages.some(s => s.id === next && s.open) || (endless && !meta.info.features.endless)))) return;
    starting = true;
    const panel = stage.querySelector<HTMLElement>('.pm-ui')!;
    panel.inert = true;
    message.inert = false;
    message.textContent = 'Preparing the battle…';
    message.setAttribute('role', 'status');
    Object.assign(message.style, { zIndex: '10', background: 'rgba(7,22,26,.9)', color: 'var(--bone)' });
    stage.append(message);
    try {
      const ready = await battle;
      if (!ready) {
        if (!menu.visible) menu.showHome();
        notice('Battle graphics couldn’t start. You can still copy your save in Settings.');
        return;
      }
      const { view, session } = ready;
      where = { stage: next, endless };
      outfit = run?.outfit ?? meta.info.outfit;
      await view.prepare(outfit, STAGES.find(s => s.id === next)?.look ?? 'night');
      if (run) {
        // Another tab may have finished it while the battle loaded.
        if (keeps && !loadRun(storage)) { forget(); menu.showHome(); notice('That run has already ended.'); return; }
        if (!await session.resume(run)) { forget(); menu.showHome(); notice(INCOMPATIBLE); return; }
        live = true;
      } else {
        live = true;
        session.actions.restart();
        if (document.hidden) session.actions.setPaused(true);
      }
      ready.controls.inert = false; // Continue focuses the pause title on the first frame.
      view.show();
      menu.hide();
      status();
    } catch {
      if (!menu.visible) menu.showHome();
      notice('That robot could not be loaded. Try again.');
    } finally {
      starting = false;
      panel.inert = false;
      message.remove();
    }
  }

  const wake = () => audio.unlock();
  for (const kind of ['pointerup', 'touchend', 'keydown', 'click'] as const) window.addEventListener(kind, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => audio.setSuspended(document.hidden));
  startOffline(() => menu.visible && !starting && !live && !waiting && meta.saved &&
    !!stage.querySelector('.pm-frame[data-place="home"]:not([hidden], [inert], .sheeted)'));
  message.remove();
  if (test) await enter(1, false);
  document.documentElement.dataset['ready'] = 'true';
}

stage.addEventListener('contextmenu', (e) => e.preventDefault());
start().catch((error: unknown) => {
  message.textContent = `The game could not start on this browser: ${error instanceof Error ? error.message : String(error)}`;
});
