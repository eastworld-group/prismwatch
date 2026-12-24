import type { EnemyDef } from '../contracts/content';
import { BOSSES } from './bosses';

/** Speed is in field units a second. The way down is about 870 units. Armour is taken off every hit. */
export const ENEMIES: readonly EnemyDef[] = [
  { id: 'warhead', name: 'Warhead', points: 2, speed: 50, radius: 11, armour: 0, shieldShare: 0, contactDamage: 9, question: 'It speeds up as it falls. Can you hit it in time?' },
  { id: 'dart', name: 'Dart', points: 1, speed: 74, radius: 8, armour: 0, shieldShare: 0, contactDamage: 4, question: 'Small, quick and never alone' },
  { id: 'scout', name: 'Scout', points: 2, speed: 52, radius: 13, armour: 0, shieldShare: 0, contactDamage: 6, question: 'Baseline' },
  { id: 'swarmer', name: 'Swarmer', points: 1, speed: 80, radius: 9, armour: 0, shieldShare: 0, contactDamage: 3, question: 'Can you handle a fast swarm?' },
  { id: 'hulk', name: 'Hulk', points: 6, speed: 31, radius: 24, armour: 2, shieldShare: 0, contactDamage: 16, question: 'Armour cuts every hit. Do you have big hits?' },
  { id: 'warden', name: 'Warden', points: 5, speed: 42, radius: 19, armour: 0, shieldShare: 0.5, contactDamage: 12, question: 'Can you finish it before the shield returns?' },
  { id: 'splitter', name: 'Splitter', points: 4, speed: 44, radius: 17, armour: 0, shieldShare: 0, contactDamage: 10, question: 'Can your splash catch the two small ones?' },
  { id: 'mender', name: 'Mender', points: 4, speed: 40, radius: 15, armour: 0, shieldShare: 0, contactDamage: 6, question: 'Can you pick out the healer?' },
  { id: 'weaver', name: 'Weaver', points: 3, speed: 62, radius: 12, armour: 0, shieldShare: 0, contactDamage: 7, question: 'Will your shots follow it around a turn?' },
  { id: 'bomber', name: 'Bomber', points: 5, speed: 58, radius: 19, armour: 0, shieldShare: 0, contactDamage: 0, question: 'Can you reach a gunship high above the city?' },
  // From stage 2 on, one at a time (`stages.ts`). Each one asks for another answer. What they do is in `FOES`.
  { id: 'keg', name: 'Keg', points: 3, speed: 46, radius: 15, armour: 0, shieldShare: 0, contactDamage: 10, question: 'It bursts when shot. Can you catch its friends in it?' },
  { id: 'skipper', name: 'Skipper', points: 2, speed: 48, radius: 12, armour: 0, shieldShare: 0, contactDamage: 6, question: 'It bounces from side to side' },
  { id: 'blinker', name: 'Blinker', points: 3, speed: 30, radius: 13, armour: 0, shieldShare: 0, contactDamage: 7, question: 'It vanishes and comes back lower' },
  { id: 'parasol', name: 'Parasol', points: 5, speed: 34, radius: 20, armour: 0, shieldShare: 0, contactDamage: 9, question: 'Machines under it take half the damage' },
  { id: 'lodestone', name: 'Lodestone', points: 5, speed: 32, radius: 19, armour: 1, shieldShare: 0, contactDamage: 11, question: 'It draws every missile to itself' },
  { id: 'carrier', name: 'Carrier', points: 6, speed: 24, radius: 25, armour: 0, shieldShare: 0, contactDamage: 14, question: 'It drops small ones until it falls' },
  ...BOSSES.map(({ id, name, radius, armour, text }) => ({
    id, name, radius, armour, question: text, points: 0, speed: 0, shieldShare: 0, contactDamage: 0,
  })),
];

export const FOES = {
  margin: 40, pack: 2, shieldTicks: 180, childShare: 0.2, childOffset: 12,
  healRadius: 130, healTicks: 60, healShare: 0.06,
  weaveTicks: 180, weaveWidth: 72,
  bomberY: 260,
  /** Below a boss, so its marks are never covered. */
  bomberYUnderBoss: 372,
  /** Warheads and darts. Speed grows from the first share to the second on the way down. `slant` is the most they drift sideways over the whole fall. */
  fallFrom: 0.7, fallTo: 1.9, slant: 230,
  /** Cold and pushes hold a machine back by up to the first distance at full strength. Then it gets used to them, and at the second one nothing holds it any more.
   * Without this a strong freeze keeps a hundred machines in the air for good, and damage stops to matter. */
  held: [350, 850],
  /** What a Keg does to every other machine around it, as a share of its own full health. More than its health, so one Keg sets off the next. At most `most` burst at once. */
  keg: { radius: 105, share: 1.2, most: 40 },
  /** How far a Skipper goes sideways for every unit it falls. */
  skipSlope: 2.3,
  /** Every `ticks` a Blinker comes back between `down` units lower and between `side` units to one side, but never closer to the city than `clear`. */
  blinker: { ticks: 120, down: [80, 110], side: [50, 120], clear: 200 },
  /** Machines this close to a Parasol take this share of all damage. */
  parasol: { radius: 110, share: 0.5 },
  /** It takes the missiles meant for others, so it is a little tougher than its points say. */
  lodestoneHp: 1.25,
  /** A Swarmer with this share of its health every `ticks`, `most` in all, while it is above `low`. */
  carrier: { ticks: 150, most: 6, share: 0.08, low: 480, offset: 16 },
  boltTicks: 180, boltSpeed: 5, boltDamage: 5,
} as const;

/** Elites are bigger and slower. Their HP comes from the points listed in the wave. */
export const ELITE = { radius: 1.6, speed: 0.75, armour: 1.5, contactDamage: 2.5 } as const;
