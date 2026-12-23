import type { SimState, UiActions, Visitor } from '../../contracts';
import { TUNING } from '../../data';
import { button, h, memo, pic, setClass, setText, type PressButton } from './dom';
import { CITY_ICON, ICONS, PORTRAITS, cardIcon, shapeSvg, statIcon, weaponIcon } from './icons';
import { RARITIES, cardView, weaponDef } from './logic';
import { GOALS, changesOf, goalOf, targetOf, weaponOf, type GoalId } from './preview';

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

function cardButton(id: string, state: Readonly<SimState>, onPress: () => void): PressButton {
  const view = cardView(id, state), { def } = view, weapon = def && weaponOf(def), goal = def && goalOf(def.effect);
  const rarity = RARITIES[view.rarity], fresh = def?.effect.kind === 'build', focused = weapon !== null && weapon === state.focus;
  const target = fresh ? 'New weapon' : def ? targetOf(def) : '';
  const marks = h('span', 'pw-marks', ...Array.from({ length: rarity.marks }, () => h('i')));
  marks.title = rarity.label;
  const shapes = pic(view.colours.map(shapeSvg).join(''), 'pw-shapes');
  const changes = def ? changesOf(def, state) : [];
  const el = button('pw-card pw-plate', onPress,
    h('span', 'pw-bay', pic(cardIcon(def))),
    h('span', 'pw-card-body',
      h('span', 'pw-card-top',
        target ? h('span', 'pw-target', view.colours.length ? shapes : null, target) : null,
        focused ? h('span', 'pw-goal mine', 'Your focus') : goal && !fresh ? h('span', 'pw-goal', pic(goalIcon(goal)), GOALS[goal].label) : null, marks),
      h('strong', 'pw-name', view.name),
      h('span', 'pw-text', ...numbers(view.text)),
      changes.length ? h('span', 'pw-changes', ...changes.map((c) => h('span', '', `${c.label} `, h('s', '', c.from), ' ', h('b', '', c.to))))
        : view.note ? h('span', 'pw-changes', h('span', '', view.note)) : null,
      view.price ? h('span', 'pw-price', ...numbers(view.price)) : null,
      view.hint && h('span', 'pw-hint', pic(view.hint.recipe.parts.map(shapeSvg).join('')), view.hint.text)));
  el.classList.toggle('mine', focused);
  el.dataset['rarity'] = view.rarity;
  if (view.colours.length === 1) el.dataset['colour'] = view.colours[0];
  return el;
}

const goalIcon = (goal: GoalId) => { const { stat } = GOALS[goal]; return stat ? statIcon(stat) : CITY_ICON; };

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
  // What the run is made of. One tap makes a weapon the focus, a second tap lets it go.
  const chips = h('div', 'pw-chips-row'), focusLine = h('p', 'pw-focus-line'), strip = h('div', 'pw-build', focusLine, chips);
  const setLine = setText(focusLine);
  const drawBuild = (state: Readonly<SimState>) => {
    const { loadout } = state.config, { focus } = state;
    strip.hidden = !!visitor || loadout.length < 2;
    setLine(focus ? `Focus: ${weaponDef(focus)?.name}. Every choice has a card for it` : 'Tap a weapon to focus your build on it');
    chips.replaceChildren(...loadout.map((weapon) => {
      const def = weaponDef(weapon), rank = state.weapons.find((w) => w.weapon === weapon)?.rank ?? 0, on = focus === weapon;
      const chip = button(`pw-plate pw-weapon ${rank ? '' : 'off'}`, () => actions.send({ kind: 'focus', weapon: on ? null : weapon }),
        pic(weaponIcon(weapon)), h('span', 'pw-pips', ...Array.from({ length: def?.ranks.length ?? 4 }, (_, i) => h('i', i < rank ? 'on' : ''))));
      chip.setAttribute('aria-pressed', String(on));
      chip.setAttribute('aria-label', `Focus on ${def?.name}, ${rank ? `rank ${rank}` : 'not built yet'}`);
      if (def) chip.dataset['colour'] = def.colour;
      return chip;
    }));
  };
  const el = h('section', 'pw-picker', h('header', 'pw-pick-head', portrait, title, sub), strip, cards, actionsRow);
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-labelledby', title.id);
  el.hidden = true;

  const drawCards = (state: Readonly<SimState>) => cards.replaceChildren(...(state.draft?.offers ?? []).map((id) => {
    const card = cardButton(id, state, () => {
      // Read before `choose`, which leaves ban mode.
      const kind = banning ? 'ban' : 'pick';
      choose(card, () => actions.send({ kind, card: id }));
    });
    return card;
  }));

  let visitor: Visitor | null = null;
  let held = false, level = 0, tip = '', focus: SimState['focus'] = null;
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
      if (next === key && !el.hidden) {
        if (state.focus !== focus) { focus = state.focus; drawBuild(state); cards.classList.add('still'); drawCards(state); }
        return false;
      }
      key = next;
      focus = state.focus;
      level = state.draft.level;
      visitor = guest;
      el.classList.toggle('visiting', !!visitor);
      reroll.el.hidden = ban.el.hidden = !!visitor;
      portrait.hidden = !visitor;
      drawBuild(state);
      if (visitor) portrait.replaceChildren(pic(PORTRAITS[visitor]));
      awake();
      cards.classList.remove('still');
      drawCards(state);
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
