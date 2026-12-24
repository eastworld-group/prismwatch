import { SLOTS, type ItemKey, type ItemSlot } from '../../contracts';
import { MERGE, seenItem } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { itemArt, living } from './art';
import { emptyIcon, MERGE as MERGE_ICON } from './icons';
import { mustChoose, unseen, unseenGuns } from './logic';
import { bagRows, itemDef, levelView, mergeView, pieceView, setBonuses, setDef, slotDef, suggestion, tierName, tierOf } from './inventory';
import { merge, wearItem } from './moment';
import { amount, buyButton, keyed, type Ctx, type Screen, type Sheet } from './parts';

function label(key: ItemKey) {
  const v = pieceView(key);
  return `${v.name}, tier ${v.tierName}, ${setDef(v.set).name}`;
}

function raise(ctx: Ctx, slot: ItemSlot) {
  ctx.burst(`slot-${slot}`);
  ctx.act({ kind: 'level-slot', slot }, 'level-up');
}

function bestButton(ctx: Ctx): HTMLElement {
  const pick = suggestion(ctx.meta);
  if (pick.kind === 'wait') return h('div', 'pm-saving', h('strong', '', pick.title), h('span', '', pick.text));
  if (pick.kind === 'level-slot') {
    const label = h('span', 'pm-level-words', h('strong', '', pick.title), h('span', '', pick.gain));
    const el = buyButton(ctx, label, `${pick.title}, ${pick.gain}`, pick.cost!, () => {
      raise(ctx, pick.slot);
      // The button already offers the next place, which nobody has read yet.
      ctx.guard();
    }, `raise-${pick.slot}`);
    el.classList.add('pm-best-action');
    return el;
  }
  return keyed(button('pw-plate pw-main pm-best-action', () => {
    if (pick.kind === 'first-gun') { ctx.sound('tap'); ctx.chooseWeapon(); }
    else if (pick.kind === 'special') { ctx.sound('tap'); ctx.weapons(pick.gun); }
    else if (pick.kind === 'upgrade') { ctx.sound('tap'); ctx.sheet(itemSheet(ctx, 'gun', pick.item)); ctx.guard(); }
    else if (pick.kind === 'merge-all') merge(ctx);
    else {
      ctx.burst(...SLOTS.filter(s => ctx.meta.info.slots[s].better).map(s => `slot-${s}`));
      ctx.act({ kind: 'wear-best' }, 'unlock');
      ctx.guard();
    }
  }, pick.title), pick.kind);
}

export function createItems(ctx: Ctx): Screen {
  const { meta } = ctx, bag = h('div', 'pm-bag');
  /** Tiles that have not changed are kept: a full bag is slow to draw. */
  const drawn = new Map<string, HTMLButtonElement>();
  bag.setAttribute('aria-label', 'Bag');
  bag.setAttribute('role', 'region');
  const inspect = (slot: ItemSlot, key: ItemKey | null) => {
    ctx.sound('tap');
    if (key && unseen(meta.save, key)) ctx.act({ kind: 'seen', id: seenItem(itemDef(key).kind) }, undefined, true);
    ctx.sheet(itemSheet(ctx, slot, key));
    ctx.guard();
  };
  function place(slot: ItemSlot) {
    const { item, level, better } = meta.info.slots[slot], { name } = slotDef(slot);
    const fresh = slot === 'gun' && unseenGuns(meta).length > 0;
    const el = keyed(button('pm-slot', () => {
      if (slot === 'gun') { ctx.sound('tap'); ctx.weapons(); }
      else inspect(slot, item);
    },
      item ? itemArt(item) : h('span', 'pm-vacant', pic(emptyIcon(slot)), h('strong', '', name)),
      fresh ? h('span', 'pm-dot') : null, h('strong', 'pm-slot-level', `Lv ${level}`), better ? h('span', 'pm-better', pic(ICONS.right)) : null), `slot-${slot}`);
    const worn = item ? label(item) : 'empty';
    el.setAttribute('aria-label', `${name} level ${level}, ${worn}${fresh ? ', new weapon' : ''}${better ? ', better item in bag' : ''}`);
    return el;
  }

  return {
    title: 'Rusty',
    enter() { bag.scrollTop = 0; },
    draw() {
      const { info, save } = meta, rows = bagRows(info);
      const tiles = rows.map(({ item, spare, merges }) => {
        const fresh = unseen(save, item), id = `${item} ${spare} ${fresh} ${merges}`, old = drawn.get(id);
        if (old) return old;
        const tile = keyed(button('pm-tile', () => inspect(itemDef(item).slot, item), itemArt(item),
          merges ? pic(MERGE_ICON, 'pm-can-merge') : null,
          h('span', 'pm-count', `×${spare}`), fresh ? h('span', 'pm-dot') : null), `item-${item}`);
        tile.setAttribute('aria-label', `${label(item)}, ${spare} in bag${merges ? ', can merge' : ''}${fresh ? ', new' : ''}`);
        drawn.set(id, tile);
        return tile;
      });
      for (const [id, tile] of drawn) if (!tiles.includes(tile)) drawn.delete(id);
      const top = bag.scrollTop;
      bag.replaceChildren(...(tiles.length ? tiles : [h('p', 'pm-dim', 'Find items in battle and in chests.')]));
      bag.scrollTop = top;
      const name = h('div', 'pm-identity', h('h2', 'pm-form-name', info.form.name),
        info.form.needs ? h('p', 'pm-dim', `Grows at weapon tier ${tierName(info.form.needs)}`) : null);
      const display = h('div', 'pm-rack', h('div', 'pm-stand', name, living(info.outfit)), ...SLOTS.map(place));
      const sets = setBonuses(info);
      const power = h('div', 'pm-power', h('span', '', pic(ICONS.energy), h('strong', '', `Power ${amount(info.power)}`)),
        sets.length ? keyed(button('pm-set-chip', () => { ctx.sound('tap'); ctx.sheet(setSheet(ctx)); }, 'Set bonus', ...sets.map(s => h('strong', '', s.label)), pic(ICONS.right)), 'sets') : null);
      return { body: [display, power, bestButton(ctx), h('h2', 'pm-bag-title', 'Bag'), bag] };
    },
  };
}

