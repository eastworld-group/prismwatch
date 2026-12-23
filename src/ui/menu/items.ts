import { SLOTS, type ItemKey, type ItemSlot } from '../../contracts';
import { MERGE, OWN_SLOTS } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { itemArt, living } from './art';
import { evolve, formBar } from './evolution';
import { emptyIcon } from './icons';
import { itemSeen } from './logic';
import { bagRows, itemDef, levelView, mergeView, pieceView, setBonuses, setDef, slotDef, suggestion } from './inventory';
import { merge } from './moment';
import { amount, buyButton, keyed, type Ctx, type Screen, type Sheet } from './parts';

function label(key: ItemKey) {
  const v = pieceView(key);
  return [v.name, v.tierName, OWN_SLOTS.includes(v.slot) ? null : setDef(v.set).name].filter(Boolean).join(', ');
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
    if (pick.kind === 'evolve') evolve(ctx);
    else if (pick.kind === 'choose') { ctx.sound('tap'); ctx.chooseRoad(); }
    else if (pick.kind === 'merge-all') merge(ctx);
    else {
      ctx.burst(...SLOTS.filter(s => ctx.meta.info.slots[s].better).map(s => `slot-${s}`));
      ctx.act({ kind: 'wear-best' }, 'unlock');
    }
  }, pick.title), pick.kind === 'choose' ? 'choose-way' : pick.kind);
}

export function createItems(ctx: Ctx): Screen {
  const { meta } = ctx, bag = h('div', 'pm-bag');
  /** Tiles that have not changed are kept: a full bag is slow to draw. */
  const drawn = new Map<string, HTMLButtonElement>();
  bag.setAttribute('aria-label', 'Bag');
  bag.setAttribute('role', 'region');
  const inspect = (slot: ItemSlot, key: ItemKey | null) => {
    ctx.sound('tap');
    if (key && !meta.save.seen.includes(itemSeen(key))) ctx.act({ kind: 'seen', id: itemSeen(key) }, undefined, true);
    ctx.sheet(itemSheet(ctx, slot, key));
  };
  function place(slot: ItemSlot) {
    const { item, level, better } = meta.info.slots[slot], { name } = slotDef(slot);
    const el = keyed(button('pm-slot', () => inspect(slot, item),
      item ? itemArt(item, itemDef(item).set === meta.info.outfit.robot ? meta.info.outfit.build : null) : h('span', 'pm-vacant', pic(emptyIcon(slot)), h('strong', '', name)),
      h('strong', 'pm-slot-level', `Lv ${level}`), better ? h('span', 'pm-better', pic(ICONS.right)) : null), `slot-${slot}`);
    const worn = item ? label(item) : 'empty';
    el.setAttribute('aria-label', `${name} level ${level}, ${worn}${better ? ', better item in bag' : ''}`);
    return el;
  }

  return {
    title: 'Rusty',
    enter() { bag.scrollTop = 0; },
    draw() {
      const { info, save } = meta, rows = bagRows(info);
      const tiles = rows.map(({ item, spare }) => {
        const fresh = !save.seen.includes(itemSeen(item)), id = `${item} ${spare} ${fresh}`, old = drawn.get(id);
        if (old) return old;
        const tile = keyed(button('pm-tile', () => inspect(itemDef(item).slot, item), itemArt(item),
          h('span', 'pm-count', `×${spare}`), fresh ? h('span', 'pm-dot') : null), `item-${item}`);
        tile.setAttribute('aria-label', `${label(item)}, ${spare} in bag${fresh ? ', new' : ''}`);
        drawn.set(id, tile);
        return tile;
      });
      for (const [id, tile] of drawn) if (!tiles.includes(tile)) drawn.delete(id);
      const top = bag.scrollTop;
      bag.replaceChildren(...(tiles.length ? tiles : [h('p', 'pm-dim', 'Find items in battle and in chests.')]));
      bag.scrollTop = top;
      const name = h('h2', 'pm-form-name', info.road.name);
      const display = h('div', 'pm-rack', h('div', 'pm-stand', name, living(info.outfit)), ...SLOTS.map(place));
      const sets = setBonuses(info);
      const power = h('div', 'pm-power', h('span', '', pic(ICONS.energy), h('strong', '', `Power ${amount(info.power)}`)),
        sets.length ? keyed(button('pm-set-chip', () => { ctx.sound('tap'); ctx.sheet(setSheet(ctx)); }, 'Set bonus', ...sets.map(s => h('strong', '', s.label)), pic(ICONS.right)), 'sets') : null);
      return { body: [display, formBar(ctx), power, bestButton(ctx), h('h2', 'pm-bag-title', 'Bag'), bag] };
    },
  };
}

