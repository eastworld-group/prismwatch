import type { BossAttackDef, BossDef, BossId, BossTrait, EnemyId, StageId } from '../contracts';
import { adapt, at, attack, blink, countdown, descend, hold, move, orbit, order, pair, plates, shell, slide, three, turns, wheel } from './lateBosses';

const engine = (rest: number): BossTrait => ({ kind: 'engine', rest });
const brood = (step: number, enemy: EnemyId, count: number): BossTrait => ({ kind: 'brood', step, enemy, count });
const helpers = (every: number, enemy: EnemyId, count: number, heal: number): BossTrait => ({ kind: 'helpers', every, enemy, count, heal });
const burners = (pairs: number, dim: number): BossTrait => ({ kind: 'burners', pairs, dim });

/** Three numbered marks. The gun needs about 30 ticks for each, and time to turn between them. */
const relay = (id: string, name: string, damage: number, ...spots: readonly (readonly [x: number, y: number])[]): BossAttackDef =>
  attack(id, name, 210, 105, order(spots.map(([x, y]) => at(x, y, 15))), { damage });
/** One big mark. Half filled, it halves the harm. */
const grip = (id: string, name: string, damage: number, x: number, y: number, need = 64): BossAttackDef =>
  attack(id, name, 195, 105, [hold(at(x, y, need, 46))], { damage }, 'part');

/**
 * From the Moon to the Black Hole, in the order the campaign shows them. Every fight has three parts:
 * the first of `attacks` is how it opens, `second` comes from half health, `finale` from a quarter.
 */
