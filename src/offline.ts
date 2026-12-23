/** Lets a version that has been downloaded take over. Resolves true when the page is about to reload into it. */
async function takeOver(workers: ServiceWorkerContainer, waiting: ServiceWorker): Promise<boolean> {
  const swapped = await new Promise<boolean>((resolve) => {
    // If the swap hangs, play the old version now and try again next time.
    const timer = window.setTimeout(() => resolve(false), 2500);
    workers.addEventListener('controllerchange', () => { window.clearTimeout(timer); resolve(true); }, { once: true });
    waiting.postMessage('use-new-version');
  });
  if (swapped) location.reload();
  return swapped;
}

/**
 * Stores the game on the device, so it opens without a connection.
 * A new version downloads in the background. It takes over at the next start, or earlier through `keepFresh`.
 * Resolves true when the page is about to reload into a new version.
 */
export async function startOffline(): Promise<boolean> {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return false;
  const workers = navigator.serviceWorker;
  try {
    const waiting = (await workers.getRegistration(import.meta.env.BASE_URL))?.waiting;
    if (waiting && workers.controller && await takeOver(workers, waiting)) return true;
    // Not awaited: the first download must not hold up the game.
    void workers.register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' }).catch(() => {});
  } catch {
    // Private browsing can refuse this. The game still works online.
  }
  return false;
}

/** Time without a touch before a new version may take over, and the time between two looks for one. */
const QUIET = 4000, AGAIN = 10 * 60 * 1000;

/**
 * A phone keeps the game open for days, so waiting for the next start is too long.
 * Looks for a new version whenever the game comes back to the screen, and changes to it as soon as `idle` says nothing can be lost.
 */
export function keepFresh(idle: () => boolean): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const workers = navigator.serviceWorker;
  let touched = performance.now(), looked = touched, busy = false;
  window.addEventListener('pointerdown', () => { touched = performance.now(); }, { passive: true });
  const check = async () => {
    if (busy || document.hidden || !workers.controller) return;
    busy = true;
    try {
      const registration = await workers.getRegistration(import.meta.env.BASE_URL), now = performance.now();
      if (registration?.waiting && now - touched > QUIET && idle()) await takeOver(workers, registration.waiting);
      else if (now - looked > AGAIN) { looked = now; await registration?.update(); }
    } catch {
      // No connection. The next look is soon enough.
    } finally { busy = false; }
  };
  document.addEventListener('visibilitychange', () => { looked = -AGAIN; void check(); });
  window.setInterval(() => void check(), QUIET);
}
