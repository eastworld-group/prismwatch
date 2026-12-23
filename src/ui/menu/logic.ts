import type { CrateId, Feature, GearDef, GearKey, GearTier, HurtBy, Meta, MetaAction, PartDef, PartSlot, PathDef, PathId, RoadStep, RobotDef, RobotId, RunResult, Save, StageDef, StageId, TurretDef, TurretId, WeaponId } from '../../contracts';
import * as data from '../../data';

/** Reads the save and the rules for the screens. No page here, so it can be tested on its own. Prices and limits come from `meta.info`. */

export type Tab = 'paths' | 'parts' | 'weapons' | 'wall' | 'home' | 'crates' | 'goals';
export type Known = Pick<Meta, 'save' | 'info'>;
/** Three buttons at the bottom, never more. Pages of one group share a switch at the top. */
export type Group = 'upgrades' | 'home' | 'rewards';
export const GROUPS: Readonly<Record<Group, readonly Tab[]>> = { upgrades: ['paths', 'parts', 'weapons', 'wall'], home: ['home'], rewards: ['crates', 'goals'] };
export const groupOf = (tab: Tab): Group => (Object.keys(GROUPS) as Group[]).find((g) => GROUPS[g].includes(tab))!;
export const TABS: readonly Tab[] = Object.values(GROUPS).flat();

/** Which features live on which tab. A tab shows once one of them is open. */
const TAB_FEATURES: Readonly<Record<Tab, readonly Feature[]>> = {
  paths: ['path'], parts: [], weapons: ['weapons'], wall: ['turrets'], home: ['endless', 'colour', 'ascension'], crates: ['crates'], goals: ['orders', 'patrol'],
};
/** The upgrade tree and the parts are there from the first day, so everybody sees how far it goes. */
export const openTabs = ({ info }: Known): Tab[] => TABS.filter((t) => t === 'home' || t === 'paths' || t === 'parts' || TAB_FEATURES[t].some((f) => info.features[f]));

export const seenId = (feature: Feature) => `feature-${feature}`;
/** The first open feature of a tab that was never explained. */
export function unexplained({ save, info }: Known, tab: Tab): { feature: Feature; title: string; text: string } | null {
  const feature = TAB_FEATURES[tab].find((f) => info.features[f] && !save.seen.includes(seenId(f)));
  return feature ? { feature, ...data.FEATURE_UNLOCK[feature] } : null;
}

/** The starter is done growing and waits for a path. */
export const mustChoose = ({ save, info }: Known): boolean => info.features.path && Object.keys(save.paths).length === 0;
/** The first chapter is won and the player has no colour yet. */
export const wantsColour = ({ save, info }: Known): boolean => info.features.colour && !save.colour;
export const canChoose = (known: Known): boolean => mustChoose(known) && known.info.paths.some((p) => p.cost <= known.save.coins);
export const cratesOwned = (save: Save): number => Object.values(save.crates).reduce((sum, n) => sum + n, 0);

/** How many things on a tab wait for the player right now. */
export function badge(known: Known, tab: Tab, now: number): number {
  const { save, info } = known;
  switch (tab) {
    case 'home': return 0;
    case 'parts': return info.affordable.parts.length;
    case 'wall': return info.affordable.turrets.length;
    case 'paths': return info.affordable.robot || canChoose(known) ? 1 : 0;
    case 'weapons': return info.features.weapons ? info.affordable.weapons.length : 0;
    case 'crates': return info.features.crates ? cratesOwned(save) : 0;
    case 'goals': return info.features.patrol && info.patrol(now).full ? 1 : 0;
  }
}

/** Whether a page gets its dot: for something new, or a reward to take. What can be bought is offered at home, so it needs none. */
export const calls = (known: Known, tab: Tab, now: number): boolean => unexplained(known, tab) !== null || (groupOf(tab) === 'rewards' && badge(known, tab, now) > 0);
export const waits = (known: Known, group: Group, now: number): boolean =>
  openTabs(known).some((t) => GROUPS[group].includes(t) && calls(known, t, now));
