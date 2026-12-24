import { SLOTS, type GunBuild, type ItemTier, type SetId, type WeaponId } from '../../contracts/ids';
import type { Form, HeroRank, Outfit } from '../../contracts/view';
import { carried, GUN_AT, gunWeapon, SET_DEFS } from '../../data/items';

const setOf = (letter?: string): SetId | null => SET_DEFS.find(s => s.id[0] === letter)?.id ?? null;

/** The same six slots and full-set shorthand as tools/outfits.mjs. `build=2`: which weapon of its set the gun is. */
export function previewOutfit(query: URLSearchParams): Outfit {
  const codes = query.get('items')?.match(/[rjnhibc][1-9]|0/g) ?? [];
  const items = Object.fromEntries(SLOTS.map((slot, i) => {
    const code = codes[codes.length === 1 ? 0 : i], set = setOf(code?.[0]);
    return [slot, set && code ? { set, tier: Number(code[1]) as ItemTier } : null];
  })) as Outfit['items'];
  const robot = items.gun?.set ?? null, build = robot && (Number(query.get('build')) || 0) as GunBuild;
  const [name, level = '1'] = (query.get('partner') ?? '').split(':'), set = SET_DEFS.find(s => s.id === name)?.id;
  const partner = set && /^[1-5]$/.test(level) ? { set, rank: Number(level) as HeroRank } : null;
  const form = Math.min(9, Math.max(1, Number(query.get('form')) || 1)) as Form;
  return { form, robot, build, items, weapons: carried(items.gun && { ...items.gun, build: build! }, items.pack?.set ?? null), partner };
}

export function previewLoadout(outfit: Outfit, loadout: WeaponId[]) {
  for (const w of outfit.weapons) if (w && !loadout.includes(w)) loadout.push(w);
  if (outfit.partner) {
    const extra = SET_DEFS.find(s => s.id === outfit.partner!.set)!.weapons.find(w => !loadout.includes(w));
    if (extra) loadout.push(extra);
  }
  return loadout.slice(1).map(weapon => ({
    weapon, rank: weapon === outfit.weapons[1] && (outfit.items.gun?.tier ?? 0) >= GUN_AT.headStart ? 2 : 1,
  }));
}

export const previewMain = ({ robot, build }: Outfit): WeaponId => robot ? gunWeapon(robot, build!) : 'popgun';
