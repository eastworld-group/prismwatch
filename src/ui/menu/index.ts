import '../game/game-ui.css';
import './menu.css';
import type { Menu, MenuActions, Meta } from '../../contracts';
import { button, dialog, h, pic, setText, watchSafeArea } from '../game/dom';
import { ICONS } from '../game/icons';
import { wirePresses } from '../game/presses';
import { createBase } from './base';
import { createGoals } from './goals';
import { createHome } from './home';
import { badge, openTabs, seenId, unexplained, type Tab } from './logic';
import { createModules } from './modules';
import { createMoment } from './moment';
import { amount, keyed, type Ctx, type Screen } from './parts';
import { createResults } from './results';
import { createRobots } from './robots';
import { createSettings } from './settings';
import { createWeapons } from './weapons';

type Place = Tab | 'settings';
const TAB_NAMES: Record<Tab, string> = { home: 'Battle', robots: 'Robots', weapons: 'Weapons', base: 'Base', modules: 'Modules', goals: 'Goals' };
const TAB_ICONS: Record<Tab, string> = { home: ICONS.battle, robots: ICONS.robots, weapons: ICONS.weapons, base: ICONS.base, modules: ICONS.modules, goals: ICONS.goals };
/** A tap meant for the battle must not land on a result. */
const RESULT_PAUSE = 450, MOMENT_PAUSE = 350;

