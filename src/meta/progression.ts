import type { Feature, MetaInfo, PartSlot, PathDef, Save, WeaponId, WeaponSlot } from '../contracts';
import {
  ECONOMY, FEATURE_UNLOCK, PART_MAX, PARTS, PATH_AT, PATH_MAX, PATHS, ROBOTS, RUSTY_MAX, RUSTY_ROAD,
  TRAITS, WEAPON_MAX, partCost, pathCost, rustyCost, weaponCost,
} from '../data';

export type Draft = { -readonly [K in keyof Save]: Save[K] };
export const pathById = new Map(PATHS.map(p => [p.id, p]));
export const currentPath = (s: Save) => PATHS.find(p => p.robots.includes(s.robot));
export const byPart = <T>(get: (slot: PartSlot) => T) =>
  Object.fromEntries(PARTS.map(({ slot }) => [slot, get(slot)])) as Record<PartSlot, T>;

export function hasFeature(s: Save, feature: Feature): boolean {
  const rule = FEATURE_UNLOCK[feature];
  return s.runs >= (rule.runs ?? 0) && s.rusty >= (rule.rusty ?? 0)
    && (!rule.stage || s.stagesWon.includes(rule.stage)) && (!rule.path || Object.keys(s.paths).length > 0);
}

export function robots(s: Save): MetaInfo['robots'] {
  return ROBOTS.map(({ id, path }) => {
    if (!path) return { id, owned: true, how: '' };
    const def = pathById.get(path)!, second = def.robots[1] === id;
    const owned = (s.paths[path] ?? 0) >= (second ? PATH_AT.robot : 1);
    const how = second ? `Raise ${def.name} to level ${PATH_AT.robot}` : `Open the ${def.name} path`;
    return { id, owned, how: owned ? '' : how };
  });
}

export function robotInfo(s: Save): MetaInfo['robot'] {
  const path = currentPath(s), level = path ? s.paths[path.id]! : s.rusty;
  const road = path?.road ?? RUSTY_ROAD, max = path ? PATH_MAX : RUSTY_MAX;
  const cost = level >= max ? null : (path ? pathCost : rustyCost)(level + 1);
  return { level, max, cost, road, next: road.find(step => step.level > level) ?? null };
}

export function pathInfo(s: Save, { id }: PathDef) {
  const level = s.paths[id] ?? 0, open = level > 0, cost = Object.keys(s.paths).length ? ECONOMY.openPath : 0;
  const blocked = open ? 'Already open' : !hasFeature(s, 'path') ? `Raise Rusty to level ${RUSTY_MAX}`
    : cost > s.coins ? `Need ${cost - s.coins} more coins` : null;
  return { id, level, open, cost, blocked };
}

export function partPrice(s: Save, slot: PartSlot) {
  const part = s.parts[slot];
  return part && part.level < PART_MAX ? partCost(part.level + 1) : null;
}

export function unlocked(s: Save, weapon: WeaponId) {
  return PATHS.some(p => p.weapons.some((id, i) => id === weapon && (s.paths[p.id] ?? 0) >= PATH_AT.weapons[i]!));
}

export function weaponPrice(s: Save, weapon: WeaponId) {
  const w = s.weapons[weapon];
  return w && w.level < WEAPON_MAX && unlocked(s, weapon) ? weaponCost(w.level + 1) : null;
}

export function weaponState(id: WeaponId, level: number, choices: readonly unknown[] = []) {
  const traits = TRAITS[id].filter(t => t.level <= level).map((_, i): 0 | 1 => choices[i] === 1 ? 1 : 0);
  return { level, traits };
}

export const sideCount = (s: Save, path: PathDef) => PATH_AT.sides.filter(at => (s.paths[path.id] ?? 0) >= at).length;
export function sideChoices(s: Save, path = currentPath(s)): WeaponId[] {
  return path ? PATHS.filter(p => p.id !== path.id).flatMap(p => p.weapons.filter(id => unlocked(s, id))) : [];
}

export function slots(s: Save): WeaponSlot[] {
  const path = currentPath(s);
  if (!path) return [{ kind: 'main', weapon: 'popgun', opensAt: null }];
  const level = s.paths[path.id]!, sides = s.sides[path.id] ?? [];
  const result: WeaponSlot[] = path.weapons.map((id, i) => {
    const at = PATH_AT.weapons[i]!;
    return { kind: i ? 'path' : 'main', weapon: level >= at ? id : null, opensAt: level >= at ? null : at };
  });
  PATH_AT.sides.forEach((at, i) => result.push({
    kind: 'side', weapon: level >= at ? sides[i] ?? null : null, opensAt: level >= at ? null : at,
  }));
  return result;
}

/** A path can lose access to a weapon without losing the levels already bought for it. */
export function rebuild(s: Draft, before?: Save) {
  const weapons = { ...s.weapons }, fitted = { ...s.sides };
  for (const path of PATHS) {
    if (!s.paths[path.id]) continue;
    for (const id of path.weapons) if (unlocked(s, id)) weapons[id] ??= weaponState(id, 1);
    const choices = sideChoices(s, path), count = sideCount(s, path);
    const saved = s.sides[path.id];
    const kept = [...new Set(saved)].filter(id => choices.includes(id)).slice(0, count);
    // Preserve deliberate empty slots across reloads. Fill when a slot or a choice first opens.
    if (!saved || (before && (count > sideCount(before, path) || choices.length > sideChoices(before, path).length))) {
      for (const id of choices) if (kept.length < count && !kept.includes(id)) kept.push(id);
    }
    if (count) fitted[path.id] = kept;
    else delete fitted[path.id];
  }
  s.weapons = weapons;
  s.sides = fitted;
  if (!robots(s).some(r => r.id === s.robot && r.owned)) {
    const path = currentPath(s);
    s.robot = path && s.paths[path.id] ? path.robots[0] : 'rusty';
  }
}

const HOUR = 60 * 60 * 1000;
export function patrol(s: Save, now: number) {
  const { perHour, perStage, hours } = ECONOMY.patrol;
  const rate = hasFeature(s, 'patrol') ? perHour + perStage * s.stagesWon.length : 0;
  const elapsed = rate && s.patrolSince && now > s.patrolSince ? (now - s.patrolSince) / HOUR : 0;
  return { coins: Math.floor(Math.min(hours, elapsed) * rate), full: elapsed >= hours, perHour: rate };
}
