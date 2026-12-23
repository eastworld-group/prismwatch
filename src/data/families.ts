import type { CardId, FamilyDef, FamilyId, HookId } from '../contracts';
import { FAMILY_IDS } from '../contracts';
import { CARDS } from './cards';

const hook = (id: HookId, params: Record<string, number>) => ({ kind: 'behaviour', hook: id, params }) as const;

/** Seven ways to win a run. `seconds` and `share` are seconds of all weapons together, so they grow with the robot. */
export const FAMILIES: readonly FamilyDef[] = [
  { id: 'fire', name: 'Fire', text: 'Burns machines over time', colour: '#ff7a3c', steps: [
    { at: 3, name: 'Wildfire', text: 'Burning machines leave a fire where they fall', effect: hook('wildfire', { radius: 62, share: 0.35, ticks: 100, most: 40 }) },
    { at: 6, name: 'Inferno', text: 'Those fires are huge, and burning machines take 50% more damage', effect: { kind: 'all', effects: [hook('wildfire', { radius: 95, share: 0.6, ticks: 150, most: 60 }), hook('kindling', { bonus: 0.5 })] } },
  ] },
  { id: 'ice', name: 'Ice', text: 'Slows and freezes them', colour: '#8fe4ff', steps: [
    { at: 3, name: 'Frostbite', text: 'Every 4 s the 4 closest machines freeze', effect: hook('frost', { every: 240, count: 4, ticks: 90 }) },
    { at: 6, name: 'Deep winter', text: 'Every 3 s the 9 closest machines freeze, for longer', effect: hook('frost', { every: 180, count: 9, ticks: 120 }) },
  ] },
  { id: 'shock', name: 'Shock', text: 'Fast shots that jump', colour: '#ffe14d', steps: [
    { at: 3, name: 'Thunder', text: 'Every 3 s lightning hits the 4 closest machines', effect: hook('thunder', { every: 180, count: 4, seconds: 0.6 }) },
    { at: 6, name: 'Storm', text: 'Every 2 s lightning hits 8 machines, and harder', effect: hook('thunder', { every: 120, count: 8, seconds: 0.8 }) },
  ] },
  { id: 'blast', name: 'Blast', text: 'Explosions that clear crowds', colour: '#ff4f64', steps: [
    { at: 3, name: 'Airstrike', text: 'Every 6 s a bomb falls on the biggest crowd', effect: hook('airstrike', { every: 360, count: 1, radius: 95, seconds: 1.2 }) },
    { at: 6, name: 'Carpet bombing', text: 'Every 5 s, 3 bombs fall', effect: hook('airstrike', { every: 300, count: 3, radius: 110, seconds: 1.3 }) },
  ] },
  { id: 'swarm', name: 'Swarm', text: 'More shots, more missiles', colour: '#7bea6a', steps: [
    { at: 3, name: 'Wingmen', text: '3 extra missiles fly out every 2 s', effect: hook('wingmen', { every: 120, count: 3, seconds: 0.3 }) },
    { at: 6, name: 'Hive', text: '6 extra missiles fly out every 1.5 s', effect: hook('wingmen', { every: 90, count: 6, seconds: 0.32 }) },
  ] },
  { id: 'force', name: 'Force', text: 'Fewer, much harder hits', colour: '#c79bff', steps: [
    { at: 3, name: 'Ambush', text: 'The first hit on every machine is 3 times as hard', effect: hook('ambush', { multiplier: 3 }) },
    { at: 6, name: 'Executioner', text: 'First hits are 5 times as hard. Below 20% health they fall', effect: { kind: 'all', effects: [hook('ambush', { multiplier: 5 }), hook('execute', { share: 0.2 })] } },
  ] },
  { id: 'city', name: 'City', text: 'Keeps the city standing', colour: '#5fd6b4', steps: [
    { at: 3, name: 'Guard', text: 'Every wave starts with a shield of 15% of city health', effect: hook('guard', { share: 0.15 }) },
    { at: 6, name: 'Fortress', text: 'The shield is 40%, and hits on the city throw machines back', effect: { kind: 'all', effects: [hook('guard', { share: 0.4 }), hook('repulse', { distance: 170, cooldown: 360 })] } },
  ] },
];

const families = new Map(CARDS.map(c => [c.id, c.family]));
/** How many cards of each family a run holds. */
export function familyCounts(cards: readonly CardId[]): Record<FamilyId, number> {
  const counts = Object.fromEntries(FAMILY_IDS.map(f => [f, 0])) as Record<FamilyId, number>;
  for (const id of cards) { const f = families.get(id); if (f) counts[f]++; }
  return counts;
}
