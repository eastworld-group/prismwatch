import { ITEM_TIERS, SETS, SLOTS, type Form, type GunInfo, type ItemKey, type ItemSlot, type ItemTier, type MetaInfo, type Save, type SetId } from '../../contracts';
import { FORMS, gunParts, huntOf, ITEMS, itemKey, MERGE, OWN_SLOTS, perksOf, SET_DEFS, SLOT_DEFS, TIER_NAMES } from '../../data';
import { named } from '../../meta/road';
import { TITLES } from './road';
import { mustChoose, type Known } from './logic';

export const setDef = (id: SetId) => SET_DEFS.find(s => s.id === id)!;
export const slotDef = (slot: ItemSlot) => SLOT_DEFS.find(s => s.slot === slot)!;
export const tierOf = (key: ItemKey) => Number(key.split(':')[1]) as ItemTier;
export const tierName = (tier: ItemTier) => TIER_NAMES[tier - 1]!;
export const itemDef = (key: ItemKey) => {
  const [set, slot] = key.split(/[-:]/);
  return ITEMS.find(i => i.set === set && i.slot === slot)!;
};

/** Ordinary items use the held weapon. The rack can preview any of the twelve. */
export function pieceView(key: ItemKey, source?: MetaInfo | GunInfo) {
  const gun = source && 'guns' in source ? source.guns.find(g => g.held) : source;
  const def = itemDef(key), { set, slot } = def, tier = tierOf(key);
  const name = slot === 'gun' && gun ? gun.name : def.name;
  const perks = perksOf(def, gun ? gunParts(gun.gun)[1] : null);
  return {
    set, slot, name, tier, tierName: tierName(tier), bonus: slotDef(slot).tierText[tier - 1]!,
    perks: perks.map(p => ({ text: p.text, letter: tierName(p.tier), open: p.tier <= tier })),
  };
}

/** A worn copy is on Rusty. Only its spares go in the grid. */
export const bagRows = (info: MetaInfo) => info.bag.filter(b => b.spare > 0).sort((a, b) =>
  tierOf(b.item) - tierOf(a.item) || SLOTS.indexOf(itemDef(a.item).slot) - SLOTS.indexOf(itemDef(b.item).slot));

/** Sets with at least one bonus, the fullest first. */
export function setBonuses(info: MetaInfo) {
  return info.sets.flatMap(({ set, pieces }) => {
    const { name, bonuses } = setDef(set);
    return bonuses.some(b => b.pieces <= pieces) ? [{ set, name, pieces, label: `${name} ×${pieces}`, bonuses: bonuses.map(b => ({ ...b, on: b.pieces <= pieces })) }] : [];
  }).sort((a, b) => b.pieces - a.pieces);
}

export function levelView(info: MetaInfo, slot: ItemSlot) {
  const { name, stat, marks } = slotDef(slot), { now, after, level, cost } = info.slots[slot];
  return {
    slot, cost, title: `${name} to level ${level + 1}`, gain: `${stat} ${now}${cost === null ? '' : ` to ${after}`}`,
    next: marks.find(m => m.level > level),
  };
}

export function formView({ info, save }: Known) {
  const { form, needs, done, ready, asks } = info.form;
  const next = FORMS[form];
  const target = asks ? TITLES[asks] : next ? named(save, (form + 1) as Form) : info.road.name;
  if (!needs) return { next, target, bar: `${target} · Final form` };
  if (ready) return { next, target, bar: asks ? 'Evolve' : `Evolve into ${target}` };
  const count = `${done} of ${SLOTS.length}`, tier = tierName(needs);
  const progress = target.length > 13 ? `${count} at ${tier}` : `${count} items at tier ${tier}`;
  return { next, target, bar: `${target}: ${progress}` };
}

/** Count each place once. Drops into empty places can already be worn when the report opens. */
export function formProgress(known: Known, finds: readonly ItemKey[], before: Save['worn']) {
  const { met, needs, done, asks } = known.info.form;
  if (!needs) return null;
  const gained = new Set<ItemSlot>();
  for (const key of finds) {
    const { slot } = itemDef(key), old = before[slot];
    if (tierOf(key) >= needs && (!old || tierOf(old) < needs)) gained.add(slot);
  }
  if (!gained.size) return null;
  const extra = [...gained].filter(s => !met[s]).length;
  const target = asks ? `a ${TITLES[asks].toLowerCase()}` : formView(known).target;
  return `${done + extra} of ${SLOTS.length} for ${target}${extra ? ' if worn' : ''}`;
}