/** The page a button at the bottom opens: something new first, then a reward to take, then the page seen last. */
export function landing(known: Known, group: Group, last: Tab | undefined, now: number): Tab {
  const tabs = openTabs(known).filter((t) => GROUPS[group].includes(t));
  return tabs.find((t) => unexplained(known, t)) ?? (group === 'rewards' ? tabs.find((t) => badge(known, t, now) > 0) : undefined) ?? tabs.find((t) => t === last) ?? tabs[0]!;
}

// ---------- Robots and paths ----------

export const robotDef = (id: RobotId): RobotDef => data.ROBOTS.find((r) => r.id === id)!;
export const pathDef = (id: PathId): PathDef => data.PATHS.find((p) => p.id === id)!;

export interface RoadLevel { readonly level: number; readonly state: 'done' | 'next' | 'later'; readonly steps: readonly RoadStep[] }
/** Every purchase on a road, in order. A path starts after the last one of Rusty. A path that is not owned has level 0. */
export const roadLevels = (path: PathId | null, level: number): RoadLevel[] =>
  Array.from({ length: path ? data.PATH_MAX - data.RUSTY_MAX : data.RUSTY_MAX }, (_, i) => i + (path ? data.PATH_AT.evolve : 1)).map((l) => ({
    level: l, state: l <= level ? 'done' : l === level + 1 || (level === 0 && l === data.PATH_AT.evolve) ? 'next' : 'later', steps: (path ? pathDef(path).road : data.RUSTY_ROAD).filter((s) => s.level === l),
  }));
/** The weapon a step on a path hands out. The data lists both in the same order. */
export function stepWeapon(path: PathId | null, step: RoadStep, branch: 0 | 1 = 0): WeaponId | null {
  if (step.kind !== 'weapon') return null;
  return path ? weaponsOf(path, branch)[data.PATH_AT.weapons.findIndex((l) => l === step.level)] ?? null : 'popgun';
}
export const weaponsOf = (path: PathId, branch: 0 | 1): WeaponId[] => { const [main, second, last] = pathDef(path).weapons; return [main, second, last[branch]]; };
/** What was chosen at the first fork. Before it, the path is always its first robot. */
export const branchOf = (save: Save, path: PathId): 0 | 1 => save.forks[path]?.[0] ?? 0;
export const robotAt = (path: PathId | null, level: number, branch: 0 | 1): RobotId => (path ? pathDef(path).robots[level >= data.PATH_AT.forks[0] ? branch : 0] : 'rusty');

// ---------- Gear ----------

export const turretDef = (id: TurretId): TurretDef => data.TURRETS.find((t) => t.id === id)!;
/** Weapon and wall gun upgrades use marks. */
export const mark = (n: number) => `Mk ${n}`;
export const partDef = (slot: PartSlot): PartDef => data.PARTS.find((p) => p.slot === slot)!;
export function partProgress(part: PartDef, level: number) {
  const owned = part.marks.filter(m => m.level <= level), next = part.marks[owned.length];
  const start = owned.at(-1)?.level ?? 0;
  return { owned, next, progress: next ? (level - start) / (next.level - start) : 1, ready: next?.level === level + 1 };
}
export const tierOf = (key: GearKey): GearTier => Number(key.split(':')[1]) as GearTier;
export const familyOf = (key: GearKey): GearDef => data.GEAR.find((g) => g.id === key.split(':')[0])!;
export const tierName = (tier: GearTier): string => data.TIER_NAMES[tier - 1]!;

export interface PieceView { readonly key: GearKey; readonly slot: PartSlot; readonly tier: GearTier; readonly name: string; readonly tierName: string; readonly stat: string; /** What it does to a run now, or from which tier it will. */ readonly perk: { readonly text: string; readonly from: string | null } }
export function pieceView(key: GearKey): PieceView {
  const family = familyOf(key), tier = tierOf(key), [first, second] = data.PERK_TIERS;
  return {
    key, tier, slot: family.slot, name: family.name, tierName: tierName(tier), stat: partDef(family.slot).tierText[tier - 1]!,
    perk: { text: family.perks[tier >= second ? 1 : 0].text, from: tier >= first ? null : tierName(first) },
  };
}

