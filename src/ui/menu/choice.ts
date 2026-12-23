import type { PathId } from '../../contracts';
import { PATHS } from '../../data';
import { button, dialog, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { bare, living, portrait } from './art';
import { openPath } from './growth';
import { pathDef, robotDef, weaponDef } from './logic';
import { weaponPic, type Ctx } from './parts';
import { roadList } from './road';

export interface Choice {
  readonly el: HTMLElement;
  show(path?: PathId): void;
  hide(): void;
  /** One step back: from a road to the three, from the three to home. */
  back(): void;
  focus(): void;
}

/** The biggest decision of the game. All three at once, then the whole road of one before saying yes. */
export function createChoice(ctx: Ctx, changed: () => void): Choice {
  const { el, heading } = dialog('pm-choice-page', 'pm-choice-title', '');
  let open: PathId | null = null;
  const undo = () => h('p', 'pm-undo', pic(ICONS.reroll), 'You can change later. Every coin you put in comes back.');

  function draw(): void {
    el.dataset['path'] = open ?? '';
    if (!open) {
      heading.textContent = 'What should Rusty become?';
      el.replaceChildren(heading, h('div', 'pm-cards', ...PATHS.map((p) => {
        const robot = robotDef(p.robots[0]), gun = weaponDef(p.weapons[0]);
        const card = button('pw-plate pm-path-card', () => { ctx.sound('tap'); open = p.id; draw(); changed(); }, h('span', 'pm-path-art', portrait(robot.id, 1)),
          h('span', 'pm-path-words', h('strong', '', p.name), h('span', '', p.text), h('span', 'pm-path-gun', weaponPic(gun.id), gun.name)), pic(ICONS.right));
        card.dataset['colour'] = p.colour;
        card.setAttribute('aria-label', `${p.name}. ${p.text}. Main gun: ${gun.name}. See its road`);
        return card;
      })), undo(), button('pm-quiet', () => view.back(), 'Decide later'));
      return;
    }
    const p = pathDef(open), robot = robotDef(p.robots[0]);
    heading.textContent = `${p.name} path`;
    const list = h('div', 'pm-scroll', roadList(p.id, 0, robot.id));
    const back = button('pm-back', () => view.back(), pic(ICONS.left), 'All three');
    const top = h('div', 'pm-choice-top', living(bare(robot.id, 1)), h('div', '', heading, h('p', '', p.text), h('p', 'pm-dim', `Starts as ${robot.name}. ${robot.personality}`)));
    top.dataset['colour'] = p.colour;
    el.replaceChildren(back, top, list, undo(), button('pw-plate pw-main pm-confirm', () => { const id = p.id; view.hide(); changed(); openPath(ctx, id); }, `Rebuild Rusty as ${robot.name}`));
  }

  const view: Choice = {
    el,
    show(path) { open = path ?? null; el.hidden = false; draw(); },
    hide() { el.hidden = true; el.replaceChildren(); },
    back() {
      ctx.sound('back');
      if (open) { open = null; draw(); } else view.hide();
      changed();
    },
    focus() { heading.focus({ preventScroll: true }); },
  };
  return view;
}
