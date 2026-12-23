import type { SimState, UiActions, Visitor } from '../../contracts';
import { TUNING } from '../../data';
import { button, h, memo, pic, setClass, setText, type PressButton } from './dom';
import { ICONS, PORTRAITS, cardIcon, shapeSvg } from './icons';
import { RARITIES, cardView, type CardView } from './logic';

/** If the run ignores a choice, the cards come back to life after this long. */
const GIVE_UP_MS = 700;

export interface Picker {
  readonly el: HTMLElement;
  readonly open: boolean;
  /** Returns true when a new set of cards appeared, which restarts the press guard. */
  update(state: Readonly<SimState>, now: number): boolean;
  setHeld(held: boolean): void;
  /** A first-time line in place of the level. */
  setTip(text: string): void;
  /** Escape leaves ban mode. */
  cancelBan(): boolean;
  focus(): void;
  reset(): void;
}

const guests = {
  mechanic: { name: 'The mechanic', talk: 'Pick one. This one’s on me.' },
  dealer: { name: 'The dealer', talk: 'How much can your city spare?' },
};

function numbers(text: string) {
  return text.split(/([+]?\d+(?:\.\d+)?(?:%|×|st|nd|rd|th)?)/).map((part, i) => i % 2 ? h('b', '', part) : part);
}

function cardButton(view: CardView, onPress: () => void): PressButton {
  const rarity = RARITIES[view.rarity];
  const marks = h('span', 'pw-marks', ...Array.from({ length: rarity.marks }, () => h('i')));
  const shapes = pic(view.colours.map(shapeSvg).join(''), 'pw-shapes');
  const hint = view.hint && h('span', 'pw-hint', pic(view.hint.recipe.parts.map(shapeSvg).join('')), view.hint.text);
  const el = button('pw-card pw-plate', onPress,
    h('span', 'pw-bay', pic(cardIcon(view.def))),
    h('span', 'pw-card-body',
      h('span', 'pw-card-top', h('span', 'pw-rarity', marks, rarity.label), view.note ? h('span', 'pw-note', ...numbers(view.note)) : null),
      h('strong', 'pw-name', view.colours.length ? shapes : null, view.name),
      h('span', 'pw-text', ...numbers(view.text)),
      view.price ? h('span', 'pw-price', ...numbers(view.price)) : null,
      hint));
  el.dataset['rarity'] = view.rarity;
  if (view.colours.length === 1) el.dataset['colour'] = view.colours[0];
  return el;
}

export function createPicker(actions: UiActions): Picker {
  const title = h('h2', '', 'Pick a card'), sub = h('span', 'pw-sub');
  title.id = 'pw-pick-title';
  title.tabIndex = -1;
  const cards = h('div', 'pw-cards');
  const tool = (icon: string, name: string, onPress: () => void) => {
    const label = h('strong', '', name), left = h('span');
    return { el: button('pw-plate pw-act', onPress, pic(icon), h('span', 'pw-act-text', label, left)), setName: setText(label), setLeft: setText(left) };
  };

  let key = '', banning = false, waitingSince = -Infinity, waiting = false;
  const choose = (chosen: HTMLElement | null, run: () => void) => {
    if (waiting) return;
    waiting = true;
    waitingSince = performance.now();
    el.classList.add('waiting');
    chosen?.classList.add('chosen');
    setBanning(false);
    run();
  };
  const reroll = tool(ICONS.reroll, 'Reroll', () => choose(null, () => actions.send({ kind: 'reroll' })));
  const ban = tool(ICONS.ban, 'Ban', () => { if (!waiting) setBanning(!banning); });
  const skip = tool(ICONS.skip, 'Skip', () => choose(null, () => actions.send({ kind: 'skip' })));
  skip.setLeft(`Repair ${TUNING.skipRepair}`);
  const portrait = h('span', 'pw-portrait');
  const actionsRow = h('div', 'pw-acts', reroll.el, ban.el, skip.el);
  const el = h('section', 'pw-picker', h('header', 'pw-pick-head', portrait, title, sub), cards, actionsRow);
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-labelledby', title.id);
  el.hidden = true;

  let visitor: Visitor | null = null;
  let held = false, level = 0, tip = '';
  const setSub = setText(sub), setTitle = setText(title), markHeld = setClass(el, 'held');
  const words = () => {
    const guest = visitor && guests[visitor];
    setTitle(guest ? guest.name : banning ? 'Ban a card' : 'Pick a card');
    setSub(held ? 'Lift your thumb first' : banning ? 'Gone for this run' : guest?.talk || tip || `Level ${level}`);
    markHeld(held || (tip !== '' && !banning));
  };
  const setBanning = (on: boolean) => {
    banning = on;
    el.classList.toggle('banning', on);
    ban.el.setAttribute('aria-pressed', String(on));
    ban.setName(on ? 'Cancel' : 'Ban');
    words();
  };
  const setLeft = memo((n: number) => { reroll.setLeft(`${n} left`); reroll.el.disabled = n <= 0; });
  const setBans = memo((n: number) => { ban.setLeft(`${n} left`); ban.el.disabled = n <= 0; });
  const awake = () => {
    waiting = false;
    el.classList.remove('waiting');
    cards.querySelector('.chosen')?.classList.remove('chosen');
  };

  return {
    el,
    get open() { return !el.hidden; },
    update(state, now) {
      if (state.phase !== 'draft' || !state.draft) {
        if (!el.hidden) { el.hidden = true; key = ''; awake(); }
        return false;
      }
      if (waiting && now - waitingSince > GIVE_UP_MS) awake();
      setLeft(state.rerollsLeft);
      setBans(state.bansLeft);
      const { offers, visitor: guest } = state.draft;
      const next = `${guest}|${state.draft.level}|${state.picksOwed}|${state.cards.length}|${offers.join()}`;
      if (next === key && !el.hidden) return false;
      key = next;
      level = state.draft.level;
      visitor = guest;
      el.classList.toggle('visiting', !!visitor);
      reroll.el.hidden = ban.el.hidden = !!visitor;
      portrait.hidden = !visitor;
      if (visitor) portrait.replaceChildren(pic(PORTRAITS[visitor]));
      awake();
      cards.replaceChildren(...offers.map((id) => {
        const card = cardButton(cardView(id, state), () => {
          // Read before `choose`, which leaves ban mode.
          const kind = banning ? 'ban' : 'pick';
          choose(card, () => actions.send({ kind, card: id }));
        });
        return card;
      }));
      // Four or five cards take a flatter form. See .pw-cards.many.
      cards.classList.toggle('many', offers.length > 3);
      cards.scrollTop = 0;
      setBanning(false);
      el.hidden = false;
      return true;
    },
    setHeld(on) { held = on; words(); },
    setTip(text) { if (text !== tip) { tip = text; words(); } },
    cancelBan() { const was = banning; if (was) setBanning(false); return was; },
    focus() { title.focus({ preventScroll: true }); },
    reset() { el.hidden = true; key = ''; awake(); setBanning(false); },
  };
}
