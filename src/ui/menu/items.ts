import { SLOTS, type GunId, type GunInfo, type ItemKey, type ItemSlot, type MetaInfo } from '../../contracts';
import { gunParts, itemKey, MERGE, OWN_SLOTS, WAY_DEFS } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { gunArt, itemArt, living } from './art';
import { evolve, formBar } from './evolution';
import { emptyIcon } from './icons';
import { gunSeen, itemSeen, mustChoose, unseenGuns } from './logic';
import { bagRows, itemDef, levelView, mergeView, pieceView, setBonuses, setDef, slotDef, suggestion, tierName, tierOf } from './inventory';
import { merge } from './moment';
import { gunOutfit } from './road';
import { amount, buyButton, keyed, type Ctx, type Screen, type Sheet } from './parts';

function label(key: ItemKey, info: MetaInfo) {
  const v = pieceView(key, info);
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
    const fresh = slot === 'gun' && unseenGuns(meta).length > 0;
    const el = keyed(button('pm-slot', () => {
      if (slot === 'gun') { ctx.sound('tap'); ctx.weapons(); }
      else inspect(slot, item);
    },
      item ? itemArt(item, meta.save.build) : h('span', 'pm-vacant', pic(emptyIcon(slot)), h('strong', '', name)),
      fresh ? h('span', 'pm-dot') : null, h('strong', 'pm-slot-level', `Lv ${level}`), better ? h('span', 'pm-better', pic(ICONS.right)) : null), `slot-${slot}`);
    const worn = item ? label(item, meta.info) : 'empty';
    el.setAttribute('aria-label', `${name} level ${level}, ${worn}${fresh ? ', new weapon' : ''}${better ? ', better item in bag' : ''}`);
    return el;
  }

  return {
    title: 'Rusty',
    enter() { bag.scrollTop = 0; },
    draw() {
      const { info, save } = meta, rows = bagRows(info);
      const tiles = rows.map(({ item, spare }) => {
        const fresh = !save.seen.includes(itemSeen(item)), id = `${item} ${spare} ${fresh} ${save.build}`, old = drawn.get(id);
        if (old) return old;
        const tile = keyed(button('pm-tile', () => inspect(itemDef(item).slot, item), itemArt(item, save.build),
          h('span', 'pm-count', `×${spare}`), fresh ? h('span', 'pm-dot') : null), `item-${item}`);
        tile.setAttribute('aria-label', `${itemDef(item).slot === 'gun' ? 'Weapon part, ' : ''}${label(item, info)}, ${spare} in bag${fresh ? ', new' : ''}`);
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

function perks(v: ReturnType<typeof pieceView>) {
  return h('ul', 'pm-perks', ...v.perks.map(p => h('li', p.open ? '' : 'locked',
    h('strong', '', p.letter), h('span', '', p.text))));
}

function levelPanel(ctx: Ctx, slot: ItemSlot, secondary: boolean) {
  const { info } = ctx.meta, { level } = info.slots[slot], { cost, gain, next } = levelView(info, slot);
  const { name } = slotDef(slot);
  const buy = cost === null ? null : buyButton(ctx, 'Raise', `Raise ${name}`, cost, () => {
    raise(ctx, slot); ctx.guard();
  }, `level-${slot}`, secondary ? 'pw-side' : 'pw-main');
  return h('section', 'pm-slot-info', h('div', '', h('strong', '', `${name} · Level ${level}`), h('span', '', gain)), buy,
    next ? h('p', 'pm-dim', `Level ${next.level} · ${next.text}`) : null);
}

function recipe(ctx: Ctx, key: ItemKey | null, plan = key && mergeView(ctx.meta, key)) {
  if (!key || !plan) return null;
  if (!plan.canMerge) return h('p', 'pm-dim', `Merge · ${plan.inputs.length} of ${MERGE} at tier ${tierName(tierOf(key))}`);
  const { build } = ctx.meta.save, made = pieceView(plan.output, ctx.meta.info);
  const preview = h('div', 'pm-recipe', ...plan.inputs.map(input => itemArt(input, build)), pic(ICONS.right), itemArt(plan.output, build));
  preview.setAttribute('role', 'img');
  preview.setAttribute('aria-label', `${plan.inputs.map(k => pieceView(k, ctx.meta.info).name).join(', ')} make ${made.tierName} ${made.name}`);
  const go = keyed(button(`pw-plate ${made.slot === 'gun' ? 'pw-side' : 'pw-main'}`, () => merge(ctx, key), 'Merge'), 'merge');
  return h('div', 'pm-combine', h('strong', '', `Makes ${made.name}${OWN_SLOTS.includes(made.slot) ? '' : ' · ' + setDef(made.set).name}`), preview, go);
}

function itemSheet(ctx: Ctx, slot: ItemSlot, key: ItemKey | null): Sheet {
  const { meta } = ctx, def = slotDef(slot), { build } = meta.save, v = key && pieceView(key, meta.info);
  const part = slot === 'gun';
  return {
    id: `item-${slot}`,
    title: part ? 'Weapon part' : v ? v.name : def.name,
    head: () => ({
      art: key ? itemArt(key, build) : pic(ICONS.skip),
      line: h('p', '', v ? `${part ? v.name : OWN_SLOTS.includes(slot) ? def.name : setDef(v.set).name} · ${v.tierName} · ${v.bonus}` : def.text),
    }),
    draw() {
      const { item, better } = meta.info.slots[slot], target = key ?? better;
      const upgrade = !part || (meta.save.way && target && (!item || tierOf(target) > tierOf(item)));
      const wear = upgrade && target && target !== item ? keyed(button('pw-plate pw-side pm-wear', () => {
        if (ctx.act({ kind: 'wear', slot, item: target }, 'unlock', true)) { ctx.sheet(null); ctx.guard(); }
      }, key ? 'Wear' : `Wear ${itemDef(target).name}`), 'wear') : null;
      const plan = key && mergeView(meta, key);
      return [
        part ? h('p', '', 'Merge three parts of the same tier. All weapons share the new tier.') : v ? perks(v) : null,
        levelPanel(ctx, slot, part || !!plan?.canMerge),
        wear, recipe(ctx, key, plan),
      ];
    },
  };
}

/** Looking never changes what Rusty holds. Only the big button can do that. */
export function weaponSheet(ctx: Ctx, preview?: GunId): Sheet {
  const { meta } = ctx, { guns } = meta.info;
  let selected = guns.find(g => g.gun === preview) ?? guns.find(g => g.held) ?? guns.find(g => g.found) ?? guns[0]!;
  for (const g of unseenGuns(meta)) ctx.act({ kind: 'seen', id: gunSeen(g.gun) }, undefined, true);
  const key = meta.save.worn.gun, tier = key ? tierOf(key) : 1;
  const hero = h('section', 'pm-gun-preview'), words = h('div'), list = h('div');
  words.setAttribute('aria-live', 'polite');
  const use = keyed(button('pw-plate pw-main pm-arm-gun', () => {
    if (!meta.save.way) { ctx.sound('tap'); ctx.chooseRoad(); return; }
    if (selected.held || !selected.found) return;
    if (ctx.act({ kind: 'arm', gun: selected.gun }, 'unlock', true)) {
      ctx.toTop(); ctx.sheet(null); ctx.guard();
    }
  }), 'arm');
  const more = keyed(button('pm-quiet', () => {
    ctx.sound('tap');
    list.hidden = !list.hidden;
    more.setAttribute('aria-expanded', String(!list.hidden));
    if (!list.hidden) {
      showPerks();
      more.scrollIntoView({ block: 'start' });
    }
    ctx.guard();
  }, 'What tiers add'), 'gun-perks');
  list.hidden = true;
  more.setAttribute('aria-expanded', 'false');
  function showPerks() {
    const [set] = gunParts(selected.gun);
    list.replaceChildren(perks(pieceView(itemKey(set, 'gun', tier), selected)));
  }
  const tiles = new Map<GunInfo, HTMLButtonElement>();
  const rows = WAY_DEFS.map(way => {
    const row = h('section', 'pm-gun-row', h('strong', '', way.name), ...guns.filter(g => g.way === way.id).map(g => {
      const tile = keyed(button(`pm-gun-tile${g.found ? '' : ' missing'}`, () => {
        if (g !== selected) {
          ctx.sound('tap'); select(g);
          hero.scrollIntoView({ block: 'nearest' });
        }
      }, gunArt(g.gun, tier), h('strong', '', g.found ? g.type : `Stage ${g.stage}`), g.held ? pic(ICONS.check) : null), `gun-${g.gun}`);
      tile.setAttribute('aria-label', `${g.name}${g.held ? ', in use' : g.found ? '' : ', stage ' + g.stage}`);
      tiles.set(g, tile);
      return tile;
    }));
    row.dataset['way'] = way.id;
    return row;
  });
  function select(g: GunInfo) {
    selected = g;
    for (const [gun, tile] of tiles) tile.setAttribute('aria-pressed', String(gun === g));
    words.replaceChildren(h('strong', '', g.type), h('h3', '', g.name), h('p', '', g.text));
    hero.dataset['way'] = g.way;
    // The words stay in place, or a screen reader misses the change.
    const portrait = living(gunOutfit(meta.save, g.gun));
    if (words.parentElement === hero) hero.firstElementChild!.replaceWith(portrait);
    else hero.replaceChildren(portrait, words);
    if (!meta.save.way) {
      use.disabled = !mustChoose(meta);
      use.textContent = use.disabled ? 'Choose after two runs' : 'Choose your path';
    } else {
      use.disabled = g.held || !g.found;
      use.textContent = g.held ? 'In use' : g.found ? 'Use this weapon' : `Beat stage ${g.stage}`;
    }
    if (!list.hidden) showPerks();
  }
  select(selected);
  return {
    id: 'weapons', title: 'Weapons',
    head: () => ({
      art: h('span'),
      line: h('p', 'pm-dim', `${guns.filter(g => g.found).length} of ${guns.length} found · ${key ? 'Shared tier ' + tierName(tier) : 'Preview weapons'}`),
    }),
    draw: () => [hero, ...rows, use, levelPanel(ctx, 'gun', true), recipe(ctx, key), more, list],
  };
}
