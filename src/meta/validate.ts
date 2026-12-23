import { DEFAULT_SETTINGS, SAVE_VERSION, SPEEDS, TRACKS, type Save, type Settings } from '../contracts';
import { ACHIEVEMENTS, ASCENSION, CRATES, MILESTONES, PART_MAX, PATH_MAX, PATHS, ROBOTS, RUSTY_MAX, STAGES, WEAPON_MAX } from '../data';
import { fillOrders, orderById } from './counts';
import { pieces } from './gear';
import { byPart, hasFeature, rebuild, weaponState, type Draft } from './progression';

export function newSave(): Save {
  return {
    version: SAVE_VERSION, revision: 0, coins: 0, runs: 0, stagesWon: [], bestWave: {}, bestEndless: 0,
    robot: 'rusty', rusty: 1, paths: {}, weapons: {}, sides: {},
    parts: byPart(() => ({ level: 1, gear: null })), gear: {}, crates: { salvage: 0, prime: 0 },
    opened: 0, sinceEpic: 0, milestones: [], patrolSince: 0, orders: [], ordersDone: 0, achievements: [],
    counts: {}, ascension: 0, ascensionBest: 0, seen: [], settings: { ...DEFAULT_SETTINGS },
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
    speed: SPEEDS.find(x => x === s.speed) ?? d.speed, autoAim: bool(s.autoAim, d.autoAim),
    aimSpeed: range(s.aimSpeed, d.aimSpeed, 0.5, 2), sound: range(s.sound, d.sound), music: range(s.music, d.music), track: TRACKS.find(x => x === s.track) ?? d.track,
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
  s.robot = ROBOTS.find(r => r.id === v.robot)?.id ?? 'rusty';
  s.rusty = whole(v.rusty, RUSTY_MAX, 1);
  if (hasFeature(s, 'path')) {
    for (const path of PATHS) {
      const level = whole(fields(v.paths)[path.id], PATH_MAX);
      if (!level) continue;
      s.paths = { ...s.paths, [path.id]: level };
      const sides = fields(v.sides)[path.id];
      if (Array.isArray(sides)) s.sides = { ...s.sides, [path.id]: sides };
      for (const id of path.weapons) {
        const w = fields(fields(v.weapons)[id]);
        if (finite(w.level)) s.weapons = { ...s.weapons, [id]: weaponState(id, whole(w.level, WEAPON_MAX, 1), array(w.traits)) };
      }
    }
  }
  rebuild(s);
}

function sameShape(input: unknown, sample: unknown): boolean {
  if (Array.isArray(sample)) return Array.isArray(input);
  if (record(sample)) return record(input);
  if (typeof sample === 'number') return finite(input);
  return typeof input === typeof sample;
}

/**
 * Rejects anything that is not a save, then repairs single values and rebuilds what follows from them.
 * A missing field starts at its default, so a later version can add one without losing anybody's progress.
 */
export function clean(v: unknown): Save | null {
  if (!record(v) || v.version !== SAVE_VERSION) return null;
  const s: Draft = newSave();
  if (!Object.entries(s).every(([key, value]) => v[key] === undefined || sameShape(v[key], value))) return null;
  if (!Object.keys(s.parts).some(slot => record(fields(v.parts)[slot]))) return null;
  s.revision = whole(v.revision, 1e12);
  s.coins = whole(v.coins);
  s.runs = whole(v.runs);
  s.stagesWon = STAGES.filter(d => array(v.stagesWon).includes(d.id)).map(d => d.id);
  s.bestWave = Object.fromEntries(STAGES.filter(d => finite(fields(v.bestWave)[d.id]))
    .map(d => [d.id, whole(fields(v.bestWave)[d.id], d.waves.length)]));
  s.bestEndless = whole(v.bestEndless);
  garage(v, s);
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
  if (hasFeature(s, 'ascension')) {
    s.ascensionBest = whole(v.ascensionBest, ASCENSION.length);
    s.ascension = whole(v.ascension, Math.min(ASCENSION.length, s.ascensionBest + 1));
  }
  s.seen = [...new Set(array(v.seen))].filter((x): x is string => typeof x === 'string').slice(0, 500);
  s.settings = cleanSettings(v.settings);
  return s;
}
