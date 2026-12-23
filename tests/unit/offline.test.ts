import { expect, it, vi } from 'vitest';
import { keepFresh } from '../../src/offline';

it('waits for idle Home before activation and checks again when the controller changes', async () => {
  vi.useFakeTimers();
  const reload = vi.fn(), postMessage = vi.fn(), events = new EventTarget();
  const workers = Object.assign(new EventTarget(), {
    controller: {}, getRegistration: async () => ({ waiting: { postMessage } }),
  });
  vi.stubGlobal('window', Object.assign(events, { setInterval }));
  vi.stubGlobal('document', Object.assign(new EventTarget(), { hidden: false }));
  vi.stubGlobal('location', { reload });
  try {
    let home = false;
    keepFresh(workers as unknown as ServiceWorkerContainer, () => home);
    const advance = (ms: number) => vi.advanceTimersByTimeAsync(ms);
    await advance(8000);
    home = true;
    for (const kind of ['keydown', 'input', 'paste', 'click']) {
      await advance(3500);
      events.dispatchEvent(new Event(kind));
      await advance(500);
    }
    expect(postMessage).not.toHaveBeenCalled();
    await advance(4000);
    expect(postMessage).toHaveBeenCalledWith('use-new-version');
    events.dispatchEvent(new Event('pointerdown'));
    workers.dispatchEvent(new Event('controllerchange'));
    expect(reload).not.toHaveBeenCalled();
    home = false;
    await advance(8000);
    home = true;
    document.dispatchEvent(new Event('visibilitychange'));
    expect(reload).toHaveBeenCalledTimes(1);
  } finally { vi.useRealTimers(); vi.unstubAllGlobals(); }
});
