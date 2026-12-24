import type { BossId, CardEffect, EnemyId, FlatId, StageDef, StatId, TwistId } from '../contracts';
import { BOSSES } from './bosses';
import { ENEMIES, FOES } from './enemies';

export const WAVE = { initial: 16, increment: 4, elitePoints: 12, eliteEvery: 5, endlessGrowth: 1.22 } as const;
export const waveBudget = (wave: number) => WAVE.initial + WAVE.increment * wave;

type Foe = Exclude<EnemyId, BossId>;
type Mix = Partial<Record<Foe, number>>;

/** Fourteen waves each: the machines of a wave by their place in the list of the stage, the main one first, and an elite after a plus.
 * The third machine is the highlight of the stage. It comes on wave 4 and leads as the elite of wave 5. */
const SHAPES = [
  'a ba ab cb ba+c cab da bdc cd ac+d eb eca deb ced',
  'a b ab ca ab+c bca db cad dc bc+d ea ecb dea ced',
  'a ab b c ba+c acb dc bda cdb ca+d eb ace deb ecd',
].map(shape => shape.split(' '));

// Two opening threats, a highlight, a reinforcement and a late counter. Buy odd costs in pairs
// so the last few points can always be spent on warheads.
function district(id: number, name: string, look: StageDef['look'], boss: BossId,
  foes: readonly [Foe, Foe, Foe, Foe, Foe], escort: Mix = {}, twists: readonly TwistId[] = [], mini = BOSSES[id - 2]!.id): Omit<StageDef, 'trophy'> {
  const packs = twists.includes('packs');
  const waves: StageDef['waves'][number][] = SHAPES[id % SHAPES.length]!.map((plan, i) => {
    const wave = i + 1, [names, leader] = plan.split('+').map(part => Array.from(part, letter => foes['abcde'.indexOf(letter)]!));
    const [first, second, third] = names!, elite = leader?.[0];
    let left = waveBudget(wave) - (elite ? WAVE.elitePoints : 0);
    const enemies: Mix = {};
    // Something is always falling on the city.
    spend('warhead', 0.22);
    function spend(foe: Foe, share: number) {
      const cost = ENEMIES.find(def => def.id === foe)!.points;
      const pack = cost % 2 ? FOES.pack : 1;
      const n = Math.floor(left * share / (cost * pack)) * pack;
      if (n) enemies[foe] = (enemies[foe] ?? 0) + n;
      left -= n * cost;
    }
    spend(first!, second ? 0.6 : 1);
    if (second) spend(second, third ? 0.55 : 1);
    if (third) spend(third, 1);
    if (left) spend('warhead', 1);
    const small = wave === 8 || (packs && (wave === 4 || wave === 12));
    return { enemies, elite: elite && { enemy: elite, points: WAVE.elitePoints }, mini: small ? mini : undefined };
  });
  waves.push({ boss, enemies: escort });
  return { id, name, look, twists, waves };
}

