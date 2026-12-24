import type { BossAttackDef, BossDef, BossTrait, BossTraitKind } from '../contracts';

type Mark = BossAttackDef['marks'][number];
export const at = (x: number, y: number, need = 24, radius = 34): Mark => ({ x, y, need, radius });
export const move = (x: number, y: number, tx: number, ty: number, need = 30, radius = 34): Mark => ({ x, y, need, radius, to: { x: tx, y: ty } });
export const pair = (x: number, y: number, need = 22): Mark[] => [at(-x, y, need), at(x, y, need)];
type Spot = readonly [x: number, y: number];
/** One mark on each of these parts, all with the same need. */
export const each = (need: number, ...spots: readonly Spot[]): Mark[] => spots.map(([x, y]) => at(x, y, need));
const three = (x: number, y: number): Mark[] => each(15, [-x, y], [0, y + 24], [x, y]);
/** These parts one after the other: only one of the marks can be lit at a time. */
export const inTurn = (...spots: readonly Spot[]): Mark[] => each(15, ...spots).map((m, i) => ({ ...m, open: [i / spots.length, (i + 1) / spots.length] as const }));

type Step = readonly [x: number, y: number];
/** A line to follow, as offsets from the mark. */
export const slide = (m: Mark, ...path: Step[]): Mark => ({ ...m, gesture: 'slide', path: path.map(([x, y]) => ({ x, y })) });
/** The same line on both sides of the body. It is written for the right one. */
export const both = (marks: readonly Mark[], ...path: Step[]): Mark[] => marks.map(m => slide(m, ...path.map(([x, y]): Step => [m.x < 0 ? -x : x, y])));
export const hold = (m: Mark): Mark => ({ ...m, gesture: 'hold' });
export const order = (marks: readonly Mark[]): Mark[] => marks.map(m => ({ ...m, gesture: 'order' }));
/** Once round, starting at the left end. */
export const wheel = (r: number): Step[] => [[0.3 * r, -0.7 * r], [r, -r], [1.7 * r, -0.7 * r], [2 * r, 0], [1.7 * r, 0.7 * r], [r, r], [0.3 * r, 0.7 * r], [0, 0]];

export const attack = (id: string, name: string, warnTicks: number, restTicks: number, marks: Mark[], hit: BossAttackDef['hit'], rule?: BossAttackDef['rule']): BossAttackDef =>
  ({ id, name, warnTicks, restTicks, marks, hit, rule });

/** What a trait is called, and what it asks of a build. Shown on the map and when the boss arrives. */
export const BOSS_TRAITS: Readonly<Record<BossTraitKind, { readonly name: string; readonly text: string }>> = {
  plates: { name: 'Plates', text: 'Grows new armour' },
  brood: { name: 'Brood', text: 'Drops machines as it breaks' },
  blink: { name: 'Blink', text: 'Vanishes and comes back elsewhere' },
  descend: { name: 'Descent', text: 'Sinks towards the city' },
  shell: { name: 'Shell', text: 'Takes less damage while shut' },
  engine: { name: 'Overdrive', text: 'Gets faster as it breaks' },
  helpers: { name: 'Repair crew', text: 'Mends while its machines live' },
  orbit: { name: 'Orbit', text: 'Never stands still' },
  adapt: { name: 'Learning', text: 'Gets used to your strongest weapon' },
  countdown: { name: 'Countdown', text: 'Enough damage stops the bell' },
  burners: { name: 'Burners', text: 'Every stopped attack puts out two of its lights' },
};

