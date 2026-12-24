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
  // From the Moon on, one at a time.
  { id: 'sandbag', name: 'Sandbag', points: 4, speed: 34, radius: 17, armour: 0, shieldShare: 0, contactDamage: 11, question: 'Half broken it drops its ballast and falls twice as fast' },
  { id: 'jumper-plug', name: 'Jumper Plug', points: 4, speed: 36, radius: 15, armour: 0, shieldShare: 0, contactDamage: 7, question: 'It feeds a shield to the machine on its wire' },
  { id: 'brake-star', name: 'Brake Star', points: 2, speed: 76, radius: 12, armour: 0, shieldShare: 0, contactDamage: 7, question: 'Fast, until the first hit opens its sail' },
  { id: 'flashbulb', name: 'Flashbulb', points: 4, speed: 40, radius: 15, armour: 0, shieldShare: 0, contactDamage: 9, question: 'It goes off when shot and freezes its friends' },
  // Aliens, from Deep Space on.
  { id: 'pip', name: 'Pip', points: 2, speed: 50, radius: 12, armour: 0, shieldShare: 0, contactDamage: 6, question: 'It hops aside when it is hit' },
  { id: 'hatch-pod', name: 'Hatch Pod', points: 4, speed: 38, radius: 18, armour: 0, shieldShare: 0, contactDamage: 12, question: 'Break it before it opens halfway down' },
  { id: 'triplets', name: 'Triplets', points: 5, speed: 42, radius: 13, armour: 0, shieldShare: 0, contactDamage: 5, question: 'Three on one wire. A hit on one hurts all' },
  { id: 'echo', name: 'Echo', points: 3, speed: 46, radius: 14, armour: 0, shieldShare: 0, contactDamage: 8, question: 'It comes back once, as a pale shadow' },
  // Each breaks a habit, spread over the whole journey: see `stages.ts`.
  { id: 'spring-box', name: 'Spring Box', points: 4, speed: 50, radius: 15, armour: 0, shieldShare: 0, contactDamage: 10, question: 'Half broken it jumps back up, once' },
  { id: 'pinwheel', name: 'Pinwheel', points: 4, speed: 44, radius: 14, armour: 0, shieldShare: 0, contactDamage: 8, question: 'Shot down, it throws three darts' },
  { id: 'nest-egg', name: 'Nest Egg', points: 5, speed: 38, radius: 19, armour: 0, shieldShare: 0, contactDamage: 12, question: 'There is a smaller one inside, and one more in that' },
  { id: 'drummer', name: 'Drummer', points: 4, speed: 36, radius: 17, armour: 0, shieldShare: 0, contactDamage: 8, question: 'Machines near its drum fall faster' },
  { id: 'shutter', name: 'Shutter', points: 4, speed: 42, radius: 16, armour: 0, shieldShare: 0, contactDamage: 10, question: 'It opens and closes. Can you hit it while it is open?' },
  { id: 'crawler', name: 'Crawler', points: 6, speed: 46, radius: 12, armour: 0, shieldShare: 0, contactDamage: 4, question: 'Four links on one winding path' },
  { id: 'ragpicker', name: 'Rag Picker', points: 5, speed: 34, radius: 17, armour: 0, shieldShare: 0, contactDamage: 12, question: 'It eats what falls near it, and grows' },
  { id: 'soap-blower', name: 'Soap Blower', points: 5, speed: 34, radius: 16, armour: 0, shieldShare: 0, contactDamage: 9, question: 'Its bubbles swallow one hit each, however big' },
  // From Orbit on, between the warheads.
  { id: 'meteor', name: 'Meteor', points: 3, speed: 48, radius: 16, armour: 0, shieldShare: 0, contactDamage: 12, question: 'Slow at first, then very fast, and too heavy to hold' },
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
  /** At this share of its health a Sandbag lets go of its ballast and falls this many times as fast. */
  sandbag: { below: 0.5, faster: 2 },
  /** A Jumper Plug wires one machine at most this far away and gives it a shield, as a share of that machine's health. */
  jumperPlug: { reach: 170, share: 0.6 },
  /** The speed that is left to a Brake Star with an open sail. */
  brakeStar: { slower: 0.5 },
  /** A Flashbulb freezes whatever is this close. */
  flashbulb: { radius: 115, ticks: 75 },
  /** A Pip that is hit hops this far to one side, `speed` units a tick, at most `most` times. */
  pip: { hop: 72, speed: 6, most: 3 },
  /** Below this line a Hatch Pod opens into small ones, each with a share of its health. */
  hatchPod: { line: 425, share: 0.25, count: 3, spread: 26 },
  /** One Triplets of the wave plan is three machines this far apart. They share its health, and each passes this part of its damage on to the others. */
  triplets: { apart: 40, share: 0.25 },
  /** The health of the shadow. */
  echo: { share: 1 / 3 },
  /** Machines this close to a Drummer fall this many times as fast. Two of them do not add up. `beat` is for the drawing. */
  drummer: { radius: 150, faster: 1.35, beat: 60 },
  /** The shells of a Nest Egg from the outside in: their shares of its whole health, their sizes, speeds and what each does to the city. The shares make one. */
  nestEgg: { share: [0.5, 0.3, 0.2], size: [1, 0.74, 0.55], speed: [1, 1.2, 1.9], bite: [1, 0.6, 0.35] },
  /** Ticks a Shutter is open, then closed, and what is left of a hit on a closed one. */
  shutter: { open: 120, closed: 90, share: 0.15 },
  /** At this share of its health a Spring Box jumps this far up and to the side in so many ticks. */
  springBox: { below: 0.5, up: 200, aside: 60, ticks: 30 },
  /** What falls this close to a Rag Picker feeds it: more health, as a share of what it came with, and size. At most `most` times. */
  ragpicker: { reach: 120, share: 0.12, grow: 0.05, most: 5 },
  /** The darts of a Pinwheel, each with a share of its health: how far up they are thrown, in how many ticks, and how far to the side they land. */
  pinwheel: { count: 3, share: 0.15, up: 90, ticks: 26, side: 130 },
  /** One Crawler of the wave plan is a line of this many links that share its health. The path goes `wide` to both sides and is the same again after `period` units down.
   * Whoever is too far behind falls up to `hurry` times as fast, whoever is too close down to `wait`. `turn` is the most a link goes sideways in a tick. */
  crawler: { links: 4, wide: 70, period: 240, hurry: 1.8, wait: 0.35, turn: 4 },
  /** Every `ticks` a bubble for the nearest machine without one, `most` in all. A bubble swallows one hit. Flames and beams need `soak` ticks to eat through it. */
  soapBlower: { ticks: 150, most: 5, soak: 30 },
  /** A meteor falls like a warhead, with shares of its speed of its own. Cold and pushes hold it only by this share of what they do to others.
   * Shot down above `clear` it breaks into two darts, each with a share of its health, that land this far to both sides. Lower down nothing is left of it.
   * Endless has them from this wave on. */
  meteor: { from: 0.45, to: 2.1, grip: 0.3, clear: 600, share: 0.15, side: 90, endlessFrom: 15 },
  boltTicks: 180, boltSpeed: 5, boltDamage: 5,
} as const;

/** By the place in ENEMIES: the shares of its speed at the top and at the city, for what comes down at a slant and blows up there. Null for the machines. */
export const FALLS: readonly (readonly [number, number] | null)[] = ENEMIES.map(({ id }) =>
  id === 'warhead' || id === 'dart' ? [FOES.fallFrom, FOES.fallTo] : id === 'meteor' ? [FOES.meteor.from, FOES.meteor.to] : null);

const egg = ENEMIES.findIndex(def => def.id === 'nest-egg'), picker = ENEMIES.findIndex(def => def.id === 'ragpicker');
/** How large a machine is now, as a share of its usual size. Only two kinds ever change. */
export const bodyShare = (kind: number, timer: number): number =>
  kind === egg ? FOES.nestEgg.size[timer]! : kind === picker ? 1 + FOES.ragpicker.grow * timer : 1;

/** A Shutter that many ticks old. */
export const isShut = (timer: number): boolean => timer % (FOES.shutter.open + FOES.shutter.closed) >= FOES.shutter.open;

/** Elites are bigger and slower. Their HP comes from the points listed in the wave. */
export const ELITE = { radius: 1.6, speed: 0.75, armour: 1.5, contactDamage: 2.5 } as const;
