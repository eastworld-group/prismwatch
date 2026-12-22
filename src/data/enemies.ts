import type { EnemyDef } from '../contracts/content';

/** Speed is in field units a second. The way down is about 870 units. Armour is taken off every hit. */
export const ENEMIES: readonly EnemyDef[] = [
  { id: 'scout', name: 'Scout', points: 2, speed: 58, radius: 15, armour: 0, shieldShare: 0, contactDamage: 6, question: 'Baseline' },
  { id: 'swarmer', name: 'Swarmer', points: 1, speed: 88, radius: 10, armour: 0, shieldShare: 0, contactDamage: 3, question: 'Can you handle a fast swarm?' },
  { id: 'hulk', name: 'Hulk', points: 6, speed: 34, radius: 27, armour: 2, shieldShare: 0, contactDamage: 16, question: 'Armour cuts every hit. Do you have big hits?' },
];

/** Elites are bigger and slower. Their HP comes from the points listed in the wave. */
export const ELITE = { radius: 1.6, speed: 0.75, armour: 1.5, contactDamage: 2.5 } as const;
