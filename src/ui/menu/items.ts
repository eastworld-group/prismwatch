import { SLOTS, type ItemKey, type ItemSlot } from '../../contracts';
import { MERGE } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { itemArt, living } from './art';
import { evolve, formBar } from './evolution';
import { emptyIcon } from './icons';
import { itemSeen } from './logic';
import { bagRows, formView, itemDef, levelView, mergeView, pieceView, setBonuses, setDef, slotDef, suggestion } from './inventory';
import { merge } from './moment';
import { amount, buyButton, keyed, type Ctx, type Screen, type Sheet } from './parts';

function raise(ctx: Ctx, slot: ItemSlot) {
  ctx.burst(`slot-${slot}`);
  ctx.act({ kind: 'level-slot', slot }, 'level-up');
}

function bestButton(ctx: Ctx): HTMLElement {
  const pick = suggestion(ctx.meta);
  if (pick.kind === 'wait') return h('div', 'pm-saving', h('strong', '', pick.title), h('span', '', pick.text));
  if (pick.kind === 'level-slot') {
    const label = h('span', 'pm-level-words', h('strong', '', pick.title), h('span', '', pick.gain));
    const el = buyButton(ctx, label, `${pick.title}, ${pick.gain}`, pick.cost!, () => raise(ctx, pick.slot), `raise-${pick.slot}`);
    el.classList.add('pm-best-action');
    return el;
  }
  return keyed(button('pw-plate pw-main pm-best-action', () => {
    if (pick.kind === 'evolve') evolve(ctx);
    else if (pick.kind === 'choose') { ctx.sound('tap'); ctx.chooseGun(); }
    else if (pick.kind === 'merge-all') merge(ctx);
    else {
      ctx.burst(...SLOTS.filter(s => ctx.meta.info.slots[s].better).map(s => `slot-${s}`));
      ctx.act({ kind: 'wear-best' }, 'unlock');
    }
  }, pick.title), pick.kind === 'choose' ? 'choose-gun' : pick.kind);
}

export function createItems(ctx: Ctx): Screen {
  const { meta } = ctx, bag = h('div', 'pm-bag');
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
      item ? itemArt(item) : h('span', 'pm-vacant', pic(emptyIcon(slot)), h('strong', '', name)),
      h('strong', 'pm-slot-level', `Lv ${level}`), better ? h('span', 'pm-better', pic(ICONS.right)) : null), `slot-${slot}`);
    const worn = item ? `${pieceView(item).tierName} ${itemDef(item).name}` : 'empty';
    el.setAttribute('aria-label', `${name} level ${level}, ${worn}${better ? ', better item in bag' : ''}`);
    return el;
  }

  return {
    title: 'Rusty',
    enter() { bag.scrollTop = 0; },
    draw() {
      const { info, save } = meta, rows = bagRows(info);
      const tiles = rows.map(({ item, spare }) => {
        const v = pieceView(item), fresh = !save.seen.includes(itemSeen(item));
        const tile = keyed(button('pm-tile', () => inspect(v.slot, item), itemArt(item),
          h('span', 'pm-count', `×${spare}`), fresh ? h('span', 'pm-dot') : null), `item-${item}`);
        tile.setAttribute('aria-label', `${v.name}, ${v.tierName}, ${spare} in bag${fresh ? ', new' : ''}`);
        return tile;
      });
      const top = bag.scrollTop;
      bag.replaceChildren(...(tiles.length ? tiles : [h('p', 'pm-dim', 'Find items in battle and in chests.')]));
      bag.scrollTop = top;
      const name = h('h2', 'pm-form-name', formView(info.form).current.name);
      const display = h('div', 'pm-rack', h('div', 'pm-stand', name, living(info.outfit)), ...SLOTS.map(place));
      const power = h('div', 'pm-power', pic(ICONS.energy), h('strong', '', `Power ${amount(info.power)}`),
        h('span', '', setBonuses(info).join(' · ')));
      return { body: [display, formBar(ctx), power, bestButton(ctx), h('h2', 'pm-bag-title', 'Bag'), bag] };
    },
  };
}

function itemSheet(ctx: Ctx, slot: ItemSlot, key: ItemKey | null): Sheet {
  const { meta } = ctx, def = slotDef(slot), v = key && pieceView(key);
  let selected = key;
  function recipe(plan: ReturnType<typeof mergeView>): HTMLElement | null {
    if (!v || !plan) return null;
    const { keep } = plan;
    if (!keep) return h('p', 'pm-dim', `Merge · ${plan.inputs.length} of ${MERGE} at tier ${v.tierName}`);
    const choices = plan.choices.map(item => {
      const set = setDef(itemDef(item).set);
      const el = keyed(button(`pm-mode ${item === keep ? 'on' : ''}`, () => { selected = item; ctx.sound('tap'); ctx.refresh(); }, set.name), `keep-${set.id}`);
      el.setAttribute('aria-pressed', String(item === keep));
      return el;
    });
    const preview = h('div', 'pm-recipe', ...plan.inputs.map(itemArt), pic(ICONS.right), itemArt(plan.output));
    preview.setAttribute('role', 'img');
    preview.setAttribute('aria-label', `${plan.inputs.map(k => itemDef(k).name).join(', ')} make ${pieceView(plan.output).tierName} ${itemDef(plan.output).name}`);
    const go = keyed(button('pw-plate pw-main', () => merge(ctx, keep), 'Merge'), 'merge');
    return h('div', 'pm-combine', choices.length > 1 ? h('strong', '', 'Set to keep') : null,
      choices.length > 1 ? h('div', 'pm-switch', ...choices) : null, preview, go);
  }
  return {
    id: `item-${slot}`,
    title: v ? v.name : def.name,
    head: () => ({
      art: key ? itemArt(key) : pic(ICONS.skip),
      line: h('p', '', v ? `${setDef(v.set).name} · ${v.tierName} · ${v.bonus}` : def.text),
    }),
    draw() {
      const { info } = meta, { level, item, better } = info.slots[slot], { cost, gain, next } = levelView(info, slot);
      const plan = selected && mergeView(info, selected);
      const raiseButton = cost === null ? null : buyButton(ctx, 'Raise', `Raise ${def.name}`, cost, () => raise(ctx, slot),
        `level-${slot}`, plan?.keep ? 'pw-side' : 'pw-main');
      const target = slot === 'gun' && !meta.save.armed ? null : key ?? better;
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