export const plates = (share = 0.1, every = 720): BossTrait => ({ kind: 'plates', share, every });
export const shell = (block = 0.6, open = 360, shut = 150): BossTrait => ({ kind: 'shell', block, open, shut });
export const descend = (damage = 22, ticks = 900): BossTrait => ({ kind: 'descend', damage, ticks, depth: 330, rise: 150 });
export const orbit = (ticks = 420, depth = 70): BossTrait => ({ kind: 'orbit', ticks, depth });
export const adapt = (block = 0.4, every = 480): BossTrait => ({ kind: 'adapt', block, every });
export const blink = (every = 300, reach = 90): BossTrait => ({ kind: 'blink', every, reach });
export const countdown = (share = 0.09, damage = 26, ticks = 600): BossTrait => ({ kind: 'countdown', share, damage, ticks });

export const LATE_BOSSES: readonly BossDef[] = [
  {
    id: 'salt-strider', name: 'Salt Strider', text: 'It walks the whole sky on hooked legs and never stands still.', traits: [orbit()],
    hp: 3050, armour: 0, radius: 90, y: 200, sway: 120,
    attacks: [
      attack('hook-swing', 'Hook swing', 165, 100, [slide(at(110, -22), [2, -42], [-52, -8], [-90, -18])], { damage: 20 }),
      attack('salt-spray', 'Salt spray', 165, 100, pair(46, 13), { damage: 18 }),
      attack('stomp', 'Stomp', 165, 90, [at(0, 54, 36)], { damage: 24 }),
    ],
    second: { rest: 0.7, attacks: [attack('gallop', 'Gallop', 180, 100, [hold(move(-104, 70, 104, 70))], { damage: 27 })] },
  },
  {
    id: 'podmother', name: 'Podmother', text: 'Every wound opens another pod. Bring something for a crowd.', traits: [{ kind: 'brood', step: 0.12, enemy: 'swarmer', count: 6 }],
    hp: 3100, armour: 0, radius: 98, y: 205, sway: 40, move: 'bob',
    attacks: [
      attack('spores', 'Spores', 165, 110, order(three(97, 44)), { damage: 18 }),
      attack('ripe-pod', 'Ripe pod', 165, 110, [hold(at(-97, 44, 30))], { spawn: { enemy: 'splitter', count: 2 } }),
      attack('vine-lash', 'Vine lash', 165, 100, [slide(at(97, 44, 36), [-9, -32], [-47, -20], [-97, -2], [-147, -20], [-185, -32], [-194, 0])], { damage: 22 }),
    ],
    second: { rest: 0.7, attacks: [attack('full-bloom', 'Full bloom', 180, 110, inTurn([-97, 44], [0, 68], [97, 44]), { damage: 26 })] },
  },
  {
    id: 'dredger', name: 'Dredger', text: 'It lowers itself onto the city. Hurt it to send it back up.', traits: [descend()],
    hp: 3200, armour: 1, radius: 100, y: 205, sway: 46,
    attacks: [
      attack('anchor-drop', 'Anchor drop', 165, 105, [slide(at(-80, 74, 36), [2, -36], [4, -70])], { damage: 22 }),
      attack('bilge', 'Bilge', 180, 100, [hold(at(0, 34, 66, 48))], { damage: 24 }, 'part'),
      attack('bucket-chain', 'Bucket chain', 165, 100, [move(76, 4, 80, 66)], { damage: 20 }),
    ],
    second: { rest: 0.7, attacks: [attack('scuttle', 'Scuttle', 180, 100, pair(108, -16, 26), { damage: 28 })] },
  },
  {
    id: 'prism-idol', name: 'Prism Idol', text: 'A new sheet of glass grows as soon as the last one breaks.', traits: [plates()],
    hp: 3000, armour: 0, radius: 94, y: 205, sway: 52, move: 'circle',
    attacks: [
      attack('refract', 'Refract', 195, 95, [at(139, -66, 50)], { damage: 20 }, 'mirror'),
      attack('white-beam', 'White beam', 165, 100, [hold(at(0, 66, 40))], { damage: 24 }),
      attack('polish', 'Polish', 165, 110, both(pair(128, -46), [-44, 16], [-12, 42], [-48, 56]), { shield: 0.06 }),
    ],
    second: { rest: 0.7, attacks: [attack('spectrum', 'Spectrum', 180, 100, inTurn([-105, -20], [0, 2], [105, -20]), { damage: 27 })] },
  },
  {
    id: 'dead-channel', name: 'Dead Channel', text: 'It cuts out and comes back somewhere else.', traits: [blink()],
    hp: 3050, armour: 0, radius: 92, y: 205, sway: 30,
    attacks: [
      attack('static', 'Static', 165, 100, [hold(at(0, 16, 36))], { damage: 18, jamTicks: 120 }),
      attack('test-card', 'Test card', 180, 100, each(44, [-100, -24], [0, 20], [100, -24]), { damage: 23 }, 'true-one'),
      attack('feedback', 'Feedback', 165, 100, order(pair(54, -116)), { damage: 21 }),
    ],
    second: { rest: 0.7, attacks: [attack('last-broadcast', 'Last broadcast', 180, 100, [hold(move(-98, 6, 98, 6))], { damage: 27 })] },
  },
  {
    id: 'cinderbell', name: 'Cinderbell', text: 'It winds up to one great toll. Hurt it enough and the bell cracks.', traits: [countdown()],
    hp: 3200, armour: 1, radius: 98, y: 205, sway: 44, move: 'dash',
    attacks: [
      attack('clapper', 'Clapper', 165, 105, [move(-24, 88, 64, 70)], { damage: 21 }),
      attack('cinders', 'Cinders', 165, 100, order(each(15, [-82, 22], [0, 60], [82, 22])), { damage: 20 }),
      attack('bellows', 'Bellows', 165, 110, pair(112, -22).map(hold), { heal: 0.05 }),
    ],
    second: { rest: 0.7, attacks: [attack('peal', 'Peal', 180, 100, [slide(at(-70, 48, 60), [70, 22], [140, 0], [116, -40])], { damage: 28 })] },
  },
  {
    id: 'frostvault', name: 'Frostvault', text: 'Shut, it hardly feels a thing. Save your best for the open door.', traits: [shell()],
    hp: 2900, armour: 1, radius: 98, y: 205, sway: 40, move: 'stomp',
    attacks: [
      attack('cold-door', 'Cold door', 165, 105, [slide(at(-44, 12, 40), ...wheel(44))], { damage: 22 }),
      attack('tumblers', 'Tumblers', 180, 100, inTurn([-78, 26], [0, 12], [78, 26]), { damage: 21 }),
      attack('ice-bolts', 'Ice bolts', 165, 100, pair(122, 26), { damage: 18, jamTicks: 120 }),
    ],
    second: { rest: 0.7, attacks: [attack('lockdown', 'Lockdown', 180, 100, order([at(-78, 26, 30), at(78, 26, 30)]), { damage: 27 })] },
  },
  {
    id: 'storm-organ', name: 'Storm Organ', text: 'The closer it is to breaking, the faster it plays.', traits: [{ kind: 'engine', rest: 0.25 }],
    hp: 3250, armour: 0, radius: 100, y: 205, sway: 48, move: 'bob',
    attacks: [
      attack('low-pipes', 'Low pipes', 165, 130, [hold(at(-66, -34, 34))], { damage: 20 }),
      attack('high-pipes', 'High pipes', 165, 130, [slide(at(66, -34, 34), [-33, -28], [-66, -44], [-99, -28], [-132, 0])], { damage: 20 }),
      attack('chord', 'Chord', 165, 130, order(each(15, [-90, -32], [0, 78], [94, -32])), { damage: 23 }),
    ],
    second: { rest: 0.8, attacks: [attack('crescendo', 'Crescendo', 180, 110, inTurn([-118, 4], [0, 34], [110, 24]), { damage: 26 })] },
  },
  {
    id: 'scrap-surgeon', name: 'Scrap Surgeon', text: 'Its helpers sew it back together. Clear them first.', traits: [{ kind: 'helpers', every: 480, enemy: 'scout', count: 4, heal: 0.008 }],
    hp: 2950, armour: 0, radius: 94, y: 200, sway: 52, move: 'dash',
    attacks: [
      attack('saw-arm', 'Saw arm', 165, 100, [slide(at(97, 66, 34), [15, -74], [-27, -96], [-52, -71])], { damage: 22 }),
      attack('injection', 'Injection', 165, 105, [hold(at(-110, -4, 34))], { heal: 0.05 }),
      attack('spare-parts', 'Spare parts', 165, 110, pair(71, -34), { spawn: { enemy: 'mender', count: 2 } }),
    ],
    second: { rest: 0.7, attacks: [attack('operation', 'Operation', 180, 100, order(each(18, [-110, -4], [97, 66], [0, -46])), { damage: 27 })] },
  },
  {
    id: 'iron-regent', name: 'Iron Regent', text: 'It learns your strongest weapon. Bring more than one.', traits: [adapt()],
    hp: 3400, armour: 1, radius: 106, y: 210, sway: 40, move: 'circle',
    attacks: [
      attack('sceptre', 'Sceptre', 165, 100, [at(-44, -6, 36)], { damage: 22 }),
      attack('portcullis', 'Portcullis', 180, 105, [slide(at(12, 88, 66, 48), [-2, -44], [16, -96])], { damage: 26 }, 'part'),
      attack('kings-guard', 'King’s guard', 165, 110, each(22, [-76, -2], [98, 14]).map(hold), { spawn: { enemy: 'warden', count: 2 } }),
    ],
    second: { rest: 0.65, attacks: [attack('royal-decree', 'Royal decree', 180, 100, inTurn([-76, -2], [10, 58], [98, 14]), { damage: 30 })] },
  },
  {
    id: 'slag-barge', name: 'Slag Barge', text: 'It sinks onto the city and spills machines from every hole.', traits: [descend(24, 960), { kind: 'brood', step: 0.16, enemy: 'scout', count: 5 }],
    hp: 3250, armour: 1, radius: 104, y: 205, sway: 40,
    attacks: [
      attack('tip-over', 'Tip over', 180, 100, [hold(at(-106, 18, 66, 48))], { damage: 25 }, 'part'),
      attack('ballast', 'Ballast', 165, 100, order(pair(50, 74)), { damage: 22 }),
      attack('foghorn', 'Foghorn', 165, 100, [slide(at(-13, -74, 40), [53, 20], [87, 8], [117, 24])], { damage: 20, jamTicks: 120 }),
    ],
    second: { rest: 0.7, attacks: [attack('broadside', 'Broadside', 180, 95, each(18, [-106, 18], [0, 66], [112, -16]), { damage: 29 })] },
  },
  {
    id: 'the-press', name: 'The Press', text: 'Shut, it shrugs you off. Open, it winds up for the slam.', traits: [shell(0.55, 390, 140), countdown(0.07, 28, 660)],
    hp: 3000, armour: 1, radius: 104, y: 205, sway: 32, move: 'stomp',
    attacks: [
      attack('stamp', 'Stamp', 165, 100, [hold(at(0, 0, 44))], { damage: 24 }),
      attack('side-rams', 'Side rams', 165, 100, both(pair(140, -2, 26), [-50, 0], [-100, 0]), { damage: 23 }),
      attack('oil-bath', 'Oil pipe', 165, 110, [at(60, -84, 34)], { heal: 0.05 }),
    ],
    second: { rest: 0.7, attacks: [attack('double-stroke', 'Double stroke', 180, 95, [move(0, -6, 0, 50, 60)], { damage: 30 })] },
  },
  {
    id: 'coil-serpent', name: 'Coil Serpent', text: 'It circles the sky, and every wound makes it quicker.', traits: [orbit(360, 84), { kind: 'engine', rest: 0.35 }],
    hp: 3100, armour: 0, radius: 92, y: 210, sway: 112,
    attacks: [
      attack('fang', 'Fang', 165, 110, [at(0, 34, 36)], { damage: 23 }),
      attack('constrict', 'Constrict', 165, 110, both(pair(108, 0), [-34, 44], [-60, 86]), { damage: 20, tangleTicks: 180 }),
      attack('discharge', 'Discharge', 180, 110, inTurn([-110, 0], [0, 90], [110, 0]), { damage: 24 }),
    ],
    second: { rest: 0.8, attacks: [attack('shed', 'Shed', 180, 100, [hold(move(100, -60, -75, 78))], { damage: 28 })] },
  },
  {
    id: 'thousand-eyes', name: 'Thousand Eyes', text: 'It blinks away behind a fresh pane of glass.', traits: [blink(330, 90), plates(0.07, 780)],
    hp: 3000, armour: 0, radius: 94, y: 205, sway: 30,
    attacks: [
      attack('stare', 'Stare', 180, 100, each(46, [-113, -14], [0, -14], [113, -14]), { damage: 24 }, 'true-one'),
      attack('glare', 'Glare', 195, 95, [hold(at(113, -14, 50))], { damage: 23 }, 'mirror'),
      attack('tears', 'Tears', 165, 105, both(pair(72, 22), [0, 42], [2, 60]), { spawn: { enemy: 'weaver', count: 3 } }),
    ],
    second: { rest: 0.7, attacks: [attack('all-seeing', 'All seeing', 180, 95, inTurn([-113, -14], [0, 60], [113, -14]), { damage: 29 })] },
  },
  {
    id: 'white-engine', name: 'White Engine', text: 'An armoured train that comes down the sky, one stop at a time.', traits: [plates(0.08, 780), descend(24, 960)],
    hp: 3200, armour: 1, radius: 106, y: 210, sway: 36,
    attacks: [
      attack('cowcatcher', 'Cowcatcher', 165, 100, [slide(at(-78, 76, 42), [75, 24], [144, 4])], { damage: 25 }),
      attack('cold-steam', 'Cold steam', 165, 105, each(22, [-118, -12], [118, 6]).map(hold), { damage: 20, jamTicks: 120 }),
      attack('couplings', 'Valves', 180, 100, [move(-84, -16, 84, 4)], { damage: 23 }),
    ],
    second: { rest: 0.7, attacks: [attack('full-steam', 'Full steam', 180, 95, order(each(18, [-118, -12], [0, 84], [118, 6])), { damage: 30 })] },
  },
  {
    id: 'assembler-nine', name: 'Assembler Nine', text: 'It builds machines, and they rebuild it.', traits: [{ kind: 'helpers', every: 540, enemy: 'scout', count: 5, heal: 0.007 }, { kind: 'brood', step: 0.2, enemy: 'swarmer', count: 8 }],
    hp: 2950, armour: 0, radius: 102, y: 200, sway: 40, move: 'dash',
    attacks: [
      attack('night-shift', 'Night shift', 165, 110, pair(128, 62), { spawn: { enemy: 'hulk', count: 1 } }),
      attack('hot-rivets', 'Hot rivets', 165, 100, order(each(15, [-82, -36], [0, 8], [84, -36])), { damage: 23 }),
      attack('quality-check', 'Quality check', 180, 100, [slide(at(-52, -6, 50), [38, 32], [76, 2], [104, -16])], { damage: 25 }),
    ],
    second: { rest: 0.7, attacks: [attack('overtime', 'Overtime', 180, 95, inTurn([-128, 62], [0, 40], [128, 62]), { damage: 29 })] },
  },
  {
    id: 'red-crucible', name: 'Red Crucible', text: 'It boils over on a clock that runs faster as it breaks.', traits: [countdown(0.08, 28, 600), { kind: 'engine', rest: 0.35 }],
    hp: 3200, armour: 1, radius: 102, y: 205, sway: 42, move: 'bob',
    attacks: [
      attack('red-rain', 'Red rain', 165, 115, three(120, 46), { damage: 23 }),
      attack('ladle-swing', 'Ladle swing', 180, 110, [hold(move(120, 46, -120, 46))], { damage: 25 }),
      attack('skim', 'Skim', 165, 115, [slide(at(0, -82, 40), [30, 10], [60, 0], [30, -10], [0, 0], [-30, 10], [-60, 0])], { shield: 0.06 }),
    ],
    second: { rest: 0.8, attacks: [attack('meltdown', 'Meltdown', 180, 100, [hold(at(0, 74, 68, 48))], { damage: 32 }, 'part')] },
  },
  {
    id: 'belt-hydra', name: 'Belt Hydra', text: 'Three heads, never where you left them, and never alone.', traits: [{ kind: 'brood', step: 0.15, enemy: 'splitter', count: 2 }, blink(360, 80)],
    hp: 3150, armour: 0, radius: 104, y: 205, sway: 34,
    attacks: [
      attack('three-bites', 'Three bites', 165, 100, order(each(16, [-130, 0], [14, 26], [126, 2])), { damage: 24 }),
      attack('which-head', 'Which head', 180, 100, each(46, [-104, -28], [12, -4], [104, -28]), { damage: 26 }, 'true-one'),
      attack('conveyor', 'Conveyor', 180, 105, [hold(move(-85, 86, 85, 86))], { spawn: { enemy: 'hulk', count: 1 } }),
    ],
    second: { rest: 0.7, attacks: [attack('all-heads', 'All heads', 180, 95, inTurn([-122, -8], [14, 24], [122, -8]), { damage: 30 })] },
  },
  {
    id: 'core-keeper', name: 'Core Keeper', text: 'It learns your weapon, then closes the door on it.', traits: [adapt(0.4, 540), shell(0.55, 420, 140)],
    hp: 3200, armour: 1, radius: 104, y: 205, sway: 36, move: 'circle',
    attacks: [
      attack('containment', 'Containment', 180, 100, pair(120, 56, 28).map(hold), { damage: 25 }),
      attack('core-leak', 'Core leak', 180, 100, [slide(at(0, 72, 66, 48), [44, -22], [44, -66], [0, -88], [-44, -66], [-44, -22], [0, 0])], { damage: 27 }, 'part'),
      attack('purge', 'Purge', 165, 100, order(each(15, [-120, 56], [120, 56], [0, -66])), { damage: 22, jamTicks: 120 }),
    ],
    second: { rest: 0.65, attacks: [attack('critical-mass', 'Critical mass', 195, 100, [move(-120, 56, 0, 30, 40), at(120, 56, 30)], { damage: 32 })] },
  },
  {
    id: 'first-machine', name: 'The First Machine', text: 'Everything you fought was a copy of this. It learns, and it is counting.', traits: [adapt(0.45, 480), countdown(0.07, 30, 720)],
    hp: 3900, armour: 1, radius: 114, y: 212, sway: 22, move: 'stomp',
    attacks: [
      attack('blueprint', 'Blueprint', 180, 95, each(48, [-95, -10], [0, 44], [95, -10]), { damage: 28 }, 'true-one'),
      attack('hands-of-iron', 'Hands of iron', 165, 95, pair(97, 74, 28).map(hold), { damage: 27 }),
      attack('assembly-line', 'Assembly line', 180, 100, [move(-97, 74, 97, 74)], { spawn: { enemy: 'warden', count: 2 } }),
    ],
    second: { rest: 0.6, attacks: [
      attack('day-one', 'Day one', 195, 95, inTurn([-95, -10], [0, 44], [95, -10]), { damage: 32 }),
      attack('last-order', 'Last order', 210, 110, [slide(at(0, 54, 72, 48), [60, 30], [110, 8], [95, -62], [0, -154], [-95, -62], [-110, 8], [-60, 30], [0, 0])], { damage: 36 }, 'part'),
    ] },
  },
];
