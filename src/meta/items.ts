import { ITEM_TIERS, SETS, SLOTS, type FormInfo, type HeroInfo, type HeroRank, type ItemKey, type ItemSlot, type ItemTier, type Save, type SetId } from '../contracts';
import { FORMS, HERO, ITEMS, itemKey, MERGE, OWN_SLOTS } from '../data';
import { ownSet, sibling } from './road';
import { bySlot, hasFeature, type Draft } from './progression';

export const pieces = new Map(ITEMS.flatMap(item => ITEM_TIERS.map(tier =>
  [itemKey(item.set, item.slot, tier), { ...item, tier }] as const)));
export const tierOf = (key: ItemKey | null) => key ? pieces.get(key)!.tier : 0;
export const setOf = (key: ItemKey | null) => key ? pieces.get(key)!.set : null;
const groups = bySlot(slot => ITEM_TIERS.map(tier => SETS.map(set => itemKey(set, slot, tier))));
type Bag = Partial<Record<ItemKey, number>>;

const descending = [...ITEM_TIERS].reverse();
function bestTier(bag: Bag, slot: ItemSlot, set: SetId) {
  const sets = OWN_SLOTS.includes(slot) ? SETS : [set];
  return descending.find(tier => sets.some(id => bag[itemKey(id, slot, tier)])) ?? 0;
}

/** Weapons and backpacks take the shape of the robot that Rusty is. */
export const shaped = (key: ItemKey, own: SetId | null) => {
  const { slot, tier } = pieces.get(key)!;
  return own && OWN_SLOTS.includes(slot) ? itemKey(own, slot, tier) : key;
};

/** After every change of the road. */
export function reshape(s: Draft) {
  const own = ownSet(s), bag: Bag = {};
  for (const [key, count] of Object.entries(s.bag) as [ItemKey, number][]) {
    const to = shaped(key, own);
    bag[to] = (bag[to] ?? 0) + count;
  }
  s.bag = bag;
  s.worn = bySlot(slot => { const key = s.worn[slot]; return key && shaped(key, own); });
  if (s.partner && s.partner === own) s.partner = SETS.find(set => set !== own && s.heroes[set]) ?? null;
}

/** The robot to collect next: the other one of the path, then any that is not built. */
export function nextHero(s: Save): SetId {
  const own = ownSet(s), first = sibling(s);
  return [first, ...SETS].find(set => set !== own && !s.heroes[set]) ?? first;
}

export function formInfo(s: Save): FormInfo {
  const needs = FORMS[s.form]?.needs ?? null;
  const met = bySlot(slot => needs === null || tierOf(s.worn[slot]) >= needs);
  const done = SLOTS.filter(slot => met[slot]).length;
  return { form: s.form, needs, asks: FORMS[s.form]?.asks ?? null, met, done, ready: needs !== null && done === SLOTS.length };
}

export function heroInfo(s: Save, set: SetId): HeroInfo {
  const rank = s.heroes[set] ?? 0, needs = HERO.tiers.at(rank) ?? null;
  const have = bySlot(slot => bestTier(s.bag, slot, set));
  const done = SLOTS.filter(slot => needs === null || have[slot] >= needs).length;
  return { set, rank, needs, have, done, ready: hasFeature(s, 'heroes') && needs !== null && done === SLOTS.length && set !== ownSet(s) };
}

export function buildHero(s: Draft, set: SetId) {
  const { ready, have } = heroInfo(s, set);
  if (!ready) return false;
  const rank = HERO.tiers.filter(t => t <= Math.min(...Object.values(have))).length as HeroRank;
  if (!Object.keys(s.heroes).length) s.partner = set;
  s.heroes = { ...s.heroes, [set]: rank };
  if (s.goal === set) s.goal = nextHero(s);
  return true;
}

export const ranks = (s: Save) => Object.values(s.heroes).reduce<number>((n, rank) => n + rank, 0);

/** The highest tier. Between equals the worn one stays, so a set bonus is never lost by surprise. */
export function best(s: Save, slot: ItemSlot) {
  if (slot === 'gun' && !s.way) return null;
  let choice = s.worn[slot];
  for (const keys of groups[slot]) for (const key of keys) {
    if (!s.bag[key]) continue;
    if (tierOf(key) > tierOf(choice) || (tierOf(key) === tierOf(choice) && choice !== s.worn[slot] && setOf(key) === s.goal)) choice = key;
  }
  return choice;
}

