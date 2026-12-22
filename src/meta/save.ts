import { DEFAULT_SETTINGS, SAVE_VERSION, type OrderState, type Save, type Settings, type WeaponId } from '../contracts';
import { SPEEDS } from '../contracts/ids';
import { ECONOMY, MODULES, ORDERS, ROBOTS, ROBOT_MAX, ROBOT_UNLOCK, STAGES, TREE, WEAPONS, WEAPON_MAX, WEAPON_UNLOCK } from '../data';

export interface Box { getItem(key: string): string | null; setItem(key: string, value: string): void }

const KEYS = ['prismwatch.save.a', 'prismwatch.save.b'] as const;
const weaponIds = WEAPONS.map((w) => w.id), robotIds = ROBOTS.map((r) => r.id);

export function newSave(): Save {
  const starters = weaponIds.filter((id) => WEAPON_UNLOCK[id] === 0);
  return {
    version: SAVE_VERSION, revision: 0, scrap: 0, runs: 0, stagesWon: [], bestWave: {}, bestEndless: 0,
    robot: 'rook', robots: Object.fromEntries(robotIds.filter((id) => ROBOT_UNLOCK[id] === 0).map((id) => [id, 1])),
    weapons: Object.fromEntries(starters.map((id) => [id, { level: 1, traits: [] }])), loadout: starters,
    tree: [], modules: [], equipped: [], moduleOffer: null, mastery: {}, orders: [], ordersDone: 0, achievements: [], counts: {},
    losses: 0, ascension: 0, ascensionBest: 0, seen: [], settings: DEFAULT_SETTINGS,
  };
}

type Loose = Record<string, unknown>;
const object = (v: unknown): Loose => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Loose) : {});
const whole = (v: unknown, lo: number, hi: number, or: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : or);
const share = (v: unknown, or: number, lo = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(lo, v)) : or);
const bool = (v: unknown, or: boolean) => (typeof v === 'boolean' ? v : or);
const known = <T extends string>(v: unknown, ids: readonly T[]): T[] => (Array.isArray(v) ? [...new Set(v)].filter((x): x is T => ids.includes(x as T)) : []);
const numbers = (v: unknown): Record<string, number> => Object.fromEntries(Object.entries(object(v)).filter((e): e is [string, number] => typeof e[1] === 'number' && Number.isFinite(e[1]) && e[1] >= 0));
const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 500) : []);
const BIG = 1e9;

export function cleanSettings(v: unknown): Settings {
  const s = object(v), d = DEFAULT_SETTINGS;
  return {
    speed: SPEEDS.find((x) => x === s['speed']) ?? d.speed, autoFocus: bool(s['autoFocus'], d.autoFocus),
    sound: share(s['sound'], d.sound), music: share(s['music'], d.music), vibration: bool(s['vibration'], d.vibration),
    shake: bool(s['shake'], d.shake), flashes: bool(s['flashes'], d.flashes), effects: share(s['effects'], d.effects, 0.3),
    textSize: s['textSize'] === 'large' ? 'large' : 'normal', leftHanded: bool(s['leftHanded'], d.leftHanded),
  };
}

