import { DEFAULT_SETTINGS, FEATURES, SAVE_VERSION, type Feature, type GearKey, type Meta, type MetaAction, type MetaInfo, type PartSlot, type PathId, type Save, type WeaponId, type WeaponSlot } from '../../contracts';
import { CRATES, ECONOMY, FEATURE_UNLOCK, GEAR, MERGE, MILESTONES, ORDERS, PARTS, PART_MAX, PATHS, PATH_AT, PATH_MAX, ROBOTS, RUSTY_MAX, RUSTY_ROAD, STAGES, WEAPON_MAX, ACHIEVEMENTS, partCost, pathCost, rustyCost, weaponCost } from '../../data';
import { alike, familyOf, mergedKey, pathDef, piecesOf, robotDef, tierOf } from './logic';

/** A stand-in for src/meta in the tests of the menus. It follows the contract, with rough numbers and no storage. */

type Loose = { -readonly [K in keyof Save]: Save[K] };
const SLOTS = PARTS.map((p) => p.slot);
const partsAt = <T>(make: (slot: PartSlot) => T) => Object.fromEntries(SLOTS.map((s) => [s, make(s)])) as Record<PartSlot, T>;

export const fakeSave = (more: Partial<Save> = {}): Save => ({
  version: SAVE_VERSION, revision: 1, coins: 0, runs: 0, stagesWon: [], bestWave: {}, bestEndless: 0, robot: 'rusty', rusty: 1, paths: {}, weapons: {}, sides: {},
  parts: partsAt(() => ({ level: 1, gear: null })), gear: {}, crates: { salvage: 0, prime: 0 }, opened: 0, sinceEpic: 0, milestones: [], patrolSince: 0,
  orders: [], ordersDone: 0, achievements: [], counts: {}, ascension: 0, ascensionBest: 0, seen: [], settings: DEFAULT_SETTINGS, ...more,
});

const HOUR = 3_600_000;
const pathIn = (s: Save): PathId | null => robotDef(s.robot).path;
const levelOf = (s: Save): number => { const p = pathIn(s); return p ? s.paths[p] ?? 1 : s.rusty; };
const robotCost = (s: Save): number | null => { const p = pathIn(s), l = levelOf(s); return p ? (l < PATH_MAX ? pathCost(l + 1) : null) : l < RUSTY_MAX ? rustyCost(l + 1) : null; };
const tierSum = (s: Save) => SLOTS.reduce((n, slot) => n + (s.parts[slot].gear ? tierOf(s.parts[slot].gear!) * 4 : 0), 0);
const power = (s: Save): number => 10 + tierSum(s) + SLOTS.reduce((n, slot) => n + (s.parts[slot].level - 1) * 3, 0) + (levelOf(s) - 1 + (pathIn(s) ? RUSTY_MAX : 0)) * 8
  + slotsOf(s).reduce((n, w) => n + (w.weapon ? (s.weapons[w.weapon]?.level ?? 1) * 2 : 0), 0);

function slotsOf(s: Save): WeaponSlot[] {
  const p = pathIn(s), level = levelOf(s);
  if (!p) return [{ weapon: 'popgun', kind: 'main', opensAt: null }];
  const at = (need: number) => (level >= need ? null : need);
  return [
    ...pathDef(p).weapons.map((weapon, i): WeaponSlot => ({ weapon, kind: i ? 'path' : 'main', opensAt: at(PATH_AT.weapons[i]!) })),
    ...PATH_AT.sides.map((need, i): WeaponSlot => ({ weapon: level >= need ? s.sides[p]?.[i] ?? null : null, kind: 'side', opensAt: at(need) })),
  ];
}
const featureOpen = (s: Save, f: Feature) => { const u = FEATURE_UNLOCK[f]; return s.runs >= (u.runs ?? 0) && (!u.stage || s.stagesWon.includes(u.stage)) && s.rusty >= (u.rusty ?? 0) && (!u.path || Object.keys(s.paths).length > 0); };
const total = (slot: PartSlot, level: number) => { const { step } = PARTS.find((p) => p.slot === slot)!; return `+${parseInt(step.slice(1)) * (level - 1)}${step.endsWith('%') ? '%' : ''}`; };
const best = (s: Save, slot: PartSlot): GearKey | null => piecesOf(s, slot)[0]?.key ?? null;

