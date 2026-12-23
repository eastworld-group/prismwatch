import { FAMILY_IDS, type MetaAction, type Save } from '../contracts';
import { ASCENSION, CRATES, PATH_AT, partCost, turretCost, weaponCost } from '../data';
import { fillOrders } from './counts';
import { merge, pieces, wearBest } from './gear';
import {
  currentPath, hasFeature, partPrice, pathById, pathInfo, patrol, rebuild, robotInfo, sideChoices,
  sideCount, unlocked, weaponPrice, weaponState, type Draft,
} from './progression';
import { cleanSettings, newSave } from './save';
import { buyTurret, levelTurret, place } from './turrets';

function spent(price: (to: number) => number, level: number) {
  let total = 0;
  for (let to = 2; to <= level; to++) total += price(to);
  return total;
}

export function apply(save: Save, action: MetaAction): Save | null {
  const s: Draft = { ...save };
  const pay = (cost: number | null) => {
    if (cost === null || cost > s.coins) return false;
    s.coins -= cost;
    return true;
  };
  switch (action.kind) {
    case 'pick-path':
      if (!s.paths[action.path]) return null;
      s.path = action.path;
      break;
    case 'open-path': {
      const path = pathById.get(action.path);
      if (!path) return null;
      const { cost, blocked } = pathInfo(s, path);
      if (blocked || !pay(cost)) return null;
      s.paths = { ...s.paths, [path.id]: PATH_AT.evolve };
      s.path = path.id;
      rebuild(s, save);
      break;
    }
    case 'level-robot': {
      const { cost, level } = robotInfo(s), path = currentPath(s);
      if (!pay(cost)) return null;
      if (path) {
        s.paths = { ...s.paths, [path.id]: level + 1 };
        rebuild(s, save);
      } else s.rusty++;
      break;
    }
    case 'fork': {
      const { path, index, option } = action, at = PATH_AT.forks[index];
      if (at === undefined || (s.paths[path] ?? 0) < at || (option !== 0 && option !== 1)) return null;
      const chosen = PATH_AT.forks.map((_, i) => s.forks[path]?.[i] ?? 0);
      chosen[index] = option;
      s.forks = { ...s.forks, [path]: chosen };
      if (index === 0) rebuild(s, save);
      break;
    }
    case 'buy-turret': if (!buyTurret(s, action.turret, pay)) return null; break;
    case 'level-turret': if (!levelTurret(s, action.turret, pay)) return null; break;
    case 'place': if (!place(s, action.pad, action.turret)) return null; break;
    case 'level-part': {
      const { slot } = action, part = s.parts[slot];
      if (!pay(partPrice(s, slot))) return null;
      s.parts = { ...s.parts, [slot]: { ...part, level: part.level + 1 } };
      break;
    }
    case 'wear': {
      const { slot, gear } = action;
      if (!s.parts[slot] || (gear !== null && (!s.gear[gear] || pieces.get(gear)?.family.slot !== slot))) return null;
      s.parts = { ...s.parts, [slot]: { ...s.parts[slot], gear } };
      break;
    }
    case 'wear-best': wearBest(s); break;
    case 'merge': if (!merge(s, action.gear)) return null; break;
    case 'merge-all': if (!merge(s)) return null; break;
    case 'buy-crate': {
      const { crate } = action;
      if (!hasFeature(s, 'crates') || !Object.hasOwn(CRATES, crate) || !pay(CRATES[crate].cost)) return null;
      s.crates = { ...s.crates, [crate]: s.crates[crate] + 1 };
      break;
    }
    case 'level-weapon': {
      const { weapon } = action, w = s.weapons[weapon];
      if (!w || !pay(weaponPrice(s, weapon))) return null;
      s.weapons = { ...s.weapons, [weapon]: weaponState(weapon, w.level + 1, w.traits) };
      break;
    }
    case 'trait': {
      const { weapon, index, option } = action, w = s.weapons[weapon];
      if (!w || !unlocked(s, weapon) || !Number.isInteger(index) || w.traits[index] === undefined || (option !== 0 && option !== 1)) return null;
      const traits = [...w.traits];
      traits[index] = option;
      s.weapons = { ...s.weapons, [weapon]: { ...w, traits } };
      break;
    }
    case 'sides': {
      const path = currentPath(s), ids = action.weapons, choices = sideChoices(s);
      if (!path || !sideCount(s, path) || ids.length > sideCount(s, path) || new Set(ids).size !== ids.length
        || ids.some(id => !choices.includes(id))) return null;
      s.sides = { ...s.sides, [path.id]: [...ids] };
      break;
    }
    case 'refund': {
      const { what } = action;
      if ('turret' in what) {
        const level = s.turrets[what.turret];
        if (!level || level <= 1) return null;
        s.coins += spent(turretCost, level);
        s.turrets = { ...s.turrets, [what.turret]: 1 };
      } else if ('weapon' in what) {
        const w = s.weapons[what.weapon];
        if (!w || w.level <= 1) return null;
        s.coins += spent(weaponCost, w.level);
        s.weapons = { ...s.weapons, [what.weapon]: weaponState(what.weapon, 1) };
      } else {
        const part = s.parts[what.part];
        if (!part || part.level <= 1) return null;
        s.coins += spent(partCost, part.level);
        s.parts = { ...s.parts, [what.part]: { ...part, level: 1 } };
      }
      break;
    }
    case 'claim-patrol': {
      if (!hasFeature(s, 'patrol') || !Number.isSafeInteger(action.now) || action.now <= 0) return null;
      const { coins } = patrol(s, action.now);
      if (!coins && s.patrolSince && action.now >= s.patrolSince) return null;
      s.coins += coins;
      s.patrolSince = action.now;
      break;
    }
    case 'colour':
      if (!hasFeature(s, 'colour') || !FAMILY_IDS.includes(action.family) || s.colour === action.family) return null;
      s.colour = action.family;
      break;
    case 'ascension':
      if (!hasFeature(s, 'ascension') || !Number.isInteger(action.level)
        || action.level < 0 || action.level > Math.min(ASCENSION.length, s.ascensionBest + 1)) return null;
      s.ascension = action.level;
      break;
    case 'settings': s.settings = cleanSettings({ ...s.settings, ...action.settings }); break;
    case 'seen':
      if (s.seen.includes(action.id)) return null;
      s.seen = [...s.seen, action.id];
      break;
    case 'reset': return { ...newSave(), revision: save.revision, settings: save.settings };
    default: return null;
  }
  fillOrders(s);
  return s;
}
