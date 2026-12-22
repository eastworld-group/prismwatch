import type { Goal, Meta, MetaAction, RobotId, UiSound, WeaponId } from '../../contracts';
import { bar, button, h, pic, type PressButton } from '../game/dom';
import { ICONS, shapeSvg, weaponIcon } from '../game/icons';
import { weaponDef } from '../game/logic';
import type { Tab } from './logic';
import type { Moment } from './moment';

/** What every screen can do. Owned by index.ts. */
export interface Ctx {
  readonly meta: Meta;
  sound(name: UiSound): void;
  /** Asks the rules, makes the sound, and draws the screen again. `quiet` leaves the page as it is, for sliders. */
  act(action: MetaAction, sound?: UiSound, quiet?: boolean): boolean;
  refresh(): void;
  go(tab: Tab | 'settings'): void;
  play(): void;
  moment(m: Moment): void;
  /** A small question. `yes` runs only on a clear yes. */
  ask(question: { readonly title: string; readonly text: string; readonly yes: string; readonly no: string }, yes: () => void): void;
  /** Marks one element for a short burst after the next draw. */
  burst(key: string): void;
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

export const keyed = <T extends HTMLElement>(el: T, key: string): T => { el.dataset['key'] = key; return el; };
export const icon = (svg: string, className = '') => pic(svg, className);
export const amount = (n: number) => n.toLocaleString('en-US');

export function group(title: string, ...body: (HTMLElement | null)[]): HTMLElement {
  return h('section', 'pm-group', h('h2', 'pm-group-title', title), ...body);
}

/** Scrap with its mark, readable aloud. */
export function price(n: number, plus = false): HTMLElement {
  const el = h('span', 'pm-price', pic(ICONS.scrap), h('span', '', `${plus ? '+' : ''}${amount(n)}`));
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `${amount(n)} Scrap`);
  return el;
}

/** A button that is also a bar: it fills up as the price comes within reach. */
export function buyButton(label: string, cost: number, have: number, onBuy: () => void, onShort: () => void, key: string): PressButton {
  const short = have < cost;
  const el = keyed(button(`pw-plate pm-buy ${short ? 'short' : 'pw-main'}`, () => (short ? onShort() : onBuy()), h('span', 'pm-buy-label', label), price(cost)), key);
  if (short) {
    el.style.setProperty('--have', `${Math.floor((have / cost) * 100)}%`);
    el.setAttribute('aria-disabled', 'true');
    el.setAttribute('aria-label', `${label}, ${amount(cost)} Scrap. You have ${amount(have)}`);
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

export function meter(have: number, need: number, className = ''): HTMLElement {
  const b = bar(`pm-meter ${className}`);
  b.set(need > 0 ? Math.min(1, have / need) : 1);
  return b.el;
}

export function goalBar(goal: Goal): HTMLElement {
  return h('div', 'pm-goal', h('span', 'pm-goal-text', goal.text), h('span', 'pm-goal-count', `${amount(Math.min(goal.have, goal.need))} / ${amount(goal.need)}`), meter(goal.have, goal.need));
}

/** One line about something new, once. */
export function introLine(intro: { readonly title: string; readonly text: string } | null): HTMLElement | null {
  return intro && h('p', 'pm-intro', h('strong', '', intro.title), ` ${intro.text}`);
}

export function weaponName(id: WeaponId): HTMLElement {
  const def = weaponDef(id);
  return h('strong', 'pm-name', def ? pic(shapeSvg(def.colour)) : null, def?.name ?? id);
}
export function weaponPic(id: WeaponId, className = ''): HTMLElement {
  const el = pic(weaponIcon(id), className), colour = weaponDef(id)?.colour;
  if (colour) el.dataset['colour'] = colour;
  return el;
}
export const isRobot = (id: string, robots: Readonly<Partial<Record<RobotId, number>>>): id is RobotId => id in robots;
