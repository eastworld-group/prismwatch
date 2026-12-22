import { MASTERY, ROBOTS, WEAPONS } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS, weaponIcon } from '../game/icons';
import { portrait, tierAt } from './art';
import { masteryView, unexplained } from './logic';
import { amount, group, introLine, keyed, meter, price, type Ctx, type Screen } from './parts';

/** How many unfinished achievements show before "Show all". */
const CLOSE = 5;

export function createGoals(ctx: Ctx): Screen {
  const { meta } = ctx;
  let intro: ReturnType<typeof unexplained> = null, all = false;

  const count = (have: number, need: number) => h('span', 'pm-goal-count', `${amount(have)} / ${amount(need)}`);
  return {
    title: 'Goals',
    enter() { all = false; intro = unexplained(meta, 'goals'); },
    draw() {
      const { save, info } = meta;
      const orders = info.orders.map((o) => h('li', 'pm-order', h('span', 'pm-order-text', o.text), price(o.scrap, true), meter(o.progress, o.need), count(o.progress, o.need)));
      const left = info.achievements.filter((a) => !a.done).sort((a, b) => b.have / b.need - a.have / a.need), done = info.achievements.filter((a) => a.done);
      const goal = (a: (typeof left)[number]) => h('li', `pm-order ${a.done ? 'done' : ''}`, h('span', 'pm-order-text', h('strong', '', a.name), a.text), a.done ? h('span', 'pm-yours', pic(ICONS.check), 'Done') : price(a.scrap, true), a.done ? null : meter(a.have, a.need), a.done ? null : count(a.have, a.need));
      const more = left.length > CLOSE || done.length ? keyed(button('pm-quiet', () => { all = !all; ctx.sound('tap'); ctx.refresh(); }, all ? 'Show fewer' : 'Show all'), 'all') : null;

      const marks = (id: string, name: string, art: HTMLElement) => {
        const m = masteryView(save, id);
        return h('li', 'pm-mastery', art, h('div', '', h('span', 'pm-mastery-name', h('strong', '', name), h('span', 'pm-medals', ...MASTERY.map((_, i) => h('i', i < m.marks ? 'on' : '')))), meter(m.waves, m.next?.waves ?? m.waves),
          h('span', 'pm-dim', m.next ? `${m.waves} of ${m.next.waves} waves to ${m.next.name}` : `${m.name}, ${amount(m.waves)} waves`)));
      };
      const mastery = info.features.mastery ? group('Mastery', h('ul', 'pm-masteries',
        ...ROBOTS.filter((r) => save.robots[r.id]).map((r) => marks(r.id, r.name, portrait(r.id, tierAt(r.id, save.robots[r.id]!)))),
        ...WEAPONS.filter((w) => save.weapons[w.id]).map((w) => { const art = pic(weaponIcon(w.id)); art.dataset['colour'] = w.colour; return marks(w.id, w.name, art); }))) : null;
      return {
        body: [
          introLine(intro),
          orders.length ? group('Orders', h('ul', 'pm-orders', ...orders)) : null,
          group(`Achievements, ${done.length} of ${info.achievements.length}`, h('ul', 'pm-orders', ...(all ? [...left, ...done] : left.slice(0, CLOSE)).map(goal)), more),
          mastery,
        ],
      };
    },
  };
}
