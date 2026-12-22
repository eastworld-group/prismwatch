import type { SimState, UiActions } from '../../contracts';
import { TUNING } from '../../data';
import { button, dialog, h, pic } from './dom';
import { FUSION_ICONS, cardIcon, shapeSvg, weaponIcon } from './icons';
import { FUSION_RANK, fusionProgress, takenCards, weaponDef } from './logic';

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
  const restart = button('pw-plate pw-side', () => ask('restart'), 'Restart');
  const leave = button('pw-plate pw-side', () => ask('leave'), 'Leave');
  const keep = button('pw-plate pw-main', () => ask(null), 'Keep playing');
  const sure = button('pw-plate pw-side pw-danger', () => { const what = asked; ask(null); if (what) actions[what](); });
  const question = h('p', 'pw-ask');
  question.setAttribute('role', 'alert');
  // "Keep playing" takes the place of both, so a double tap can never lose a run.
  const normal = h('div', 'pw-foot pw-foot-3', leave, restart, resume), confirm = h('div', 'pw-foot pw-foot-ask', question, keep, sure);
  let asked: 'restart' | 'leave' | null = null;
  const ask = (what: 'restart' | 'leave' | null, moveFocus = true) => {
    const from = asked === 'leave' ? leave : restart;
    asked = what;
    normal.hidden = what !== null;
    confirm.hidden = what === null;
    if (what) {
      question.textContent = what === 'leave' ? 'Leave now? An unfinished run pays no Scrap.' : 'Lose this run and start over?';
      sure.textContent = what === 'leave' ? 'Leave run' : 'Restart run';
      rearm();
    }
    if (moveFocus) (what ? keep : from).focus({ preventScroll: true });
  };
  ask(null, false);
  el.append(h('header', 'pw-panel-head', heading, wave), build, normal, confirm);

  const group = (title: string, body: HTMLElement) => h('div', 'pw-group', h('h3', '', title), body);
  const none = (text: string) => h('p', 'pw-none', text);

  return {
    el,
    show(state) {
      wave.textContent = `Wave ${state.wave}${state.config.endless ? '' : ` of ${TUNING.waves}`}, level ${state.level}`;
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
          h('span', '', h('strong', '', recipe.name), h('span', 'pw-row-text', done ? recipe.text : Math.min(...ranks) >= FUSION_RANK ? 'Ready: look for its card' : `Get both to rank ${FUSION_RANK}`)),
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
      ask(null, false);
      el.hidden = false;
    },
    hide() { el.hidden = true; ask(null, false); },
    focus() { heading.focus({ preventScroll: true }); },
  };
}