export function wearBest(s: Draft) {
  s.worn = bySlot(slot => best(s, slot));
}

export function receive(s: Draft, drops: readonly ItemKey[]) {
  const bag = { ...s.bag }, worn = { ...s.worn };
  for (const key of drops) {
    bag[key] = (bag[key] ?? 0) + 1;
    const { slot } = pieces.get(key)!;
    if (!worn[slot] && (slot !== 'gun' || s.way)) worn[slot] = key;
  }
  s.bag = bag;
  s.worn = worn;
}

export function canMerge(s: Save, key: ItemKey) {
  const item = pieces.get(key);
  return !!item && !!s.bag[key] && item.tier < ITEM_TIERS.length &&
    groups[item.slot][item.tier - 1]!.reduce((sum, k) => sum + (s.bag[k] ?? 0), 0) >= MERGE;
}

function take(bag: Bag, key: ItemKey) {
  if (bag[key] === 1) delete bag[key];
  else bag[key] = bag[key]! - 1;
}

/** Merging makes gear of the goal. A worn piece that goes into it comes back in its own set, so a set bonus never breaks by surprise. */
export const made = (s: Save, slot: ItemSlot, tier: ItemTier, worn: ItemKey | null = null) => shaped(itemKey(setOf(worn) ?? s.goal, slot, tier), ownSet(s));

function single(s: Draft, key: ItemKey, bag: Bag) {
  if (!canMerge(s, key)) return 0;
  const { slot, tier } = pieces.get(key)!, worn = s.worn[slot], keys = groups[slot][tier - 1]!;
  const spare = (k: ItemKey) => (bag[k] ?? 0) - Number(k === worn);
  for (let i = 0; i < MERGE; i++) {
    const most = keys.reduce((a, b) => spare(a) >= spare(b) ? a : b);
    take(bag, !i && spare(key) > 0 ? key : spare(most) > 0 ? most : worn!);
  }
  const result = made(s, slot, ITEM_TIERS.at(tier)!, worn && !bag[worn] ? worn : null);
  bag[result] = (bag[result] ?? 0) + 1;
  if ((!worn || !bag[worn] || worn === key) && (slot !== 'gun' || s.way)) s.worn = { ...s.worn, [slot]: result };
  return 1;
}

// Low to high, so that one press goes as far as the pieces allow. The set with most copies goes first, so that a single piece of another set lasts longest.
function bulk(s: Save, bag: Bag, on = { ...s.worn }) {
  let total = 0;
  for (const slot of SLOTS) {
    for (const keys of groups[slot].slice(0, -1)) {
    const count = Math.floor(keys.reduce((sum, key) => sum + (bag[key] ?? 0), 0) / MERGE);
    if (!count) continue;
    const next = ITEM_TIERS.at(pieces.get(keys[0]!)!.tier)!;
    for (let n = count * MERGE; n; n--) take(bag, keys.reduce((a, b) => (bag[a] ?? 0) >= (bag[b] ?? 0) ? a : b));
    const worn = on[slot], used = !!worn && keys.includes(worn) && !bag[worn], result = made(s, slot, next, used ? worn : null), rest = made(s, slot, next);
    bag[result] = (bag[result] ?? 0) + 1;
    if (count > 1) bag[rest] = (bag[rest] ?? 0) + count - 1;
    if (used) on[slot] = result;
    total += count;
    }
  }
  return total;
}

export const mergeCount = (s: Save) => bulk(s, { ...s.bag });

export function merge(s: Draft, key?: ItemKey): boolean {
  const bag = { ...s.bag };
  const on = { ...s.worn }, count = key === undefined ? bulk(s, bag, on) : single(s, key, bag);
  if (!count) return false;
  s.bag = bag;
  if (key === undefined) {
    s.worn = on;
    wearBest(s);
  }
  s.counts = { ...s.counts, merges: (s.counts.merges ?? 0) + count };
  return true;
}
