import { ITEM_TIERS, SETS, SLOTS, type Form, type GunId, type HeroInfo, type HeroRank, type ItemKey, type ItemKind, type ItemSlot, type ItemTier, type MergeInfo, type Save, type SetId } from '../contracts';
import { gunId, HERO, ITEMS, itemKey, MERGE, SPECIAL_FROM, tiersOf } from '../data';
import { gunTier } from './guns';
import { bySlot, hasFeature, type Draft } from './progression';

export const pieces = new Map(ITEMS.flatMap(item => tiersOf(item).map(tier =>
  [itemKey(item.kind, tier), { ...item, tier }] as const)));
export const tierOf = (key: ItemKey | null) => key ? pieces.get(key)!.tier : 0;
export const setOf = (key: ItemKey | null) => key ? pieces.get(key)!.set : null;
export const kindOf = (key: ItemKey) => pieces.get(key)!.kind;
/** Every key of a place, by tier. */
const groups = bySlot(slot => ITEM_TIERS.map(tier => ITEMS.filter(item => item.slot === slot && tiersOf(item).includes(tier)).map(item => itemKey(item.kind, tier))));
type Bag = Partial<Record<ItemKey, number>>;

const descending = [...ITEM_TIERS].reverse();
const ARMOUR_SLOTS = SLOTS.filter(slot => slot !== 'gun' && slot !== 'pack');
const ANY: readonly ItemSlot[] = ['gun', 'pack'];
function bestTier(bag: Bag, slot: ItemSlot, set: SetId) {
  return descending.find(tier => groups[slot][tier - 1]!.some(key => bag[key] && (ANY.includes(slot) || setOf(key) === set))) ?? 0;
}

/** The helper to collect next: the first that is not built. */
export const nextHero = (s: Pick<Save, 'heroes'>): SetId => SETS.find(set => !s.heroes[set]) ?? SETS[0];

