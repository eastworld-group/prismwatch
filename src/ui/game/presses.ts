import type { PressButton } from './dom';
import { PressGuard } from './logic';

export const PRESS_DELAY_MS = 400;

export interface PressOptions {
  /** Strict buttons need a pause and an empty screen before a press counts. The others work at once, even while a thumb is aiming. */
  readonly strict: (el: PressButton) => boolean;
  /** Called when the last finger is gone. */
  readonly onEmpty?: () => void;
  /** A strict press on nothing in particular, for "tap to go on". */
  readonly elsewhere?: () => void;
}

export interface Presses {
  /** Starts the pause again. Pass a shorter one where nothing can be lost by a quick tap. */
  rearm(delay?: number): void;
  readonly ready: boolean;
  readonly anyHeld: boolean;
  destroy(): void;
}

/** Clicks are not used for touch: iOS sends none while another finger is down. */
export function wirePresses(root: HTMLElement, options: PressOptions): Presses {
  type Target = PressButton | HTMLElement;
  const strict = new PressGuard<Target>({ delay: PRESS_DELAY_MS, alone: true });
  const free = new PressGuard<Target>({ delay: 0, alone: false });
  const pressed = new Map<number, HTMLElement>();

  const buttonAt = (target: EventTarget | null): PressButton | null => {
    const el = target instanceof Element ? target.closest<PressButton>('.pw-btn') : null;
    return el && root.contains(el) && !el.disabled && !el.closest('[inert], [hidden]') ? el : null;
  };
  /** The button, or the panel itself when a tap anywhere means something. */
  const targetAt = (target: EventTarget | null): Target | null =>
    buttonAt(target) ?? (options.elsewhere && !root.inert && target instanceof Element && root.contains(target) && !target.closest('input, textarea, a') ? root : null);
  const isStrict = (el: Target) => el === root || options.strict(el as PressButton);

  function showPressed(pointer?: number, el?: HTMLElement): void {
    if (pointer === undefined) { pressed.forEach((b) => b.classList.remove('pressed')); pressed.clear(); return; }
    pressed.get(pointer)?.classList.remove('pressed');
    pressed.delete(pointer);
    if (el && el !== root) { pressed.set(pointer, el); el.classList.add('pressed'); }
  }
  const emptied = () => { if (!strict.anyHeld) options.onEmpty?.(); };

  const down = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = targetAt(e.target), now = performance.now(), hard = el !== null && isStrict(el);
    const a = strict.down(e.pointerId, hard ? el : null, now, e.isPrimary);
    const b = free.down(e.pointerId, hard ? null : el, now, e.isPrimary);
    showPressed(e.pointerId, el && (a || b) ? el : undefined);
  };
  const up = (e: PointerEvent) => {
    // A touch keeps reporting the element it began on, so look at what is really under the finger.
    const el = targetAt(document.elementFromPoint(e.clientX, e.clientY));
    const hit = strict.up(e.pointerId, el), other = free.up(e.pointerId, el), chosen = hit ?? other;
    showPressed(e.pointerId);
    emptied();
    if (chosen === root) options.elsewhere?.();
    else (chosen as PressButton | null)?.onPress?.();
  };
  const cancel = (e: PointerEvent) => { strict.cancel(e.pointerId); free.cancel(e.pointerId); showPressed(e.pointerId); emptied(); };
  const releaseAll = () => { strict.releaseAll(); free.releaseAll(); showPressed(); emptied(); };
  const hidden = () => { if (document.hidden) releaseAll(); };
  // Keyboard and screen readers arrive as clicks with no pointer behind them.
  const click = (e: MouseEvent) => {
    const el = e.detail === 0 ? buttonAt(e.target) : null;
    if (el && (!isStrict(el) || strict.ready(performance.now()))) el.onPress?.();
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = buttonAt(e.target);
    // A key held since before the panel opened must not choose anything.
    if (el && isStrict(el) && (e.repeat || !strict.ready(performance.now()))) e.preventDefault();
  };
  const noMenu = (e: Event) => { if (!(e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement)) e.preventDefault(); };
  window.addEventListener('pointerdown', down, true);
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', cancel, true);
  window.addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', hidden);
  root.addEventListener('click', click);
  root.addEventListener('keydown', key);
  root.addEventListener('contextmenu', noMenu);

  return {
    rearm(delay = PRESS_DELAY_MS) { strict.open(performance.now() - PRESS_DELAY_MS + delay); showPressed(); },
    get ready() { return strict.ready(performance.now()); },
    get anyHeld() { return strict.anyHeld; },
    destroy() {
      window.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', cancel, true);
      window.removeEventListener('blur', releaseAll);
      document.removeEventListener('visibilitychange', hidden);
      root.removeEventListener('click', click);
      root.removeEventListener('keydown', key);
      root.removeEventListener('contextmenu', noMenu);
    },
  };
}
