import { ITEM_TIERS, type Form, type ItemTier, type Limits, type Save } from '../contracts';
import { HERO, LEVELS_OPEN, SLOT_MAX, TIER_OPENS, TURRET_MAX } from '../data';

const falling = [...ITEM_TIERS].reverse();
/** The highest tier that works with the stages he has won. */
export const openTier = (s: Pick<Save, 'stagesWon'>): ItemTier => falling.find(tier => s.stagesWon.length >= TIER_OPENS[tier - 1]!) ?? 1;
export const openLevel = (s: Pick<Save, 'stagesWon'>) => Math.min(SLOT_MAX, LEVELS_OPEN.slot + LEVELS_OPEN.slotPerStage * s.stagesWon.length);
export const openWall = (s: Pick<Save, 'stagesWon'>) => Math.min(TURRET_MAX, LEVELS_OPEN.wall + LEVELS_OPEN.wallPerStage * s.stagesWon.length);

export function limits(s: Save): Limits {
  const tier = openTier(s);
  return { tier, next: (TIER_OPENS as readonly number[])[tier] ?? null, level: openLevel(s), wall: openWall(s), opens: TIER_OPENS };
}

/** Everything he owns stays his, but in a battle nothing works better than the campaign has opened up to now. Old saves and lucky finds cannot flatten the first stages. */
export function awake(s: Save): Save {
  const tier = openTier(s), level = openLevel(s), wall = openWall(s), rank = HERO.tiers.filter(t => t <= tier).length;
  const cap = <T extends object>(of: T, most: number): T => Object.fromEntries(Object.entries(of).map(([key, n]) => [key, Math.min(n as number, most)])) as T;
  const heroes = Object.fromEntries(Object.entries(cap(s.heroes, rank)).filter(([, n]) => n)) as Save['heroes'];
  return { ...s, levels: cap(s.levels, level), turrets: cap(s.turrets, wall), heroes, partner: s.partner && heroes[s.partner] ? s.partner : null, form: Math.min(s.form, tier) as Form };
}
