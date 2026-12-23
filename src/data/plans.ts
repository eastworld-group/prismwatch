import type { CardEffect, FamilyId, PlanDef } from '../contracts';
import { FAMILY_IDS } from '../contracts/content';

const stat = (id: Extract<CardEffect, { kind: 'stat' }>['stat'], amount: number): CardEffect => ({ kind: 'stat', stat: id, amount });
const flat = (id: Extract<CardEffect, { kind: 'flat' }>['flat'], amount: number): CardEffect => ({ kind: 'flat', flat: id, amount });

/** How a family plan pulls its cards, and what each of them adds on top. */
export const PLAN_FAMILY = { pull: 3, damage: 0.12 } as const;

const NAMES: Readonly<Record<FamilyId, string>> = { fire: 'Fire', ice: 'Ice', shock: 'Shock', blast: 'Blast', swarm: 'Swarm', force: 'Force', city: 'City' };

/**
 * After the first wave the player says what this run is about. Two of the three offers are a family, one is a trade.
 * `price` is the bad side of a trade, in words.
 */
export const PLANS: readonly PlanDef[] = [
  ...FAMILY_IDS.map((family): PlanDef => ({
    id: family, family, name: `${NAMES[family]} plan`, text: `Many more ${NAMES[family]} cards. Each one also gives +${PLAN_FAMILY.damage * 100}% damage`, price: null, effects: [],
  })),
  { id: 'glass', family: null, name: 'Glass cannon', text: '+80% damage', price: 'The city has half its health', max: -0.5, effects: [stat('damage', 0.8)] },
  { id: 'fortress', family: null, name: 'Fortress', text: 'Double city health, and 8 repair a wave', price: '10% less damage', max: 1, effects: [flat('repair', 8), stat('damage', -0.1)] },
  // The price also weighs on Power Shots, so they get a little more to end up at double.
  { id: 'big-gun', family: null, name: 'Big gun', text: 'Double Power Shots, charged faster', price: 'Weapons do 10% less', effects: [stat('power-damage', 1.22), stat('power-rate', 0.5), stat('damage', -0.1)] },
  { id: 'collector', family: null, name: 'Collector', text: '1 more card in every choice, and 3 more rerolls', price: null, rerolls: 3, effects: [flat('offers', 1)] },
  { id: 'boss-hunter', family: null, name: 'Boss hunter', text: '+100% damage to bosses', price: 'Weapons fire 10% slower', effects: [stat('boss-damage', 1), stat('fire-rate', -0.1)] },
  { id: 'treasure', family: null, name: 'Scrap rush', text: '+40% energy, so more cards', price: 'The city has 25% less health', max: -0.25, effects: [stat('energy', 0.4)] },
];
