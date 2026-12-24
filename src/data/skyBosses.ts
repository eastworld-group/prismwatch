import type { BossAttackDef, BossDef, BossId, BossTrait, EnemyId, StageId } from '../contracts';
import { adapt, at, attack, blink, countdown, descend, each, hold, inTurn, move, orbit, order, pair, plates, shell, slide, wheel } from './lateBosses';

const engine = (rest: number): BossTrait => ({ kind: 'engine', rest });
const brood = (step: number, enemy: EnemyId, count: number): BossTrait => ({ kind: 'brood', step, enemy, count });
const helpers = (every: number, enemy: EnemyId, count: number, heal: number): BossTrait => ({ kind: 'helpers', every, enemy, count, heal });
const burners = (pairs: number, dim: number): BossTrait => ({ kind: 'burners', pairs, dim });

/** Three numbered marks. The gun needs about 30 ticks for each, and time to turn between them. */
const relay = (id: string, name: string, damage: number, ...spots: readonly (readonly [x: number, y: number])[]): BossAttackDef =>
  attack(id, name, 210, 105, order(each(15, ...spots)), { damage });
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
      attack('swinging-lure', 'Swinging lure', 180, 100, [move(-120, -20, -92, 46, 36, 36)], { damage: 27 }),
      attack('gangway', 'Gangway', 180, 105, [slide(at(52, 28, 44), [-52, 24], [-112, 32], [-156, 8])], { spawn: { enemy: 'swarmer', count: 8 } }),
      attack('tail-fins', 'Tail fins', 180, 100, each(24, [104, -46], [104, 46]).map(hold), { damage: 25 }),
    ],
    second: { rest: 0.7, attacks: [attack('hull-seam', 'Hull seam', 195, 100, [slide(at(-50, -64, 50), [42, -2], [100, 6], [138, 34], [126, 66])], { damage: 31 })] },
    finale: [relay('mooring-lines', 'Mooring lines', 33, [-8, 54], [-122, -20], [18, -46])],
  },
  {
    id: 'gravel-gert', name: 'Gravel Gert', text: 'A quarry crocodile that chews rock and grows new plates of it.', traits: [plates(0.09, 780)],
    hp: 3300, armour: 1, radius: 110, y: 205, sway: 36, move: 'stomp',
    attacks: [
      attack('jaw-hinge', 'Jaw hinge', 180, 100, [at(-46, -18, 36)], { damage: 28 }),
      attack('rubble', 'Rubble', 180, 105, order(each(20, [-100, 46], [34, 38])), { spawn: { enemy: 'keg', count: 4 } }),
      attack('gravel-spit', 'Gravel spit', 180, 100, [hold(at(-98, -14, 44))], { damage: 26 }),
    ],
    second: { rest: 0.7, attacks: [attack('tail-tread', 'Tail tread', 195, 100, [slide(at(128, 70, 50), [-30, -14], [-62, -28], [-88, 6], [-188, 8])], { damage: 32 })] },
    finale: [grip('stomping-knee', 'Stomping knee', 36, 40, 66)],
  },
  {
    id: 'crater-jack', name: 'Crater Jack', text: 'A moon worm that ate a mining drill. It digs, and comes up elsewhere.', traits: [blink(320, 80), engine(0.5)],
    hp: 3200, armour: 1, radius: 104, y: 205, sway: 30,
    attacks: [
      attack('open-eye', 'Open eye', 180, 105, [at(-85, 24, 36)], { damage: 28 }),
      attack('drill-bite', 'Drill bite', 180, 105, [move(-34, -12, -34, 66, 34)], { damage: 27 }),
      attack('moonquake', 'Moonquake', 195, 105, order(each(15, [-46, -108], [68, -74], [-84, 84])), { damage: 26 }),
    ],
    second: { rest: 0.75, attacks: [attack('ring-ride', 'Ring ride', 195, 100, [slide(at(98, -108, 50), [-26, 38], [-78, -4], [-144, 0], [-198, 28])], { damage: 32 })] },
    finale: [grip('jammed-drill', 'Jammed drill', 36, -84, 78)],
  },
  {
    id: 'hard-cash', name: 'Hard Cash', text: 'The vault manager. Shut, he keeps everything. Hurt, he drops small change.', traits: [shell(0.5, 420, 130), brood(0.2, 'swarmer', 8)],
    hp: 3200, armour: 1, radius: 110, y: 205, sway: 44, move: 'dash',
    attacks: [
      attack('coin-fist', 'Coin fist', 180, 100, [at(84, 78, 36)], { damage: 29 }),
      attack('falling-sovereigns', 'Falling sovereigns', 180, 105, order(each(20, [-92, -88], [84, 78])), { spawn: { enemy: 'sandbag', count: 2 } }),
      attack('interest', 'Interest', 180, 105, [hold(at(-12, -66, 40))], { heal: 0.05 }),
    ],
    second: { rest: 0.7, attacks: [attack('receipt', 'Receipt', 195, 100, [slide(at(-10, 6, 52), [-20, 32], [-34, 58], [-52, 48])], { damage: 32 })] },
    finale: [grip('big-glove', 'Big glove', 37, 74, 66)],
  },
  {
    id: 'miss-cutoff', name: 'Miss Cutoff', text: 'A switchboard crab. She learns your strongest weapon and cuts the line.', traits: [adapt(0.4, 480)],
    hp: 3250, armour: 0, radius: 106, y: 200, sway: 40, move: 'circle',
    attacks: [
      attack('empty-claw', 'Empty claw', 180, 100, [at(110, 28, 36)], { damage: 26, jamTicks: 120 }),
      attack('crossed-lines', 'Crossed lines', 195, 105, order([move(-66, -34, -66, 30, 18), move(52, 30, 52, -36, 18)]), { damage: 28 }),
      attack('on-hold', 'On hold', 180, 105, [hold(at(-102, -54, 44))], { spawn: { enemy: 'weaver', count: 4 } }),
    ],
    second: { rest: 0.7, attacks: [attack('long-cord', 'Long cord', 195, 100, [slide(at(-72, -14, 50), [12, -38], [60, -24], [108, -40], [126, 0])], { damage: 32 })] },
    finale: [relay('dead-line', 'Dead line', 35, [-102, -54], [-10, 58], [110, 28])],
  },
  {
    id: 'last-call', name: 'Last Call', text: 'An express that swallowed a clock and still runs late.', traits: [countdown(0.08, 28, 660), engine(0.5)],
    hp: 3200, armour: 1, radius: 112, y: 205, sway: 44, move: 'dash',
    attacks: [
      attack('bend-lamp', 'Bend lamp', 180, 105, [at(72, -98, 36)], { damage: 29 }),
      attack('steam-doors', 'Steam doors', 180, 105, each(24, [-76, 4], [18, 78]).map(hold), { damage: 27 }),
      attack('late-bell', 'Late bell', 195, 105, inTurn([-78, -6], [26, -14], [72, -98]), { damage: 28 }),
    ],
    second: { rest: 0.75, attacks: [attack('passing-gap', 'Passing gap', 195, 100, [hold(move(-78, 4, 76, -88, 48, 40))], { damage: 33 })] },
    finale: [
      relay('coach-relay', 'Coach relay', 34, [-80, -130], [40, -70], [-78, 10]),
      attack('emergency-brake', 'Emergency brake', 195, 105, [slide(at(-66, 44, 54), [42, 38], [126, 58], [168, 44])], { damage: 37 }),
    ],
  },
  {
    id: 'inkwell', name: 'Professor Inkwell', text: 'A space octopus with eight stolen instruments. He studies your strongest weapon.', traits: [adapt(0.35, 540), brood(0.2, 'pip', 3)],
    hp: 3300, armour: 0, radius: 114, y: 200, sway: 34, move: 'bob',
    attacks: [
      attack('glowing-arm', 'Glowing arm', 180, 100, [at(66, 16, 36)], { damage: 29 }),
      attack('ink-sky', 'Ink sky', 180, 105, [hold(at(0, 30, 46))], { damage: 23, tangleTicks: 180 }),
      attack('stolen-spyglass', 'Stolen spyglass', 195, 100, each(46, [-112, -54], [36, -78], [114, -20]), { damage: 28, jamTicks: 120 }, 'true-one'),
    ],
    second: { rest: 0.7, attacks: [attack('longest-arm', 'Longest arm', 195, 100, [slide(at(16, 30, 52), [14, 36], [48, 56], [86, 54], [100, 24])], { damage: 33 })] },
    finale: [relay('three-arms', 'Three arms', 34, [-80, -22], [68, 16], [-66, 70]), grip('the-eye', 'The eye', 38, 0, 0)],
  },
  {
    id: 'mr-sunday', name: 'Mr. Sunday', text: 'A furnace ape. The hotter he runs, the faster he punches.', traits: [engine(0.4)],
    hp: 3400, armour: 1, radius: 112, y: 205, sway: 36, move: 'stomp',
    attacks: [
      attack('piston-punch', 'Piston punch', 180, 110, [at(-72, 76, 36)], { damage: 31 }),
      attack('hot-coals', 'Hot coals', 180, 110, order(each(20, [24, 26], [-62, -58])), { spawn: { enemy: 'bomber', count: 2 } }),
      attack('bowler-tip', 'Bowler tip', 180, 105, [slide(at(34, -110, 44), [54, 20], [88, 50])], { damage: 28 }),
    ],
    second: { rest: 0.75, attacks: [attack('fist-valve', 'Fist valve', 195, 100, [hold(at(-73, 32, 50))], { damage: 34 })] },
    finale: [relay('one-two-three', 'One, two, three', 35, [-72, 76], [108, -34], [24, 26]), grip('stove-grille', 'Stove grille', 39, 24, 26)],
  },
  {
    id: 'captain-kipper', name: 'Captain Kipper', text: 'One furious goldfish in a salvage suit. Hurt him to send him back up.', traits: [descend(29, 960)],
    hp: 3300, armour: 1, radius: 112, y: 200, sway: 34,
    attacks: [
      attack('air-valve', 'Air valve', 180, 100, [at(-25, -112, 36)], { damage: 29 }),
      attack('swinging-anchor', 'Swinging anchor', 180, 100, [move(90, 24, 10, 60, 34)], { damage: 30 }),
      attack('bubble-trail', 'Bubble trail', 195, 105, order(each(15, [-90, 90], [45, 95], [-17, -18])), { spawn: { enemy: 'skipper', count: 5 } }),
    ],
    second: { rest: 0.7, attacks: [attack('anchor-chain', 'Anchor chain', 195, 100, [slide(at(62, -98, 52), [14, 36], [24, 70], [26, 124])], { damage: 34 })] },
    finale: [grip('blinding-torch', 'Blinding torch', 39, -114, 36)],
  },
  {
    id: 'roaring-forty', name: 'Roaring Forty', text: 'A locomotive dragon with a furnace in its throat. Three glasses vent the roar.', traits: [orbit(480, 60), engine(0.4)],
    hp: 3700, armour: 1, radius: 124, y: 210, sway: 44,
    attacks: [
      attack('red-claw', 'Red claw', 180, 105, [at(-136, 44, 36, 36)], { damage: 33 }),
      attack('steam-lunge', 'Steam lunge', 195, 105, [hold(at(-66, 50, 48, 42))], { damage: 35 }),
      attack('crossing-coaches', 'Crossing coaches', 195, 105, inTurn([-20, -44], [57, 14], [148, 2]), { damage: 30 }),
    ],
    second: { rest: 0.7, attacks: [attack('piston-chain', 'Piston chain', 210, 100, [slide(at(-136, 44, 56), [41, -44], [106, -84], [176, -94], [166, -24], [130, 14])], { damage: 36 })] },
    finale: [relay('three-glasses', 'Three glasses', 40, [-68, 8], [36, -54], [140, 2])],
  },
  {
    id: 'madame-encore', name: 'Madame Encore', text: 'A piano that plays itself, up to one great chord.', traits: [countdown(0.07, 30, 720), brood(0.18, 'weaver', 4)],
    hp: 3300, armour: 0, radius: 110, y: 200, sway: 36, move: 'circle',
    attacks: [
      attack('electric-fan', 'Electric fan', 180, 100, [at(-86, -98, 36)], { damage: 31 }),
      attack('grace-notes', 'Grace notes', 180, 100, order(pair(74, 78, 20)), { damage: 29 }),
      attack('grand-pause', 'Grand pause', 180, 105, [hold(at(0, 58, 42))], { heal: 0.05 }),
    ],
    second: { rest: 0.7, attacks: [attack('along-the-keys', 'Along the keys', 210, 100, [slide(at(-98, 74, 56), [48, 18], [98, 24], [148, 18], [182, 0])], { damage: 35 })] },
    finale: [relay('three-gears', 'Three gears', 38, [-60, 14], [54, 16], [-18, 114])],
  },
  {
    id: 'limelight', name: 'Limelight', text: 'A glass moth with six burners. Stop it, and two of them go out.', traits: [burners(3, 0.2)],
    hp: 3100, armour: 0, radius: 104, y: 200, sway: 40, move: 'bob',
    attacks: [
      attack('top-burner', 'Top burner', 180, 100, [at(0, -104, 36)], { damage: 32 }),
      attack('side-lights', 'Side lights', 180, 100, order(pair(114, 8, 20)), { damage: 31 }),
      attack('which-lamp', 'Which lamp', 195, 100, each(46, [-54, -84], [0, 92], [54, -84]), { damage: 34 }, 'true-one'),
    ],
    second: { rest: 0.7, attacks: [attack('ring-of-light', 'Ring of light', 210, 100, [slide(at(-92, -6, 56), ...wheel(92))], { damage: 37 })] },
    finale: [relay('lights-out', 'Lights out', 41, [0, -104], [-114, 8], [114, 8])],
  },
  {
    id: 'dead-letter', name: 'Dead Letter', text: 'A postal squid. Everything you shoot at it comes back as a rocket.', traits: [brood(0.15, 'dart', 10), engine(0.5)],
    hp: 3300, armour: 0, radius: 108, y: 200, sway: 44, move: 'dash',
    attacks: [
      attack('postmark', 'Postmark', 180, 100, [at(-100, -38, 36)], { damage: 32 }),
      attack('return-post', 'Return post', 180, 105, pair(110, 42, 24).map(hold), { spawn: { enemy: 'warhead', count: 6 } }),
      attack('postage-due', 'Postage due', 180, 100, [hold(at(-20, 70, 44))], { damage: 28, jamTicks: 120 }),
    ],
    second: { rest: 0.7, attacks: [attack('fountain-pen', 'Fountain pen', 195, 100, [slide(at(118, -46, 52), [-18, 50], [-38, 102], [-50, 148])], { damage: 35 })] },
    finale: [relay('three-stamps', 'Three stamps', 37, [-102, -36], [3, -44], [-6, 68]), grip('nose-valve', 'Nose valve', 41, 2, 4)],
  },
  {
    id: 'lady-lumen', name: 'Lady Lumen', text: 'A jellyfish like a chandelier. Stop her, and her lamps go out.', traits: [burners(4, 0.15)],
    hp: 3100, armour: 0, radius: 100, y: 195, sway: 44, move: 'circle',
    attacks: [
      attack('lit-lamp', 'Lit lamp', 180, 100, [at(-86, 66, 36)], { damage: 32 }),
      attack('long-sting', 'Long sting', 180, 105, order(pair(86, 66, 20)), { damage: 27, tangleTicks: 150 }),
      attack('afterglow', 'Afterglow', 195, 100, inTurn([-86, 66], [0, 122], [86, 66]), { damage: 33 }),
    ],
    second: { rest: 0.7, attacks: [attack('glass-thread', 'Glass thread', 195, 100, [slide(at(-86, 20, 52), [0, 44], [46, 64], [86, 102])], { damage: 36 })] },
    finale: [grip('crown-lamp', 'Crown lamp', 41, 0, -116)],
  },
  {
    id: 'high-tea', name: 'High Tea', text: 'A flying tea set that never lands. Hurt it before the pot boils over.', traits: [orbit(420, 66), countdown(0.07, 32, 720)],
    hp: 3300, armour: 1, radius: 110, y: 200, sway: 70,
    attacks: [
      attack('hot-spout', 'Hot spout', 180, 100, [at(-76, -34, 36)], { damage: 32 }),
      attack('stray-saucers', 'Stray saucers', 180, 105, order(pair(114, -48, 20)), { spawn: { enemy: 'skipper', count: 6 } }),
      attack('milk-or-lemon', 'Milk or lemon', 195, 100, each(46, [-114, -48], [0, 78], [114, -48]), { damage: 33 }, 'true-one'),
    ],
    second: { rest: 0.7, attacks: [attack('round-the-rim', 'Round the rim', 210, 100, [slide(at(-108, 16, 58), [53, 22], [108, 30], [163, 22], [212, -2])], { damage: 37 })] },
    finale: [relay('three-cups', 'Three cups', 42, [-114, -48], [0, 78], [114, -48])],
  },
  {
    id: 'queen-selene', name: 'Queen Selene', text: 'A liner among the stars. Her crew repairs her as long as it lives.', traits: [plates(0.08, 780), helpers(540, 'scout', 5, 0.006)],
    hp: 3400, armour: 1, radius: 116, y: 210, sway: 30,
    attacks: [
      attack('lit-gun-port', 'Lit gun port', 180, 100, [at(-30, 4, 36)], { damage: 33 }),
      attack('bow-and-stern', 'Bow and stern', 180, 100, each(24, [-112, 6], [112, -6]).map(hold), { damage: 34 }),
      attack('depth-charge', 'Depth charge', 180, 105, [move(-30, 4, -20, 76, 36)], { damage: 31 }),
    ],
    second: { rest: 0.7, attacks: [attack('promenade-deck', 'Promenade deck', 210, 100, [slide(at(-96, -16, 58), [96, -20], [156, -22], [206, -10])], { damage: 37 })] },
    finale: [relay('last-broadside', 'Last broadside', 42, [-112, 6], [-6, -52], [112, -4])],
  },
  {
    id: 'the-visitors', name: 'Three Admirals', text: 'Three admirals, one warship. When they agree for once, it seals up tight.', traits: [shell(0.55, 390, 140), brood(0.2, 'pip', 4)],
    hp: 3300, armour: 0, radius: 118, y: 200, sway: 38, move: 'bob',
    attacks: [
      attack('main-cannon', 'Main cannon', 180, 100, [at(-1, 65, 38)], { damage: 33 }),
      attack('broadside', 'Broadside', 180, 100, order(each(22, [-118, 10], [115, 10])), { damage: 32 }),
      attack('chain-of-command', 'Chain of command', 195, 100, [hold(at(-1, -56, 46))], { damage: 34 }),
    ],
    second: { rest: 0.7, attacks: [attack('five-portholes', 'Five portholes', 210, 100, [slide(at(-118, 10, 56), [54, -4], [117, -8], [179, -4], [233, 0])], { damage: 38 })] },
    finale: [relay('each-for-himself', 'Each for himself', 43, [-81, -34], [-1, -56], [79, -34])],
  },
  {
    id: 'sir-squall', name: 'Sir Squall', text: 'A weathercock that cranks his wings, faster as the storm grows.', traits: [engine(0.4), brood(0.2, 'dart', 10)],
    hp: 3400, armour: 0, radius: 114, y: 205, sway: 40, move: 'dash',
    attacks: [
      attack('low-turbine', 'Low turbine', 180, 110, [at(-92, 38, 36)], { damage: 34 }),
      attack('cross-gusts', 'Cross gusts', 180, 110, each(24, [-92, 38], [108, -50]).map(hold), { damage: 28, tangleTicks: 180 }),
      attack('cock-crow', 'Cock-crow', 195, 105, order(each(15, [-70, -66], [27, 10], [108, -50])), { damage: 33 }),
    ],
    second: { rest: 0.75, attacks: [attack('tall-vanes', 'Tall vanes', 210, 100, [slide(at(-92, 38, 56), [48, -42], [100, -34], [148, -58], [200, -88])], { damage: 38 })] },
    finale: [relay('weather-relay', 'Weather relay', 40, [-92, 38], [108, -50], [0, 70]), grip('breast-whistle', 'Breast whistle', 44, 27, 10)],
  },
  {
    id: 'the-landlord', name: 'The Landlord', text: 'He has come for the rent of Earth, and beams in his tenants to collect it.', traits: [orbit(440, 64), helpers(540, 'pip', 4, 0.006)],
    hp: 3400, armour: 1, radius: 112, y: 200, sway: 60,
    attacks: [
      attack('beam-lamp', 'Beam lamp', 180, 100, [at(-28, 46, 36)], { damage: 34 }),
      attack('eviction-claw', 'Eviction claw', 180, 100, [move(92, -24, 95, 64, 34)], { damage: 35 }),
      attack('final-notice', 'Final notice', 180, 105, order(each(20, [-78, -36], [22, -36])), { spawn: { enemy: 'hulk', count: 2 } }),
    ],
    second: { rest: 0.7, attacks: [attack('saucer-rim', 'Saucer rim', 210, 100, [slide(at(74, 0, 58), [-44, -12], [-104, -16], [-164, -10], [-206, 4])], { damage: 38 })] },
    finale: [relay('rent-is-due', 'Rent is due', 44, [-118, 8], [94, 62], [-28, 46])],
  },
  {
    // The decoy of stage 48: it counts down to nothing, and its bell is a dummy.
    id: 'old-noon', name: 'Old Noon', text: 'A kitchen alarm that runs the eclipse. This one sounds hollow.', traits: [countdown(0.08, 0, 720)],
    hp: 3700, armour: 1, radius: 126, y: 210, sway: 14, move: 'stomp',
    attacks: [
      attack('moon-hand', 'Moon hand', 180, 100, [move(58, 82, -20, 90, 36, 36)], { damage: 35 }),
      attack('snooze', 'Snooze', 180, 105, [hold(at(-8, -88, 46))], { heal: 0.05 }),
      attack('sunrise-blades', 'Sunrise blades', 195, 100, inTurn([-88, -34], [-8, -108], [84, -34]), { damage: 36 }),
    ],
    second: { rest: 0.65, attacks: [attack('reaching-palm', 'Reaching palm', 210, 100, [slide(at(52, -20, 58), [18, 38], [6, 102], [62, 72])], { damage: 40 })] },
    finale: [relay('crossed-hands', 'Crossed hands', 42, [-103, 48], [58, 82], [-8, -20]), grip('dummy-bell', 'Dummy bell', 12, 40, -66)],
  },
];

/** What is different when a boss comes back. Everything that is not here stays as above. */
export const REMATCHES: Readonly<Record<StageId, { readonly id: BossId } & Partial<BossDef>>> = {
  49: {
    id: 'roaring-forty', text: 'The dragon again, in fresh armour. Its three glasses now go the other way round.',
    traits: [orbit(480, 60), engine(0.4), plates(0.08, 780)],
    finale: [relay('glasses-reversed', 'Glasses reversed', 45, [140, 2], [36, -54], [-68, 8])],
  },
  50: {
    id: 'old-noon', text: 'This time something ticks. Break it before the alarm wakes the city.',
    traits: [countdown(0.08, 38, 720), engine(0.4)],
    finale: [relay('the-hands-cross', 'The hands cross', 44, [-103, 48], [58, 82], [-8, -20]), grip('wake-the-city', 'Wake the city', 48, 40, -66, 70)],
  },
};

/** The two giants. They never come as a small boss, and no nest holds them. */
export const NEVER_SMALL: readonly BossId[] = ['roaring-forty', 'old-noon'];
