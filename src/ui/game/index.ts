import './game-ui.css';
import type { GameUi, UiActions, RunResult } from '../../contracts';
import { h, setInert, type PressButton } from './dom';
import { createHud } from './hud';
import { PressGuard } from './logic';
import { createPauseMenu, createResults } from './panels';
import { createPicker } from './picker';

const PRESS_DELAY_MS = 400;

/** How far the phone's notch and home bar reach into the game box, which may not touch the screen's edges. */
function watchSafeArea(root: HTMLElement): () => void {
  const probe = h('div', 'pw-probe');
  root.append(probe);
  const measure = () => {
    const box = root.getBoundingClientRect(), pad = getComputedStyle(probe);
    const inset = (side: string, gap: number) => `${Math.max(0, Math.ceil(parseFloat(pad.getPropertyValue(`padding-${side}`)) - gap))}px`;
    root.style.setProperty('--st', inset('top', box.top));
    root.style.setProperty('--sl', inset('left', box.left));
    root.style.setProperty('--sr', inset('right', window.innerWidth - box.right));
    root.style.setProperty('--sb', inset('bottom', window.innerHeight - box.bottom));
  };
  const sizes = new ResizeObserver(measure);
  sizes.observe(root);
  window.addEventListener('resize', measure);
  measure();
  return () => { sizes.disconnect(); window.removeEventListener('resize', measure); };
}

export function createGameUi(parent: HTMLElement, actions: UiActions): GameUi & { showResult(result: RunResult): void } {
  // Panels need a pause and an empty screen before a press counts. The battle buttons work at once, even while a thumb is aiming.
  const strict = new PressGuard<PressButton>({ delay: PRESS_DELAY_MS, alone: true });
  const free = new PressGuard<PressButton>({ delay: 0, alone: false });
  const rearm = () => { strict.open(performance.now()); showPressed(); };

  const hud = createHud(actions), picker = createPicker(actions), menu = createPauseMenu(actions, rearm), results = createResults(actions);
  const field = h('div', 'pw-field', hud.bottom, picker.el);
  const root = h('div', 'pw-ui', hud.alarm, h('div', 'pw-fit', hud.top, field, menu.el, results.el));
  root.style.visibility = 'hidden';
  parent.append(root);
  const stopSafeArea = watchSafeArea(root);

  // ---------- Presses. Clicks are not used for touch: iOS sends none while another finger is down. ----------
  const buttonAt = (target: EventTarget | null): PressButton | null => {
    const el = target instanceof Element ? target.closest<PressButton>('.pw-btn') : null;
    return el && root.contains(el) && !el.disabled && !el.closest('[inert], [hidden]') ? el : null;
  };
  const isStrict = (el: PressButton) => el.closest('[role=dialog]') !== null;
  const pressed = new Map<number, PressButton>();
  function showPressed(pointer?: number, el?: PressButton): void {
    if (pointer === undefined) { pressed.forEach((b) => b.classList.remove('pressed')); pressed.clear(); return; }
    pressed.get(pointer)?.classList.remove('pressed');
    pressed.delete(pointer);
    if (el) { pressed.set(pointer, el); el.classList.add('pressed'); }
  }
  const showHeld = () => { if (!strict.anyHeld) picker.setHeld(false); };

  const down = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = buttonAt(e.target), now = performance.now(), strictPress = el !== null && isStrict(el);
    const a = strict.down(e.pointerId, strictPress ? el : null, now, e.isPrimary);
    const b = free.down(e.pointerId, strictPress ? null : el, now, e.isPrimary);
    showPressed(e.pointerId, el && (a || b) ? el : undefined);
  };
  const up = (e: PointerEvent) => {
    // A touch keeps reporting the element it began on, so look at what is really under the finger.
    const el = buttonAt(document.elementFromPoint(e.clientX, e.clientY));
    const hit = strict.up(e.pointerId, el), other = free.up(e.pointerId, el);
    showPressed(e.pointerId);
    showHeld();
    (hit ?? other)?.onPress?.();
  };
  const cancel = (e: PointerEvent) => { strict.cancel(e.pointerId); free.cancel(e.pointerId); showPressed(e.pointerId); showHeld(); };
  const releaseAll = () => { strict.releaseAll(); free.releaseAll(); showPressed(); showHeld(); };
  const hidden = () => { if (document.hidden) releaseAll(); };
  // Keyboard and screen readers arrive as clicks with no pointer behind them.
  const click = (e: MouseEvent) => {
    const el = e.detail === 0 ? buttonAt(e.target) : null;
    if (el && (!isStrict(el) || strict.ready(performance.now()))) el.onPress?.();
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (!menu.el.hidden) actions.setPaused(false);
      else if (!picker.cancelBan()) return;
      e.preventDefault();
    } else if (e.key === 'Enter' || e.key === ' ') {
      const el = buttonAt(e.target);
      // A key held since before the panel opened must not choose anything.
      if (el && isStrict(el) && (e.repeat || !strict.ready(performance.now()))) e.preventDefault();
    }
  };
  const noMenu = (e: Event) => e.preventDefault();
  window.addEventListener('pointerdown', down, true);
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', cancel, true);
  window.addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', hidden);
  root.addEventListener('click', click);
  root.addEventListener('keydown', key);
  root.addEventListener('contextmenu', noMenu);

  // ---------- Which layer is on top ----------
  const inertBottom = setInert(hud.bottom), inertPause = setInert(hud.pause), inertPicker = setInert(picker.el);
  let layer: 'battle' | 'draft' | 'menu' | 'results' = 'battle', seen = false;
  const arrange = (ended: boolean, freshCards: boolean) => {
    const next = !results.el.hidden ? 'results' : !menu.el.hidden ? 'menu' : picker.open ? 'draft' : 'battle';
    inertBottom(next !== 'battle' || ended);
    inertPause(next === 'menu' || next === 'results' || ended);
    inertPicker(next !== 'draft');
    if (next === layer && !freshCards) return;
    const usedKeys = root.querySelector(':focus-visible') !== null;
    layer = next;
    rearm();
    picker.setHeld(next === 'draft' && strict.anyHeld);
    // Focus lands on the title, never on a choice, so a stray key press picks nothing.
    if (next === 'draft') picker.focus();
    else if (next === 'menu') menu.focus();
    else if (next === 'results') results.focus();
    else if (usedKeys) hud.pause.focus({ preventScroll: true });
    else if (document.activeElement instanceof HTMLElement && root.contains(document.activeElement)) document.activeElement.blur();
  };

  return {
    update(state, info) {
      if (!seen) { seen = true; root.style.visibility = ''; }
      hud.update(state, info);
      const ended = state.phase === 'won' || state.phase === 'lost';
      const freshCards = picker.update(state, performance.now());
      const wantMenu = info.paused && !ended && results.el.hidden;
      if (wantMenu && menu.el.hidden) menu.show(state);
      else if (!wantMenu && !menu.el.hidden) menu.hide();
      arrange(ended, freshCards);
    },
    // Moves to src/ui/menu with the rewards.
    showResult(result: RunResult) {
      menu.hide();
      results.show(result);
      arrange(true, false);
    },
    reset() {
      results.hide();
      menu.hide();
      picker.reset();
      hud.reset();
      arrange(false, false);
    },
    destroy() {
      stopSafeArea();
      window.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', cancel, true);
      window.removeEventListener('blur', releaseAll);
      document.removeEventListener('visibilitychange', hidden);
      root.remove();
    },
  };
}
