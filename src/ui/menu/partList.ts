import { PARTS } from '../../data';
import { h, pic, button } from '../game/dom';
import { ICONS } from '../game/icons';
import { PART_ICONS } from './gearIcons';
import { mark } from './logic';
import { amount, buyButton, gearArt, keyed, type Ctx, type Screen } from './parts';
import { partSheet } from './partSheet';

/** The six parts of the robot, one under the other. A tap on one opens its gear. */
export function createPartList(ctx: Ctx): Screen {
  const { meta } = ctx;
  return {
    title: 'Parts',
    draw() {
      const { info } = meta;
      return { body: [
        h('p', 'pm-power', pic(ICONS.energy), 'Power', h('strong', '', amount(info.power))),
        h('ul', 'pm-rows pm-part-rows', ...PARTS.map((p) => {
          const part = info.parts[p.slot], sheet = () => { ctx.sound('tap'); ctx.sheet(partSheet(ctx, p.slot)); };
          const main = keyed(button('pm-row-main', sheet, part.gear ? gearArt(part.gear) : h('span', 'pm-gear', pic(PART_ICONS[p.slot])),
            h('span', 'pm-row-words', h('strong', 'pm-name', p.name, h('span', 'pm-dim', p.stat)), h('span', 'pm-grows', part.now, ...(part.cost === null ? [] : [pic(ICONS.right), h('strong', '', part.after)])), part.better ? h('span', 'pm-yours', 'Better gear waits') : null)), `slot-${p.slot}`);
          main.setAttribute('aria-label', `${p.name}, ${p.stat} ${part.now}, ${mark(part.level)}${part.better ? ', better gear waits' : ''}`);
          const buy = part.cost === null ? h('span', 'pm-how', 'Top')
            : buyButton(ctx, 'Upgrade', `Upgrade ${p.name} to ${mark(part.level + 1)}`, part.cost, () => { ctx.burst(`slot-${p.slot}`); ctx.act({ kind: 'level-part', slot: p.slot }, 'level-up'); }, `buy-${p.slot}`);
          return h('li', 'pm-row', main, h('span', 'pm-row-acts', buy));
        })),
      ] };
    },
  };
}