export function createMenu(parent: HTMLElement, meta: Meta, actions: MenuActions): Menu {
  let place: Place = 'home', before: Tab = 'home', burst: string | null = null, toTop = false;
  const sound = actions.sound.bind(actions);
  const buzz = (ms: number) => { if (meta.save.settings.vibration) navigator.vibrate?.(ms); };

  // ---------- Frame ----------
  const scrapText = h('span'), title = h('h1'), side = h('span', 'pm-side');
  title.tabIndex = -1;
  const scrap = h('div', 'pm-scrap', pic(ICONS.scrap), scrapText);
  scrap.setAttribute('role', 'img');
  const head = h('header', 'pm-head', scrap, title, side);
  const body = h('div', 'pm-scroll'), foot = h('div', 'pm-foot-slot'), nav = h('nav', 'pm-tabs');
  nav.setAttribute('aria-label', 'Menu');
  const frame = h('div', 'pm-frame', head, body, foot, nav);

  const moment = createMoment(() => sound('tap'), () => settle(200));
  const ask = dialog('pm-ask', 'pm-ask-title', '');
  let answer: (() => void) | null = null;
  const askText = h('p'), no = button('pw-plate pw-main', () => closeAsk(false)), yes = button('pw-plate pw-side pw-danger', () => closeAsk(true));
  ask.el.append(h('div', 'pm-ask-box', ask.heading, askText, h('div', 'pm-two', no, yes)));
  const closeAsk = (sure: boolean) => {
    const run = answer;
    answer = null;
    ask.el.hidden = true;
    settle();
    if (sure) run?.(); else sound('back');
  };

  const ctx: Ctx = {
    meta, sound,
    act(action, name, quiet = false) {
      const ok = meta.act(action);
      if (!ok) sound('refuse');
      else if (name) { sound(name); if (name === 'level-up' || name === 'buy') buzz(12); }
      if (!ok) burst = null;
      if (!quiet) draw();
      return ok;
    },
    refresh: () => draw(),
    go,
    play: () => start(home.stage, home.endless),
    moment(m) { buzz(30); moment.show(m); settle(MOMENT_PAUSE); },
    ask(question, run) {
      ask.heading.textContent = question.title;
      askText.textContent = question.text;
      no.textContent = question.no;
      yes.textContent = question.yes;
      answer = run;
      ask.el.hidden = false;
      settle(200);
    },
    burst(key) { burst = key; },
    toTop() { toTop = true; },
  };
  const home = createHome(ctx);
  const screens: Record<Place, Screen> = {
    home, robots: createRobots(ctx), weapons: createWeapons(ctx), base: createBase(ctx), modules: createModules(ctx), goals: createGoals(ctx),
    settings: createSettings(ctx, () => { home.choose(1, false); go('home'); }),
  };
  const results = createResults(ctx, () => go('home'), start);

  const root = h('div', 'pw-ui pm-ui', h('div', 'pm-fit', frame, results.el, moment.el, ask.el));
  root.hidden = true;
  parent.append(root);
  watchSafeArea(root);
  const presses = wirePresses(root, { strict: () => true, elsewhere: () => { if (!moment.el.hidden) moment.next(); else if (!results.el.hidden) results.skip(); } });
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    if (!ask.el.hidden) closeAsk(false);
    else if (!moment.el.hidden) moment.next();
    else if (!results.el.hidden) results.skip();
    else if (place !== 'home') { sound('back'); go(place === 'settings' ? before : 'home'); }
  });

  /** Only the layer on top can be reached. Its title gets the focus. */
  function settle(pause = 0): void {
    frame.hidden = !results.el.hidden;
    const layers = [ask.el, moment.el, results.el.hidden ? frame : results.el], top = layers.find((l) => !l.hidden)!;
    for (const l of layers) l.inert = l !== top;
    presses.rearm(pause);
    if (top === ask.el) ask.heading.focus({ preventScroll: true });
    else if (top === moment.el) moment.focus();
    else if (top === results.el) results.focus();
  }

  function start(stage: number, endless: boolean): void {
    home.choose(stage, endless);
    sound('tap');
    // The game hides the menu once the battle is ready, so a robot that fails to load leaves the player here.
    actions.play(stage, endless);
  }

  // ---------- Drawing ----------
  const setTitle = setText(title);
  let scrapShown = meta.save.scrap, scrapFrame = 0;
  function drawScrap(): void {
    cancelAnimationFrame(scrapFrame);
    const goal = meta.save.scrap, step = () => {
      const gap = goal - scrapShown;
      scrapShown = Math.abs(gap) < 2 ? goal : scrapShown + Math.trunc(gap * 0.25) + Math.sign(gap);
      scrapText.textContent = amount(scrapShown);
      if (scrapShown !== goal) scrapFrame = requestAnimationFrame(step);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) scrapShown = goal;
    step();
    scrap.setAttribute('aria-label', `${amount(goal)} Scrap`);
  }

  function drawTabs(): void {
    const tabs = openTabs(meta);
    nav.hidden = tabs.length < 2 || place === 'settings';
    nav.style.setProperty('--tabs', String(tabs.length));
    nav.replaceChildren(...tabs.map((t) => {
      const count = badge(meta, t), fresh = t !== place && unexplained(meta, t) !== null;
      const el = keyed(button(`pm-tab ${t === place ? 'on' : ''}`, () => { if (t !== place) sound('tap'); go(t); },
        pic(TAB_ICONS[t]), h('span', '', TAB_NAMES[t]), fresh ? h('span', 'pm-badge new', 'New') : count ? h('span', 'pm-badge', String(count)) : null), `tab-${t}`);
      if (t === place) el.setAttribute('aria-current', 'page');
      el.setAttribute('aria-label', `${TAB_NAMES[t]}${fresh ? ', new' : count ? `, ${count} ready` : ''}`);
      return el;
    }));
  }

  function drawSide(): void {
    if (place === 'home') {
      const gear = keyed(button('pm-gear', () => { sound('tap'); go('settings'); }, pic(ICONS.settings)), 'gear');
      gear.setAttribute('aria-label', 'Settings');
      side.replaceChildren(gear);
    } else if (place === 'settings') side.replaceChildren(keyed(button('pw-plate pw-side pm-mini', () => { sound('back'); go(before); }, 'Done'), 'done'));
    // One tap from any upgrade to the next run.
    else side.replaceChildren(keyed(button('pw-plate pw-main pm-mini', () => ctx.play(), 'Play'), 'play'));
  }

  function draw(): void {
    if (root.hidden || !results.el.hidden) return;
    const active = document.activeElement, key = active instanceof HTMLElement && frame.contains(active) ? active.dataset['key'] : undefined, top = toTop ? 0 : body.scrollTop;
    toTop = false;
    const screen = screens[place], { body: parts, foot: action } = screen.draw();
    root.dataset['text'] = meta.save.settings.textSize;
    frame.dataset['place'] = place;
    setTitle(screen.title);
    drawScrap(); drawSide(); drawTabs();
    body.replaceChildren(...parts.filter((p) => p !== null));
    foot.replaceChildren(...(action ? [action] : []));
    body.scrollTop = top;
    if (key) frame.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus({ preventScroll: true });
    if (burst) frame.querySelector(`[data-key="${burst}"]`)?.classList.add('pm-burst');
    burst = null;
  }

  function go(next: Place): void {
    if (next === 'settings' && place !== 'settings') before = place;
    results.stop();
    place = next;
    toTop = true;
    const usedKeys = root.querySelector(':focus-visible') !== null;
    screens[next].enter?.();
    // Explained once. The line stays until the player leaves the tab.
    const fresh = next === 'settings' ? null : unexplained(meta, next);
    if (fresh) meta.act({ kind: 'seen', id: seenId(fresh.feature) });
    settle();
    draw();
    frame.classList.remove('enter');
    void frame.offsetWidth;
    frame.classList.add('enter');
    if (usedKeys) title.focus({ preventScroll: true });
  }

  // ---------- In and out ----------
  /** The battle below must not hear keys or taps while the menu covers it. */
  const cover = (on: boolean) => { for (const el of parent.children) if (el !== root && el instanceof HTMLElement) el.inert = on; };
  function show(): void { root.hidden = false; cover(true); }
  function hide(): void {
    results.stop();
    moment.hide();
    ask.el.hidden = true;
    answer = null;
    cancelAnimationFrame(scrapFrame);
    scrapShown = meta.save.scrap;
    root.hidden = true;
    cover(false);
  }

  return {
    get visible() { return !root.hidden; },
    showHome() { show(); moment.hide(); go('home'); },
    showResult(result, rewards) {
      show();
      root.dataset['text'] = meta.save.settings.textSize;
      const next = rewards.unlocks.find((u) => u.kind === 'stage');
      home.choose(next ? Number(next.id) : result.config.stage, result.config.endless);
      scrapShown = Math.max(0, meta.save.scrap - rewards.scrap);
      results.show(result, rewards);
      settle(RESULT_PAUSE);
    },
    hide,
  };
}
