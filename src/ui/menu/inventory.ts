import { ITEM_TIERS, SLOTS, type ItemKey, type ItemSlot, type ItemTier, type MetaInfo, type SetId } from '../../contracts';
import { huntOf, ITEMS, itemKey, MERGE, SET_DEFS, SLOT_DEFS, TIER_NAMES } from '../../data';
import { mustChoose, type Known } from './logic';

export const setDef = (id: SetId) => SET_DEFS.find(s => s.id === id)!;
export const slotDef = (slot: ItemSlot) => SLOT_DEFS.find(s => s.slot === slot)!;
export const tierOf = (key: ItemKey) => Number(key.split(':')[1]) as ItemTier;
export const tierName = (tier: ItemTier) => TIER_NAMES[tier - 1]!;
export const itemDef = (key: ItemKey) => {
  const [set, slot] = key.split(/[-:]/);
  return ITEMS.find(i => i.set === set && i.slot === slot)!;
};

export function pieceView(key: ItemKey) {
  const { set, slot, name, perks } = itemDef(key), tier = tierOf(key);
  return {
    set, slot, name, tier, tierName: tierName(tier), bonus: slotDef(slot).tierText[tier - 1]!,
    perks: perks.map(p => ({ text: p.text, letter: tierName(p.tier), open: p.tier <= tier })),
  };
}

/** A worn copy is on Rusty. Only its spares go in the grid. */
export const bagRows = (info: MetaInfo) => info.bag.filter(b => b.spare > 0).sort((a, b) =>
  tierOf(b.item) - tierOf(a.item) || SLOTS.indexOf(itemDef(a.item).slot) - SLOTS.indexOf(itemDef(b.item).slot));

export function setBonuses(info: MetaInfo): string[] {
  return info.sets.flatMap(({ set, pieces }) => {
    const def = setDef(set), active = def.bonuses.filter(b => b.pieces <= pieces);
    return active.length ? [`${def.name} ${pieces} of ${SLOTS.length} · ${active.map(b => b.text).join(' · ')}`] : [];
  });
}

export function levelView(info: MetaInfo, slot: ItemSlot) {
  const { name, stat, marks } = slotDef(slot), { now, after, level, cost } = info.slots[slot];
  return {
    slot, cost, title: `${name} to level ${level + 1}`, gain: `${stat} ${now}${cost === null ? '' : ` to ${after}`}`,
    next: marks.find(m => m.level > level),
  };
}

export function suggestion(known: Known) {
  const { info, save } = known;
  if (mustChoose(known)) return { kind: 'choose', title: 'Choose a weapon' } as const;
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

/** The set can change, but all three inputs must fit the same place and tier.
 * Meta chooses donors. Preview spares in bag order before counting a worn copy. */
export function mergeView(info: MetaInfo, key: ItemKey) {
  const { slot } = itemDef(key), tier = tierOf(key), next = ITEM_TIERS.at(tier);
  if (!next) return null;
  const alike = info.bag.filter(b => tierOf(b.item) === tier && itemDef(b.item).slot === slot);
  const choices = alike.filter(b => b.merges).map(b => b.item);
  const keep = choices.includes(key) ? key : choices[0];
  const inputs: ItemKey[] = [];
  for (const b of alike) {
    for (let n = 0; n < b.spare && inputs.length < MERGE; n++) inputs.push(b.item);
  }
  const worn = alike.find(b => b.worn);
  if (inputs.length < MERGE && worn) inputs.push(worn.item);
  if (keep && !inputs.includes(keep) && alike.some(b => b.item === keep && b.spare > 0)) {
    inputs[MERGE - 1] = keep;
  }
  return { inputs, choices, keep, output: itemKey(itemDef(keep ?? key).set, slot, next) };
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
    if (slot === 'gun' && !save.armed) return false;
    const { item: worn, better } = info.slots[slot];
    return info.bag.some(b => b.item === item && b.spare > 0) &&
      (item === better || !worn || tierOf(item) > tierOf(worn));
  });
}