/** What lies around for one slot, best first. */
export function piecesOf(save: Save, slot: PartSlot): { key: GearKey; count: number }[] {
  return (Object.entries(save.gear) as [GearKey, number][]).filter(([key, count]) => count > 0 && familyOf(key).slot === slot)
    .map(([key, count]) => ({ key, count })).sort((a, b) => tierOf(b.key) - tierOf(a.key) || (a.key < b.key ? -1 : 1));
}
/** Pieces that can merge with this one, itself included. */
export const alike = (save: Save, key: GearKey): number => piecesOf(save, familyOf(key).slot).filter((p) => tierOf(p.key) === tierOf(key)).reduce((sum, p) => sum + p.count, 0);
export const mergedKey = (key: GearKey): GearKey => `${familyOf(key).id}:${(tierOf(key) + 1) as GearTier}`;

/** Where the pieces of a crate went. `before` is what was worn when it was still shut. */
export function whereTo(pieces: readonly GearKey[], before: Save['parts'], after: Save): string[] {
  const told = new Set<PartSlot>();
  return pieces.map((key) => {
    const { slot } = familyOf(key);
    if (after.parts[slot].gear === key && before[slot].gear !== key && !told.has(slot)) { told.add(slot); return 'Worn now'; }
    return alike(after, key) >= data.MERGE && tierOf(key) < data.TIER_NAMES.length ? 'Can merge' : 'In the bag';
  });
}

/** Every crate that is owned, the plain ones first, so the best comes last. */
export const crateQueue = (save: Save): CrateId[] => (Object.keys(data.CRATES) as CrateId[]).flatMap((id) => Array<CrateId>(save.crates[id]).fill(id));

// ---------- What to buy ----------

export interface Buy { readonly action: MetaAction; readonly title: string; readonly gain: string; readonly cost: number; readonly power: number }
/** The upgrade that gives the most Power for its price, among those that can be paid now. */
export function bestBuy({ save, info }: Known): Buy | null {
  const all: (Omit<Buy, 'power' | 'cost'> & { cost: number | null })[] = [
    { action: { kind: 'level-robot' }, title: info.robot.next?.title ?? '', gain: ROBOT_GAIN, cost: info.robot.cost },
    ...data.PARTS.map((p) => {
      const { level, now, after, cost } = info.parts[p.slot];
      const ability = p.marks.find(m => m.level === level + 1);
      return { action: { kind: 'level-part', slot: p.slot } as const, title: `${p.name} Lv ${level + 1}`, gain: ability?.text ?? `${p.stat} ${now} to ${after}`, cost };
    }),
    ...info.affordable.weapons.map((id) => ({ action: { kind: 'level-weapon', weapon: id } as const, title: `${weaponDef(id).name} ${mark((save.weapons[id]?.level ?? 1) + 1)}`, gain: WEAPON_GAIN, cost: info.weaponCost(id) })),
    ...info.turrets.filter((t) => info.affordable.turrets.includes(t.id)).map((t) => ({ action: t.level ? { kind: 'level-turret', turret: t.id } as const : { kind: 'buy-turret', turret: t.id } as const, title: t.level ? `${turretDef(t.id).name} ${mark(t.level + 1)}` : turretDef(t.id).name, gain: t.level ? `${t.after} strength` : turretDef(t.id).text, cost: t.cost })),
  ];
  let best: Buy | null = null;
  for (const b of all) {
    const after = b.cost === null || b.cost > save.coins ? null : info.powerAfter(b.action);
    if (after === null) continue;
    const buy: Buy = { ...b, cost: b.cost!, power: after - info.power };
    if (!best || buy.power / buy.cost > best.power / best.cost) best = buy;
  }
  return best;
}

const percent = (n: number) => `${Math.round(n * 100)}%`;
export const ROBOT_GAIN = `+${percent(data.ECONOMY.robot.damage)} damage, +${data.ECONOMY.robot.baseHp} city health`;
/** The extra damage of a weapon at a level. */
export const weaponAt = (level: number) => `+${percent(data.ECONOMY.weaponPower * (level - 1))} damage`;
export const WEAPON_GAIN = `+${percent(data.ECONOMY.weaponPower)} damage`;

