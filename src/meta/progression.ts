import type { Feature, MetaInfo, PartSlot, PathDef, Save, WeaponId, WeaponSlot } from '../contracts';
import {
  ECONOMY, FEATURE_UNLOCK, PART_MAX, PARTS, PATH_AT, PATH_MAX, PATHS, RUSTY_MAX, RUSTY_ROAD,
  TRAITS, WEAPON_MAX, levelCost, partCost, weaponCost,
} from '../data';

export type Draft = { -readonly [K in keyof Save]: Save[K] };
export const pathById = new Map(PATHS.map(p => [p.id, p]));
export const currentPath = (s: Save) => PATHS.find(p => p.id === s.path);
export const pathCount = (s: Save) => Object.keys(s.paths).length;
export const byPart = <T>(get: (slot: PartSlot) => T) =>
  Object.fromEntries(PARTS.map(({ slot }) => [slot, get(slot)])) as Record<PartSlot, T>;

export function hasFeature(s: Save, feature: Feature): boolean {
  const rule = FEATURE_UNLOCK[feature];
  if (feature === 'ascension' && s.ascensionBest) return true;
  return s.runs >= (rule.runs ?? 0) && s.rusty >= (rule.rusty ?? 0)
    && (!rule.stage || s.stagesWon.includes(rule.stage)) && (!rule.path || pathCount(s) > 0);
}

/** Everything a path can hand out. The last place has two, and switching the robot switches it. */
export const weaponsOf = ({ weapons: [main, second, last] }: PathDef): WeaponId[] => [main, second, ...last];
export const branchOf = (s: Save, path: PathDef): 0 | 1 => (s.paths[path.id] ?? 0) >= PATH_AT.forks[0] ? s.forks[path.id]?.[0] ?? 0 : 0;
export const robotOf = (s: Save, path: PathDef) => path.robots[branchOf(s, path)];
/** The robot of a path, and from the first fork on also what it can become. */
export const robotCount = (s: Save) => 1 + PATHS.reduce((n, p) => n + (s.paths[p.id] ? s.paths[p.id]! >= PATH_AT.forks[0] ? 2 : 1 : 0), 0);

/** A path learns from the others: up to the level of the best one, its levels cost less. */
export function levelPrice(s: Save, path: PathDef | undefined, to: number) {
  const best = Math.max(0, ...PATHS.filter(p => p !== path).map(p => s.paths[p.id] ?? 0));
  return Math.round(levelCost(to) * (path && to <= best ? ECONOMY.catchUp : 1));
}

export function robotInfo(s: Save): MetaInfo['robot'] {
  const path = currentPath(s), level = path ? s.paths[path.id]! : s.rusty;
  const road = path?.road ?? RUSTY_ROAD, max = path ? PATH_MAX : RUSTY_MAX;
  return {
    id: path ? robotOf(s, path) : 'rusty', path: path?.id ?? null, level, max, road,
    cost: level >= max ? null : levelPrice(s, path, level + 1), next: road.find(step => step.level > level) ?? null,
  };
}

export function pathInfo(s: Save, path: PathDef) {
  const { id } = path, robot = robotOf(s, path);
  const level = s.paths[id] ?? 0, open = level > 0, cost = pathCount(s) ? ECONOMY.openPath : ECONOMY.firstPath;
  const blocked = open ? 'Already yours' : !hasFeature(s, 'path') ? `Raise Rusty to level ${RUSTY_MAX}`
    : cost > s.coins ? `Need ${cost - s.coins} more coins` : null;
  return { id, robot, level, open, cost, blocked };
}

export function partPrice(s: Save, slot: PartSlot) {
  const part = s.parts[slot];
  return part && part.level < PART_MAX ? partCost(part.level + 1) : null;
}

function available(s: Save, path: PathDef) {
  const level = s.paths[path.id] ?? 0;
  return weaponsOf(path).filter((_, i) => level >= PATH_AT.weapons[Math.min(i, 2)]!);
}

export function unlocked(s: Save, weapon: WeaponId) {
  return PATHS.some(p => available(s, p).includes(weapon));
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
  if (!path) return [];
  const [main, second, last] = path.weapons;
  // The third weapon can be carried from another path until this one brings its own.
  const own: WeaponId[] = [main, second];
  if (s.paths[path.id]! >= PATH_AT.weapons[2]) own.push(last[branchOf(s, path)]);
  return [...new Set(PATHS.filter(p => p.id !== path.id).flatMap(p => available(s, p)))].filter(id => !own.includes(id));
}

export function slots(s: Save): WeaponSlot[] {
  const path = currentPath(s);
  if (!path) return [{ kind: 'main', weapon: 'popgun', opensAt: null }];
  const level = s.paths[path.id]!, sides = s.sides[path.id] ?? [];
  const [main, second, last] = path.weapons;
  const result: WeaponSlot[] = [main, second, last[branchOf(s, path)]].map((id, i) => {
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
    for (const id of weaponsOf(path)) if (unlocked(s, id)) weapons[id] ??= weaponState(id, 1);
    const choices = sideChoices(s, path), count = sideCount(s, path);
    const saved = s.sides[path.id];
    const kept = [...new Set(saved)].filter(id => choices.includes(id)).slice(0, count);
    // Preserve deliberate empty slots across reloads. Fill when a slot or a choice first opens.
    if (!saved || (before && (kept.length < saved.length || count > sideCount(before, path) || choices.length > sideChoices(before, path).length))) {
      for (const id of choices) if (kept.length < count && !kept.includes(id)) kept.push(id);
    }
    if (count) fitted[path.id] = kept;
    else delete fitted[path.id];
  }
  s.weapons = weapons;
  s.sides = fitted;
  if (!s.path || !s.paths[s.path]) s.path = PATHS.find(p => s.paths[p.id])?.id ?? null;
}

const HOUR = 60 * 60 * 1000;
export function patrol(s: Save, now: number) {
  const { perHour, perStage, hours } = ECONOMY.patrol;
  const rate = hasFeature(s, 'patrol') ? perHour + perStage * s.stagesWon.length : 0;
  const elapsed = rate && s.patrolSince && now > s.patrolSince ? (now - s.patrolSince) / HOUR : 0;
  return { coins: Math.floor(Math.min(hours, elapsed) * rate), full: elapsed >= hours, perHour: rate };
}
