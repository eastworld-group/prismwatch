import { SLOTS, type GunBuild, type ItemKey, type ItemSlot, type ItemTier, type Limits, type MetaInfo, type Save, type SetId, type SpecialInfo } from '../../contracts';
import { carried, fitsWith, fitted, gunId, huntOf, ITEMS, itemKey, MERGE, nameAt, powersOf, SET_DEFS, SLOT_DEFS, SPECIAL_FROM, TIER_NAMES, WONDER_TIER } from '../../data';
import { buildDef } from '../../meta/guns';
import { mustChoose, type Known } from './logic';

export const setDef = (id: SetId) => SET_DEFS.find(s => s.id === id)!;
export const slotDef = (slot: ItemSlot) => SLOT_DEFS.find(s => s.slot === slot)!;
export const tierOf = (key: ItemKey) => Number(key.split(':')[1]) as ItemTier;
export const tierName = (tier: ItemTier) => TIER_NAMES[tier - 1]!;
/** For the corner of a tile, where a word has no room. */
export const tierBadge = (tier: ItemTier) => tier >= WONDER_TIER ? tierName(tier)[0]! : tierName(tier);
/** Legendary and Mythic: never lost without a question. */
export const isWonder = (key: ItemKey) => tierOf(key) >= WONDER_TIER;
/** A sleeping special weapon works like the first weapon it was made from: special ones begin at `SPECIAL_FROM`. */
export const sleepText = (limits: Limits, v?: { set: SetId; build: GunBuild | null }) => {
  const as = v?.build === 2 && limits.tier < SPECIAL_FROM ? `a tier ${tierName(limits.tier)} ${itemName(itemKey(gunId(v.set, 0), limits.tier))}` : `tier ${tierName(limits.tier)}`;
  return `Sleeping: works like ${as} until you win stage ${limits.next}.`;
};
const byKind = new Map(ITEMS.map(def => [def.kind as string, def]));
export const itemDef = (key: ItemKey) => byKind.get(key.split(':')[0]!)!;
/** What it is called at its own tier. */
export const itemName = (key: ItemKey) => nameAt(itemDef(key), tierOf(key));

/** What only a Legendary or Mythic weapon can do. */
export const powersAt = (key: ItemKey, tier: ItemTier = tierOf(key)) => powersOf(itemDef(key), tier);
/** The same in one line of text. */
export const powerLine = (key: ItemKey) => powersAt(key).map(p => `${p.text}.`).join(' ');

/** `gun`: the weapon in his hands. A backpack brings another gun if he holds its own already. */
export function pieceView(key: ItemKey, gun: ItemKey | null = null, limits?: Limits) {
  const def = itemDef(key), held = gun && itemDef(gun), tier = tierOf(key);
  const active = (t: ItemTier) => limits && t > limits.tier ? limits.tier : t;
  const works = active(tier);
  const { set, slot, focus, perks, build } = def.slot === 'pack' && held ? fitted(def, carried({ set: held.set, build: held.build!, tier: active(tierOf(gun!)) }, def.set)[0]) : def;
  return {
    set, slot, name: nameAt(def, tier), tier, works, tierName: tierName(tier), bonus: slotDef(slot).tierText[works - 1]!,
    type: build === null ? slotDef(slot).name : setDef(set).builds[build].name,
    word: focus.word.toUpperCase(), text: focus.text[works - 1]!, focus, build,
    next: focus.text.at(works) ? `At ${TIER_NAMES.at(works)}: ${focus.text.at(works)}` : null,
    perks: perks.map(p => ({ text: p.text, letter: tierName(p.tier), open: p.tier <= works })),
  };
}

export function tierText(v: ReturnType<typeof pieceView>, tier: ItemTier) {
  return v.build === null ? v.focus.text[tier - 1]! : buildDef(gunId(v.set, v.build === 2 && tier < SPECIAL_FROM ? 0 : v.build)).steps[tier - 1]!.text;
}

export function fitHint({ gun }: MetaInfo, key: ItemKey) {
  return gun && fitsWith(gun).includes(itemDef(key).kind) ? `Fits ${buildDef(gun).name}` : null;
}

/** Selling the last copy at this tier can also cost a special recipe. */
export function saleView(info: MetaInfo, key: ItemKey, count: number) {
  const row = info.bag.find(b => b.item === key);
  if (!row || count < 1 || count > row.spare) return null;
  const def = itemDef(key), gone = count === row.count;
  const last = gone && def.slot === 'gun' && !info.bag.some(b => b.item !== key && itemDef(b.item) === def);
  const tier = tierOf(key);
  const pair = gone && def.build !== null && def.build !== 2 && tier >= SPECIAL_FROM &&
    info.bag.some(b => b.item === itemKey(gunId(def.set, def.build === 0 ? 1 : 0), tier));
  const have = row.merges ? info.mergeOf(key)?.have ?? 0 : 0;
  const breaks = pair || (have >= MERGE && (gone || Math.floor((have - count) / MERGE) < Math.floor(have / MERGE)));
  const warning = [isWonder(key) ? `This is a ${tierName(tier)} item.` : '', last ? `This is your last ${itemName(key)}.` : '', breaks ? 'You’ll lose a ready merge.' : ''].filter(Boolean).join(' ');
  return { coins: row.price * count, warning };
}

