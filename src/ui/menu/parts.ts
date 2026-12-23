import type { CrateId, GearKey, Goal, MenuActions, Meta, MetaAction, PathId, UiSound, WeaponId } from '../../contracts';
import { bar, button, h, pic, type PressButton } from '../game/dom';
import { shapeSvg, weaponIcon } from '../game/icons';
import { COIN, CRATE_ART, gearIcon } from './gearIcons';
import { familyOf, pieceView, tierOf, weaponDef, type Tab } from './logic';
import type { Chapter } from './guide';
import type { Moment } from './moment';

/** What every screen can do. Owned by index.ts. */
export interface Ctx {
  readonly meta: Meta;
  sound(name: UiSound): void;
  /** Asks the rules, makes the sound, and draws the screen again. `quiet` leaves the page as it is, for sliders. */
  act(action: MetaAction, sound?: UiSound, quiet?: boolean): boolean;
  refresh(): void;
  go(tab: Tab | 'settings'): void;
  /** Opens the guide at a chapter. */
  guide(chapter: Chapter): void;
  play(): void;
  /** The run that was left in the middle, or null. */
  waiting(): ReturnType<MenuActions['waiting']>;
  resume(): void;
  moment(m: Moment): void;
  /** A small question. `yes` runs only on a clear yes. */
  ask(question: { readonly title: string; readonly text: string; readonly yes: string; readonly no: string }, yes: () => void): void;
  /** Slides up over the lower half. Null closes it. */
  sheet(sheet: Sheet | null): void;
  /** One after the other. */
  /** `opened` hears how many of the queue, from its front, were opened. */
  openCrates(queue: readonly CrateId[], opened?: (count: number) => void): void;
  /** What lies under the thumb has just changed, so a second tap must not count yet. */
  guard(): void;
  /** The three paths over the whole screen, or straight to the page of one. */
  choosePath(path?: PathId): void;
  /** The map, where the colour is chosen. */
  chooseColour(): void;
  /** Marks elements for a short burst after the next draw. */
  burst(...keys: string[]): void;
  /** Scrolls the screen back to its top. */
  toTop(): void;
}

export interface Drawn { readonly body: readonly (HTMLElement | null)[]; readonly foot?: HTMLElement | null }
export interface Screen {
  readonly title: string;
  draw(): Drawn;
  /** Called when the player arrives, before the first draw. */
  enter?(): void;
}
export interface Sheet {
  readonly id: string;
  readonly title: string;
  /** A picture and a line beside the title. */
  head?(): { readonly art: HTMLElement; readonly line: HTMLElement };
  draw(): readonly (HTMLElement | null)[];
}

export const keyed = <T extends HTMLElement>(el: T, key: string): T => { el.dataset['key'] = key; return el; };
export const amount = (n: number) => n.toLocaleString('en-US');
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Puts `next` into `parent`. What was already there stays untouched, so its animations go on. */
export function fill(parent: HTMLElement, next: readonly HTMLElement[]): void {
  for (const c of [...parent.children]) if (!next.includes(c as HTMLElement)) c.remove();
  next.forEach((n, i) => { if (parent.children[i] !== n) parent.insertBefore(n, parent.children[i] ?? null); });
}

/** Starts an animation class again, also while it is still running. */
export function replay(el: Element, name: string): void {
  el.classList.remove(name);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(name);
}

/** How long a gain is shown. A timer takes it away, since calm players get no animation that could end. */
export const FLOAT_MS = 1100;

/** A number that runs to its new value. */
export function counter(el: HTMLElement, shown: number, share = 0.22) {
  let frame = 0;
  const write = () => { el.textContent = amount(shown); };
  write();
  return {
    to(goal: number, jump = false): void {
      cancelAnimationFrame(frame);
      if (jump || calm()) shown = goal;
      const step = () => {
        const gap = goal - shown;
        shown = Math.abs(gap) < 2 ? goal : shown + Math.trunc(gap * share) + Math.sign(gap);
        write();
        if (shown !== goal) frame = requestAnimationFrame(step);
      };
      if (shown === goal) write(); else step();
    },
  };
}

export function group(title: string, ...body: (HTMLElement | null)[]): HTMLElement {
  return h('section', 'pm-group', h('h2', 'pm-group-title', title), ...body);
}

/** Coins with their mark, readable aloud. */
export function price(n: number, plus = false): HTMLElement {
  const el = h('span', 'pm-price', pic(COIN), h('span', '', `${plus ? '+' : ''}${amount(n)}`));
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `${amount(n)} coins`);
  return el;
}