/** Changes `s`, or says no. */
function apply(s: Loose, a: MetaAction): boolean {
  const pay = (cost: number | null) => { if (cost === null || cost > s.coins) return false; s.coins -= cost; return true; };
  const wear = (slot: PartSlot, gear: GearKey | null) => { s.parts = { ...s.parts, [slot]: { ...s.parts[slot], gear } }; };
  switch (a.kind) {
    case 'pick-robot': s.robot = a.robot; return true;
    case 'open-path': {
      if (s.rusty < RUSTY_MAX || s.paths[a.path] || !pay(Object.keys(s.paths).length ? ECONOMY.openPath : 0)) return false;
      s.paths = { ...s.paths, [a.path]: 1 };
      s.weapons = { ...s.weapons, ...Object.fromEntries(pathDef(a.path).weapons.map((w) => [w, { level: 1, traits: [] }])) };
      s.robot = pathDef(a.path).robots[0];
      return true;
    }
    case 'level-robot': {
      if (!pay(robotCost(s))) return false;
      const p = pathIn(s);
      if (p) s.paths = { ...s.paths, [p]: s.paths[p]! + 1 }; else s.rusty++;
      return true;
    }
    case 'level-part': {
      const { level, gear } = s.parts[a.slot];
      if (level >= PART_MAX || !pay(partCost(level + 1))) return false;
      s.parts = { ...s.parts, [a.slot]: { level: level + 1, gear } };
      return true;
    }
    case 'level-weapon': {
      const w = s.weapons[a.weapon];
      if (!w || w.level >= WEAPON_MAX || !pay(weaponCost(w.level + 1))) return false;
      s.weapons = { ...s.weapons, [a.weapon]: { ...w, level: w.level + 1 } };
      return true;
    }
    case 'trait': {
      const w = s.weapons[a.weapon]!, traits = [...w.traits];
      traits[a.index] = a.option;
      s.weapons = { ...s.weapons, [a.weapon]: { ...w, traits } };
      return true;
    }
    case 'sides': s.sides = { ...s.sides, [pathIn(s)!]: a.weapons }; return true;
    case 'wear': wear(a.slot, a.gear); return true;
    case 'wear-best': for (const slot of SLOTS) wear(slot, best(s, slot)); return true;
    case 'merge': {
      if (alike(s, a.gear) < MERGE || tierOf(a.gear) === 5) return false;
      const { slot } = familyOf(a.gear), gear = { ...s.gear }, take = (k: GearKey) => { gear[k]!--; };
      take(a.gear);
      for (let i = 1; i < MERGE; i++) take(piecesOf({ ...s, gear }, slot).filter((p) => tierOf(p.key) === tierOf(a.gear)).sort((x, y) => y.count - x.count)[0]!.key);
      gear[mergedKey(a.gear)] = (gear[mergedKey(a.gear)] ?? 0) + 1;
      s.gear = gear;
      if (s.parts[slot].gear && !gear[s.parts[slot].gear!]) wear(slot, mergedKey(a.gear));
      return true;
    }
    case 'merge-all': {
      for (let more = true; more;) { more = false; for (const slot of SLOTS) for (const p of piecesOf(s, slot)) if (!more && apply(s, { kind: 'merge', gear: p.key })) more = true; }
      return apply(s, { kind: 'wear-best' });
    }
    case 'buy-crate': if (!pay(CRATES[a.crate].cost)) return false; s.crates = { ...s.crates, [a.crate]: s.crates[a.crate] + 1 }; return true;
    case 'claim-patrol': s.coins += patrol(s, a.now).coins; s.patrolSince = a.now; return true;
    case 'ascension': if (a.level < 0 || a.level > s.ascensionBest + 1) return false; s.ascension = a.level; return true;
    case 'settings': s.settings = { ...s.settings, ...a.settings }; return true;
    case 'seen': s.seen = [...s.seen, a.id]; return true;
    case 'refund':
      if ('path' in a.what) { s.paths = { ...s.paths, [a.what.path]: 1 }; return true; }
      if ('weapon' in a.what) { s.weapons = { ...s.weapons, [a.what.weapon]: { level: 1, traits: [] } }; return true; }
      s.parts = { ...s.parts, [a.what.part]: { ...s.parts[a.what.part], level: 1 } };
      return true;
    case 'reset': Object.assign(s, fakeSave()); return true;
  }
}

function patrol(s: Save, now: number) {
  const { hours, perHour, perStage } = ECONOMY.patrol, rate = perHour + perStage * s.stagesWon.length, gone = s.patrolSince ? Math.max(0, now - s.patrolSince) / HOUR : 0;
  return { coins: Math.floor(Math.min(hours, gone) * rate), full: gone >= hours, perHour: rate };
}

