import { FAMILY_IDS, SETS, SLOTS, WAYS, type Ask, type Form, type GunId, type ItemKey, type MetaAction, type Save } from '../contracts';
import { ASCENSION, changeCost, chestLevel, CRATES, gunId, itemKey, slotCost, turretCost } from '../data';
import { fillOrders } from './counts';
import { buildHero, formInfo, merge, nextHero, pieces, receive, reshape, tierOf, wearBest } from './items';
import { forkGun, heldGun, holding, ownSet } from './road';
import { hasFeature, slotPrice, patrol, type Draft } from './progression';
import { cleanSettings, newSave } from './save';
import { buyTurret, levelTurret, place } from './turrets';

function spent(price: (to: number) => number, level: number) {
  let total = 0;
  for (let to = 2; to <= level; to++) total += price(to);
  return total;
}

/** Puts a weapon into his hands. Path, suit, type and backpack follow it. */
export function arm(s: Draft, gun: GunId) {
  if (!s.guns.includes(gun)) s.guns = [...s.guns, gun];
  Object.assign(s, holding(gun));
  // Empty hands take the best gun he owns.
  if (!s.worn.gun) {
    const [best] = (Object.keys(s.bag) as ItemKey[]).filter(key => pieces.get(key)?.slot === 'gun').sort((a, b) => tierOf(b) - tierOf(a));
    if (best) s.worn = { ...s.worn, gun: best };
  }
  reshape(s);
  if (s.goal === ownSet(s)) s.goal = nextHero(s);
}

function turn(s: Draft, ask: Ask, to: 0 | 1) {
  const gun = forkGun(s, ask, to);
  if (gun) arm(s, gun);
  else s[ask] = to;
}

export function apply(save: Save, action: MetaAction): Save | null {
  const s: Draft = { ...save };
  const pay = (cost: number | null) => {
    if (cost === null || cost > s.coins) return false;
    s.coins -= cost;
    return true;
  };
  switch (action.kind) {
    case 'choose-way': {
      if (s.way || !hasFeature(s, 'gun') || !WAYS.includes(action.way)) return null;
      s.way = action.way;
      arm(s, gunId(ownSet(s)!, 0));
      s.goal = nextHero(s);
      const gun = itemKey(ownSet(s)!, 'gun', 1);
      receive(s, [gun]);
      s.worn = { ...s.worn, gun };
      break;
    }
    case 'goal':
      if (!SETS.includes(action.set)) return null;
      s.goal = action.set;
      break;
    case 'evolve': {
      const { ready, asks } = formInfo(s), { choice, from = s.form } = action;
      if (!ready || from !== s.form || (asks && choice !== 0 && choice !== 1)) return null;
      s.form = (s.form + 1) as Form;
      if (asks) turn(s, asks, choice!);
      break;
    }
    case 'arm':
      if (!s.way || !s.guns.includes(action.gun) || (s.worn.gun && action.gun === heldGun(s))) return null;
      arm(s, action.gun);
      break;
    case 'change': {
      const { ask, to } = action;
      if (!s.way || ask !== 'side' || s.side === null || s.side === to || (to !== 0 && to !== 1)) return null;
      if (!pay(changeCost(s.form))) return null;
      s.side = to;
      break;
    }
    case 'build-hero':
      if (!hasFeature(s, 'heroes') || !SETS.includes(action.set) || !buildHero(s, action.set)) return null;
      break;
    case 'partner':
      if (action.set !== null && (!SETS.includes(action.set) || !s.heroes[action.set] || action.set === ownSet(s))) return null;
      s.partner = action.set;
      break;
    case 'buy-turret': if (!buyTurret(s, action.turret, pay)) return null; break;
    case 'level-turret': if (!levelTurret(s, action.turret, pay)) return null; break;
    case 'place': if (!place(s, action.pad, action.turret)) return null; break;
    case 'level-slot': {
      const { slot } = action;
      if (!pay(slotPrice(s, slot))) return null;
      s.levels = { ...s.levels, [slot]: s.levels[slot] + 1 };
      break;
    }
    case 'wear': {
      const { slot, item } = action;
      if (!SLOTS.includes(slot) || (item !== null && (!s.bag[item] || pieces.get(item)?.slot !== slot || (slot === 'gun' && !s.way)))) return null;
      s.worn = { ...s.worn, [slot]: item };
      break;
    }
    case 'wear-best': wearBest(s); break;
    case 'merge': if (!action.item || !merge(s, action.item)) return null; break;
    case 'merge-all': if (!merge(s)) return null; break;
    case 'buy-crate': {
      const { crate } = action;
      if (!hasFeature(s, 'crates') || !Object.hasOwn(CRATES, crate) || !pay(CRATES[crate].cost[chestLevel(s.stagesWon.length)]!)) return null;
      s.crates = { ...s.crates, [crate]: s.crates[crate] + 1 };
      break;
    }
    case 'refund': {
      const { what } = action;
      if ('turret' in what) {
        const level = s.turrets[what.turret];
        if (!level || level <= 1) return null;
        s.coins += spent(turretCost, level);
        s.turrets = { ...s.turrets, [what.turret]: 1 };
      } else {
        const level = s.levels[what.slot];
        if (!level || level <= 1) return null;
        s.coins += spent(slotCost, level);
        s.levels = { ...s.levels, [what.slot]: 1 };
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
