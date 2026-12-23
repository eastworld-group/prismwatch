import { ITEM_TIERS, SETS, SLOTS, type FormInfo, type HeroInfo, type HeroRank, type ItemKey, type ItemSlot, type Save, type SetId } from '../contracts';
import { FORMS, HERO, ITEMS, itemKey, MERGE } from '../data';
import { bySlot, type Draft } from './progression';

export const pieces = new Map(ITEMS.flatMap(item => ITEM_TIERS.map(tier =>
  [itemKey(item.set, item.slot, tier), { ...item, tier }] as const)));
export const tierOf = (key: ItemKey | null) => key ? pieces.get(key)!.tier : 0;
export const setOf = (key: ItemKey | null) => key ? pieces.get(key)!.set : null;
const groups = bySlot(slot => ITEM_TIERS.map(tier => SETS.map(set => itemKey(set, slot, tier))));
type Bag = Partial<Record<ItemKey, number>>;

const descending = [...ITEM_TIERS].reverse();
function bestTier(bag: Bag, slot: ItemSlot, set: SetId) {
  return descending.find(tier => bag[itemKey(set, slot, tier)]) ?? 0;
}

export function formInfo(s: Save): FormInfo {
  const needs = FORMS[s.form]?.needs ?? null;
  const met = bySlot(slot => needs === null || tierOf(s.worn[slot]) >= needs);
  const done = SLOTS.filter(slot => met[slot]).length;
  return { form: s.form, needs, met, done, ready: needs !== null && done === SLOTS.length };
}

export function heroInfo(s: Save, set: SetId): HeroInfo {
  const rank = s.heroes[set] ?? 0, needs = HERO.tiers.at(rank) ?? null;
  const have = bySlot(slot => bestTier(s.bag, slot, set));
  const done = SLOTS.filter(slot => needs === null || have[slot] >= needs).length;
  return { set, rank, needs, have, done, ready: needs !== null && done === SLOTS.length };
}

export function buildHero(s: Draft, set: SetId) {
  const { ready, have } = heroInfo(s, set);
  if (!ready) return false;
  const rank = HERO.tiers.filter(t => t <= Math.min(...Object.values(have))).length as HeroRank;
  if (!Object.keys(s.heroes).length) s.partner = set;
  s.heroes = { ...s.heroes, [set]: rank };
  if (s.goal === set) s.goal = SETS.find(id => !s.heroes[id]) ?? set;
  return true;
}

export const ranks = (s: Save) => Object.values(s.heroes).reduce<number>((n, rank) => n + rank, 0);

export function best(s: Save, slot: ItemSlot, gun = setOf(s.worn.gun), keepGun = false) {
  if (slot === 'gun' && !s.armed) return null;
  let choice = s.worn[slot];
  for (const keys of groups[slot]) {
    for (const key of keys) {
      if (!s.bag[key] || (keepGun && slot === 'gun' && gun && setOf(key) !== gun)) continue;
      if (tierOf(key) > tierOf(choice) || (tierOf(key) === tierOf(choice) && setOf(key) === gun)) choice = key;
    }
  }
  return choice;
}

export function wearBest(s: Draft, keepGun = false) {
  const gun = best(s, 'gun', setOf(s.worn.gun), keepGun);
  s.worn = bySlot(slot => {
    const choice = slot === 'gun' ? gun : best(s, slot, setOf(gun));
    return keepGun && tierOf(choice) === tierOf(s.worn[slot]) ? s.worn[slot] : choice;
  });
}

export function receive(s: Draft, drops: readonly ItemKey[]) {
  const bag = { ...s.bag }, worn = { ...s.worn };
  for (const key of drops) {
    bag[key] = (bag[key] ?? 0) + 1;
    const { slot } = pieces.get(key)!;
    if (!worn[slot] && (slot !== 'gun' || s.armed)) worn[slot] = key;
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

// The named item chooses the result. Even that copy can stay worn if three spares suffice.
function single(s: Draft, key: ItemKey, bag: Bag) {
  if (!canMerge(s, key)) return 0;
  const { slot, tier, set } = pieces.get(key)!, worn = s.worn[slot];
  const keys = groups[slot][tier - 1]!;
  const spare = (k: ItemKey) => (bag[k] ?? 0) - Number(k === worn);
  for (let i = 0; i < MERGE; i++) {
    const most = keys.reduce((a, b) => spare(a) >= spare(b) ? a : b);
    take(bag, !i && spare(key) ? key : spare(most) ? most : worn!);
  }
  const result = itemKey(set, slot, ITEM_TIERS.at(tier)!);
  bag[result] = (bag[result] ?? 0) + 1;
  if ((!worn || !bag[worn] || worn === key) && (slot !== 'gun' || s.armed)) s.worn = { ...s.worn, [slot]: result };
  return 1;
}

// Traverse low to high. Reserve a worn copy and the best goal copy before
// consuming spares. A newly made best is protected at its tier too.
function bulk(s: Save, bag: Bag) {
  let total = 0;
  const needs = HERO.tiers.at(s.heroes[s.goal] ?? 0) ?? 0;
  const goal = SETS.indexOf(s.goal);
  for (const slot of SLOTS) {
    const worn = s.worn[slot], same = worn ? SETS.indexOf(setOf(worn)!) : -1;
    let high = bestTier(bag, slot, s.goal);
    for (const [i, keys] of groups[slot].entries()) {
      const results = groups[slot][i + 1];
      if (!results) break;
      const reserved = keys.map((key, j) => Number(key === worn || (j === goal && high === i + 1)));
      const spare = keys.map((key, j) => (bag[key] ?? 0) - reserved[j]!);
      const count = Math.floor(spare.reduce((sum, n) => sum + n, 0) / MERGE);
      if (!count) continue;
      const most = () => {
        let index = 0;
        for (let j = 1; j < spare.length; j++) if (spare[j]! > spare[index]!) index = j;
        return index;
      };
      for (let n = 0; n < count; n++) {
        const target = high < needs && spare[goal] ? goal : spare[same] ? same : most();
        spare[target]!--;
        for (let j = 1; j < MERGE; j++) spare[most()]!--;
        const result = results[target]!;
        bag[result] = (bag[result] ?? 0) + 1;
        if (target === goal && high < i + 2) high = ITEM_TIERS[i + 1]!;
      }
      keys.forEach((key, j) => {
        const left = spare[j]! + reserved[j]!;
        if (left) bag[key] = left;
        else delete bag[key];
      });
      total += count;
    }
  }
  return total;
}

export const mergeCount = (s: Save) => bulk(s, { ...s.bag });

export function merge(s: Draft, key?: ItemKey): boolean {
  const bag = { ...s.bag };
  const count = key === undefined ? bulk(s, bag) : single(s, key, bag);
  if (!count) return false;
  s.bag = bag;
  if (key === undefined) wearBest(s, true);
  s.counts = { ...s.counts, merges: (s.counts.merges ?? 0) + count };
  return true;
}