function infoOf(s: Save): MetaInfo {
  const p = pathIn(s), level = levelOf(s), road = p ? pathDef(p).road : RUSTY_ROAD, opened = Object.keys(s.paths).length;
  const pays = (cost: number | null) => cost !== null && cost <= s.coins, partPrice = (slot: PartSlot) => (s.parts[slot].level < PART_MAX ? partCost(s.parts[slot].level + 1) : null);
  const weaponPrice = (w: WeaponId) => { const at = s.weapons[w]?.level; return at !== undefined && at < WEAPON_MAX ? weaponCost(at + 1) : null; };
  const slots = slotsOf(s), stage = STAGES.find((d) => !s.stagesWon.includes(d.id))?.id ?? 1;
  return {
    features: Object.fromEntries(FEATURES.map((f) => [f, featureOpen(s, f)])) as Record<Feature, boolean>,
    stages: STAGES.map((d) => ({ id: d.id, open: d.id === 1 || s.stagesWon.includes(d.id - 1), won: s.stagesWon.includes(d.id), best: s.bestWave[d.id] ?? 0 })),
    power: power(s),
    powerAfter(action) { const copy: Loose = { ...s }; return apply(copy, action) ? power(copy) : null; },
    robots: ROBOTS.map((r) => {
      const at = r.path && s.paths[r.path], second = r.path !== null && pathDef(r.path).robots[1] === r.id;
      return { id: r.id, owned: r.path === null || (at !== undefined && at !== null && (!second || at >= PATH_AT.robot)), how: second ? `${pathDef(r.path!).name} level ${PATH_AT.robot}` : 'Open its path' };
    }),
    robot: { level, max: p ? PATH_MAX : RUSTY_MAX, cost: robotCost(s), road, next: road.find((r) => r.level > level) ?? null },
    paths: PATHS.map((d) => ({ id: d.id, level: s.paths[d.id] ?? 0, open: s.paths[d.id] !== undefined, cost: opened ? ECONOMY.openPath : 0, blocked: s.rusty < RUSTY_MAX ? `Raise Rusty to level ${RUSTY_MAX} first` : null })),
    parts: partsAt((slot) => {
      const { level: l, gear } = s.parts[slot], top = best(s, slot);
      return { level: l, max: PART_MAX, cost: partPrice(slot), now: total(slot, l), after: total(slot, l + 1), top: total(slot, PART_MAX), gear, better: top !== null && (!gear || tierOf(top) > tierOf(gear)) };
    }),
    outfit: { robot: s.robot, level, gear: partsAt((slot) => (s.parts[slot].gear ? tierOf(s.parts[slot].gear!) : 0)) },
    slots,
    sideChoices: PATHS.filter((d) => d.id !== p && s.paths[d.id]).flatMap((d) => d.weapons.filter((_, i) => s.paths[d.id]! >= PATH_AT.weapons[i]!)),
    weaponCost: weaponPrice,
    canMerge: (key) => tierOf(key) < 5 && alike(s, key) >= MERGE,
    merges: SLOTS.reduce((n, slot) => n + ([1, 2, 3, 4] as const).reduce((m, t) => m + Math.floor(piecesOf(s, slot).filter((g) => tierOf(g.key) === t).reduce((c, g) => c + g.count, 0) / MERGE), 0), 0),
    crateCost: { salvage: CRATES.salvage.cost, prime: CRATES.prime.cost },
    pity: (CRATES.prime.pity ?? 0) - s.sinceEpic,
    patrol: (now) => patrol(s, now),
    milestones: (id) => MILESTONES.map((m) => ({ ...m, done: s.milestones.includes(`${id}:${m.wave}`) })),
    orders: s.orders.map((o) => { const d = ORDERS.find((x) => x.id === o.id)!; return { id: d.id, text: d.text, need: d.need, coins: d.coins, progress: o.progress }; }),
    achievements: ACHIEVEMENTS.map((a) => ({ id: a.id, name: a.name, text: a.text, need: a.need, coins: a.coins, have: Math.min(a.need, s.counts[a.count] ?? 0), done: s.achievements.includes(a.id) })),
    affordable: { robot: pays(robotCost(s)), parts: SLOTS.filter((slot) => pays(partPrice(slot))), weapons: slots.flatMap((w) => (w.weapon && w.opensAt === null && pays(weaponPrice(w.weapon)) ? [w.weapon] : [])) },
    next: { text: `Hold wave 3 for a crate`, have: s.bestWave[stage] ?? 0, need: 3 },
  };
}

export function fakeMeta(more: Partial<Save> = {}): Meta {
  let save = fakeSave(more);
  const meta: Meta = {
    get save() { return save; },
    get info() { return infoOf(save); },
    saved: true,
    onChange: null,
    act(action) {
      const copy: Loose = { ...save };
      if (!apply(copy, action)) return false;
      save = copy;
      meta.onChange?.();
      return true;
    },
    openCrate(crate) {
      if (!save.crates[crate]) return null;
      const { odds, pieces } = CRATES[crate], s: Loose = { ...save, crates: { ...save.crates, [crate]: save.crates[crate] - 1 }, opened: save.opened + 1, sinceEpic: save.sinceEpic + (crate === 'prime' ? 1 : 0) };
      // Fixed, so a picture taken twice is the same.
      const keys = Array.from({ length: pieces }, (_, i): GearKey => {
        let roll = (s.opened * 37 + i * 29) % 100, tier = 0;
        while (roll >= odds[tier]!) roll -= odds[tier++]!;
        return `${GEAR[(s.opened * 7 + i * 5) % GEAR.length]!.id}:${(tier + 1) as 1}`;
      });
      for (const key of keys) {
        const { slot } = familyOf(key);
        s.gear = { ...s.gear, [key]: (s.gear[key] ?? 0) + 1 };
        if (!s.parts[slot].gear) apply(s, { kind: 'wear', slot, gear: key });
      }
      save = s;
      return keys;
    },
    runConfig: () => { throw new Error('the menus start no runs by themselves'); },
    finish: () => { throw new Error('the menus finish no runs by themselves'); },
    exportText: () => 'a saved game',
    importText: () => false,
  };
  return meta;
}