/** A button that is also a bar: it fills up as the price comes within reach. */
export function buyButton(ctx: Ctx, label: string | HTMLElement, spoken: string, cost: number, onBuy: () => void, key: string): PressButton {
  const have = ctx.meta.save.coins, short = have < cost;
  const el = keyed(button(`pw-plate pm-buy ${short ? 'short' : 'pw-main'}`, () => (short ? ctx.sound('refuse') : onBuy()), typeof label === 'string' ? h('span', '', label) : label, cost ? price(cost) : null), key);
  el.setAttribute('aria-label', `${spoken}, ${amount(cost)} coins${short ? `. You have ${amount(have)}` : ''}`);
  if (short) {
    el.style.setProperty('--have', `${Math.floor((have / cost) * 100)}%`);
    el.setAttribute('aria-disabled', 'true');
  }
  return el;
}

/** One cell per level. Marked cells are the ones that change something big. */
export function levelTrack(level: number, max: number, marks: readonly number[]): HTMLElement {
  const el = h('span', 'pm-track', ...Array.from({ length: max }, (_, i) => h('i', `${i < level ? 'on' : i === level ? 'next' : ''} ${marks.includes(i + 1) ? 'mark' : ''}`)));
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `Level ${level} of ${max}`);
  return el;
}

export function meter(have: number, need: number): HTMLElement {
  const b = bar('pm-meter');
  b.set(need > 0 ? Math.min(1, have / need) : 1);
  return b.el;
}

export function goalBar(goal: Goal | null): HTMLElement | null {
  return goal && h('div', 'pm-goal', h('span', 'pm-goal-text', goal.text), h('span', 'pm-goal-count', `${amount(Math.min(goal.have, goal.need))} / ${amount(goal.need)}`), meter(goal.have, goal.need));
}

/** One line about something new, once. */
export function introLine(intro: { readonly title: string; readonly text: string } | null): HTMLElement | null {
  return intro && h('p', 'pm-intro', h('strong', '', intro.title), ` ${intro.text}`);
}

export const stepper = (label: string, svg: string, enabled: boolean, onPress: () => void, key: string): PressButton => {
  const el = keyed(button('pm-step', onPress, pic(svg)), key);
  el.setAttribute('aria-label', label);
  el.disabled = !enabled;
  return el;
};

/** How much stronger the robot would be, or nothing when it cannot be said. */
export function powerGain(meta: Meta, action: MetaAction): HTMLElement | null {
  const after = meta.info.powerAfter(action), by = after === null ? 0 : after - meta.info.power;
  return by ? h('span', `pm-by ${by < 0 ? 'less' : ''}`, `${by > 0 ? '+' : ''}${amount(by)} Power`) : null;
}

// ---------- Weapons ----------

export function weaponName(id: WeaponId): HTMLElement {
  const def = weaponDef(id);
  return h('strong', 'pm-name', pic(shapeSvg(def.colour)), def.name);
}
export function weaponPic(id: WeaponId, className = ''): HTMLElement {
  const el = pic(weaponIcon(id), className);
  el.dataset['colour'] = weaponDef(id).colour;
  return el;
}

// ---------- Gear ----------

/** One to five marks, so a tier never depends on its colour alone. */
export const pips = (tier: number): HTMLElement => h('span', 'pm-pips', ...Array.from({ length: tier }, () => h('i')));

/** A piece in its tier's frame. */
export function gearArt(key: GearKey, className = ''): HTMLElement {
  const el = h('span', `pm-gear ${className}`, pic(gearIcon(familyOf(key).id)), pips(tierOf(key)));
  el.dataset['tier'] = String(tierOf(key));
  return el;
}

export function gearTile(key: GearKey, options: { readonly count: number; readonly worn: boolean; readonly on: boolean; readonly merges: boolean; readonly press: () => void }): PressButton {
  const v = pieceView(key);
  const el = keyed(button(`pm-tile ${options.on ? 'on' : ''}`, options.press, gearArt(key),
    options.count > 1 ? h('span', 'pm-count', `x${options.count}`) : null, options.worn ? h('span', 'pm-worn', 'Worn') : options.merges ? h('span', 'pm-worn merge', 'Merge') : null), `gear-${key}`);
  el.setAttribute('aria-label', `${v.tierName} ${v.name}, ${options.count}${options.worn ? ', worn' : ''}${options.merges ? ', can merge' : ''}`);
  el.setAttribute('aria-pressed', String(options.on));
  return el;
}

export const cratePic = (id: CrateId, className = ''): HTMLElement => { const el = pic(CRATE_ART[id], `pm-crate-pic ${className}`); el.dataset['crate'] = id; return el; };
