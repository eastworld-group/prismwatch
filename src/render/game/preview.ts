import { SLOTS, WAYS, type ItemTier, type SetId, type WeaponId } from '../../contracts/ids';
import type { Form, HeroRank, Outfit } from '../../contracts/view';
import { GUN_AT, SET_DEFS, WAY_DEFS } from '../../data/items';

const arsenal = (id: SetId) => SET_DEFS.find(s => s.id === id)!.weapons;

/** The same six slots and full-set shorthand as tools/outfits.mjs. `road=rook.laser.0`: his robot, side path and build. */
export function previewOutfit(query: URLSearchParams): Outfit {
  const codes = query.get('items')?.match(/[rjnhib][1-7]|0/g) ?? [];
  const item = (i: number) => {
    const code = codes[codes.length === 1 ? 0 : i];
    const set = SET_DEFS.find(s => s.id[0] === code?.[0]);
    return set && code ? { set: set.id, tier: Number(code[1]) as ItemTier } : null;
  };
  const items = Object.fromEntries(SLOTS.map((slot, i) => [slot, item(i)])) as Outfit['items'];
  const weapons: (WeaponId | null)[] = [items.pack ? arsenal(items.pack.set)[1] : null];
  if (items.gun && items.gun.tier >= GUN_AT.third) {
    const choices = arsenal(items.gun.set);
    weapons.push(weapons[0] === choices[2] ? choices[3] : choices[2]);
  }
  const [own, beside, end] = (query.get('road') ?? '').split('.');
  const robot = SET_DEFS.find(s => s.id === own)?.id ?? items.gun?.set ?? null, side = WAYS.find(way => way === beside) ?? null;
  if (side) weapons[2] = WAY_DEFS.find(d => d.id === side)!.side.weapon;
  const [name, level = '1'] = (query.get('partner') ?? '').split(':');
  const set = SET_DEFS.find(s => s.id === name)?.id;
  const partner = set && /^[1-5]$/.test(level) ? { set, rank: Number(level) as HeroRank } : null;
  const form = Math.min(7, Math.max(1, Number(query.get('form')) || 1)) as Form;
  return { form, robot, side, build: end === '0' ? 0 : end === '1' ? 1 : null, items, weapons: Array.from(weapons, w => w ?? null), partner };
}

export function previewLoadout(outfit: Outfit, loadout: WeaponId[]) {
  for (const w of outfit.weapons) if (w && !loadout.includes(w)) loadout.push(w);
  if (outfit.partner) {
    const extra = arsenal(outfit.partner.set).find(w => !loadout.includes(w));
    if (extra) loadout.push(extra);
  }
  return loadout.slice(1).map(weapon => ({
    weapon, rank: weapon === outfit.weapons[1] && (outfit.items.gun?.tier ?? 0) >= GUN_AT.headStart ? 2 : 1,
  }));
}

export const previewMain = ({ items }: Outfit) => items.gun ? arsenal(items.gun.set)[0] : 'popgun';
