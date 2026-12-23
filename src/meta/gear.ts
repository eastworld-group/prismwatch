import type { CrateId, GearDef, GearKey, GearTier, PartSlot, Save } from '../contracts';
import { CRATES, EPIC, GEAR, MERGE, PARTS, TIER_NAMES } from '../data';
import { Rng } from '../sim/rng';
import { byPart, type Draft } from './progression';
import { PROGRESSION } from './rules';

const keyOf = (family: GearDef, tier: GearTier): GearKey => `${family.id}:${tier}`;
const tiers = TIER_NAMES.map((_, i) => (i + 1) as GearTier);
export const pieces = new Map(GEAR.flatMap(family => tiers.map(tier =>
  [keyOf(family, tier), { family, tier }] as const)));
export const tierOf = (key: GearKey | null) => key ? pieces.get(key)!.tier : 0;
const groups = byPart(slot => tiers.map(tier => GEAR.filter(f => f.slot === slot).map(f => keyOf(f, tier))));
type Bag = Partial<Record<GearKey, number>>;
const count = (bag: Bag, keys: GearKey[]) => keys.reduce((n, key) => n + (bag[key] ?? 0), 0);

export function best(s: Save, slot: PartSlot) {
  let choice = s.parts[slot].gear;
  for (const keys of groups[slot]) {
    const owned = keys.find(key => s.gear[key]);
    if (owned && tierOf(owned) > tierOf(choice)) choice = owned;
  }
  return choice;
}

export function wearBest(s: Draft) {
  s.parts = byPart(slot => ({ ...s.parts[slot], gear: best(s, slot) }));
}

export function receive(s: Draft, drops: readonly GearKey[]) {
  const gear = { ...s.gear }, parts = { ...s.parts };
  for (const key of drops) {
    gear[key] = (gear[key] ?? 0) + 1;
    const { slot } = pieces.get(key)!.family;
    if (!parts[slot].gear) parts[slot] = { ...parts[slot], gear: key };
  }
  s.gear = gear;
  s.parts = parts;
}

export function canMerge(s: Save, key: GearKey): boolean {
  const piece = pieces.get(key);
  return !!piece && !!s.gear[key] && piece.tier < tiers.length
    && count(s.gear, groups[piece.family.slot][piece.tier - 1]!) >= MERGE;
}

export function mergeCount(s: Save) {
  let total = 0;
  for (const { slot } of PARTS) {
    let carry = 0;
    for (const keys of groups[slot].slice(0, -1)) {
      carry = Math.floor((carry + count(s.gear, keys)) / MERGE);
      total += carry;
    }
  }
  return total;
}

function plentiful(gear: Bag, keys: GearKey[], worn: GearKey | null) {
  let choice: GearKey | null = null, most = 0;
  for (const key of keys) {
    const spare = (gear[key] ?? 0) - Number(key === worn);
    if (spare > most) { most = spare; choice = key; }
  }
  return choice;
}

export function merge(s: Draft, named?: GearKey): boolean {
  if (named && !canMerge(s, named)) return false;
  const gear = { ...s.gear }, parts = { ...s.parts };
  const consume = (key: GearKey) => {
    if (gear[key] === 1) delete gear[key];
    else gear[key] = gear[key]! - 1;
  };
  let merges = 0;
  for (const { slot } of PARTS) {
    for (const keys of groups[slot].slice(0, -1)) {
      if (named && !keys.includes(named)) continue;
      while (count(gear, keys) >= MERGE) {
        const worn = parts[slot].gear;
        const preferred = worn && pieces.get(worn)!.family;
        const sameFamily = keys.find(key => gear[key] && pieces.get(key)!.family === preferred);
        const target = named ?? sameFamily ?? plentiful(gear, keys, null)!;
        const { family, tier } = pieces.get(target)!;
        const result = keyOf(family, tiers[tier]!);
        consume(target);
        const reserve = target === worn ? null : worn;
        for (let i = 1; i < MERGE; i++) consume(plentiful(gear, keys, reserve) ?? reserve!);
        gear[result] = (gear[result] ?? 0) + 1;
        if (!worn || worn === target || !gear[worn]) parts[slot] = { ...parts[slot], gear: result };
        merges++;
        if (named) break;
      }
    }
  }
  if (!merges) return false;
  s.parts = parts;
  s.gear = gear;
  s.counts = { ...s.counts, merges: (s.counts.merges ?? 0) + merges };
  if (!named) wearBest(s);
  return true;
}

function rollTier(rng: Rng, odds: readonly number[]): GearTier {
  let roll = rng.float() * 100;
  for (const tier of tiers) {
    roll -= odds[tier - 1]!;
    if (roll < 0) return tier;
  }
  return tiers.at(-1)!;
}

export function openCrate(save: Save, crate: CrateId) {
  const def = CRATES[crate];
  if (!Object.hasOwn(CRATES, crate) || !save.crates[crate]) return null;
  const rng = new Rng(save.opened), drops: GearKey[] = [];
  let epic = false;
  for (let i = 0; i < def.pieces; i++) {
    let tier = rollTier(rng, def.odds);
    if (def.pity && save.sinceEpic + 1 >= def.pity && !epic && i === def.pieces - 1) tier = Math.max(tier, EPIC) as GearTier;
    epic ||= tier >= EPIC;
    drops.push(keyOf(GEAR[rng.int(GEAR.length)]!, tier));
  }
  const s: Draft = {
    ...save, crates: { ...save.crates, [crate]: save.crates[crate] - 1 }, opened: save.opened + 1,
    sinceEpic: epic ? 0 : save.sinceEpic + Number(crate === 'prime'),
  };
  receive(s, drops);
  return { save: s, drops };
}

export function looseGear(seed: number, amount: number) {
  const rng = new Rng(seed);
  return Array.from({ length: amount }, () => keyOf(GEAR[rng.int(GEAR.length)]!, rng.float() < PROGRESSION.goodChance ? 2 : 1));
}
