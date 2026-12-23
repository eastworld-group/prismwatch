import type { SimEvent, SimState, UiInfo } from '../../contracts';
import { h } from './dom';

type Frame = UiInfo & { readonly events?: readonly SimEvent[] };
type Choice = Pick<SimState, 'cards' | 'draft'>;

/** The current session sends events only to the canvas. Winning the wreck's gamble
 * opens an immediate choice, losing closes the draft. Ignore cards from a resumed run. */
export function gambleResult({ cards, draft }: Choice, seen: number, events?: readonly SimEvent[]): boolean | undefined {
  const event = events?.find((e) => e.kind === 'gamble');
  if (event) return event.won;
  if (seen >= 0 && cards.length > seen && cards[seen] === 'wreck-button') return !!draft;
}

export function createGamble() {
  const el = h('p', 'pw-gamble');
  el.setAttribute('role', 'status');
  el.hidden = true;
  let seen = -1, timer = 0;
  const hide = () => { el.hidden = true; };
  return {
    el,
    update(state: Choice, info: Frame) {
      const won = gambleResult(state, seen, info.events);
      seen = state.cards.length;
      if (won === undefined) return;
      clearTimeout(timer);
      el.dataset['won'] = String(won);
      el.textContent = won ? 'Gamble won' : 'Gamble lost';
      el.hidden = false;
      timer = window.setTimeout(hide, 1250);
    },
    reset() { clearTimeout(timer); hide(); seen = -1; },
  };
}
