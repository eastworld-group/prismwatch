import type { NodeDef } from '../../contracts';
import { TREE } from '../../data';
import { button, h, pic } from '../game/dom';
import { BRANCH_ICONS, ICONS, effectIcon } from '../game/icons';
import { unexplained } from './logic';
import { buyButton, introLine, keyed, type Ctx, type Screen } from './parts';

const NAMES: Record<NodeDef['branch'], string> = { armour: 'Armour', repair: 'Repair', energy: 'Energy', power: 'Power', command: 'Command' };
const BRANCHES = Object.keys(NAMES) as NodeDef['branch'][];
const STEPS = Math.max(...TREE.map((n) => n.step));
/** These change how a run plays. They look bigger. */
const isBig = (n: NodeDef) => n.step % 4 === 0;

export function createBase(ctx: Ctx): Screen {
  const { meta } = ctx;
  let chosen: string | null = null, intro: ReturnType<typeof unexplained> = null;
  const nextOf = (branch: NodeDef['branch']) => TREE.find((n) => n.branch === branch && !meta.save.tree.includes(n.id));
  /** The cheapest one within reach, so there is always something to aim for. */
  const suggest = () => BRANCHES.map(nextOf).filter((n) => n !== undefined).sort((a, b) => a.cost - b.cost)[0] ?? TREE[0]!;

  function node(n: NodeDef, on: boolean): HTMLElement {
    const why = meta.info.nodeBlocked(n.id), state = why === 'owned' ? 'owned' : why === 'order' ? 'later' : 'next';
    const el = keyed(button(`pm-node ${state} ${why === null ? 'ready' : ''} ${isBig(n) ? 'big' : ''} ${on ? 'on' : ''}`, () => { chosen = n.id; ctx.sound('tap'); ctx.refresh(); },
      pic(effectIcon(n.effect)), state === 'owned' ? h('span', 'pm-node-tag', pic(ICONS.check)) : state === 'next' ? h('span', 'pm-node-tag cost', String(n.cost)) : null), `node-${n.id}`);
    el.setAttribute('aria-pressed', String(on));
    el.setAttribute('aria-label', `${NAMES[n.branch]} ${n.step}: ${n.name}. ${state === 'owned' ? 'Yours' : state === 'next' ? `${n.cost} Scrap` : 'Needs the one before it'}`);
    return el;
  }

  return {
    title: 'Base',
    enter() { chosen = null; intro = unexplained(meta, 'base'); },
    draw() {
      const { save, info } = meta, n = TREE.find((x) => x.id === chosen) ?? suggest(), why = info.nodeBlocked(n.id);
      const grid = h('div', 'pm-tree', ...BRANCHES.map((b) => h('div', 'pm-branch', h('h2', '', pic(BRANCH_ICONS[b]), NAMES[b]), ...TREE.filter((x) => x.branch === b).map((x) => node(x, x.id === n.id)))));
      const buy = () => {
        ctx.burst(`node-${n.id}`);
        // The next one in the branch is chosen at once, so a player can climb with one button.
        const after = TREE.find((x) => x.branch === n.branch && x.step === n.step + 1);
        const was = chosen;
        chosen = after?.id ?? n.id;
        if (!ctx.act({ kind: 'buy-node', node: n.id }, 'buy')) { chosen = was; ctx.refresh(); }
      };
      return {
        body: [introLine(intro), grid,
          save.tree.length ? keyed(button('pm-quiet', () => ctx.ask({ title: 'Take the base apart?', text: 'Every Scrap you spent on it comes back.', yes: 'Take apart', no: 'Keep' },
            () => { chosen = null; ctx.act({ kind: 'refund', what: 'tree' }, 'back'); }), 'Take apart and get the Scrap back'), 'refund') : null],
        foot: h('div', 'pm-foot', h('div', 'pm-node-info', pic(effectIcon(n.effect)), h('div', '', h('strong', '', n.name), h('span', 'pm-dim', `${NAMES[n.branch]} ${n.step} of ${STEPS}`), h('p', '', n.text))),
          h('div', 'pm-foot-row', why === 'owned' ? h('p', 'pm-state', pic(ICONS.check), 'Yours') : why === 'order' ? h('p', 'pm-state', `Buy ${NAMES[n.branch]} ${n.step - 1} first`) : buyButton('Buy', n.cost, save.scrap, buy, () => ctx.sound('refuse'), 'buy-node'))),
      };
    },
  };
}