/** Each non-boss wave spends 16 + 4 x wave points. src/data/data.test.ts checks the sums. */
const PLACES: readonly Omit<StageDef, 'trophy'>[] = [
  {
    id: 1, name: 'Last City', look: 'night', twists: [],
    waves: [
      { enemies: { warhead: 10 } },
      { enemies: { warhead: 12 } },
      { enemies: { warhead: 10, dart: 8 } },
      { enemies: { warhead: 10, scout: 6 } },
      { enemies: { warhead: 12 }, elite: { enemy: 'hulk', points: 12 } },
      { enemies: { scout: 8, dart: 10, warhead: 7 } },
      { enemies: { warhead: 3, dart: 26, hulk: 2 } },
      { enemies: { warhead: 12, scout: 6, hulk: 2 }, mini: 'rivetmaw' },
      { enemies: { warhead: 3, scout: 8, swarmer: 12, hulk: 3 } },
      { enemies: { warhead: 13, swarmer: 6, hulk: 2 }, elite: { enemy: 'hulk', points: 12 } },
      { enemies: { scout: 12, warhead: 9, hulk: 3 } },
      { enemies: { warhead: 3, dart: 20, swarmer: 14, hulk: 4 } },
      { enemies: { warhead: 16, hulk: 6 } },
      { enemies: { warhead: 3, scout: 12, swarmer: 18, hulk: 4 } },
      { enemies: {}, boss: 'rivetmaw' },
    ],
  },
  // New machines, always third in the list: Keg on stage 2, Skipper 4, Blinker 6, Carrier 8, Parasol 10, Lodestone 12. After that they mix by theme.
  district(2, 'Threadmill Quay', 'dusk', 'spindle-nest', ['swarmer', 'scout', 'keg', 'hulk', 'splitter']),
  district(3, 'Copper Flue', 'furnace', 'kilnback', ['scout', 'hulk', 'warden', 'splitter', 'mender']),
  district(4, 'Forklight Bridge', 'storm', 'splitjaw', ['weaver', 'swarmer', 'skipper', 'warden', 'bomber']),
  district(5, 'Glacier Exchange', 'ice', 'hail-cabinet', ['hulk', 'mender', 'warden', 'bomber', 'keg']),
  district(6, 'Veto Spire', 'void', 'siege-parliament', ['warden', 'weaver', 'blinker', 'hulk', 'mender']),
  district(7, 'Silkline Junction', 'toxic', 'shuttlewight', ['splitter', 'swarmer', 'weaver', 'skipper', 'warden'], { swarmer: 8, splitter: 2 }),
  district(8, 'Cinder Basin', 'ash', 'ladlejack', ['hulk', 'warden', 'carrier', 'bomber', 'splitter'], { hulk: 2, bomber: 1 }),
  district(9, 'Mirror Cut', 'mirror', 'twinpane', ['weaver', 'blinker', 'splitter', 'swarmer', 'hulk'], { weaver: 4, warden: 1 }),
  district(10, 'Crownfall', 'crown', 'hollow-crown', ['warden', 'mender', 'parasol', 'weaver', 'bomber'], { warden: 2, mender: 1, weaver: 2 }),
  // Second chapter: each place has one rule of its own.
  district(11, 'Salt Road', 'dusk', 'salt-strider', ['scout', 'skipper', 'hulk', 'keg', 'splitter'], { swarmer: 8 }, ['rush'], 'rivetmaw'),
  district(12, 'Dead Orchard', 'toxic', 'podmother', ['swarmer', 'splitter', 'lodestone', 'weaver', 'hulk'], { swarmer: 10 }, ['horde'], 'spindle-nest'),
  district(13, 'Rust Harbour', 'storm', 'dredger', ['hulk', 'scout', 'keg', 'carrier', 'weaver'], { hulk: 2 }, ['bombs'], 'kilnback'),
  district(14, 'Glass Dunes', 'mirror', 'prism-idol', ['weaver', 'warden', 'blinker', 'hulk', 'bomber'], { weaver: 4 }, ['plated'], 'splitjaw'),
  district(15, 'Signal Graveyard', 'night', 'dead-channel', ['scout', 'bomber', 'mender', 'lodestone', 'warden'], { scout: 6 }, ['packs'], 'hail-cabinet'),
  district(16, 'Ember Field', 'ash', 'cinderbell', ['splitter', 'hulk', 'keg', 'mender', 'weaver'], { splitter: 3 }, ['brood'], 'shuttlewight'),
  district(17, 'Frozen Relay', 'ice', 'frostvault', ['hulk', 'blinker', 'warden', 'parasol', 'bomber'], { warden: 2 }, ['elites'], 'siege-parliament'),
  district(18, 'Thunder Shelf', 'furnace', 'storm-organ', ['weaver', 'swarmer', 'lodestone', 'bomber', 'splitter'], { bomber: 2 }, ['dry'], 'twinpane'),
  district(19, 'Black Crater', 'void', 'scrap-surgeon', ['mender', 'hulk', 'keg', 'splitter', 'blinker'], { mender: 2, hulk: 2 }, ['menders'], 'ladlejack'),
  district(20, 'Iron Gate', 'crown', 'iron-regent', ['warden', 'weaver', 'parasol', 'carrier', 'mender'], { warden: 2, weaver: 3 }, ['fury'], 'hollow-crown'),
  // Third chapter: two rules at once.
  district(21, 'Slag Canal', 'furnace', 'slag-barge', ['swarmer', 'hulk', 'keg', 'bomber', 'skipper'], { hulk: 3 }, ['rush', 'horde'], 'cinderbell'),
  district(22, 'Press Hall', 'ash', 'the-press', ['hulk', 'warden', 'keg', 'mender', 'carrier'], { warden: 3 }, ['plated', 'menders'], 'dredger'),
  district(23, 'Coil Yard', 'toxic', 'coil-serpent', ['splitter', 'weaver', 'lodestone', 'bomber', 'hulk'], { splitter: 4 }, ['brood', 'bombs'], 'podmother'),
  district(24, 'Mirror Works', 'mirror', 'thousand-eyes', ['warden', 'scout', 'blinker', 'parasol', 'mender'], { weaver: 6 }, ['elites', 'packs'], 'dead-channel'),
  district(25, 'Cold Store', 'ice', 'white-engine', ['mender', 'skipper', 'hulk', 'carrier', 'warden'], { mender: 2, hulk: 3 }, ['dry', 'plated'], 'frostvault'),
  district(26, 'Assembly Nine', 'dusk', 'assembler-nine', ['swarmer', 'splitter', 'mender', 'carrier', 'bomber'], { swarmer: 14 }, ['horde', 'menders'], 'salt-strider'),
  district(27, 'Red Smelter', 'furnace', 'red-crucible', ['bomber', 'keg', 'warden', 'skipper', 'splitter'], { bomber: 3 }, ['rush', 'bombs'], 'storm-organ'),
  district(28, 'Long Belt', 'storm', 'belt-hydra', ['weaver', 'hulk', 'splitter', 'skipper', 'lodestone'], { splitter: 5 }, ['brood', 'packs'], 'prism-idol'),
  district(29, 'Core Shaft', 'void', 'core-keeper', ['hulk', 'warden', 'lodestone', 'parasol', 'swarmer'], { hulk: 4, warden: 2 }, ['elites', 'fury'], 'scrap-surgeon'),
  district(30, 'First Machine', 'crown', 'first-machine', ['warden', 'blinker', 'carrier', 'parasol', 'keg'], { warden: 3, mender: 2, weaver: 4 }, ['fury', 'plated'], 'iron-regent'),
];

