import { DEFAULT_SETTINGS, FAMILY_IDS, SAVE_VERSION, SPEEDS, TRACKS, type Save, type Settings } from '../contracts';
import { ACHIEVEMENTS, ASCENSION, CRATES, MILESTONES, PART_MAX, PATH_AT, PATH_MAX, PATHS, RUSTY_MAX, STAGES, STAR_GOALS, WEAPON_MAX } from '../data';
import { fillOrders, orderById } from './counts';
import { pieces } from './gear';
import { byPart, hasFeature, rebuild, weaponState, weaponsOf, type Draft } from './progression';
import { cleanTurrets } from './turrets';

export function newSave(): Save {
  return {
    version: SAVE_VERSION, revision: 0, coins: 0, runs: 0, stagesWon: [], stars: {}, bestWave: {}, losses: {}, bestEndless: 0,
    path: null, rusty: 1, paths: {}, weapons: {}, sides: {}, forks: {}, turrets: {}, pads: [null, null, null, null],
    parts: byPart(() => ({ level: 1, gear: null })), gear: {}, crates: { salvage: 0, prime: 0 },
    opened: 0, sinceEpic: 0, milestones: [], patrolSince: 0, orders: [], ordersDone: 0, achievements: [],
    counts: {}, colour: null, ascension: 0, ascensionBest: 0, seen: [], settings: { ...DEFAULT_SETTINGS },
  };
}

type Fields = Record<string, unknown>;
export const record = (v: unknown): v is Fields => !!v && typeof v === 'object' && !Array.isArray(v);
const fields = (v: unknown): Fields => record(v) ? v : {};
const array = (v: unknown): unknown[] => Array.isArray(v) ? v : [];
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const whole = (v: unknown, max = 1e9, min = 0) => finite(v) ? Math.min(max, Math.max(min, Math.floor(v))) : min;
const range = (v: unknown, or: number, min = 0, max = 1) => finite(v) ? Math.min(max, Math.max(min, v)) : or;
const bool = (v: unknown, or: boolean) => typeof v === 'boolean' ? v : or;

export function cleanSettings(v: unknown): Settings {
  const s = fields(v), d = DEFAULT_SETTINGS;
  return {
    speed: SPEEDS.find(x => x === s.speed) ?? d.speed,
    sound: range(s.sound, d.sound), music: range(s.music, d.music), track: TRACKS.find(x => x === s.track) ?? d.track,
    vibration: bool(s.vibration, d.vibration), shake: bool(s.shake, d.shake), flashes: bool(s.flashes, d.flashes),
    effects: range(s.effects, d.effects, 0.3), textSize: s.textSize === 'large' ? 'large' : 'normal',
    leftHanded: bool(s.leftHanded, d.leftHanded),
  };
}

function inventory(v: Fields, s: Draft) {
  const gear: Partial<Record<keyof Save['gear'], number>> = {};
  for (const key of pieces.keys()) {
    const count = whole(fields(v.gear)[key], 100_000);
    if (count) gear[key] = count;
  }
  s.gear = gear;
  s.parts = byPart(slot => {
    const part = fields(fields(v.parts)[slot]), key = part.gear as keyof Save['gear'];
    return { level: whole(part.level, PART_MAX, 1), gear: pieces.get(key)?.family.slot === slot && gear[key] ? key : null };
  });
}

function garage(v: Fields, s: Draft) {
  s.path = PATHS.find(p => p.id === v.path)?.id ?? null;
  s.rusty = whole(v.rusty, RUSTY_MAX, 1);
  if (hasFeature(s, 'path')) {
    for (const path of PATHS) {
      const saved = fields(v.paths)[path.id];
      if (!finite(saved) || saved < 1) continue;
      const level = whole(saved, PATH_MAX, PATH_AT.evolve);
      const forks = array(fields(v.forks)[path.id]);
      if (forks.length && level >= PATH_AT.forks[0]) s.forks = { ...s.forks, [path.id]: PATH_AT.forks.map((at, i): 0 | 1 => level >= at && forks[i] === 1 ? 1 : 0) };
      s.paths = { ...s.paths, [path.id]: level };
      const sides = fields(v.sides)[path.id];
      if (Array.isArray(sides)) s.sides = { ...s.sides, [path.id]: sides };
      for (const id of weaponsOf(path)) {
        const w = fields(fields(v.weapons)[id]);
        if (finite(w.level)) s.weapons = { ...s.weapons, [id]: weaponState(id, whole(w.level, WEAPON_MAX, 1), array(w.traits)) };
      }
    }
  }
  rebuild(s);
}

const PAID_V2 = new Map<unknown, string>([['pathMax-4', 'pathMax-9'], ['pathMax-7', 'pathMax-12'], ['pathMax-10', 'pathMax-20']]);