export const REAL_TIER = TIER_NAMES.indexOf('B') + 1;

/** Remember the first upgrade to each real tier in each place, even across swaps and reloads. */
export function newParts(before: Save['worn'], { worn, seen }: Save) {
  return SLOTS.flatMap(slot => {
    const item = worn[slot], old = before[slot];
    if (!old || !item || item === old) return [];
    const tier = tierOf(item), id = `part-${slot}-${tier}`;
    if (tier < REAL_TIER || tierOf(old) >= tier || seen.includes(id)) return [];
    return [{ item, slot, id }];
  });
}

export function suggestion(known: Known) {
  const { info, save } = known;
  if (info.form.ready) return { kind: 'evolve', title: formView(known).bar } as const;
  if (mustChoose(known)) return { kind: 'choose', title: 'Choose your path' } as const;
  if (info.merges) return { kind: 'merge-all', title: `Merge ${info.merges}` } as const;
  const better = SLOTS.filter(s => info.slots[s].better).length;
  if (better) return { kind: 'wear-best', title: `Wear ${better} better item${better === 1 ? '' : 's'}` } as const;

  let best: ItemSlot | null = null, value = -Infinity, soon: ItemSlot | null = null, least = Infinity;
  for (const slot of SLOTS) {
    const { cost } = info.slots[slot];
    if (cost === null) continue;
    if (cost > save.coins) {
      if (cost < least) { least = cost; soon = slot; }
      continue;
    }
    const after = info.powerAfter({ kind: 'level-slot', slot });
    if (after === null) continue;
    const gain = (after - info.power) / cost;
    if (gain > value) { best = slot; value = gain; }
  }
  if (best) return { kind: 'level-slot', ...levelView(info, best) } as const;
  if (soon) return { kind: 'wait', title: levelView(info, soon).title, text: `${least - save.coins} more coins` } as const;
  return { kind: 'wait', title: info.next.text, text: `${info.next.have} of ${info.next.need}` } as const;
}

/** Show the selected spare first, then the most plentiful spares before using a worn copy. */
export function mergeView({ info, save }: Known, key: ItemKey) {
  const { slot } = itemDef(key), tier = tierOf(key), next = ITEM_TIERS.at(tier);
  if (!next) return null;
  const alike = info.bag.filter(b => tierOf(b.item) === tier && itemDef(b.item).slot === slot)
    .map(b => ({ ...b }))
    .sort((a, b) => SETS.indexOf(itemDef(a.item).set) - SETS.indexOf(itemDef(b.item).set));
  const selected = alike.find(b => b.item === key);
  const inputs: ItemKey[] = [];
  while (inputs.length < MERGE) {
    const most = alike.reduce<typeof selected>((a, b) => !a || b.spare > a.spare ? b : a, undefined);
    const take = !inputs.length && selected?.spare ? selected : most?.spare ? most : alike.find(b => b.worn);
    if (!take) break;
    inputs.push(take.item);
    if (take.spare) take.spare--; else take.worn = false;
  }
  const set = OWN_SLOTS.includes(slot) ? info.road.set ?? save.goal : save.goal;
  return { inputs, canMerge: !!selected?.merges, output: itemKey(set, slot, next) };
}

/** Read actual changes after a merge. Intermediate items used up in a chain stay out of the reveal. */
export function bagGains(before: MetaInfo['bag'], after: MetaInfo['bag']) {
  const counts = new Map(before.map(b => [b.item, b.count]));
  return after.map(({ item, count }) => ({ item, count: count - (counts.get(item) ?? 0) }))
    .filter(b => b.count > 0).sort((a, b) => tierOf(a.item) - tierOf(b.item));
}

export const huntStage = (info: MetaInfo, set: SetId) => info.stages
  .filter(s => s.open && huntOf(s.id) === set).reduce((highest, s) => Math.max(highest, s.id), 0);

/** Wear the actual drop. A stronger item already in the bag is a separate decision. */
export function betterFind({ info, save }: Known, items: readonly ItemKey[]) {
  return [...items].sort((a, b) => tierOf(b) - tierOf(a)).find(item => {
    const { slot } = itemDef(item);
    if (slot === 'gun' && !save.way) return false;
    const { item: worn, better } = info.slots[slot];
    return info.bag.some(b => b.item === item && b.spare > 0) &&
      (item === better || !worn || tierOf(item) > tierOf(worn));
  });
}
