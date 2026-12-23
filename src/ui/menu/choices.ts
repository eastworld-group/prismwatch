import { WAY_DEFS } from '../../data';
import { button, dialog, h } from '../game/dom';
import { living, portrait } from './art';
import { evolve } from './evolution';
import { choiceLabel, roadOutfit, roadRows, TITLES } from './road';
import { keyed, type Ctx } from './parts';

export function createChoices(ctx: Ctx, closed: () => void) {
  const { el, heading } = dialog('pm-choices', 'pm-choice-title', '');
  const hide = () => { el.hidden = true; el.replaceChildren(); };
  const back = () => { ctx.sound('back'); hide(); closed(); };
  const cancel = keyed(button('pm-quiet', back, 'Back'), 'choice-back');

  function paths() {
    heading.textContent = 'Choose your path';
    const cards = roadRows(ctx.meta.info.road)[0]!.nodes.map(({ action }, i) => {
      const way = WAY_DEFS[i]!;
      const rusty = living(roadOutfit(ctx.meta.save, 1, action));
      const ends = h('span', 'pm-way-ends', ...way.sets.map(set => portrait(set, 1, true)));
      const card = keyed(button('pm-way-card pw-plate', () => {
        if (ctx.act({ kind: 'choose-way', way: way.id }, 'unlock', true)) { hide(); closed(); }
      }, rusty, h('span', '', h('strong', '', way.name), h('span', '', way.text), ends)), `way-${way.id}`);
      card.dataset['way'] = way.id;
      return card;
    });
    el.replaceChildren(heading, h('p', 'pm-dim', 'You can change it later.'), h('div', 'pm-ways-list', ...cards), cancel);
  }

  function fork() {
    const { info, save } = ctx.meta, ask = info.form.asks!;
    heading.textContent = `Choose your ${TITLES[ask].toLowerCase()}`;
    const row = roadRows(info.road).find(r => r.ask === ask)!;
    let selected: 0 | 1 | null = null;
    const confirm = keyed(button('pw-plate pw-main', () => {
      if (selected !== null) evolve(ctx, selected, info.form.form);
    }, 'Choose one'), 'choose');
    confirm.disabled = true;
    const cards = row.nodes.map(({ name, text, action }, i) => {
      const grown = ask === 'robot' ? info.road.forks[0].options[i]!.set : null;
      const look = roadOutfit(save, row.form, action);
      const card = keyed(button('pm-fork-card pw-plate', () => {
        selected = i as 0 | 1;
        ctx.sound('tap');
        cards.forEach((other, j) => other.setAttribute('aria-pressed', String(j === i)));
        confirm.disabled = false;
        confirm.textContent = choiceLabel(ask, name);
      }, h('span', 'pm-fork-looks', living(look), grown ? h('span', 'pm-dim', 'grows into') : null, grown ? portrait(grown, 4) : null), h('strong', '', name), h('span', '', text)), `choice-${i}`);
      card.setAttribute('aria-pressed', 'false');
      return card;
    });
    el.replaceChildren(heading, h('p', 'pm-dim', 'You can change it later.'), h('div', 'pm-fork-cards', ...cards), confirm, cancel);
  }

  return {
    el, hide, back, focus() { heading.focus({ preventScroll: true }); },
    show() {
      if (!ctx.meta.info.road.way) paths(); else fork();
      el.hidden = false;
    },
  };
}