/** Old path levels started at 1. Preserve access to weapons whose unlock moved later. */
function fromV2(v: Fields): Fields {
  const old = fields(v.paths), sides = fields(v.sides), paths: Fields = {}, moved: Fields = {}, forks: Fields = {};
  let path: Save['path'] = null;
  for (const { id, robots } of PATHS) {
    const from = id === 'blade' ? 'storm' : id;
    const level = whole(old[from], 10);
    if (!level) continue;
    // Rail Driver was Storm's starter. The other two paths already had a third gun at 6.
    const third = from === 'storm' || level >= 6;
    paths[id] = Math.max(level + PATH_AT.evolve - 1, third ? PATH_AT.weapons[2] : 0);
    moved[id] = sides[from];
    const selected = robots.find(robot => robot === v.robot);
    if (selected) path = id;
    // Bram was the original Storm pilot, even before Nix was available.
    if (selected === robots[1] || (!selected && from === 'storm')) forks[id] = [1, 0, 0];
  }
  // The three rewards for raising a path moved with the levels. A paid one stays paid.
  const achievements = array(v.achievements).map(id => PAID_V2.get(id) ?? id);
  return { ...v, version: SAVE_VERSION, paths, sides: moved, forks, path, achievements };
}

function sameShape(input: unknown, sample: unknown): boolean {
  if (Array.isArray(sample)) return Array.isArray(input);
  if (record(sample)) return record(input);
  if (sample === null) return input === null || typeof input === 'string';
  if (typeof sample === 'number') return finite(input);
  return typeof input === typeof sample;
}

/**
 * Rejects anything that is not a save, then repairs single values and rebuilds what follows from them.
 * A missing field starts at its default, so a later version can add one without losing anybody's progress.
 */
export function clean(v: unknown): Save | null {
  if (record(v) && v.version === 2) v = fromV2(v);
  if (!record(v) || v.version !== SAVE_VERSION) return null;
  const s: Draft = newSave();
  if (!Object.entries(s).every(([key, value]) => key === 'stars' || key === 'losses' || key === 'colour' || v[key] === undefined || sameShape(v[key], value))) return null;
  if (!Object.keys(s.parts).some(slot => record(fields(v.parts)[slot]))) return null;
  s.revision = whole(v.revision, 1e12);
  s.coins = whole(v.coins);
  s.runs = whole(v.runs);
  s.stagesWon = STAGES.filter(d => array(v.stagesWon).includes(d.id)).map(d => d.id);
  // Every previous win owns goal zero, even if the save predates stars.
  s.stars = Object.fromEntries(s.stagesWon.map(id => {
    const owned = array(fields(v.stars)[id]);
    return [id, STAR_GOALS.flatMap((_, i) => i === 0 || owned.includes(i) ? [i] : [])];
  }));
  s.bestWave = Object.fromEntries(STAGES.filter(d => finite(fields(v.bestWave)[d.id]))
    .map(d => [d.id, whole(fields(v.bestWave)[d.id], d.waves.length)]));
  s.losses = Object.fromEntries(STAGES.filter(d => !s.stagesWon.includes(d.id) && whole(fields(v.losses)[d.id])).map(d => [d.id, whole(fields(v.losses)[d.id])]));
  s.bestEndless = whole(v.bestEndless);
  garage(v, s);
  cleanTurrets(s, fields(v.turrets), array(v.pads));
  inventory(v, s);
  s.crates = { salvage: whole(fields(v.crates).salvage), prime: whole(fields(v.crates).prime) };
  s.opened = whole(v.opened);
  s.sinceEpic = whole(v.sinceEpic, CRATES.prime.pity! - 1);
  const paid = new Set(array(v.milestones));
  s.milestones = STAGES.flatMap(d => MILESTONES.map(m => `${d.id}:${m.wave}`)).filter(id => paid.has(id));
  s.patrolSince = hasFeature(s, 'patrol') ? whole(v.patrolSince, Number.MAX_SAFE_INTEGER) : 0;
  s.ordersDone = whole(v.ordersDone);
  s.orders = array(v.orders).flatMap(o => {
    if (!record(o) || typeof o.id !== 'string') return [];
    const def = orderById.get(o.id);
    return def ? [{ id: def.id, progress: whole(o.progress, def.need - 1) }] : [];
  });
  fillOrders(s);
  s.achievements = [...new Set(array(v.achievements))].filter((id): id is string => ACHIEVEMENTS.some(a => a.id === id));
  s.counts = Object.fromEntries(Object.entries(fields(v.counts)).filter(([, n]) => finite(n)).map(([k, n]) => [k, whole(n)]));
  s.colour = hasFeature(s, 'colour') ? FAMILY_IDS.find(f => f === v.colour) ?? null : null;
  // Set first: whoever cleared a level when the campaign was shorter keeps Ascension.
  s.ascensionBest = s.stagesWon.includes(10) ? whole(v.ascensionBest, ASCENSION.length) : 0;
  if (hasFeature(s, 'ascension')) {
    s.ascension = whole(v.ascension, Math.min(ASCENSION.length, s.ascensionBest + 1));
  }
  s.seen = [...new Set(array(v.seen))].filter((x): x is string => typeof x === 'string').slice(0, 500);
  s.settings = cleanSettings(v.settings);
  return s;
}