// ---------- Stages ----------

export const WAVES = data.TUNING.waves;
const stageDef = (id: StageId): StageDef | undefined => data.STAGES.find((s) => s.id === id);
export const stageName = (id: StageId): string => stageDef(id)?.name ?? `Stage ${id}`;
export const stageLook = (id: StageId): StageDef['look'] => stageDef(id)?.look ?? 'night';
function finalBoss(id: StageId) {
  const boss = [...(stageDef(id)?.waves ?? [])].reverse().find((w) => w.boss)?.boss;
  return data.BOSSES.find((b) => b.id === boss);
}

export function stageBoss(id: StageId): string | null {
  return finalBoss(id)?.name ?? null;
}

// Describe what the robot does without asking the player to time an attack.
const traitText: Partial<Record<keyof typeof data.BOSS_TRAITS, string>> = {
  plates: 'Grows new armour',
  shell: 'Takes less damage while closed',
  countdown: 'Enough damage stops the countdown',
};

export function stageBossTraits(id: StageId) {
  return (finalBoss(id)?.traits ?? []).map(({ kind }) => {
    const { name, text } = data.BOSS_TRAITS[kind];
    return { name, text: traitText[kind] ?? text };
  });
}
export const stageTwists = (id: StageId) => (stageDef(id)?.twists ?? []).map((t) => data.TWISTS.find((d) => d.id === t)!);
export const stageTrophy = (id: StageId): string => stageDef(id)!.trophy.text;
export const chapterOf = (id: StageId): number => data.CHAPTERS.findIndex((c) => id <= c.last);
/** The stage to play next: the newest one not won yet, or the last. */
export const frontier = ({ info }: Known): StageId => (info.stages.find((s) => s.open && !s.won) ?? info.stages.filter((s) => s.open).at(-1))?.id ?? 1;

/** The headline of a finished run. A loss says how far it got, never that it was bad. */
export function runTitle({ won, wavesCleared, config }: Pick<RunResult, 'won' | 'wavesCleared'> & { readonly config: Pick<RunResult['config'], 'endless'> }): string {
  return won ? 'City saved' : `Wave ${config.endless ? wavesCleared + 1 : Math.min(WAVES, wavesCleared + 1)}`;
}

// ---------- Weapons ----------

export const weaponDef = (id: WeaponId) => data.WEAPONS.find((w) => w.id === id)!;
export function traitRows(save: Save, weapon: WeaponId) {
  const level = save.weapons[weapon]?.level ?? 0, picked = save.weapons[weapon]?.traits ?? [];
  return data.TRAITS[weapon].map((t, index) => ({ index, level: t.level, options: t.options, open: level >= t.level, chosen: level >= t.level ? picked[index] ?? 0 : null }));
}
/** The next trait level above this one, or null. */
export const nextTrait = (weapon: WeaponId, level: number): number | null => data.TRAITS[weapon].find((t) => t.level > level)?.level ?? null;

/** What took the most health from the city, and the families that answer it. Nothing when it was hardly hurt. */
export function beatenBy({ hurtBy = {} }: Pick<RunResult, 'hurtBy'>) {
  const all = Object.entries(hurtBy) as [HurtBy, number][], total = all.reduce((sum, [, n]) => sum + n, 0);
  if (!total) return null;
  // A boss that lands is a boss like any other attack of it.
  const sums = new Map<string, number>();
  for (const [by, n] of all) { const key = by in data.ANSWERS ? by : 'boss'; sums.set(key, (sums.get(key) ?? 0) + n); }
  const [key, most] = [...sums].reduce((a, b) => b[1] > a[1] ? b : a);
  const foe = data.ENEMIES.find((e) => e.id === key);
  const name = foe ? `${foe.name}s` : { bolt: 'Bomber shots', bomb: 'Bombs', boss: 'Boss attacks' }[key]!;
  return { name, percent: Math.round(100 * most / total), helps: data.ANSWERS[key as keyof typeof data.ANSWERS] };
}
