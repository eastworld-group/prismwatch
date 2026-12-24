import type { BossAttackDef, BossDef, BossTrait, BossTraitKind } from '../contracts';

type Mark = BossAttackDef['marks'][number];
export const at = (x: number, y: number, need = 24, radius = 34): Mark => ({ x, y, need, radius });
export const move = (x: number, y: number, tx: number, ty: number, need = 30, radius = 34): Mark => ({ x, y, need, radius, to: { x: tx, y: ty } });
export const pair = (x: number, y: number, need = 22): Mark[] => [at(-x, y, need), at(x, y, need)];
export const three = (x: number, y: number, need = 15): Mark[] => [at(-x, y, need), at(0, y + 24, need), at(x, y, need)];
export const turns = (x: number, y: number): Mark[] => [-x, 0, x].map((dx, i) => ({ ...at(dx, y, 15), open: [i / 3, (i + 1) / 3] as const }));

type Step = readonly [x: number, y: number];
/** A line to follow, as offsets from the mark. */
export const slide = (m: Mark, ...path: Step[]): Mark => ({ ...m, gesture: 'slide', path: path.map(([x, y]) => ({ x, y })) });
/** The same line on both sides of the body. It is written for the right one. */
export const both = (marks: readonly Mark[], ...path: Step[]): Mark[] => marks.map(m => slide(m, ...path.map(([x, y]): Step => [m.x < 0 ? -x : x, y])));
export const hold = (m: Mark): Mark => ({ ...m, gesture: 'hold' });
export const order = (marks: readonly Mark[]): Mark[] => marks.map(m => ({ ...m, gesture: 'order' }));
/** One hand, the other hand, then the head. */
const hands = (x: number, y: number, head: number, need = 15): Mark[] => order([at(-x, y, need), at(x, y, need), at(0, head, need)]);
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
      attack('hook-swing', 'Hook swing', 165, 100, [slide(at(-104, 40), [36, 44], [92, 44], [128, 0])], { damage: 20 }),
      attack('salt-spray', 'Salt spray', 165, 100, pair(72, 30), { damage: 18 }),
      attack('stomp', 'Stomp', 165, 90, [at(0, 76, 36)], { damage: 24 }),
    ],
    second: { rest: 0.7, attacks: [attack('gallop', 'Gallop', 180, 100, [hold(move(-100, 40, 100, 40))], { damage: 27 })] },
  },
  {
    id: 'podmother', name: 'Podmother', text: 'Every wound opens another pod. Bring something for a crowd.', traits: [{ kind: 'brood', step: 0.12, enemy: 'swarmer', count: 6 }],
    hp: 3100, armour: 0, radius: 98, y: 205, sway: 40, move: 'bob',
    attacks: [
      attack('spores', 'Spores', 165, 110, order(three(132, 26)), { damage: 18 }),
      attack('ripe-pod', 'Ripe pod', 165, 110, [hold(at(-118, 34, 30))], { spawn: { enemy: 'splitter', count: 2 } }),
      attack('vine-lash', 'Vine lash', 165, 100, [slide(at(118, 40, 36), [-50, -34], [-104, 0], [-158, -34], [-212, 0])], { damage: 22 }),
    ],
    second: { rest: 0.7, attacks: [attack('full-bloom', 'Full bloom', 180, 110, turns(96, 30), { damage: 26 })] },
  },
  {
    id: 'dredger', name: 'Dredger', text: 'It lowers itself onto the city. Hurt it to send it back up.', traits: [descend()],
    hp: 3200, armour: 1, radius: 100, y: 205, sway: 46,
    attacks: [
      attack('anchor-drop', 'Anchor drop', 165, 105, [slide(at(-124, 60, 36), [0, -56], [0, -112])], { damage: 22 }),
      attack('bilge', 'Bilge', 180, 100, [hold(at(0, 72, 66, 48))], { damage: 24 }, 'part'),
      attack('bucket-chain', 'Bucket chain', 165, 100, [move(124, -30, 124, 80)], { damage: 20 }),
    ],
    second: { rest: 0.7, attacks: [attack('scuttle', 'Scuttle', 180, 100, pair(120, 40, 26), { damage: 28 })] },
  },
  {
    id: 'prism-idol', name: 'Prism Idol', text: 'A new sheet of glass grows as soon as the last one breaks.', traits: [plates()],
    hp: 3000, armour: 0, radius: 94, y: 205, sway: 52, move: 'circle',
    attacks: [
      attack('refract', 'Refract', 195, 95, [at(130, 20, 50)], { damage: 20 }, 'mirror'),
      attack('white-beam', 'White beam', 165, 100, [hold(at(0, 70, 40))], { damage: 24 }),
      attack('polish', 'Polish', 165, 110, both(pair(88, -44), [30, 24], [-10, 48], [30, 72]), { shield: 0.06 }),
    ],
    second: { rest: 0.7, attacks: [attack('spectrum', 'Spectrum', 180, 100, turns(110, 30), { damage: 27 })] },
  },
  {
    id: 'dead-channel', name: 'Dead Channel', text: 'It cuts out and comes back somewhere else.', traits: [blink()],
    hp: 3050, armour: 0, radius: 92, y: 205, sway: 30,
    attacks: [
      attack('static', 'Static', 165, 100, [hold(at(0, 30, 36))], { damage: 18, jamTicks: 120 }),
      attack('test-card', 'Test card', 180, 100, three(104, 16, 44), { damage: 23 }, 'true-one'),
      attack('feedback', 'Feedback', 165, 100, order(pair(100, 44)), { damage: 21 }),
    ],
    second: { rest: 0.7, attacks: [attack('last-broadcast', 'Last broadcast', 180, 100, [hold(move(-104, 30, 104, 30))], { damage: 27 })] },
  },
  {
    id: 'cinderbell', name: 'Cinderbell', text: 'It winds up to one great toll. Hurt it enough and the bell cracks.', traits: [countdown()],
    hp: 3200, armour: 1, radius: 98, y: 205, sway: 44, move: 'dash',
    attacks: [
      attack('clapper', 'Clapper', 165, 105, [move(-90, 80, 90, 80)], { damage: 21 }),
      attack('cinders', 'Cinders', 165, 100, order(three(136, 20)), { damage: 20 }),
      attack('bellows', 'Bellows', 165, 110, pair(114, -20).map(hold), { heal: 0.05 }),
    ],
    second: { rest: 0.7, attacks: [attack('peal', 'Peal', 180, 100, [slide(at(0, 64, 60), [54, -14], [84, -60], [88, -116], [44, -154])], { damage: 28 })] },
  },
  {
    id: 'frostvault', name: 'Frostvault', text: 'Shut, it hardly feels a thing. Save your best for the open door.', traits: [shell()],
    hp: 2900, armour: 1, radius: 98, y: 205, sway: 40, move: 'stomp',
    attacks: [
      attack('cold-door', 'Cold door', 165, 105, [slide(at(0, 20, 40), ...wheel(52))], { damage: 22 }),
      attack('tumblers', 'Tumblers', 180, 100, turns(112, 30), { damage: 21 }),
      attack('ice-bolts', 'Ice bolts', 165, 100, pair(124, 34), { damage: 18, jamTicks: 120 }),
    ],
    second: { rest: 0.7, attacks: [attack('lockdown', 'Lockdown', 180, 100, order([at(-104, -40, 30), at(104, 60, 30)]), { damage: 27 })] },
  },
  {
    id: 'storm-organ', name: 'Storm Organ', text: 'The closer it is to breaking, the faster it plays.', traits: [{ kind: 'engine', rest: 0.25 }],
    hp: 3250, armour: 0, radius: 100, y: 205, sway: 48, move: 'bob',
    attacks: [
      attack('low-pipes', 'Low pipes', 165, 130, [hold(at(-122, 40, 34))], { damage: 20 }),
      attack('high-pipes', 'High pipes', 165, 130, [slide(at(122, -20, 34), [-50, 0], [-50, 50], [-100, 50], [-100, 100])], { damage: 20 }),
      attack('chord', 'Chord', 165, 130, order(three(116, 30)), { damage: 23 }),
    ],
    second: { rest: 0.8, attacks: [attack('crescendo', 'Crescendo', 180, 110, turns(116, 24), { damage: 26 })] },
  },
  {
    id: 'scrap-surgeon', name: 'Scrap Surgeon', text: 'Its helpers sew it back together. Clear them first.', traits: [{ kind: 'helpers', every: 480, enemy: 'scout', count: 4, heal: 0.008 }],
    hp: 2950, armour: 0, radius: 94, y: 200, sway: 52, move: 'dash',
    attacks: [
      attack('saw-arm', 'Saw arm', 165, 100, [slide(at(-128, 40, 34), [40, -40], [80, 0], [120, -40], [160, 0])], { damage: 22 }),
      attack('injection', 'Injection', 165, 105, [hold(at(128, 20, 34))], { heal: 0.05 }),
      attack('spare-parts', 'Spare parts', 165, 110, pair(76, 58), { spawn: { enemy: 'mender', count: 2 } }),
    ],
    second: { rest: 0.7, attacks: [attack('operation', 'Operation', 180, 100, hands(132, 30, -52, 18), { damage: 27 })] },
  },
  {
    id: 'iron-regent', name: 'Iron Regent', text: 'It learns your strongest weapon. Bring more than one.', traits: [adapt()],
    hp: 3400, armour: 1, radius: 106, y: 210, sway: 40, move: 'circle',
    attacks: [
      attack('sceptre', 'Sceptre', 165, 100, [at(130, 10, 36)], { damage: 22 }),
      attack('portcullis', 'Portcullis', 180, 105, [slide(at(0, 70, 66, 48), [0, -72], [0, -144])], { damage: 26 }, 'part'),
      attack('kings-guard', 'King’s guard', 165, 110, pair(116, 40).map(hold), { spawn: { enemy: 'warden', count: 2 } }),
    ],
    second: { rest: 0.65, attacks: [attack('royal-decree', 'Royal decree', 180, 100, turns(130, 28), { damage: 30 })] },
  },
  {
    id: 'slag-barge', name: 'Slag Barge', text: 'It sinks onto the city and spills machines from every hole.', traits: [descend(24, 960), { kind: 'brood', step: 0.16, enemy: 'scout', count: 5 }],
    hp: 3250, armour: 1, radius: 104, y: 205, sway: 40,
    attacks: [
      attack('tip-over', 'Tip over', 180, 100, [hold(at(-120, 44, 66, 48))], { damage: 25 }, 'part'),
      attack('ballast', 'Ballast', 165, 100, order(pair(110, 56)), { damage: 22 }),
      attack('foghorn', 'Foghorn', 165, 100, [slide(at(0, -40, 40), [44, 34], [88, 0], [132, 34])], { damage: 20, jamTicks: 120 }),
    ],
    second: { rest: 0.7, attacks: [attack('broadside', 'Broadside', 180, 95, three(136, 30, 18), { damage: 29 })] },
  },
  {
    id: 'the-press', name: 'The Press', text: 'Shut, it shrugs you off. Open, it winds up for the slam.', traits: [shell(0.55, 390, 140), countdown(0.07, 28, 660)],
    hp: 3000, armour: 1, radius: 104, y: 205, sway: 32, move: 'stomp',
    attacks: [
      attack('stamp', 'Stamp', 165, 100, [hold(at(0, 60, 44))], { damage: 24 }),
      attack('side-rams', 'Side rams', 165, 100, both(pair(142, 20, 26), [-50, 0], [-100, 0]), { damage: 23 }),
      attack('oil-bath', 'Oil bath', 165, 110, [at(120, -40, 34)], { heal: 0.05 }),
    ],
    second: { rest: 0.7, attacks: [attack('double-stroke', 'Double stroke', 180, 95, [move(0, -40, 0, 90, 60)], { damage: 30 })] },
  },
  {
    id: 'coil-serpent', name: 'Coil Serpent', text: 'It circles the sky, and every wound makes it quicker.', traits: [orbit(360, 84), { kind: 'engine', rest: 0.35 }],
    hp: 3100, armour: 0, radius: 92, y: 210, sway: 112,
    attacks: [
      attack('fang', 'Fang', 165, 110, [at(0, 70, 36)], { damage: 23 }),
      attack('constrict', 'Constrict', 165, 110, both(pair(100, 20), [-54, 26], [-6, 56], [-54, 84]), { damage: 20, tangleTicks: 180 }),
      attack('discharge', 'Discharge', 180, 110, turns(96, 30), { damage: 24 }),
    ],
    second: { rest: 0.8, attacks: [attack('shed', 'Shed', 180, 100, [hold(move(100, -30, -100, 60))], { damage: 28 })] },
  },
  {
    id: 'thousand-eyes', name: 'Thousand Eyes', text: 'It blinks away behind a fresh pane of glass.', traits: [blink(330, 90), plates(0.07, 780)],
    hp: 3000, armour: 0, radius: 94, y: 205, sway: 30,
    attacks: [
      attack('stare', 'Stare', 180, 100, three(110, 16, 46), { damage: 24 }, 'true-one'),
      attack('glare', 'Glare', 195, 95, [hold(at(124, 30, 50))], { damage: 23 }, 'mirror'),
      attack('tears', 'Tears', 165, 105, both(pair(96, 56), [8, 44], [0, 88]), { spawn: { enemy: 'weaver', count: 3 } }),
    ],
    second: { rest: 0.7, attacks: [attack('all-seeing', 'All seeing', 180, 95, turns(120, 20), { damage: 29 })] },
  },
  {
    id: 'white-engine', name: 'White Engine', text: 'An armoured train that comes down the sky, one stop at a time.', traits: [plates(0.08, 780), descend(24, 960)],
    hp: 3200, armour: 1, radius: 106, y: 210, sway: 36,
    attacks: [
      attack('cowcatcher', 'Cowcatcher', 165, 100, [slide(at(0, 84, 42), [56, -30], [112, -60])], { damage: 25 }),
      attack('cold-steam', 'Cold steam', 165, 105, pair(128, 0).map(hold), { damage: 20, jamTicks: 120 }),
      attack('couplings', 'Couplings', 180, 100, [move(-128, 60, 128, 60)], { damage: 23 }),
    ],
    second: { rest: 0.7, attacks: [attack('full-steam', 'Full steam', 180, 95, order(three(130, 40, 18)), { damage: 30 })] },
  },
  {
    id: 'assembler-nine', name: 'Assembler Nine', text: 'It builds machines, and they rebuild it.', traits: [{ kind: 'helpers', every: 540, enemy: 'scout', count: 5, heal: 0.007 }, { kind: 'brood', step: 0.2, enemy: 'swarmer', count: 8 }],
    hp: 2950, armour: 0, radius: 102, y: 200, sway: 40, move: 'dash',
    attacks: [
      attack('night-shift', 'Night shift', 165, 110, pair(124, 46), { spawn: { enemy: 'hulk', count: 1 } }),
      attack('hot-rivets', 'Hot rivets', 165, 100, order(three(136, 24)), { damage: 23 }),
      attack('quality-check', 'Quality check', 180, 100, [slide(at(0, 20, 50), [32, 40], [68, -8], [104, -56])], { damage: 25 }),
    ],
    second: { rest: 0.7, attacks: [attack('overtime', 'Overtime', 180, 95, turns(124, 40), { damage: 29 })] },
  },
  {
    id: 'red-crucible', name: 'Red Crucible', text: 'It boils over on a clock that runs faster as it breaks.', traits: [countdown(0.08, 28, 600), { kind: 'engine', rest: 0.35 }],
    hp: 3200, armour: 1, radius: 102, y: 205, sway: 42, move: 'bob',
    attacks: [
      attack('red-rain', 'Red rain', 165, 115, three(132, 30), { damage: 23 }),
      attack('ladle-swing', 'Ladle swing', 180, 110, [hold(move(124, 40, -124, 40))], { damage: 25 }),
      attack('skim', 'Skim', 165, 115, [slide(at(0, -50, 40), [48, 16], [100, 0], [48, -16], [0, 0], [-48, 16], [-100, 0])], { shield: 0.06 }),
    ],
    second: { rest: 0.8, attacks: [attack('meltdown', 'Meltdown', 180, 100, [hold(at(0, 74, 68, 48))], { damage: 32 }, 'part')] },
  },
  {
    id: 'belt-hydra', name: 'Belt Hydra', text: 'Three heads, never where you left them, and never alone.', traits: [{ kind: 'brood', step: 0.15, enemy: 'splitter', count: 2 }, blink(360, 80)],
    hp: 3150, armour: 0, radius: 104, y: 205, sway: 34,
    attacks: [
      attack('three-bites', 'Three bites', 165, 100, order(three(130, 40, 16)), { damage: 24 }),
      attack('which-head', 'Which head', 180, 100, three(130, 0, 46), { damage: 26 }, 'true-one'),
      attack('conveyor', 'Conveyor', 180, 105, [hold(move(-126, 60, 126, 60))], { spawn: { enemy: 'hulk', count: 1 } }),
    ],
    second: { rest: 0.7, attacks: [attack('all-heads', 'All heads', 180, 95, turns(130, 20), { damage: 30 })] },
  },
  {
    id: 'core-keeper', name: 'Core Keeper', text: 'It learns your weapon, then closes the door on it.', traits: [adapt(0.4, 540), shell(0.55, 420, 140)],
    hp: 3200, armour: 1, radius: 104, y: 205, sway: 36, move: 'circle',
    attacks: [
      attack('containment', 'Containment', 180, 100, pair(130, 20, 28).map(hold), { damage: 25 }),
      attack('core-leak', 'Core leak', 180, 100, [slide(at(0, 60, 66, 48), [56, -28], [56, -84], [0, -112], [-56, -84], [-56, -28], [0, 0])], { damage: 27 }, 'part'),
      attack('purge', 'Purge', 165, 100, hands(120, 20, -60), { damage: 22, jamTicks: 120 }),
    ],
    second: { rest: 0.65, attacks: [attack('critical-mass', 'Critical mass', 195, 100, [move(-120, -30, 0, 80, 40), at(120, 20, 30)], { damage: 32 })] },
  },
  {
    id: 'first-machine', name: 'The First Machine', text: 'Everything you fought was a copy of this. It learns, and it is counting.', traits: [adapt(0.45, 480), countdown(0.07, 30, 720)],
    hp: 3900, armour: 1, radius: 114, y: 212, sway: 22, move: 'stomp',
    attacks: [
      attack('blueprint', 'Blueprint', 180, 95, three(150, 20, 48), { damage: 28 }, 'true-one'),
      attack('hands-of-iron', 'Hands of iron', 165, 95, pair(164, 50, 28).map(hold), { damage: 27 }),
      attack('assembly-line', 'Assembly line', 180, 100, [move(-150, -20, 150, -20)], { spawn: { enemy: 'warden', count: 2 } }),
    ],
    second: { rest: 0.6, attacks: [
      attack('day-one', 'Day one', 195, 95, turns(150, 36), { damage: 32 }),
      attack('last-order', 'Last order', 210, 110, [slide(at(0, 60, 72, 48), [70, 34], [140, 0], [70, -50], [0, -90], [-70, -50], [-140, 0], [-70, 34], [0, 0])], { damage: 36 }, 'part'),
    ] },
  },
];
