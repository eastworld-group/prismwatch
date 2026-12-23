import { FIRST_GUNS, itemKey } from '../../data';
import { button, dialog, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { living } from './art';
import { itemDef, setDef } from './inventory';
import { weaponDef } from './logic';
import { keyed, type Ctx } from './parts';

export function createFirstGun(ctx: Ctx, closed: () => void) {
  const { el, heading } = dialog('pm-first-gun', 'pm-first-title', 'Choose a weapon');
  const hide = () => { el.hidden = true; el.replaceChildren(); };
  const back = () => { ctx.sound('back'); hide(); closed(); };
  return {
    el, hide, back, focus() { heading.focus({ preventScroll: true }); },
    show() {
      const { outfit } = ctx.meta.info;
      const cards = FIRST_GUNS.map(set => {
        const item = itemDef(itemKey(set, 'gun', 1)), weapon = weaponDef(setDef(set).weapons[0]);
        const rusty = living({ ...outfit, items: { ...outfit.items, gun: { set, tier: 1 } } });
        return keyed(button('pm-gun-card pw-plate', () => {
          if (ctx.act({ kind: 'first-gun', set }, 'unlock', true)) { hide(); closed(); }
        }, rusty, h('span', '', h('strong', '', item.name), h('span', '', weapon.job)), pic(ICONS.right)), `first-gun-${set}`);
      });
      el.replaceChildren(heading, h('p', 'pm-dim', 'You can find the others later.'), h('div', 'pm-gun-cards', ...cards), button('pm-quiet', back, 'Back'));
      el.hidden = false;
    },
  };
}