export function heroInfo(s: Save, set: SetId): HeroInfo {
  const rank = s.heroes[set] ?? 0, needs = HERO.tiers.at(rank) ?? null;
  const have = bySlot(slot => bestTier(s.bag, slot, set));
  const done = SLOTS.filter(slot => needs === null || have[slot] >= needs).length;
  return { set, rank, needs, have, done, ready: hasFeature(s, 'heroes') && needs !== null && done === SLOTS.length };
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

/** The highest tier. Between equals the worn one stays, so a set bonus is never lost by surprise. A weapon is a choice: only a better one of the same kind takes its place. */
export function best(s: Save, slot: ItemSlot) {
  const worn = s.worn[slot];
  if (slot === 'gun') {
    if (!worn) return null;
    const kind = kindOf(worn), tier = gunTier(s, kind as GunId);
    return tier > tierOf(worn) ? itemKey(kind, tier as ItemTier) : worn;
  }
  // A piece that holds up a set bonus gives way only to one that is two tiers better.
  const bound = slot !== 'pack' && worn && [2, 4].includes(ARMOUR_SLOTS.filter(other => setOf(s.worn[other]) === setOf(worn)).length);
  let choice = worn;
  for (const keys of groups[slot]) for (const key of keys) {
    if (!s.bag[key] || (bound && setOf(key) !== setOf(worn) && tierOf(key) < tierOf(worn) + 2)) continue;
    if (tierOf(key) > tierOf(choice) || (tierOf(key) === tierOf(choice) && choice !== worn && setOf(key) === s.goal)) choice = key;
  }
  return choice;
}

/** Rusty grows with the best weapon he has ever held. */
function grow(s: Draft) {
  s.form = Math.max(s.form, tierOf(s.worn.gun)) as Form;
}
export function put(s: Draft, slot: ItemSlot, item: ItemKey | null) {
  s.worn = { ...s.worn, [slot]: item };
  if (slot === 'gun') grow(s);
}
export function wearBest(s: Draft) {
  for (const slot of SLOTS) s.worn = { ...s.worn, [slot]: best(s, slot) };
  grow(s);
}

/** Every weapon he gets counts as found for good, even if it is merged at once. */
function found(s: Draft, keys: readonly ItemKey[]) {
  const fresh = keys.filter(key => pieces.get(key)!.slot === 'gun').map(key => kindOf(key) as GunId).filter(gun => !s.guns.includes(gun));
  if (fresh.length) s.guns = [...s.guns, ...new Set(fresh)];
}

export function receive(s: Draft, drops: readonly ItemKey[]) {
  const bag = { ...s.bag };
  for (const key of drops) bag[key] = (bag[key] ?? 0) + 1;
  s.bag = bag;
  found(s, drops);
  // An empty place puts on what comes. His first weapon he chooses himself.
  for (const key of drops) {
    const { slot } = pieces.get(key)!;
    if (!s.worn[slot] && slot !== 'gun') put(s, slot, key);
  }
}

function take(bag: Bag, key: ItemKey, n = 1) {
  const left = bag[key]! - n;
  if (left) bag[key] = left; else delete bag[key];
}
const give = (bag: Bag, key: ItemKey, n = 1) => { bag[key] = (bag[key] ?? 0) + n; };
const higher = (key: ItemKey) => itemKey(kindOf(key), (tierOf(key) + 1) as ItemTier);

/** Both weapons of a set lie ready to become a special one that is better than what he has of it. */
const paired = (bag: Bag, set: SetId, tier: ItemTier) => tier >= SPECIAL_FROM && gunTier({ bag }, gunId(set, 2)) < tier
  && ([0, 1] as const).every(build => bag[itemKey(gunId(set, build), tier)]);

/** The armour of helpers he could build right now. */
function promised(s: Save): ReadonlySet<ItemKey> {
  return new Set(SETS.filter(set => heroInfo(s, set).ready).flatMap(set => ARMOUR_SLOTS.map(slot => itemKey(`${set}-${slot}` as ItemKind, bestTier(s.bag, slot, set) as ItemTier))));
}

/**
 * How many of this item are free to be used up. Never the worn one or one that a helper needs, and never a weapon he may still want:
 * half of a special weapon that is ready, the best special one of its kind, or the best copy of one that is nearly as good as his own or belongs to the same set.
 */
function spare(bag: Bag, on: Save['worn'], key: ItemKey, keep?: ReadonlySet<ItemKey>) {
  const { slot, set, kind, tier, build } = pieces.get(key)!, count = bag[key] ?? 0;
  const wanted = slot === 'gun' && ((build !== 2 && paired(bag, set, tier))
    || ((build === 2 || set === setOf(on.gun) || tier >= tierOf(on.gun) - 1) && gunTier({ bag }, kind as GunId) === tier));
  return Math.max(0, count - Number(wanted || on[slot] === key || !!keep?.has(key)));
}

/** This item goes up. The two others: more of the same, then what is spare, then what there is most of, the worn one last. */
export function mergeOf(s: Save, item: ItemKey): MergeInfo | null {
  const piece = pieces.get(item);
  if (!piece || !s.bag[item] || piece.tier === ITEM_TIERS.length) return null;
  const { slot, tier } = piece, keep = promised(s), bag = { ...s.bag }, keys = groups[slot][tier - 1]!, uses: ItemKey[] = [];
  const have = keys.reduce((sum, key) => sum + (bag[key] ?? 0), 0);
  take(bag, item);
  while (uses.length < MERGE - 1) {
    const left = keys.filter(key => bag[key]);
    if (!left.length) break;
    const cost = (key: ItemKey) => key === s.worn[slot] && bag[key] === 1 && key !== item ? 3 : key === item ? 0 : spare(bag, s.worn, key, keep) ? 1 : 2;
    const next = left.reduce((a, b) => cost(b) < cost(a) || (cost(b) === cost(a) && bag[b]! > bag[a]!) ? b : a);
    take(bag, next);
    uses.push(next);
  }
  return { item, result: higher(item), uses, have };
}

function count(s: Draft, n: number) {
  s.counts = { ...s.counts, merges: (s.counts.merges ?? 0) + n };
}

export function mergeOne(s: Draft, item: ItemKey): boolean {
  const plan = mergeOf(s, item);
  if (!plan || plan.uses.length < MERGE - 1) return false;
  const bag = { ...s.bag }, { slot } = pieces.get(item)!, worn = s.worn[slot];
  for (const key of [item, ...plan.uses]) take(bag, key);
  give(bag, plan.result);
  s.bag = bag;
  // What he wore went up or was used up. Without anything there he puts the new one on, but never a weapon before his first.
  if (worn ? worn === item || !bag[worn] : slot !== 'gun') put(s, slot, plan.result);
  count(s, 1);
  return true;
}

/** Low to high, so that one press goes as far as the pieces allow. What he wears goes up first, then the other weapon of its set. */
function bulk(s: Save, bag: Bag, on: Record<ItemSlot, ItemKey | null>) {
  let total = 0;
  const keep = promised(s);
  for (const slot of SLOTS) for (const keys of groups[slot].slice(0, -1)) for (;;) {
    const half = (key: ItemKey) => slot === 'gun' && pieces.get(key)!.build !== 2 && paired(bag, setOf(key)!, tierOf(key) as ItemTier);
    // Half of a special weapon that is ready does not go up alone.
    const worn = on[slot], here = keys.filter(key => (bag[key] ?? 0) > Number(half(key)));
    if (!here.length) break;
    const most = (list: readonly ItemKey[]) => list.reduce<ItemKey | null>((a, b) => !a || bag[b]! > bag[a]! ? b : a, null);
    // After his own weapon comes the other one of its set: the two make the special weapon.
    const twin = slot === 'gun' && worn ? here.find(key => setOf(key) === setOf(worn) && kindOf(key) !== kindOf(worn) && pieces.get(key)!.build !== 2) : undefined;
    const target = worn && here.includes(worn) ? worn
      : slot === 'gun' ? twin ?? most(here) : here.find(key => setOf(key) === s.goal && bag[key]! > 1) ?? most(here)!;
    // The one that goes up is not used up, so it may be the only copy.
    const free = (key: ItemKey) => key === target ? bag[key]! - 1 - Number(half(key)) : spare(bag, on, key, keep);
    const uses: ItemKey[] = [], left = new Map(here.map(key => [key, free(key)]));
    while (uses.length < MERGE - 1) {
      const next = [...left].filter(([, n]) => n > 0).sort((a, b) => Number(b[0] === target) - Number(a[0] === target) || b[1] - a[1])[0];
      if (!next) break;
      left.set(next[0], next[1] - 1);
      uses.push(next[0]);
    }
    if (uses.length < MERGE - 1) break;
    for (const key of [target!, ...uses]) take(bag, key);
    give(bag, higher(target!));
    if (worn === target) on[slot] = higher(target!);
    total++;
  }
  return total;
}

export const mergeCount = (s: Save) => bulk(s, { ...s.bag }, { ...s.worn });

export function mergeAll(s: Draft): boolean {
  const bag = { ...s.bag }, on = { ...s.worn }, n = bulk(s, bag, on);
  if (!n) return false;
  s.bag = bag;
  s.worn = on;
  wearBest(s);
  count(s, n);
  return true;
}

/** Two weapons of a set become its special one. */
export function fuse(s: Draft, set: SetId, tier: ItemTier): boolean {
  if (!SETS.includes(set) || !(tier >= SPECIAL_FROM && ITEM_TIERS.includes(tier))) return false;
  const parents = [gunId(set, 0), gunId(set, 1)].map(gun => itemKey(gun as ItemKind, tier)), result = itemKey(gunId(set, 2), tier);
  if (!parents.every(key => s.bag[key])) return false;
  const bag = { ...s.bag };
  for (const key of parents) take(bag, key);
  give(bag, result);
  s.bag = bag;
  found(s, [result]);
  const { gun } = s.worn;
  if (!gun || !bag[gun] || tierOf(gun) <= tier) put(s, 'gun', result); else grow(s);
  count(s, 1);
  return true;
}
