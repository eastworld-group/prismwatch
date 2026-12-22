/**
 * Stores the game on the device, so it opens without a connection.
 * A new version downloads in the background and takes over at the next start, never during a run.
 * Resolves true when the page is about to reload into a new version.
 */
export async function startOffline(): Promise<boolean> {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return false;
  const workers = navigator.serviceWorker;
  try {
    const waiting = (await workers.getRegistration(import.meta.env.BASE_URL))?.waiting;
    if (waiting && workers.controller) {
      const swapped = await new Promise<boolean>((resolve) => {
        // If the swap hangs, play the old version now and try again next time.
        const timer = window.setTimeout(() => resolve(false), 2500);
        workers.addEventListener('controllerchange', () => { window.clearTimeout(timer); resolve(true); }, { once: true });
        waiting.postMessage('use-new-version');
      });
      if (swapped) { location.reload(); return true; }
    }
    // Not awaited: the first download must not hold up the game.
    void workers.register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' }).catch(() => {});
  } catch {
    // Private browsing can refuse this. The game still works online.
  }
  return false;
}
