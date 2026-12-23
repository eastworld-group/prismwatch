import type { GearTier } from '../../contracts';
import { button, dialog, h, type PressButton } from '../game/dom';

export interface MomentChoice { readonly letter: string; readonly name: string; readonly text: string; readonly art: HTMLElement; readonly pick: () => void }

/** A big step forward gets the whole screen: a new robot, a new look, a new weapon, a rare piece. */
export interface Moment {
  /** `robot` is the biggest. */
  readonly size: 'robot' | 'thing';
  readonly eyebrow: string;
  readonly title: string;
  readonly text: string;
  readonly art: HTMLElement;
  /** Shown small beside the new one. */
  readonly before?: HTMLElement;
  /** Shakes and goes up in white light, then the new one lands. */
  readonly evolves?: HTMLElement;
  /** Paints the light. */
  readonly tier?: GearTier;
  readonly button: string;
  /** Instead of the button. All must be readable before choosing. */
  readonly choices?: readonly MomentChoice[];
  readonly then?: () => void;
}

export interface MomentView {
  readonly el: HTMLElement;
  show(m: Moment): void;
  /** The tap-anywhere way on. Does nothing while there is a choice to make. */
  next(): void;
  hide(): void;
  focus(): void;
}

/** `closed` runs last, unless another moment has already taken its place. */
export function createMoment(sound: () => void, closed: () => void): MomentView {
  const { el, heading } = dialog('pm-moment', 'pm-moment-title', '');
  let now: Moment | null = null;
  const close = (run?: () => void) => {
    const { then } = now ?? {};
    now = null;
    el.hidden = true;
    run?.();
    then?.();
    if (!now) closed();
  };
  const choice = (c: MomentChoice): PressButton => button('pw-plate pm-choice', () => { sound(); close(c.pick); },
    h('span', 'pm-letter', c.letter), h('span', 'pm-choice-art', c.art), h('span', 'pm-choice-text', h('strong', '', c.name), h('span', '', c.text)));
  return {
    el,
    show(m) {
      now = m;
      heading.textContent = m.title;
      el.dataset['size'] = m.size;
      el.dataset['tier'] = String(m.tier ?? '');
      el.classList.toggle('evolve', m.evolves !== undefined);
      const stage = h('div', 'pm-moment-art', h('span', 'pm-rays'), m.before ? h('span', 'pm-before', m.before) : null, m.evolves ? h('span', 'pm-old', m.evolves) : null, h('span', 'pm-after', m.art));
      const foot = m.choices
        ? h('div', 'pm-choices', ...m.choices.map(choice))
        : h('div', 'pm-moment-foot', button('pw-plate pw-main', () => { sound(); close(); }, m.button));
      el.replaceChildren(stage, h('div', 'pm-moment-words', h('p', 'pm-eyebrow', m.eyebrow), heading, h('p', 'pm-moment-text', m.text)), foot, h('span', 'pm-white'));
      el.hidden = false;
    },
    next() { if (now && !now.choices) { sound(); close(); } },
    hide() { now = null; el.hidden = true; },
    focus() { heading.focus({ preventScroll: true }); },
  };
}