export const SKY_BOSSES: readonly BossDef[] = [
  {
    id: 'night-ferry', name: 'Night Ferry', text: 'A hungry airship. Its passengers get off when it is hurt.', traits: [brood(0.15, 'scout', 4)],
    hp: 3200, armour: 1, radius: 108, y: 205, sway: 40, move: 'bob',
    attacks: [
      attack('swinging-lure', 'Swinging lure', 180, 100, [move(-110, 74, 110, 74, 36, 36)], { damage: 27 }),
      attack('gangway', 'Gangway', 180, 105, [slide(at(120, 30, 44), [-40, 40], [-104, 54], [-168, 30])], { spawn: { enemy: 'swarmer', count: 8 } }),
      attack('side-jets', 'Side jets', 180, 100, pair(138, -10, 24).map(hold), { damage: 25 }),
    ],
    second: { rest: 0.7, attacks: [attack('hull-seam', 'Hull seam', 195, 100, [slide(at(-130, 36, 50), [66, 26], [130, 34], [194, 26], [260, 0])], { damage: 31 })] },
    finale: [relay('mooring-lines', 'Mooring lines', 33, [0, 88], [-120, 20], [134, -30])],
  },
  {
    id: 'gravel-gert', name: 'Gravel Gert', text: 'A quarry crocodile that chews rock and grows new plates of it.', traits: [plates(0.09, 780)],
    hp: 3300, armour: 1, radius: 110, y: 205, sway: 36, move: 'stomp',
    attacks: [
      attack('jaw-hinge', 'Jaw hinge', 180, 100, [at(-124, 24, 36)], { damage: 28 }),
      attack('rubble', 'Rubble', 180, 105, order(pair(110, 56, 20)), { spawn: { enemy: 'keg', count: 4 } }),
      attack('gravel-spit', 'Gravel spit', 180, 100, [hold(at(0, 76, 44))], { damage: 26 }),
    ],
    second: { rest: 0.7, attacks: [attack('tail-tread', 'Tail tread', 195, 100, [slide(at(130, 60, 50), [-46, 24], [-92, 0], [-138, 24], [-184, 0])], { damage: 32 })] },
    finale: [grip('stomping-knee', 'Stomping knee', 36, 96, 84)],
  },
  {
    id: 'crater-jack', name: 'Crater Jack', text: 'A moon worm that ate a mining drill. It digs, and comes up elsewhere.', traits: [blink(320, 80), engine(0.5)],
    hp: 3200, armour: 1, radius: 104, y: 205, sway: 30,
    attacks: [
      attack('open-eye', 'Open eye', 180, 105, [at(-100, 10, 36)], { damage: 28 }),
      attack('drill-bite', 'Drill bite', 180, 105, [move(110, -20, 110, 80, 34)], { damage: 27 }),
      attack('moonquake', 'Moonquake', 195, 105, order(three(116, 30)), { damage: 26 }),
    ],
    second: { rest: 0.75, attacks: [attack('ring-ride', 'Ring ride', 195, 100, [slide(at(60, -90, 50), [30, 50], [-10, 104], [40, 150])], { damage: 32 })] },
    finale: [grip('jammed-drill', 'Jammed drill', 36, 0, 84)],
  },
  {
    id: 'hard-cash', name: 'Hard Cash', text: 'The vault manager. Shut, he keeps everything. Hurt, he drops small change.', traits: [shell(0.5, 420, 130), brood(0.2, 'swarmer', 8)],
    hp: 3200, armour: 1, radius: 110, y: 205, sway: 44, move: 'dash',
    attacks: [
      attack('coin-fist', 'Coin fist', 180, 100, [at(136, 30, 36)], { damage: 29 }),
      attack('falling-sovereigns', 'Falling sovereigns', 180, 105, order(pair(100, 60, 20)), { spawn: { enemy: 'sandbag', count: 2 } }),
      attack('interest', 'Interest', 180, 105, [hold(at(0, -30, 40))], { heal: 0.05 }),
    ],
    second: { rest: 0.7, attacks: [attack('receipt', 'Receipt', 195, 100, [slide(at(0, 36, 52), [0, 50], [24, 84], [0, 120])], { damage: 32 })] },
    finale: [grip('both-gloves', 'Both gloves', 37, 0, 10)],
  },
  {
    id: 'miss-cutoff', name: 'Miss Cutoff', text: 'A switchboard crab. She learns your strongest weapon and cuts the line.', traits: [adapt(0.4, 480)],
    hp: 3250, armour: 0, radius: 106, y: 200, sway: 40, move: 'circle',
    attacks: [
      attack('empty-claw', 'Empty claw', 180, 100, [at(-136, 40, 36)], { damage: 26, jamTicks: 120 }),
      attack('crossed-lines', 'Crossed lines', 195, 105, order([move(-110, 0, 110, 0, 18), move(110, 100, -110, 100, 18)]), { damage: 28 }),
      attack('on-hold', 'On hold', 180, 105, [hold(at(130, -10, 44))], { spawn: { enemy: 'weaver', count: 4 } }),
    ],
    second: { rest: 0.7, attacks: [attack('long-cord', 'Long cord', 195, 100, [slide(at(-120, 60, 50), [50, 30], [110, -20], [170, -60], [230, -40])], { damage: 32 })] },
    finale: [relay('dead-line', 'Dead line', 35, [-104, -50], [0, 60], [136, 30])],
  },
  {
    id: 'last-call', name: 'Last Call', text: 'An express that swallowed a clock and still runs late.', traits: [countdown(0.08, 28, 660), engine(0.5)],
    hp: 3200, armour: 1, radius: 112, y: 205, sway: 44, move: 'dash',
    attacks: [
      attack('bend-lamp', 'Bend lamp', 180, 105, [at(-128, 30, 36)], { damage: 29 }),
      attack('steam-doors', 'Steam doors', 180, 105, pair(116, 50, 24).map(hold), { damage: 27 }),
      attack('late-bell', 'Late bell', 195, 105, turns(110, 20), { damage: 28 }),
    ],
    second: { rest: 0.75, attacks: [attack('passing-gap', 'Passing gap', 195, 100, [hold(move(-110, 50, 110, 50, 48, 40))], { damage: 33 })] },
    finale: [
      relay('coach-relay', 'Coach relay', 34, [136, 10], [0, -70], [-110, 40]),
      attack('emergency-brake', 'Emergency brake', 195, 105, [slide(at(-120, 70, 54), [80, -10], [160, -10], [240, 0])], { damage: 37 }),
    ],
  },
  {
    id: 'inkwell', name: 'Professor Inkwell', text: 'A space octopus with eight stolen instruments. He studies your strongest weapon.', traits: [adapt(0.35, 540), brood(0.2, 'pip', 3)],
    hp: 3300, armour: 0, radius: 114, y: 200, sway: 34, move: 'bob',
    attacks: [
      attack('glowing-arm', 'Glowing arm', 180, 100, [at(138, 40, 36)], { damage: 29 }),
      attack('ink-sky', 'Ink sky', 180, 105, [hold(at(0, 84, 46))], { damage: 23, tangleTicks: 180 }),
      attack('stolen-spyglass', 'Stolen spyglass', 195, 100, three(120, 10, 46), { damage: 28, jamTicks: 120 }, 'true-one'),
    ],
    second: { rest: 0.7, attacks: [attack('longest-arm', 'Longest arm', 195, 100, [slide(at(-60, 60, 52), [-50, 36], [-100, 10], [-120, -50], [-80, -100])], { damage: 33 })] },
    finale: [relay('three-arms', 'Three arms', 34, [-140, 30], [0, 96], [140, 30]), grip('the-eye', 'The eye', 38, 0, 0)],
  },
  {
    id: 'mr-sunday', name: 'Mr. Sunday', text: 'A furnace ape. The hotter he runs, the faster he punches.', traits: [engine(0.4)],
    hp: 3400, armour: 1, radius: 112, y: 205, sway: 36, move: 'stomp',
    attacks: [
      attack('piston-punch', 'Piston punch', 180, 110, [at(-132, 0, 36)], { damage: 31 }),
      attack('hot-coals', 'Hot coals', 180, 110, order(pair(104, 64, 20)), { spawn: { enemy: 'bomber', count: 2 } }),
      attack('bowler-tip', 'Bowler tip', 180, 105, [slide(at(0, -70, 44), [60, 10], [110, 50])], { damage: 28 }),
    ],
    second: { rest: 0.75, attacks: [attack('fist-valve', 'Fist valve', 195, 100, [hold(at(136, 50, 50))], { damage: 34 })] },
    finale: [relay('one-two-three', 'One, two, three', 35, [-120, -20], [132, 50], [0, 70]), grip('stove-grille', 'Stove grille', 39, 0, 70)],
  },
  {
    id: 'captain-kipper', name: 'Captain Kipper', text: 'One furious goldfish in a salvage suit. Hurt him to send him back up.', traits: [descend(29, 960)],
    hp: 3300, armour: 1, radius: 112, y: 200, sway: 34,
    attacks: [
      attack('air-valve', 'Air valve', 180, 100, [at(116, -36, 36)], { damage: 29 }),
      attack('swinging-anchor', 'Swinging anchor', 180, 100, [move(-130, 70, 130, 70, 34)], { damage: 30 }),
      attack('bubble-trail', 'Bubble trail', 195, 105, order(three(124, 20)), { spawn: { enemy: 'skipper', count: 5 } }),
    ],
    second: { rest: 0.7, attacks: [attack('anchor-chain', 'Anchor chain', 195, 100, [slide(at(-120, 0, 52), [10, 44], [-10, 88], [10, 130])], { damage: 34 })] },
    finale: [grip('blinding-torch', 'Blinding torch', 39, 120, 40)],
  },
  {
    id: 'roaring-forty', name: 'Roaring Forty', text: 'A locomotive dragon with a furnace in its throat. Three glasses vent the roar.', traits: [orbit(480, 60), engine(0.4)],
    hp: 3700, armour: 1, radius: 124, y: 210, sway: 44,
    attacks: [
      attack('red-claw', 'Red claw', 180, 105, [at(-140, 50, 36, 36)], { damage: 33 }),
      attack('steam-lunge', 'Steam lunge', 195, 105, [hold(at(0, 90, 48, 42))], { damage: 35 }),
      attack('crossing-coaches', 'Crossing coaches', 195, 105, turns(130, 20), { damage: 30 }),
    ],
    second: { rest: 0.7, attacks: [attack('piston-chain', 'Piston chain', 210, 100, [slide(at(-130, 60, 56), [40, -50], [90, -10], [140, -60], [200, -30], [260, -70])], { damage: 36 })] },
    finale: [relay('three-glasses', 'Three glasses', 40, [-140, 50], [0, 96], [140, 50])],
  },
  {
    id: 'madame-encore', name: 'Madame Encore', text: 'A piano that plays itself, up to one great chord.', traits: [countdown(0.07, 30, 720), brood(0.18, 'weaver', 4)],
    hp: 3300, armour: 0, radius: 110, y: 200, sway: 36, move: 'circle',
    attacks: [
      attack('electric-fan', 'Electric fan', 180, 100, [at(130, -10, 36)], { damage: 31 }),
      attack('grace-notes', 'Grace notes', 180, 100, order(pair(90, 50, 20)), { damage: 29 }),
      attack('grand-pause', 'Grand pause', 180, 105, [hold(at(0, 70, 42))], { heal: 0.05 }),
    ],
    second: { rest: 0.7, attacks: [attack('along-the-keys', 'Along the keys', 210, 100, [slide(at(-140, 60, 56), [56, 20], [140, 28], [224, 20], [280, 0])], { damage: 35 })] },
    finale: [relay('three-gears', 'Three gears', 38, [-128, 30], [128, 30], [0, -60])],
  },
  {
    id: 'limelight', name: 'Limelight', text: 'A glass moth with six burners. Stop it, and two of them go out.', traits: [burners(3, 0.2)],
    hp: 3100, armour: 0, radius: 104, y: 200, sway: 40, move: 'bob',
    attacks: [
      attack('top-burner', 'Top burner', 180, 100, [at(0, -70, 36)], { damage: 32 }),
      attack('footlights', 'Footlights', 180, 100, order(pair(112, 50, 20)), { damage: 31 }),
      attack('which-lamp', 'Which lamp', 195, 100, three(120, 20, 46), { damage: 34 }, 'true-one'),
    ],
    second: { rest: 0.7, attacks: [attack('ring-of-light', 'Ring of light', 210, 100, [slide(at(-70, 0, 56), ...wheel(70))], { damage: 37 })] },
    finale: [relay('lights-out', 'Lights out', 41, [0, -70], [-120, 40], [120, 40])],
  },
  {
    id: 'dead-letter', name: 'Dead Letter', text: 'A postal squid. Everything you shoot at it comes back as a rocket.', traits: [brood(0.15, 'dart', 10), engine(0.5)],
    hp: 3300, armour: 0, radius: 108, y: 200, sway: 44, move: 'dash',
    attacks: [
      attack('postmark', 'Postmark', 180, 100, [at(-120, 40, 36)], { damage: 32 }),
      attack('return-post', 'Return post', 180, 105, pair(130, 0, 24).map(hold), { spawn: { enemy: 'warhead', count: 6 } }),
      attack('postage-due', 'Postage due', 180, 100, [hold(at(0, 80, 44))], { damage: 28, jamTicks: 120 }),
    ],
    second: { rest: 0.7, attacks: [attack('fountain-pen', 'Fountain pen', 195, 100, [slide(at(110, -60, 52), [-20, 50], [-40, 104], [-24, 160])], { damage: 35 })] },
    finale: [relay('three-stamps', 'Three stamps', 37, [-120, 40], [110, -30], [0, 80]), grip('nose-valve', 'Nose valve', 41, 0, 80)],
  },
  {
    id: 'lady-lumen', name: 'Lady Lumen', text: 'A jellyfish like a chandelier. Stop her, and her lamps go out.', traits: [burners(4, 0.15)],
    hp: 3100, armour: 0, radius: 100, y: 195, sway: 44, move: 'circle',
    attacks: [
      attack('lit-lamp', 'Lit lamp', 180, 100, [at(100, 60, 36)], { damage: 32 }),
      attack('long-sting', 'Long sting', 180, 105, order(pair(100, 40, 20)), { damage: 27, tangleTicks: 150 }),
      attack('afterglow', 'Afterglow', 195, 100, turns(110, 50), { damage: 33 }),
    ],
    second: { rest: 0.7, attacks: [attack('glass-thread', 'Glass thread', 195, 100, [slide(at(-90, 10, 52), [-16, 44], [0, 90], [-20, 136])], { damage: 36 })] },
    finale: [grip('crown-lamp', 'Crown lamp', 41, 0, -60)],
  },
  {
    id: 'high-tea', name: 'High Tea', text: 'A flying tea set that never lands. Hurt it before the pot boils over.', traits: [orbit(420, 66), countdown(0.07, 32, 720)],
    hp: 3300, armour: 1, radius: 110, y: 200, sway: 70,
    attacks: [
      attack('hot-spout', 'Hot spout', 180, 100, [at(-140, 0, 36)], { damage: 32 }),
      attack('stray-saucers', 'Stray saucers', 180, 105, order(pair(100, 50, 20)), { spawn: { enemy: 'skipper', count: 6 } }),
      attack('milk-or-lemon', 'Milk or lemon', 195, 100, three(110, 10, 46), { damage: 33 }, 'true-one'),
    ],
    second: { rest: 0.7, attacks: [attack('round-the-rim', 'Round the rim', 210, 100, [slide(at(-130, 20, 58), [56, 40], [130, 54], [204, 40], [260, 0])], { damage: 37 })] },
    finale: [relay('three-cups', 'Three cups', 42, [-130, 30], [0, 84], [130, 30])],
  },
  {
    id: 'queen-selene', name: 'Queen Selene', text: 'A liner among the stars. Her crew repairs her as long as it lives.', traits: [plates(0.08, 780), helpers(540, 'scout', 5, 0.006)],
    hp: 3400, armour: 1, radius: 116, y: 210, sway: 30,
    attacks: [
      attack('lit-gun-port', 'Lit gun port', 180, 100, [at(-90, 50, 36)], { damage: 33 }),
      attack('both-decks', 'Both decks', 180, 100, pair(140, 10, 24).map(hold), { damage: 34 }),
      attack('depth-charge', 'Depth charge', 180, 105, [move(0, -40, 0, 100, 36)], { damage: 31 }),
    ],
    second: { rest: 0.7, attacks: [attack('promenade-deck', 'Promenade deck', 210, 100, [slide(at(-150, 30, 58), [100, 16], [200, 16], [300, 0])], { damage: 37 })] },
    finale: [relay('last-broadside', 'Last broadside', 42, [-150, 40], [0, -70], [150, 20])],
  },
  {
    id: 'the-visitors', name: 'The Visitors', text: 'One tall gentleman, surely. With the coat shut he hardly feels a thing.', traits: [shell(0.55, 390, 140), brood(0.2, 'pip', 4)],
    hp: 3300, armour: 0, radius: 108, y: 200, sway: 38, move: 'bob',
    attacks: [
      attack('raised-hat', 'Raised hat', 180, 100, [at(0, -80, 36)], { damage: 33 }),
      attack('six-hands', 'Six hands', 180, 100, order(pair(120, 20, 20)), { damage: 32 }),
      attack('two-left-feet', 'Two left feet', 195, 100, [hold(move(-90, 90, 90, 90, 44))], { damage: 34 }),
    ],
    second: { rest: 0.7, attacks: [attack('coat-buttons', 'Coat buttons', 210, 100, [slide(at(0, -60, 56), [14, 50], [-14, 100], [0, 156])], { damage: 38 })] },
    finale: [relay('each-for-himself', 'Each for himself', 43, [0, -80], [0, 14], [0, 108])],
  },
  {
    id: 'sir-squall', name: 'Sir Squall', text: 'A weathercock that cranks his wings, faster as the storm grows.', traits: [engine(0.4), brood(0.2, 'dart', 10)],
    hp: 3400, armour: 0, radius: 114, y: 205, sway: 40, move: 'dash',
    attacks: [
      attack('low-turbine', 'Low turbine', 180, 110, [at(-130, 64, 36)], { damage: 34 }),
      attack('cross-gusts', 'Cross gusts', 180, 110, pair(134, 0, 24).map(hold), { damage: 28, tangleTicks: 180 }),
      attack('cock-crow', 'Cock-crow', 195, 105, order(three(120, 20)), { damage: 33 }),
    ],
    second: { rest: 0.75, attacks: [attack('tall-vanes', 'Tall vanes', 210, 100, [slide(at(120, 80, 56), [20, -60], [0, -110], [24, -160])], { damage: 38 })] },
    finale: [relay('weather-relay', 'Weather relay', 40, [-130, 64], [130, -20], [0, 40]), grip('breast-whistle', 'Breast whistle', 44, 0, 40)],
  },
  {
    id: 'the-landlord', name: 'The Landlord', text: 'He has come for the rent of Earth, and beams in his tenants to collect it.', traits: [orbit(440, 64), helpers(540, 'pip', 4, 0.006)],
    hp: 3400, armour: 1, radius: 112, y: 200, sway: 60,
    attacks: [
      attack('beam-lamp', 'Beam lamp', 180, 100, [at(0, 90, 36)], { damage: 34 }),
      attack('eviction-claw', 'Eviction claw', 180, 100, [move(130, -20, 130, 70, 34)], { damage: 35 }),
      attack('final-notice', 'Final notice', 180, 105, order(pair(104, 50, 20)), { spawn: { enemy: 'hulk', count: 2 } }),
    ],
    second: { rest: 0.7, attacks: [attack('saucer-rim', 'Saucer rim', 210, 100, [slide(at(140, 10, 58), [-60, 50], [-140, 64], [-220, 50], [-280, 0])], { damage: 38 })] },
    finale: [relay('rent-is-due', 'Rent is due', 44, [-130, 40], [0, 96], [0, -20])],
  },
  {
    // The decoy of stage 48: it counts down to nothing, and its bell is a dummy.
    id: 'old-noon', name: 'Old Noon', text: 'A kitchen alarm that runs the eclipse. This one sounds hollow.', traits: [countdown(0.08, 0, 720)],
    hp: 3700, armour: 1, radius: 126, y: 210, sway: 14, move: 'stomp',
    attacks: [
      attack('moon-hand', 'Moon hand', 180, 100, [move(-150, -20, -60, 90, 36, 36)], { damage: 35 }),
      attack('snooze', 'Snooze', 180, 105, [hold(at(130, 40, 46))], { heal: 0.05 }),
      attack('sunrise-blades', 'Sunrise blades', 195, 100, turns(150, 30), { damage: 36 }),
    ],
    second: { rest: 0.65, attacks: [attack('reaching-palm', 'Reaching palm', 210, 100, [slide(at(100, -70, 58), [40, 50], [56, 110], [20, 160])], { damage: 40 })] },
    finale: [relay('crossed-hands', 'Crossed hands', 42, [-150, 40], [150, 40], [0, -30]), grip('dummy-bell', 'Dummy bell', 12, 0, 84)],
  },
];

/** What is different when a boss comes back. Everything that is not here stays as above. */
export const REMATCHES: Readonly<Record<StageId, { readonly id: BossId } & Partial<BossDef>>> = {
  49: {
    id: 'roaring-forty', text: 'The dragon again, in fresh armour. Its three glasses now go the other way round.',
    traits: [orbit(480, 60), engine(0.4), plates(0.08, 780)],
    finale: [relay('glasses-reversed', 'Glasses reversed', 45, [140, 50], [0, 96], [-140, 50])],
  },
  50: {
    id: 'old-noon', text: 'This time something ticks. Break it before the alarm wakes the city.',
    traits: [countdown(0.08, 38, 720), engine(0.4)],
    finale: [relay('the-hands-cross', 'The hands cross', 44, [-150, 40], [150, 40], [0, -30]), grip('wake-the-city', 'Wake the city', 48, 0, 84, 70)],
  },
};

/** The two giants. They never come as a small boss, and no nest holds them. */
export const NEVER_SMALL: readonly BossId[] = ['roaring-forty', 'old-noon'];