const stat = (id: StatId, amount: number): CardEffect => ({ kind: 'stat', stat: id, amount });
const flat = (id: FlatId, amount: number): CardEffect => ({ kind: 'flat', flat: id, amount });
const both = (...effects: CardEffect[]): CardEffect => ({ kind: 'all', effects });
/** One for every stage, kept for good. The last one of a chapter is the big one. */
const TROPHIES: readonly (readonly [string, CardEffect])[] = [
  ['+10% damage', stat('damage', 0.1)], ['+15 city health', flat('base-hp', 15)], ['+15% Power Shot damage', stat('power-damage', 0.15)],
  ['+15% damage', stat('damage', 0.15)], ['+4% fire rate', stat('fire-rate', 0.04)], ['+15% damage to bosses', stat('boss-damage', 0.15)],
  ['+2 repair a wave', flat('repair', 2)], ['+20% damage', stat('damage', 0.2)], ['+5% energy', stat('energy', 0.05)],
  ['+50% damage, and 1 more reroll each run', both(stat('damage', 0.5), flat('rerolls', 1))],
  ['+5% fire rate', stat('fire-rate', 0.05)], ['+25% damage', stat('damage', 0.25)], ['+30 city health', flat('base-hp', 30)],
  ['+30% Power Shot damage', stat('power-damage', 0.3)], ['+20% damage to bosses', stat('boss-damage', 0.2)], ['+30% damage', stat('damage', 0.3)],
  ['+6% fire rate', stat('fire-rate', 0.06)], ['+4 repair a wave', flat('repair', 4)], ['+35% damage', stat('damage', 0.35)],
  ['+100% damage, and 1 more ban each run', both(stat('damage', 1), flat('bans', 1))],
  ['+8% fire rate', stat('fire-rate', 0.08)], ['+50 city health', flat('base-hp', 50)], ['+50% damage', stat('damage', 0.5)],
  ['+50% Power Shot damage', stat('power-damage', 0.5)], ['+30% damage to bosses', stat('boss-damage', 0.3)], ['+60% damage', stat('damage', 0.6)],
  ['+10% fire rate', stat('fire-rate', 0.1)], ['+10% energy', stat('energy', 0.1)], ['+80% damage', stat('damage', 0.8)],
  ['+200% damage, and 2 more rerolls each run', both(stat('damage', 2), flat('rerolls', 2))],
];
export const STAGES: readonly StageDef[] = PLACES.map((place, i) => ({ ...place, trophy: { text: TROPHIES[i]![0], effect: TROPHIES[i]![1] } }));

export const CHAPTERS = [
  { name: 'The City', text: 'Hold the line at home', first: 1, last: 10 },
  { name: 'The Wastes', text: 'Every place has a rule of its own', first: 11, last: 20 },
  { name: 'The Foundry', text: 'Two rules at once. This is where they are made', first: 21, last: 30 },
] as const;
