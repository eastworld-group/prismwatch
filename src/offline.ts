/** Register in the background. Even an already downloaded update waits for an idle Home. */
export function startOffline(idle: () => boolean): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  try {
    const workers = navigator.serviceWorker;
    keepFresh(workers, idle);
    void workers.register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' }).catch(() => {});
  } catch {
    // Private browsing can refuse this. The game still works online.
  }
}

const QUIET = 4000, AGAIN = 10 * 60 * 1000;

/** A phone can keep the game open for days. Never reload over a screen the player has started using. */
export function keepFresh(workers: ServiceWorkerContainer, idle: () => boolean): void {
  let touched = performance.now(), looked = touched, busy = false, changed = false;
  const activity = () => { touched = performance.now(); };
  for (const kind of ['pointerdown', 'pointerup', 'click', 'keydown', 'input', 'paste']) {
    window.addEventListener(kind, activity, { capture: true, passive: true });
  }
  const safe = () => !document.hidden && performance.now() - touched >= QUIET && idle();
  // Activation can finish after a tap or even while another tab is in charge of the update.
  const reload = () => { if (changed && safe()) location.reload(); };
  workers.addEventListener('controllerchange', () => { changed = true; reload(); });
  const check = async () => {
    if (changed) return reload();
    if (busy || document.hidden || !workers.controller) return;
    busy = true;
    try {
      const registration = await workers.getRegistration(import.meta.env.BASE_URL), now = performance.now();
      if (registration?.waiting && safe()) registration.waiting.postMessage('use-new-version');
      else if (now - looked > AGAIN) { looked = now; await registration?.update(); }
    } catch {
      // No connection. The next look is soon enough.
    } finally { busy = false; }
  };
  document.addEventListener('visibilitychange', () => { looked = -AGAIN; void check(); });
  window.setInterval(() => void check(), QUIET);
}
