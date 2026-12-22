import './ui/page.css';
import type { RunConfig, Speed, WeaponId } from './contracts';
import { SPEEDS } from './contracts/ids';
import { Session } from './game/session';
import { createSim } from './sim';
import { createGameUi } from './ui/game';

const LOADOUT: readonly WeaponId[] = ['seeker-missiles', 'lance-laser', 'siege-rocket', 'cryo-beam'];
const STORE = 'prismwatch.settings';
const params = new URLSearchParams(location.search);

function loadSettings(): { speed: Speed; autoLock: boolean } {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? '{}') as { speed?: unknown; autoLock?: unknown };
    return { speed: SPEEDS.find((s) => s === saved.speed) ?? 1, autoLock: saved.autoLock === true };
  } catch {
    return { speed: 1, autoLock: false };
  }
}

const newRun = (): RunConfig => ({
  seed: params.has('seed') ? Number(params.get('seed')) >>> 0 : crypto.getRandomValues(new Uint32Array(1))[0]!,
  stage: 1, robot: 'rook', loadout: LOADOUT, effects: [], endless: false, robotLevel: 1, ascension: 0,
});

const stage = document.querySelector<HTMLElement>('#stage')!;
const message = document.querySelector<HTMLElement>('#message')!;

async function start(): Promise<void> {
  const session = new Session({
    createSim, newRun, ...loadSettings(),
    onResult: (result) => ui.showResult(result), onLeave: () => session.actions.restart(),
    onSettings: (settings) => {
      // Private browsing can refuse storage. The game still works, it just forgets.
      try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch { /* nothing to do */ }
    },
  });
  const { createGameView } = await import('./render/game');
  const view = createGameView(stage);
  const ui = createGameUi(stage, session.actions);
  await view.ready;
  session.attach(view, ui);
  message.remove();
  document.documentElement.dataset['ready'] = 'true';
  if (params.has('test')) Object.assign(window, { session });
}

stage.addEventListener('contextmenu', (e) => e.preventDefault());
start().catch((error: unknown) => {
  message.textContent = `The game could not start on this browser: ${error instanceof Error ? error.message : String(error)}`;
});
