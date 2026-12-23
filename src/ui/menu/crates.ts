import type { CrateId, GearTier } from '../../contracts';
import { CRATES, MERGE, MILESTONES, PARTS } from '../../data';
import { button, h, pic } from '../game/dom';
import { MERGE as MERGE_ICON, PART_ICONS } from './gearIcons';
import { crateQueue, piecesOf, tierName, unexplained } from './logic';
import { buyButton, cratePic, gearTile, introLine, keyed, pips, type Ctx, type Screen } from './parts';
import { partSheet } from './partSheet';

const waves = [...new Set(MILESTONES.map((m) => m.wave))];
const WAVES_TEXT = `${waves.slice(0, -1).join(', ')} and ${waves.at(-1)}`;

export function createCrates(ctx: Ctx): Screen {
  const { meta } = ctx;
  let intro: ReturnType<typeof unexplained> = null;

  function crateCard(id: CrateId): HTMLElement {
    const { save, info } = meta, def = CRATES[id], have = save.crates[id], cost = info.crateCost[id];
    const odds = h('ul', 'pm-odds', ...def.odds.map((share, i) => {
      if (!share) return null;
      const el = h('li', '', pips(i + 1), h('span', '', `${share}%`));
      el.dataset['tier'] = String(i + 1);
      el.setAttribute('aria-label', `${tierName((i + 1) as GearTier)}, ${share} percent`);
      return el;
    }));
    const act = have
      ? keyed(button('pw-plate pw-main', () => { ctx.sound('tap'); ctx.openCrates(Array<CrateId>(have).fill(id)); }, 'Open'), `open-${id}`)
      : buyButton(ctx, 'Buy', `Buy a ${def.name}`, cost, () => { ctx.burst(`crate-${id}`); ctx.act({ kind: 'buy-crate', crate: id }, 'buy'); }, `buy-${id}`);
    return keyed(h('section', `pm-crate ${have ? 'have' : ''}`, h('h2', '', def.name), h('div', 'pm-crate-art', cratePic(id), have ? h('span', 'pm-count', `x${have}`) : null),
      h('p', '', `${def.pieces} pieces of gear`), odds, h('p', 'pm-pity', def.pity === null ? '' : info.pity <= 1 ? 'The next one holds an Epic' : `Epic within ${info.pity}`), act), `crate-${id}`);
  }

  function bag(): HTMLElement {
    const { save, info } = meta, all = PARTS.map((p) => ({ part: p, pieces: piecesOf(save, p.slot) })), some = all.some((a) => a.pieces.length);
    const better = PARTS.some((p) => info.parts[p.slot].better);
    const mergeAll = keyed(button('pw-plate pw-main pm-mini', () => { ctx.burst('bag'); ctx.act({ kind: 'merge-all' }, 'merge'); }, pic(MERGE_ICON), `Merge all, ${info.merges}`), 'merge-all');
    const wearBest = keyed(button('pw-plate pw-side pm-mini', () => { ctx.burst('bag'); ctx.act({ kind: 'wear-best' }, 'tap'); }, 'Wear best'), 'wear-best');
    return h('section', 'pm-group', h('div', 'pm-bag-head', h('h2', 'pm-group-title', 'Your gear'), info.merges ? mergeAll : better ? wearBest : null),
      some ? h('p', 'pm-dim', `Any ${MERGE} for the same part and tier merge into a better one.`) : h('p', 'pm-dim', 'Empty so far. Gear from crates lands here and shows on your robot.'),
      keyed(h('div', 'pm-bag', ...all.filter((a) => a.pieces.length).map(({ part, pieces }) => {
        const worn = info.parts[part.slot].gear;
        return h('div', 'pm-bag-row', h('span', 'pm-bag-slot', pic(PART_ICONS[part.slot]), part.name), h('div', 'pm-tiles', ...pieces.map((p) =>
          gearTile(p.key, { count: p.count, worn: p.key === worn, on: false, merges: info.canMerge(p.key), press: () => { ctx.sound('tap'); ctx.sheet(partSheet(ctx, part.slot, p.key)); } }))));
      })), 'bag'));
  }

  return {
    title: 'Crates',
    enter() { intro = unexplained(meta, 'crates'); },
    draw() {
      const queue = crateQueue(meta.save);
      return {
        body: [introLine(intro), h('div', 'pm-crates', ...(Object.keys(CRATES) as CrateId[]).map(crateCard)),
          h('p', 'pm-dim', `Every stage gives a crate the first time you hold waves ${WAVES_TEXT}. Missions give some too.`), bag()],
        foot: queue.length > 1 ? h('div', 'pm-foot pm-foot-row', keyed(button('pw-plate pw-main', () => { ctx.sound('tap'); ctx.openCrates(queue); }, `Open all ${queue.length}`), 'open-all')) : null,
      };
    },
  };
}
