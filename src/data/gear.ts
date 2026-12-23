import type { CardEffect, GearDef, PartDef } from '../contracts/content';
import type { CrateId, GearTier, PartSlot } from '../contracts/ids';

type Hook = Extract<CardEffect, { kind: 'behaviour' }>['hook'];
const stat = (id: Extract<CardEffect, { kind: 'stat' }>['stat'], amount: number): CardEffect => ({ kind: 'stat', stat: id, amount });
const flat = (id: Extract<CardEffect, { kind: 'flat' }>['flat'], amount: number): CardEffect => ({ kind: 'flat', flat: id, amount });
const hook = (id: Hook, params: Record<string, number>): CardEffect => ({ kind: 'behaviour', hook: id, params });
const both = (...effects: CardEffect[]): CardEffect => ({ kind: 'all', effects });
type Five<T> = readonly [T, T, T, T, T];
const five = <T>(list: Five<number>, make: (n: number) => T): Five<T> => [make(list[0]), make(list[1]), make(list[2]), make(list[3]), make(list[4])];

export const TIER_NAMES: Five<string> = ['Common', 'Good', 'Rare', 'Epic', 'Legendary'];
export const PART_MAX = 60;

/** Six parts on the robot. Every level is a number the player can feel, never +1%. */
export const PARTS: readonly PartDef[] = [
  { slot: 'barrel', name: 'Firepower', stat: 'Damage', text: 'Every shot hits harder', step: '+10%', perLevel: stat('damage', 0.1),
    perTier: five([0.08, 0.18, 0.35, 0.6, 1], (n) => stat('damage', n)), tierText: five([8, 18, 35, 60, 100], (n) => `+${n}% damage`),
    marks: [
      { level: 5, text: 'Finishes machines below 6% health', effect: hook('execute', { share: 0.06 }) },
      { level: 15, text: 'The gun strips its target’s armour', effect: hook('armour-break', {}) },
      { level: 25, text: 'Every 12th shot hits 6 times as hard', effect: hook('tenth-shot', { every: 12, multiplier: 6 }) },
      { level: 40, text: 'Finishes machines below 12% health', effect: hook('execute', { share: 0.12 }) },
      { level: 55, text: 'Every 8th shot hits 9 times as hard', effect: hook('tenth-shot', { every: 8, multiplier: 9 }) },
    ] },
  { slot: 'loader', name: 'Trigger', stat: 'Fire rate', text: 'All weapons fire faster', step: '+3%', perLevel: stat('fire-rate', 0.03),
    perTier: five([0.04, 0.08, 0.14, 0.22, 0.35], (n) => stat('fire-rate', n)), tierText: five([4, 8, 14, 22, 35], (n) => `+${n}% fire rate`),
    marks: [
      { level: 5, text: 'Every wave opens with 6 missiles', effect: hook('opening-salvo', { missiles: 6, damage: 10 }) },
      { level: 15, text: '4 missiles at the gun’s target every 6 s', effect: hook('reserve-rack', { missiles: 4, damage: 10, cooldown: 360 }) },
      { level: 25, text: 'Golden shots speed up weapons 40% for 2 s', effect: hook('power-rush', { rate: 1.4, ticks: 120 }) },
      { level: 40, text: 'Every wave opens with 10 more missiles', effect: hook('opening-salvo', { missiles: 10, damage: 14 }) },
      { level: 55, text: 'A drone flies along and fires missiles', effect: hook('escort', { every: 60, count: 1, seconds: 0.35 }) },
    ] },
  { slot: 'plating', name: 'City wall', stat: 'City health', text: 'The city can take more hits', step: '+8', perLevel: flat('base-hp', 8),
    perTier: five([10, 25, 45, 75, 120], (n) => flat('base-hp', n)), tierText: five([10, 25, 45, 75, 120], (n) => `+${n} city health`),
    marks: [
      { level: 5, text: 'The first hit of a wave repairs 6', effect: hook('emergency-weld', { heal: 6 }) },
      { level: 15, text: 'City hits push machines back every 6 s', effect: hook('repulse', { distance: 120, cooldown: 360 }) },
      { level: 25, text: 'Survive one deadly hit per run', effect: hook('spare-heart', { hp: 20 }) },
      { level: 40, text: 'Every wave starts with a shield of 10%', effect: hook('guard', { share: 0.1 }) },
      { level: 55, text: 'Below 40% city health, damage is 60% higher', effect: hook('last-stand', { below: 0.4, multiplier: 1.6 }) },
    ] },
  { slot: 'generator', name: 'Energy core', stat: 'Energy', text: 'More card picks, and a faster robot skill', step: '+3%', perLevel: both(stat('energy', 0.03), stat('skill-rate', 0.03)),
    perTier: five([0.04, 0.08, 0.14, 0.22, 0.35], (n) => both(stat('energy', n), stat('skill-rate', n))), tierText: five([4, 8, 14, 22, 35], (n) => `+${n}% energy and skill speed`),
    marks: [
      { level: 5, text: 'Every 30 kills give 6 energy', effect: hook('salvage', { every: 30, energy: 6 }) },
      { level: 15, text: 'A pulse hits everything every 8 s', effect: hook('pressure-valve', { damage: 25, every: 480 }) },
      { level: 25, text: '1 more card to choose from', effect: flat('offers', 1) },
      { level: 40, text: 'Every 40 kills stun everything for 1 s', effect: hook('blackout', { every: 40, ticks: 60 }) },
      { level: 55, text: 'After the first wave you pick 2 cards more', effect: flat('start-picks', 2) },
    ] },
  { slot: 'optics', name: 'Power Shot', stat: 'Power Shot damage', text: 'Power Shots hit harder', step: '+8%', perLevel: stat('power-damage', 0.08),
    perTier: five([0.08, 0.18, 0.35, 0.6, 1], (n) => stat('power-damage', n)), tierText: five([8, 18, 35, 60, 100], (n) => `+${n}% Power Shot damage`),
    marks: [
      { level: 5, text: 'Power Shots are 20% wider', effect: stat('power-size', 0.2) },
      { level: 15, text: 'Power Shots fire again for 35% damage', effect: hook('power-echo', { share: 0.35 }) },
      { level: 25, text: 'Golden shots restore 85% charge', effect: hook('power-chain', { refund: 0.85 }) },
      { level: 40, text: 'Power Shots freeze what they hit for 1 s', effect: hook('power-freeze', { ticks: 60 }) },
      { level: 55, text: 'Power Shots fire 2 more to the sides, at 40%', effect: hook('power-fan', { spread: 0.24, share: 0.4 }) },
    ] },
  { slot: 'toolkit', name: 'Repair crew', stat: 'Repair', text: 'Repairs the city after every wave', step: '+1', perLevel: flat('repair', 1),
    perTier: five([1, 2, 4, 6, 10], (n) => flat('repair', n)), tierText: five([1, 2, 4, 6, 10], (n) => `+${n} repair a wave`),
    marks: [
      { level: 5, text: 'Every bomb shot down repairs 4', effect: hook('bomb-heal', { heal: 4 }) },
      { level: 15, text: '1 more reroll each run', effect: flat('rerolls', 1) },
      { level: 25, text: 'City hits fire 10 missiles every 6 s', effect: hook('counterweight', { missiles: 10, damage: 12, cooldown: 360 }) },
      { level: 40, text: 'The first hit of a wave repairs 15', effect: hook('emergency-weld', { heal: 15 }) },
      { level: 55, text: '2 more bans and 1 more reroll each run', effect: both(flat('bans', 2), flat('rerolls', 1)) },
    ] },
];