function setSheet(ctx: Ctx): Sheet {
  return {
    id: 'sets', title: 'Set bonus',
    draw: () => [h('p', 'pm-dim', 'Wear gear of one suit together.'), ...setBonuses(ctx.meta.info).map(s => h('section', 'pm-set-info',
      h('h3', '', s.name), h('ul', 'pm-perks', ...s.bonuses.map(b => h('li', b.on ? '' : 'locked', h('strong', '', String(b.pieces)), h('span', '', b.text))))))],
  };
}

function itemSheet(ctx: Ctx, slot: ItemSlot, key: ItemKey | null): Sheet {
  const { meta } = ctx, def = slotDef(slot), v = key && pieceView(key);
  function recipe(plan: ReturnType<typeof mergeView>): HTMLElement | null {
    if (!key || !v || !plan) return null;
    if (!plan.canMerge) return h('p', 'pm-dim', `Merge · ${plan.inputs.length} of ${MERGE} at tier ${v.tierName}`);
    const preview = h('div', 'pm-recipe', ...plan.inputs.map(key => itemArt(key)), pic(ICONS.right), itemArt(plan.output));
    preview.setAttribute('role', 'img');
    preview.setAttribute('aria-label', `${plan.inputs.map(k => itemDef(k).name).join(', ')} make ${pieceView(plan.output).tierName} ${itemDef(plan.output).name}`);
    const go = keyed(button('pw-plate pw-main', () => merge(ctx, key), 'Merge'), 'merge');
    const made = itemDef(plan.output);
    return h('div', 'pm-combine', h('strong', '', `Makes ${made.name}${OWN_SLOTS.includes(slot) ? '' : ' · ' + setDef(made.set).name}`), preview, go);
  }
  return {
    id: `item-${slot}`,
    title: v ? v.name : def.name,
    head: () => ({
      art: key ? itemArt(key) : pic(ICONS.skip),
      line: h('p', '', v ? `${OWN_SLOTS.includes(slot) ? def.name : setDef(v.set).name} · ${v.tierName} · ${v.bonus}` : def.text),
    }),
    draw() {
      const { info } = meta, { level, item, better } = info.slots[slot], { cost, gain, next } = levelView(info, slot);
      const plan = key && mergeView(meta, key);
      const raiseButton = cost === null ? null : buyButton(ctx, 'Raise', `Raise ${def.name}`, cost, () => raise(ctx, slot),
        `level-${slot}`, plan?.canMerge ? 'pw-side' : 'pw-main');
      const target = slot === 'gun' && !meta.save.way ? null : key ?? better;
      const wear = target && target !== item ? keyed(button('pw-plate pw-side pm-wear', () => {
        if (ctx.act({ kind: 'wear', slot, item: target }, 'unlock', true)) ctx.sheet(null);
      }, key ? 'Wear' : `Wear ${itemDef(target).name}`), 'wear') : null;
      return [
        v ? h('ul', 'pm-perks', ...v.perks.map(p => h('li', p.open ? '' : 'locked',
          h('strong', '', p.letter), h('span', '', p.text)))) : null,
        h('section', 'pm-slot-info', h('div', '', h('strong', '', `${def.name} · Level ${level}`), h('span', '', gain)), raiseButton,
          next ? h('p', 'pm-dim', `Level ${next.level} · ${next.text}`) : null),
        wear, recipe(plan),
      ];
    },
  };
}