function setSheet(ctx: Ctx): Sheet {
  return {
    id: 'sets', title: 'Set bonus',
    draw: () => [h('p', 'pm-dim', 'Match armour, core, helmet or glove from one set.'), ...setBonuses(ctx.meta.info).map(s => h('section', 'pm-set-info',
      h('h3', '', s.name), h('ul', 'pm-perks', ...s.bonuses.map(b => h('li', b.on ? '' : 'locked', h('strong', '', String(b.pieces)), h('span', '', b.text))))))],
  };
}

function perks(v: ReturnType<typeof pieceView>) {
  return h('ul', 'pm-perks', ...v.perks.map(p => h('li', p.open ? '' : 'locked',
    h('strong', '', p.letter), h('span', '', p.text))));
}

export function levelPanel(ctx: Ctx, slot: ItemSlot, secondary: boolean) {
  const { info } = ctx.meta, { level } = info.slots[slot], { cost, gain, next } = levelView(info, slot);
  const { name } = slotDef(slot);
  const buy = cost === null ? null : buyButton(ctx, 'Raise', `Raise ${name}`, cost, () => {
    raise(ctx, slot); ctx.guard();
  }, `level-${slot}`, secondary ? 'pw-side' : 'pw-main');
  return h('section', 'pm-slot-info', h('div', '', h('strong', '', `${name} · Level ${level}`), h('span', '', gain)), buy,
    next ? h('p', 'pm-dim', `Level ${next.level} · ${next.text}`) : null);
}

function recipe(key: ItemKey, plan: NonNullable<ReturnType<typeof mergeView>>) {
  const made = pieceView(plan.output);
  if (!plan.canMerge) return h('p', 'pm-dim pm-short', `${slotDef(made.slot).name} · ${plan.have} of ${MERGE} at tier ${tierName(tierOf(key))}`);
  const preview = h('div', 'pm-recipe', ...plan.inputs.map(input => itemArt(input)), pic(ICONS.right), itemArt(plan.output));
  preview.setAttribute('role', 'img');
  preview.setAttribute('aria-label', `${plan.inputs.map(k => itemDef(k).name).join(', ')} make ${made.tierName} ${made.name}`);
  return h('div', 'pm-combine', preview, plan.warning ? h('strong', 'pm-warning', plan.warning) : null);
}

export function itemSheet(ctx: Ctx, slot: ItemSlot, key: ItemKey | null, back?: HTMLElement): Sheet {
  const { meta } = ctx, def = slotDef(slot), v = key && pieceView(key, meta.save.worn.gun);
  const list = v?.perks.length ? perks(v) : null;
  let expanded = false;
  return {
    id: `item-${slot}`,
    title: v ? v.name : def.name,
    head: () => ({
      art: key ? itemArt(key) : pic(emptyIcon(slot)),
      line: h('p', 'pm-dim', v ? `${setDef(v.set).name} · Tier ${v.tierName} · ${v.bonus}` : def.text),
    }),
    draw() {
      const { item, better } = meta.info.slots[slot], target = key ?? better;
      const plan = key && mergeView(meta, key);
      // Before the first choice his hands stay empty.
      const closed = slot === 'gun' && !item && !mustChoose(meta);
      const wear = target && target !== item && !closed ? keyed(button(`pw-plate ${plan?.canMerge ? 'pw-side' : 'pw-main'} pm-wear`, () => {
        if (slot === 'gun' && mustChoose(meta)) { ctx.sheet(null); ctx.chooseWeapon(); } else if (wearItem(ctx, slot, target)) ctx.guard();
      }, key ? 'Wear' : `Wear ${itemDef(target).name}`), 'wear') : null;
      const combine = key && plan?.canMerge ? keyed(button('pw-plate pw-main', () => merge(ctx, key), 'Merge'), 'merge') : null;
      const more = list ? keyed(button('pm-perk-toggle', () => {
        expanded = !expanded;
        ctx.sound('tap');
        ctx.refresh();
        if (expanded) list.scrollIntoView({ block: 'nearest' });
      }, 'Tier perks', pic(ICONS.right)), 'perks') : null;
      more?.setAttribute('aria-expanded', String(expanded));
      return [
        v ? h('div', 'pm-focus', h('h3', '', v.word), h('p', '', v.text), v.next ? h('p', 'pm-dim', v.next) : null) : null,
        key && plan ? recipe(key, plan) : null,
        wear || combine ? h('div', 'pm-two pm-item-actions', wear, combine) : null,
        levelPanel(ctx, slot, !!(wear || combine)), more, expanded ? list : null, back ?? null,
      ];
    },
  };
}