const gear = (slot: PartSlot, id: string, name: string, rare: readonly [string, CardEffect], legendary: readonly [string, CardEffect]): GearDef =>
  ({ id, slot, name, perks: [{ text: rare[0], effect: rare[1] }, { text: legendary[0], effect: legendary[1] }] });

/** Three families a slot. From Rare up a piece has a perk that changes how a run plays. */
export const GEAR: readonly GearDef[] = [
  gear('barrel', 'long-barrel', 'Drainpipe', ['Finishes enemies below 8% health', hook('execute', { share: 0.08 })], ['Finishes enemies below 16% health', hook('execute', { share: 0.16 })]),
  gear('barrel', 'thumper', 'Thumper', ['Every 14th shot hits 6 times as hard', hook('tenth-shot', { every: 14, multiplier: 6 })], ['Every 9th shot hits 8 times as hard', hook('tenth-shot', { every: 9, multiplier: 8 })]),
  gear('barrel', 'boss-cracker', 'Boss Cracker', ['+30% damage to bosses', stat('boss-damage', 0.3)], ['+70% damage to bosses', stat('boss-damage', 0.7)]),
  gear('loader', 'belt-feed', 'Belt Feed', ['Every wave opens with 6 missiles', hook('opening-salvo', { missiles: 6, damage: 10 })], ['Every wave opens with 14 missiles', hook('opening-salvo', { missiles: 14, damage: 16 })]),
  gear('loader', 'spring-loader', 'Spring Loader', ['4 missiles at what the gun points at every 5 s', hook('reserve-rack', { missiles: 4, damage: 10, cooldown: 300 })], ['8 missiles at what the gun points at every 4 s', hook('reserve-rack', { missiles: 8, damage: 14, cooldown: 240 })]),
  gear('loader', 'pet-drone', 'Pet Drone', ['Every 15th kill sends out a drone', hook('hunter', { every: 15, damage: 20 })], ['Every 8th kill sends out a drone', hook('hunter', { every: 8, damage: 30 })]),
  gear('plating', 'bank-door', 'Bank Door', ['Survive one deadly hit a run', hook('spare-heart', { hp: 20 })], ['Survive one deadly hit with 60 health', hook('spare-heart', { hp: 60 })]),
  gear('plating', 'spiked-plate', 'Spiked Plate', ['A hit on the city fires 8 missiles, every 6 s', hook('counterweight', { missiles: 8, damage: 12, cooldown: 360 })], ['A hit on the city fires 16 missiles, every 4 s', hook('counterweight', { missiles: 16, damage: 18, cooldown: 240 })]),
  gear('plating', 'bumper', 'Tram Bumper', ['A hit on the city throws enemies back, every 10 s', hook('repulse', { distance: 120, cooldown: 600 })], ['A hit on the city throws enemies back, every 6 s', hook('repulse', { distance: 180, cooldown: 360 })]),
  gear('generator', 'boiler', 'Boiler', ['A pulse hits everything every 8 s', hook('pressure-valve', { damage: 25, every: 480 })], ['A stronger pulse hits everything every 6 s', hook('pressure-valve', { damage: 60, every: 360 })]),
  gear('generator', 'recycler', 'Recycler', ['Every 25 kills give 6 Energy', hook('salvage', { every: 25, energy: 6 })], ['Every 15 kills give 8 Energy', hook('salvage', { every: 15, energy: 8 })]),
  gear('generator', 'kill-switch', 'Kill Switch', ['Every 45 kills stun everything for 1 s', hook('blackout', { every: 45, ticks: 60 })], ['Every 30 kills stun everything for 1.5 s', hook('blackout', { every: 30, ticks: 90 })]),
  gear('optics', 'opera-glasses', 'Opera Glasses', ['The gun covers a 30% wider cone', stat('lock-width', 0.3)], ['The gun covers an 80% wider cone', stat('lock-width', 0.8)]),
  gear('optics', 'welding-mask', 'Welding Mask', ['What the gun points at loses its armour and takes more damage', both(hook('armour-break', {}), stat('lock-bonus', 0.25))], ['What the gun points at loses its armour and takes far more damage', both(hook('armour-break', {}), stat('lock-bonus', 0.6))]),
  gear('optics', 'sticky-lens', 'Sticky Lens', ['The gun’s bonus stays 1 s after it turns away', hook('lock-echo', { ticks: 60 })], ['The gun’s bonus stays 2.5 s after it turns away', hook('lock-echo', { ticks: 150 })]),
  gear('toolkit', 'weld-kit', 'Welding Kit', ['The first hit of a wave repairs 5', hook('emergency-weld', { heal: 5 })], ['The first hit of a wave repairs 14', hook('emergency-weld', { heal: 14 })]),
  gear('toolkit', 'lucky-wrench', 'Lucky Wrench', ['1 more reroll each run', flat('rerolls', 1)], ['2 more rerolls and 1 more card to choose from', both(flat('rerolls', 2), flat('offers', 1))]),
  gear('toolkit', 'last-bolt', 'Last Bolt', ['Below 30% city health, damage is 50% higher', hook('last-stand', { below: 0.3, multiplier: 1.5 })], ['Below 40% city health, damage doubles', hook('last-stand', { below: 0.4, multiplier: 2 })]),
];
/** Tiers from which the first and the second perk work. */
export const PERK_TIERS = [3, 5] as const;
/** Any 3 pieces of one slot and tier make one of the next tier. */
export const MERGE = 3;

export interface CrateDef { readonly id: CrateId; readonly name: string; readonly pieces: number; readonly cost: number; /** Chance of each tier, in percent. Shown to the player. */ readonly odds: Five<number>; readonly pity: number | null }
/** Earned by playing. The coin price is there for spare coins. Odds are always on screen. */
export const CRATES: Readonly<Record<CrateId, CrateDef>> = {
  salvage: { id: 'salvage', name: 'Salvage crate', pieces: 2, cost: 80, odds: [76, 21, 3, 0, 0], pity: null },
  prime: { id: 'prime', name: 'Prime crate', pieces: 3, cost: 260, odds: [30, 45, 21, 4, 0], pity: 10 },
};
export const EPIC: GearTier = 4;
/** Every stage pays a crate the first time the player gets this far. */
export const MILESTONES: readonly { readonly wave: number; readonly crate: CrateId }[] = [
  { wave: 3, crate: 'salvage' }, { wave: 7, crate: 'salvage' }, { wave: 11, crate: 'salvage' }, { wave: 15, crate: 'prime' },
];