/** A worn copy is on Rusty. Only its spares go in the grid. */
export const bagRows = (info: MetaInfo) => info.bag.filter(b => b.spare > 0).sort((a, b) =>
  tierOf(b.item) - tierOf(a.item) || SLOTS.indexOf(itemDef(a.item).slot) - SLOTS.indexOf(itemDef(b.item).slot));

/** Sets with at least one bonus, the fullest first. */
export function setBonuses(info: MetaInfo) {
  return info.sets.flatMap(({ set, pieces }) => {
    const { name, bonuses } = setDef(set);
    return bonuses.some(b => b.pieces <= pieces) ? [{ set, name, pieces, label: `${name} ×${pieces}`, bonuses: bonuses.filter(b => b.pieces !== 6 || pieces === 6).map(b => ({ ...b, on: b.pieces <= pieces })) }] : [];
  }).sort((a, b) => b.pieces - a.pieces);
}

export function levelView(info: MetaInfo, slot: ItemSlot) {
  const { name, stat, marks } = slotDef(slot), { now, after, level, cost } = info.slots[slot];
  return {
    slot, cost, title: `${name} to level ${level + 1}`, gain: `${stat} ${now}${cost === null ? '' : ` to ${after}`}`,
    next: marks.find(m => m.level > level),
  };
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
  if (mustChoose(known)) return { kind: 'first-gun', title: 'Choose your first weapon' } as const;
  if (info.merges) return { kind: 'merge-all', title: `Merge all · ${info.merges}` } as const;
  const better = SLOTS.filter(s => info.slots[s].better).length;
  if (better) return { kind: 'wear-best', title: `Wear ${better} better item${better === 1 ? '' : 's'}` } as const;
  const special = info.specials.find(s => s.wanted);
  if (special) return { kind: 'special', gun: special.gun, title: `Make ${setDef(special.set).builds[2].gun}` } as const;
  // If it costs him the last copy of another weapon, it waits until there is nothing else to do.
  const gun = save.worn.gun, plan = gun && mergeView(known, gun);
  const upgrade = gun && plan?.canMerge ? { kind: 'upgrade', item: gun, title: `Upgrade ${itemName(gun)} to ${tierName(tierOf(plan.output))}` } as const : null;
  if (upgrade && !plan?.warning) return upgrade;

  let soon: ItemSlot | null = null, least = Infinity;
  for (const slot of [...SLOTS].sort((a, b) => (info.slots[a].cost ?? Infinity) - (info.slots[b].cost ?? Infinity))) {
    const { cost } = info.slots[slot];
    if (cost === null) continue;
    if (cost > save.coins) { soon = slot; least = cost; break; }
    const after = info.powerAfter({ kind: 'level-slot', slot });
    if (after !== null && after > info.power) return { kind: 'level-slot', ...levelView(info, slot) } as const;
  }
  if (upgrade) return upgrade;
  if (soon) return { kind: 'wait', title: levelView(info, soon).title, text: `${least - save.coins} more coins` } as const;
  return { kind: 'wait', title: info.next.text, text: `${info.next.have} of ${info.next.need}` } as const;
}

/** The selected kind survives. Only warn when the other two really take the
 * worn copy or the last weapon of its kind, counting copies across tiers. */
export function mergeView({ info, save }: Known, key: ItemKey) {
  const plan = info.mergeOf(key);
  if (!plan) return null;
  const { uses, have, result, opensAt } = plan, canMerge = have >= MERGE && opensAt === null;
  const lost = [...new Set(uses)].filter(k => k !== key && save.bag[k] === uses.filter(u => u === k).length);
  const worn = lost.some(k => save.worn[itemDef(k).slot] === k);
  const last = lost.some(k => itemDef(k).slot === 'gun' && !info.bag.some(b => b.item !== k && itemDef(b.item) === itemDef(k)));
  const warning = !canMerge ? null : worn && last ? 'Uses your equipped weapon and last copy'
    : worn ? 'Uses an item Rusty wears' : last ? 'Uses your last copy of a weapon' : null;
  return { inputs: [key, ...uses], output: result, have, opensAt, canMerge, warning };
}

/** Best owned tiers describe the collection. Only the matching tier in
 * ready can be spent, even when one parent also has a stronger copy. */
export function specialRecipe({ set, have, ready }: SpecialInfo) {
  const parents = ([0, 1] as const).map(i => gunId(set, i));
  return {
    labels: parents.map((_, i) => `${setDef(set).builds[i]!.name} ${have[i] ? tierName(have[i]) : '–'}`),
    needs: `Both at tier ${tierName(SPECIAL_FROM)} or better`,
    inputs: ready ? parents.map(gun => itemKey(gun, ready)) : [],
    output: ready ? itemKey(gunId(set, 2), ready) : null,
  };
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
    if (slot === 'gun' && !save.worn.gun) return false;
    const { item: worn, better } = info.slots[slot];
    return info.bag.some(b => b.item === item && b.spare > 0) &&
      (item === better || !worn || (slot === 'gun' && tierOf(item) > tierOf(worn)));
  });
}
