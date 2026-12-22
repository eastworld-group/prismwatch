import type { EnemyDef } from '../contracts/content';
import { BOSSES } from './bosses';

/** Speed is in field units a second. The way down is about 870 units. Armour is taken off every hit. */
export const ENEMIES: readonly EnemyDef[] = [
  { id: 'scout', name: 'Scout', points: 2, speed: 58, radius: 18, armour: 0, shieldShare: 0, contactDamage: 6, question: 'Baseline' },
  { id: 'swarmer', name: 'Swarmer', points: 1, speed: 88, radius: 12, armour: 0, shieldShare: 0, contactDamage: 3, question: 'Can you handle a fast swarm?' },
  { id: 'hulk', name: 'Hulk', points: 6, speed: 34, radius: 33, armour: 2, shieldShare: 0, contactDamage: 16, question: 'Armour cuts every hit. Do you have big hits?' },
  { id: 'warden', name: 'Warden', points: 5, speed: 46, radius: 27, armour: 0, shieldShare: 0.5, contactDamage: 12, question: 'Can you finish it before the shield returns?' },
  { id: 'splitter', name: 'Splitter', points: 4, speed: 48, radius: 24, armour: 0, shieldShare: 0, contactDamage: 10, question: 'Can your splash catch the two small ones?' },
  { id: 'mender', name: 'Mender', points: 4, speed: 44, radius: 20, armour: 0, shieldShare: 0, contactDamage: 6, question: 'Can you pick out the healer?' },
  { id: 'weaver', name: 'Weaver', points: 3, speed: 68, radius: 16, armour: 0, shieldShare: 0, contactDamage: 7, question: 'Will your shots follow it around a turn?' },
  { id: 'bomber', name: 'Bomber', points: 5, speed: 62, radius: 26, armour: 0, shieldShare: 0, contactDamage: 0, question: 'Can you reach a gunship high above the base?' },
  ...BOSSES.map(({ id, name, radius, armour, text }) => ({
    id, name, radius, armour, question: text, points: 0, speed: 0, shieldShare: 0, contactDamage: 0,
  })),
];

export const FOES = {
  margin: 40, pack: 2, shieldTicks: 180, childShare: 0.2, childOffset: 16,
  healRadius: 150, healTicks: 60, healShare: 0.06,
  weaveTicks: 180, weaveWidth: 72,
  bomberY: 260,
  /** Below a boss, so its marks are never covered. */
  bomberYUnderBoss: 372,
  boltTicks: 180, boltSpeed: 5, boltDamage: 5,
} as const;

/** Elites are bigger and slower. Their HP comes from the points listed in the wave. */
export const ELITE = { radius: 1.6, speed: 0.75, armour: 1.5, contactDamage: 2.5 } as const;
