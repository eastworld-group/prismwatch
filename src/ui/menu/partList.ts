import { PARTS } from '../../data';
import { h, pic, button } from '../game/dom';
import { ICONS } from '../game/icons';
import { PART_ICONS } from './gearIcons';
import { buyPart } from './growth';
import { partProgress } from './logic';
import { amount, buyButton, gearArt, keyed, type Ctx, type Screen } from './parts';
import { partSheet } from './partSheet';

/** The six parts of the robot, one under the other. A tap opens abilities and gear. */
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
          const { owned, next, progress, ready } = partProgress(p, part.level);
          const dots = h('span', 'pm-abilities', ...p.marks.map(m => h('i', m.level <= part.level ? 'on' : '')));
          const line = next ? `Level ${next.level}: ${next.text}` : 'All abilities unlocked';
          const bar = h('span', 'pm-part-bar', h('i'));
          bar.style.setProperty('--progress', `${progress * 100}%`);
          const change = part.cost === null ? part.now : `${part.now} to ${part.after}`;
          const main = keyed(button('pm-part-main', sheet,
            part.gear ? gearArt(part.gear) : h('span', 'pm-gear', pic(PART_ICONS[p.slot])),
            h('span', 'pm-row-words',
              h('span', 'pm-part-title', h('strong', 'pm-name', p.name), h('span', '', `Lv ${part.level}`), dots),
              h('span', 'pm-grows', h('span', '', p.slot === 'optics' ? 'Damage' : p.stat), part.now, ...(part.cost === null ? [] : [pic(ICONS.right), h('strong', '', part.after)])),
              part.better ? h('span', 'pm-yours', 'Better gear waits') : null),
            h('span', 'pm-part-goal', line), bar,
            ...owned.map(m => h('span', 'pm-part-owned', m.text))), `slot-${p.slot}`);
          main.setAttribute('aria-label', [p.name, `Level ${part.level}`, `${p.stat} ${change}`, ...owned.map(m => m.text), line, part.better ? 'Better gear waits' : ''].filter(Boolean).join('. '));
          const buy = part.cost === null ? h('span', 'pm-how', 'Top')
            : buyButton(ctx, 'Upgrade', `Upgrade ${p.name} to level ${part.level + 1}${ready && next ? `, ${next.text}` : ''}`, part.cost,
              () => { ctx.burst(`slot-${p.slot}`); buyPart(ctx, p.slot); }, `buy-${p.slot}`);
          const row = h('li', `pm-row pm-part ${ready ? 'ready' : ''}`, main, h('span', 'pm-row-acts', buy));
          row.dataset['part'] = p.slot;
          return row;
        })),
      ] };
    },
  };
}
