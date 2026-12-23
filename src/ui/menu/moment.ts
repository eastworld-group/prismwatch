import type { ItemKey, ItemTier, Save } from '../../contracts';
import { MERGE } from '../../data';
import { button, dialog, h } from '../game/dom';
import { itemArt } from './art';
import { bagGains, itemDef, pieceView, tierOf } from './inventory';
import { evolutionScene, type Evolution } from './evolution';
import { calm, keyed, type Ctx } from './parts';

export interface Moment {
  readonly size: 'robot' | 'thing' | 'merge';
  readonly eyebrow: string;
  readonly title: string;
  readonly text: string;
  readonly art: HTMLElement;
  readonly before?: HTMLElement;
  readonly inputs?: readonly ItemKey[];
  readonly tier?: ItemTier;
  readonly button: string;
}

/** Single merges and the whole bag share the reveal. Read both sides of the
 * transaction so even a different choice of spare pieces flies in correctly. */
export function merge(ctx: Ctx, item?: ItemKey) {
  const before = ctx.meta.info.bag;
  if (!ctx.act(item ? { kind: 'merge', item } : { kind: 'merge-all' }, 'merge', true)) return;
  const after = ctx.meta.info.bag;
  const gains = bagGains(before, after), spent = bagGains(after, before);
  const best = gains.at(-1);
  if (!best) { ctx.sheet(null); return; }
  const v = pieceView(best.item, ctx.meta.info);
  const inputs: ItemKey[] = [];
  // For a chain, the first step in this place has three real inputs in the old bag.
  const first = spent.find(b => itemDef(b.item).slot === v.slot);
  for (const b of spent) {
    if (!first || itemDef(b.item).slot !== v.slot || tierOf(b.item) !== tierOf(first.item)) continue;
    for (let i = 0; i < b.count && inputs.length < MERGE; i++) inputs.push(b.item);
  }
  const row = h('span', 'pm-merged', ...gains.map(({ item, count }, i) => {
    const tile = itemArt(item, ctx.meta.save.build);
    if (count > 1) tile.append(h('span', 'pm-count', `×${count}`));
    tile.style.setProperty('--delay', `${i * 400 / gains.length}ms`);
    return tile;
  }));
  if (gains.length > 5) {
    row.classList.add('many');
    row.style.setProperty('--cols', String(Math.max(4, Math.ceil(Math.sqrt(gains.length)))));
  }
  const news = v.perks.filter(p => p.letter === v.tierName).map(p => p.text);
  ctx.moment({ size: 'merge', eyebrow: `Tier ${v.tierName}`, title: v.name, text: [v.bonus, ...news].join(' · '),
    art: row, inputs, tier: v.tier, button: 'Continue' });
}

/** `shown`: a button has just appeared, so the tap that brought it must not press it. */
export function createMoment(sound: () => void, closed: () => void, shown: () => void) {
  const { el, heading } = dialog('pm-moment', 'pm-moment-title', '');
  let timer = 0, skip: (() => void) | null = null;
  const hide = () => { clearTimeout(timer); skip = null; el.hidden = true; el.replaceChildren(); };
  const close = () => { if (!el.hidden) { sound(); hide(); closed(); } };
  const next = (escape = false) => {
    if (skip) skip();
    else if (escape || el.dataset['size'] !== 'evolve') close();
  };
  return {
    el, hide, next,
    show(m: Moment | Evolution, build: Save['build']) {
      hide();
      el.dataset['size'] = m.size;
      if (m.size === 'evolve') {
        el.dataset['tier'] = String(m.after.form);
        const { scene, finish } = evolutionScene(m, heading, close);
        el.replaceChildren(scene);
        el.hidden = false;
        skip = () => { clearTimeout(timer); skip = null; finish(); shown(); };
        if (calm()) skip(); else timer = window.setTimeout(skip, 3000);
        return;
      }
      heading.textContent = m.title;
      el.dataset['tier'] = String(m.tier ?? '');
      const incoming = m.inputs?.map((item, i) => {
        const tile = itemArt(item, build);
        tile.style.setProperty('--i', String(i));
        return tile;
      });
      const stage = h('div', 'pm-moment-art', h('span', 'pm-rays'),
        m.before ? h('span', 'pm-before', m.before) : null,
        incoming ? h('span', 'pm-incoming', ...incoming) : null,
        h('span', 'pm-after', m.art), h('span', 'pm-flash'));
      const foot = h('div', 'pm-moment-foot', keyed(button('pw-plate pw-main', next, m.button), 'continue'));
      el.replaceChildren(stage, h('div', 'pm-moment-words', h('p', 'pm-eyebrow', m.eyebrow), heading, h('p', 'pm-moment-text', m.text)), foot);
      el.hidden = false;
    },
    focus() { heading.focus({ preventScroll: true }); },
  };
}
