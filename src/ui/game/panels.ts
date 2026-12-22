import type { RunResult, SimState, UiActions } from '../../contracts';
import { TUNING } from '../../data';
import { bar, button, h, pic } from './dom';
import { FUSION_ICONS, ICONS, cardIcon, shapeSvg, weaponIcon } from './icons';
import { FUSION_RANK, damageRows, fusionProgress, resultText, takenCards, weaponDef } from './logic';

function dialog(className: string, id: string, title: string) {
  const heading = h('h2', '', title);
  heading.id = id;
  heading.tabIndex = -1;
  const el = h('section', `pw-panel ${className}`);
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', id);
  el.hidden = true;
  return { el, heading };
}

export interface PauseMenu {
  readonly el: HTMLElement;
  show(state: Readonly<SimState>): void;
  hide(): void;
  focus(): void;
}

export function createPauseMenu(actions: UiActions, rearm: () => void): PauseMenu {
  const { el, heading } = dialog('pw-menu', 'pw-pause-title', 'Paused');
  const wave = h('p', 'pw-sub'), build = h('div', 'pw-scroll');
  build.tabIndex = 0;
  build.setAttribute('role', 'region');
  build.setAttribute('aria-label', 'Current build');

  const resume = button('pw-plate pw-main', () => actions.setPaused(false), 'Resume');
  const restart = button('pw-plate pw-side', () => ask(true), 'Restart');
  const keep = button('pw-plate pw-main', () => ask(false), 'Keep playing');
  const sure = button('pw-plate pw-side pw-danger', () => { ask(false); actions.restart(); }, 'Restart run');
  const question = h('p', 'pw-ask', 'Lose this run and start over?');
  question.setAttribute('role', 'alert');
  // "Keep playing" takes the place of "Restart", so a double tap can never lose a run.
  const normal = h('div', 'pw-foot', restart, resume), confirm = h('div', 'pw-foot', question, keep, sure);
  const ask = (on: boolean, moveFocus = true) => {
    normal.hidden = on;
    confirm.hidden = !on;
    if (on) rearm();
    if (moveFocus) (on ? keep : restart).focus({ preventScroll: true });
  };
  ask(false, false);
  el.append(h('header', 'pw-panel-head', heading, wave), build, normal, confirm);

  const group = (title: string, body: HTMLElement) => h('div', 'pw-group', h('h3', '', title), body);
  const none = (text: string) => h('p', 'pw-none', text);

  return {
    el,
    show(state) {
      wave.textContent = `Wave ${state.wave} of ${TUNING.waves}, level ${state.level}`;
      const weapons = h('ul', 'pw-list', ...state.weapons.map((w) => {
        const def = weaponDef(w.weapon);
        const row = h('li', '', pic(weaponIcon(w.weapon)),
          h('span', '', h('strong', '', def ? pic(shapeSvg(def.colour)) : null, def?.name ?? w.weapon), h('span', 'pw-row-text', def?.ranks[w.rank - 1]?.text ?? '')),
          h('em', '', `Rank ${w.rank}`));
        if (def) row.dataset['colour'] = def.colour;
        return row;
      }));
      const fusions = fusionProgress(state);
      const fusionList = h('ul', 'pw-list', ...fusions.map(({ recipe, done, ranks }) => {
        const [a, b] = recipe.parts;
        const row = h('li', done ? '' : 'off', pic(FUSION_ICONS[recipe.colour]),
          h('span', '', h('strong', '', recipe.name), h('span', 'pw-row-text', done ? recipe.text : `Get both to rank ${FUSION_RANK}`)),
          done ? h('em', '', 'Active') : h('em', 'pw-need', pic(shapeSvg(a)), `${ranks[0]}/${FUSION_RANK}`, pic(shapeSvg(b)), `${ranks[1]}/${FUSION_RANK}`));
        return row;
      }));
      const taken = takenCards(state.cards);
      const cards = h('ul', 'pw-chips', ...taken.map((c) => h('li', '', pic(cardIcon(c.def)), c.name, h('em', '', `x${c.count}`))));
      build.replaceChildren(
        group('Weapons', weapons),
        group('Fusions', fusions.length ? fusionList : none('This loadout cannot fuse')),
        group('Cards', taken.length ? cards : none('No cards yet')));
      build.scrollTop = 0;
      ask(false, false);
      el.hidden = false;
    },
    hide() { el.hidden = true; ask(false, false); },
    focus() { heading.focus({ preventScroll: true }); },
  };
}

export interface Results {
  readonly el: HTMLElement;
  show(result: RunResult): void;
  hide(): void;
  focus(): void;
}

export function createResults(actions: UiActions): Results {
  const { el, heading } = dialog('pw-results', 'pw-result-title', '');
  const line = h('p', 'pw-line'), emblem = h('div', 'pw-emblem'), stats = h('dl', 'pw-stats'), damage = h('div', 'pw-scroll');
  damage.tabIndex = 0;
  damage.setAttribute('role', 'region');
  damage.setAttribute('aria-label', 'Damage by weapon');
  el.append(h('header', 'pw-panel-head', emblem, heading, line), stats, damage, h('div', 'pw-foot', button('pw-plate pw-main', () => actions.restart(), 'Play again')));
  const stat = (name: string, value: number) => h('div', 'pw-stat', h('dt', '', name), h('dd', '', String(value)));
  return {
    el,
    show(result) {
      const text = resultText(result), rows = damageRows(result.damageByWeapon);
      heading.textContent = text.title;
      line.textContent = text.line;
      emblem.replaceChildren(pic((result.won ? ICONS.held : ICONS.fallen) ?? ''));
      el.classList.toggle('won', result.won);
      stats.replaceChildren(stat('Wave', text.wave), stat('Kills', result.kills), stat('Level', result.level));
      damage.replaceChildren(h('h3', '', 'Damage by weapon'), rows.length
        ? h('ul', 'pw-damage', ...rows.map((r) => {
          const b = bar('damage'), row = h('li', '', pic(weaponIcon(r.weapon)), h('span', '', r.name), h('em', '', `${r.amount}, ${r.percent}%`), b.el);
          b.set(r.bar);
          const colour = weaponDef(r.weapon)?.colour;
          if (colour) row.dataset['colour'] = colour;
          return row;
        }))
        : h('p', 'pw-none', 'No damage recorded'));
      el.hidden = false;
    },
    hide() { el.hidden = true; },
    focus() { heading.focus({ preventScroll: true }); },
  };
}