/** Turns anything into a save the game can trust, or null when it is not a save at all. Unknown ids are dropped, never fatal. */
export function clean(value: unknown): Save | null {
  const v = object(value), fresh = newSave();
  // Later versions: move old saves forward here, one step at a time.
  if (v['version'] !== SAVE_VERSION) return null;
  // Without these it is not a save, and reading it as an empty one would wipe real progress.
  for (const key of ['revision', 'scrap', 'runs']) if (typeof v[key] !== 'number') return null;
  if (!Array.isArray(v['stagesWon']) || !Object.keys(object(v['robots'])).length || !Object.keys(object(v['weapons'])).length) return null;
  const robots = { ...fresh.robots }, weapons = { ...fresh.weapons } as Record<string, { level: number; traits: (0 | 1)[] }>;
  for (const [id, level] of Object.entries(object(v['robots']))) if (robotIds.includes(id as never)) robots[id as 'rook'] = whole(level, 1, ROBOT_MAX, 1);
  for (const [id, w] of Object.entries(object(v['weapons']))) if (weaponIds.includes(id as never)) {
    const traits = object(w)['traits'];
    weapons[id] = { level: whole(object(w)['level'], 1, WEAPON_MAX, 1), traits: Array.isArray(traits) ? traits.slice(0, 4).map((t) => (t === 1 ? 1 : 0)) : [] };
  }
  const stagesWon = [...new Set(v['stagesWon'] as unknown[])].filter((s): s is number => STAGES.some((d) => d.id === s)).sort((a, b) => a - b);
  // A won stage always gives its robot and weapon, even if the save lost them. They are only handed out on the first win.
  for (const id of robotIds) if (stagesWon.includes(ROBOT_UNLOCK[id])) robots[id] ??= 1;
  for (const id of weaponIds) if (stagesWon.includes(WEAPON_UNLOCK[id])) weapons[id] ??= { level: 1, traits: [] };
  const loadout = known<WeaponId>(v['loadout'], weaponIds).filter((id) => weapons[id]).slice(0, ECONOMY.slots);
  // Always as many weapons as fit, in two colours or more. Otherwise the player could never change it again.
  const owned = weaponIds.filter((id) => weapons[id]), colourOf = (id: WeaponId) => WEAPONS.find((w) => w.id === id)!.colour, size = Math.min(ECONOMY.slots, owned.length);
  for (const id of owned) if (loadout.length < size && !loadout.includes(id)) loadout.push(id);
  if (new Set(loadout.map(colourOf)).size < 2) loadout[size - 1] = owned.find((id) => colourOf(id) !== colourOf(loadout[0]!))!;
  const modules = known(v['modules'], MODULES.map((m) => m.id)), offer = known(v['moduleOffer'], MODULES.map((m) => m.id)).filter((id) => !modules.includes(id));
  // A node without the one before it is dropped, so the tree is always reachable.
  const nodes = new Set(known(v['tree'], TREE.map((n) => n.id)));
  const tree = TREE.filter((n) => { const ok = nodes.has(n.id) && (n.step === 1 || nodes.has(`${n.branch}-${n.step - 1}`)); if (!ok) nodes.delete(n.id); return ok; }).map((n) => n.id);
  const orders = (Array.isArray(v['orders']) ? v['orders'] : []).map(object).filter((o) => ORDERS.some((d) => d.id === o['id'])).slice(0, 3)
    .map((o): OrderState => ({ id: o['id'] as string, progress: whole(o['progress'], 0, BIG, 0) }));
  const robot = robotIds.find((id) => id === v['robot'] && robots[id]) ?? 'rook';
  const ascensionBest = whole(v['ascensionBest'], 0, 10, 0);
  return {
    version: SAVE_VERSION, revision: whole(v['revision'], 0, 1e12, 0), scrap: whole(v['scrap'], 0, BIG, 0), runs: whole(v['runs'], 0, BIG, 0),
    stagesWon, bestWave: numbers(v['bestWave']), bestEndless: whole(v['bestEndless'], 0, BIG, 0),
    robot, robots, weapons, loadout, tree, modules,
    equipped: known(v['equipped'], modules).slice(0, 3), moduleOffer: offer.length ? offer.slice(0, 3) : null,
    mastery: numbers(v['mastery']), orders, ordersDone: whole(v['ordersDone'], 0, BIG, 0), achievements: strings(v['achievements']), counts: numbers(v['counts']),
    losses: whole(v['losses'], 0, 1000, 0), ascensionBest, ascension: whole(v['ascension'], 0, Math.min(10, ascensionBest + 1), 0), seen: strings(v['seen']), settings: cleanSettings(v['settings']),
  };
}

const sum = (text: string) => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
export const pack = (save: Save): string => { const body = JSON.stringify(save); return `${sum(body)}.${body}`; };
export function unpack(text: string | null): Save | null {
  if (!text) return null;
  const dot = text.indexOf('.'), body = text.slice(dot + 1);
  if (dot < 1 || sum(body) !== text.slice(0, dot)) return null;
  try { return clean(JSON.parse(body)); } catch { return null; }
}

/** The save as text a person can copy. */
export const toText = (save: Save): string => btoa(String.fromCharCode(...new TextEncoder().encode(pack(save))));
export function fromText(text: string): Save | null {
  try { return unpack(new TextDecoder().decode(Uint8Array.from(atob(text.trim()), (c) => c.charCodeAt(0)))); } catch { return null; }
}

/** `readable` is false when storage refused to answer. That is not the same as empty: there may be a save we cannot see. */
export function readSave(box: Box): { readonly save: Save | null; readonly readable: boolean } {
  let best: Save | null = null, readable = true;
  for (const key of KEYS) {
    let found: Save | null = null;
    try { found = unpack(box.getItem(key)); } catch { readable = false; }
    if (found && (!best || found.revision > best.revision)) best = found;
  }
  return { save: best, readable };
}
export const loadSave = (box: Box): Save => readSave(box).save ?? newSave();
/** Two copies take turns, so a write that fails half way never costs more than one change. */
export function storeSave(box: Box, save: Save): boolean {
  try { box.setItem(KEYS[save.revision % 2]!, pack(save)); return true; } catch { return false; }
}
