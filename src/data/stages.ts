import type { BossId, CardEffect, EnemyId, FlatId, StageDef, StatId, TwistId } from '../contracts';
import { BOSSES } from './bosses';
import { ENEMIES, FOES } from './enemies';
import { rhythmOf } from './rhythm';

export const WAVE = { initial: 16, increment: 4, elitePoints: 12, eliteEvery: 5, endlessGrowth: 1.22 } as const;
export const waveBudget = (wave: number) => WAVE.initial + WAVE.increment * wave;

/** From `first` on every third warhead is a meteor, counted in points and from the third wave of a stage on. On Comet Junction they are the main thing, most often as rain. */
export const METEORS = { first: 26, wave: 3, share: 1 / 3, shower: { stage: 36, share: 0.35, warheads: 0.1 } } as const;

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
  // Points of warheads that are still to become meteors.
  let owed = 0;
  const waves: StageDef['waves'][number][] = SHAPES[id % SHAPES.length]!.map((plan, i) => {
    const wave = i + 1, [names, leader] = plan.split('+').map(part => Array.from(part, letter => foes['abcde'.indexOf(letter)]!));
    const [first, second, third] = names!, elite = leader?.[0];
    let left = waveBudget(wave) - (elite ? WAVE.elitePoints : 0);
    const enemies: Mix = {};
    // Something is always falling on the city.
    const falling = id >= METEORS.first && wave >= METEORS.wave, shower = falling && id === METEORS.shower.stage;
    if (shower) spend('meteor', METEORS.shower.share);
    spend('warhead', shower ? METEORS.shower.warheads : 0.22);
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
    if (falling && !shower) {
      // Two meteors cost as much as three warheads. One warhead always stays.
      owed += enemies.warhead! * ENEMIES.find(def => def.id === 'warhead')!.points * METEORS.share;
      const n = Math.min(Math.floor(owed / 6 + 1e-9), Math.floor((enemies.warhead! - 1) / 3));
      if (n) { enemies.meteor = 2 * n; enemies.warhead! -= 3 * n; }
      owed -= 6 * n;
    }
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
  // New machines, always third in the list: Keg on stage 2, Skipper 4, Spring Box 5, Blinker 6, Carrier 8, Parasol 10, Lodestone 12,
  // Pinwheel 13, Nest Egg 16, Drummer 19, Shutter 22, Crawler 28. After that they mix by theme.
  district(2, 'Threadmill Quay', 'dusk', 'spindle-nest', ['swarmer', 'scout', 'keg', 'hulk', 'splitter']),
  district(3, 'Copper Flue', 'furnace', 'kilnback', ['scout', 'hulk', 'warden', 'splitter', 'mender']),
  district(4, 'Forklight Bridge', 'storm', 'splitjaw', ['weaver', 'swarmer', 'skipper', 'warden', 'bomber']),
  district(5, 'Glacier Exchange', 'ice', 'hail-cabinet', ['hulk', 'mender', 'spring-box', 'bomber', 'keg']),
  district(6, 'Veto Spire', 'void', 'siege-parliament', ['warden', 'weaver', 'blinker', 'hulk', 'mender']),
  district(7, 'Silkline Junction', 'toxic', 'shuttlewight', ['splitter', 'swarmer', 'weaver', 'skipper', 'warden'], { swarmer: 8, splitter: 2 }),
  district(8, 'Cinder Basin', 'ash', 'ladlejack', ['hulk', 'warden', 'carrier', 'bomber', 'splitter'], { hulk: 2, bomber: 1 }),
  district(9, 'Mirror Cut', 'mirror', 'twinpane', ['weaver', 'blinker', 'splitter', 'swarmer', 'spring-box'], { weaver: 4, warden: 1 }),
  district(10, 'Crownfall', 'crown', 'hollow-crown', ['warden', 'mender', 'parasol', 'weaver', 'bomber'], { warden: 2, mender: 1, weaver: 2 }),
  // From stage 11 on each place has one rule of its own.
  district(11, 'Gold Avenue', 'dusk', 'salt-strider', ['scout', 'skipper', 'hulk', 'keg', 'splitter'], { swarmer: 8 }, ['rush'], 'rivetmaw'),
  district(12, 'Roof Orchard', 'toxic', 'podmother', ['swarmer', 'splitter', 'lodestone', 'weaver', 'hulk'], { swarmer: 10 }, ['horde'], 'spindle-nest'),
  district(13, 'Airship Harbour', 'storm', 'dredger', ['hulk', 'scout', 'pinwheel', 'carrier', 'weaver'], { hulk: 2 }, ['bombs'], 'kilnback'),
  district(14, 'Glass Arcade', 'mirror', 'prism-idol', ['weaver', 'warden', 'blinker', 'hulk', 'spring-box'], { weaver: 4 }, ['plated'], 'splitjaw'),
  district(15, 'Radio Palace', 'night', 'dead-channel', ['scout', 'bomber', 'mender', 'lodestone', 'warden'], { scout: 6 }, ['packs'], 'hail-cabinet'),
  district(16, 'Sunset Cables', 'ash', 'cinderbell', ['splitter', 'hulk', 'nest-egg', 'mender', 'weaver'], { splitter: 3 }, ['brood'], 'shuttlewight'),
  district(17, 'Frost Relay', 'ice', 'frostvault', ['hulk', 'blinker', 'warden', 'parasol', 'pinwheel'], { warden: 2 }, ['elites'], 'siege-parliament'),
  district(18, 'Thunder Shelf', 'furnace', 'storm-organ', ['weaver', 'swarmer', 'lodestone', 'bomber', 'splitter'], { bomber: 2 }, ['dry'], 'twinpane'),
  district(19, 'Black Squall', 'void', 'scrap-surgeon', ['mender', 'hulk', 'drummer', 'splitter', 'blinker'], { mender: 2, hulk: 2 }, ['menders'], 'ladlejack'),
  district(20, 'Sky Gate', 'crown', 'iron-regent', ['warden', 'weaver', 'parasol', 'carrier', 'mender'], { warden: 2, weaver: 3 }, ['fury'], 'hollow-crown'),
  // From stage 21 on two rules at once.
  district(21, 'Cloud Canal', 'furnace', 'slag-barge', ['swarmer', 'hulk', 'keg', 'bomber', 'spring-box'], { hulk: 3 }, ['rush', 'horde'], 'cinderbell'),
  district(22, 'Pressure Hall', 'ash', 'the-press', ['hulk', 'warden', 'shutter', 'mender', 'carrier'], { warden: 3 }, ['plated', 'menders'], 'dredger'),
  district(23, 'Coil Station', 'toxic', 'coil-serpent', ['splitter', 'weaver', 'lodestone', 'nest-egg', 'hulk'], { splitter: 4 }, ['brood', 'bombs'], 'podmother'),
  district(24, 'Mirror Cirrus', 'mirror', 'thousand-eyes', ['warden', 'pinwheel', 'blinker', 'parasol', 'mender'], { weaver: 6 }, ['elites', 'packs'], 'dead-channel'),
  district(25, 'Cold Front', 'ice', 'white-engine', ['mender', 'skipper', 'hulk', 'drummer', 'warden'], { mender: 2, hulk: 3 }, ['dry', 'plated'], 'frostvault'),
  district(26, 'Assembly Nine', 'dusk', 'assembler-nine', ['swarmer', 'splitter', 'mender', 'carrier', 'shutter'], { swarmer: 14 }, ['horde', 'menders'], 'salt-strider'),
  district(27, 'Sun Smelter', 'furnace', 'red-crucible', ['bomber', 'keg', 'warden', 'skipper', 'splitter'], { bomber: 3 }, ['rush', 'bombs'], 'storm-organ'),
  district(28, 'Long Belt', 'storm', 'belt-hydra', ['weaver', 'hulk', 'crawler', 'skipper', 'splitter'], { splitter: 5 }, ['brood', 'packs'], 'prism-idol'),
  district(29, 'Core Lift', 'void', 'core-keeper', ['hulk', 'warden', 'lodestone', 'parasol', 'drummer'], { hulk: 4, warden: 2 }, ['elites', 'fury'], 'scrap-surgeon'),
  district(30, 'First Machine', 'crown', 'first-machine', ['warden', 'blinker', 'carrier', 'parasol', 'nest-egg'], { warden: 3, mender: 2, weaver: 4 }, ['fury', 'plated'], 'iron-regent'),
  // The Moon and beyond. New machines, again third in the list: Sandbag on stage 31, Rag Picker 32, Jumper Plug 35, Pip 36, Hatch Pod 38, Soap Blower 39, Brake Star 41, Triplets 43, Flashbulb 45, Echo 47.
  // These bosses begin alone. What comes later they call themselves.
  district(31, 'Moon Pier', 'mirror', 'night-ferry', ['swarmer', 'scout', 'sandbag', 'hulk', 'keg'], {}, ['horde', 'bombs'], 'white-engine'),
  district(32, 'Grey Quarry', 'ash', 'gravel-gert', ['hulk', 'warden', 'ragpicker', 'sandbag', 'bomber'], {}, ['plated', 'elites'], 'the-press'),
  district(33, 'Hollow Crater', 'void', 'crater-jack', ['skipper', 'sandbag', 'blinker', 'hulk', 'shutter'], {}, ['rush', 'plated'], 'night-ferry'),
  district(34, 'Silver Mint', 'ice', 'hard-cash', ['swarmer', 'sandbag', 'mender', 'pinwheel', 'parasol'], {}, ['horde', 'menders'], 'gravel-gert'),
  district(35, 'Quiet Exchange', 'night', 'miss-cutoff', ['splitter', 'weaver', 'jumper-plug', 'hulk', 'sandbag'], {}, ['brood', 'elites'], 'hard-cash'),
  district(36, 'Comet Junction', 'storm', 'last-call', ['scout', 'jumper-plug', 'pip', 'skipper', 'ragpicker'], {}, ['packs', 'rush'], 'crater-jack'),
  district(37, 'Star Sea', 'void', 'inkwell', ['bomber', 'pip', 'lodestone', 'crawler', 'jumper-plug'], {}, ['dry', 'bombs'], 'miss-cutoff'),
  district(38, 'Hammer Station', 'furnace', 'mr-sunday', ['hulk', 'pip', 'hatch-pod', 'keg', 'warden'], {}, ['plated', 'packs'], 'last-call'),
  district(39, 'Echo Nebula', 'toxic', 'captain-kipper', ['swarmer', 'hatch-pod', 'soap-blower', 'jumper-plug', 'blinker'], {}, ['fury', 'horde'], 'inkwell'),
  district(40, 'Dragon Roundhouse', 'crown', 'roaring-forty', ['warden', 'sandbag', 'hatch-pod', 'drummer', 'bomber'], {}, ['elites', 'bombs'], 'mr-sunday'),
  district(41, 'Mercury Lights', 'dusk', 'madame-encore', ['splitter', 'scout', 'brake-star', 'pip', 'nest-egg'], {}, ['plated', 'brood'], 'limelight'),
  district(42, 'Venus Post', 'toxic', 'dead-letter', ['skipper', 'brake-star', 'keg', 'ragpicker', 'hatch-pod'], {}, ['rush', 'bombs'], 'lady-lumen'),
  district(43, 'Red Tea Garden', 'dusk', 'high-tea', ['mender', 'brake-star', 'triplets', 'hulk', 'soap-blower'], {}, ['menders', 'elites'], 'limelight'),
  district(44, 'Canal Harbour', 'furnace', 'queen-selene', ['swarmer', 'triplets', 'carrier', 'brake-star', 'crawler'], {}, ['horde', 'packs'], 'high-tea'),
  district(45, 'Jupiter Works', 'ash', 'the-visitors', ['scout', 'sandbag', 'flashbulb', 'triplets', 'shutter'], {}, ['dry', 'rush'], 'night-ferry'),
  district(46, 'Last Light', 'night', 'sir-squall', ['splitter', 'flashbulb', 'blinker', 'soap-blower', 'jumper-plug'], {}, ['brood', 'fury'], 'lady-lumen'),
  district(47, 'Bent Line', 'mirror', 'the-landlord', ['weaver', 'brake-star', 'echo', 'triplets', 'flashbulb'], {}, ['packs', 'bombs'], 'miss-cutoff'),
  district(48, 'False Noon', 'crown', 'old-noon', ['warden', 'echo', 'flashbulb', 'soap-blower', 'lodestone'], {}, ['elites', 'dry'], 'the-visitors'),
  district(49, 'The Long Express', 'storm', 'roaring-forty', ['mender', 'triplets', 'echo', 'crawler', 'brake-star'], {}, ['menders', 'fury'], 'sir-squall'),
  district(50, 'High Noon', 'void', 'old-noon', ['hulk', 'echo', 'triplets', 'flashbulb', 'ragpicker'], {}, ['plated', 'fury'], 'last-call'),
];

const stat = (id: StatId, amount: number): CardEffect => ({ kind: 'stat', stat: id, amount });
const flat = (id: FlatId, amount: number): CardEffect => ({ kind: 'flat', flat: id, amount });
const both = (...effects: CardEffect[]): CardEffect => ({ kind: 'all', effects });
/** One for every stage, kept for good. Every tenth is a big one. */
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
  ['+12% fire rate', stat('fire-rate', 0.12)], ['+80 city health', flat('base-hp', 80)], ['+100% damage', stat('damage', 1)],
  ['+80% Power Shot damage', stat('power-damage', 0.8)], ['+40% damage to bosses', stat('boss-damage', 0.4)], ['+120% damage', stat('damage', 1.2)],
  ['+14% fire rate', stat('fire-rate', 0.14)], ['+8 repair a wave', flat('repair', 8)], ['+150% damage', stat('damage', 1.5)],
  ['+300% damage, and 1 more ban each run', both(stat('damage', 3), flat('bans', 1))],
  ['+16% fire rate', stat('fire-rate', 0.16)], ['+120 city health', flat('base-hp', 120)], ['+200% damage', stat('damage', 2)],
  ['+120% Power Shot damage', stat('power-damage', 1.2)], ['+60% damage to bosses', stat('boss-damage', 0.6)], ['+250% damage', stat('damage', 2.5)],
  ['+18% fire rate', stat('fire-rate', 0.18)], ['+15% energy', stat('energy', 0.15)], ['+300% damage', stat('damage', 3)],
  ['+500% damage, and 2 more rerolls each run', both(stat('damage', 5), flat('rerolls', 2))],
];
export const STAGES: readonly StageDef[] = PLACES.map((place, i) => {
  const shapes = rhythmOf(place.id, place.waves);
  return { ...place, waves: place.waves.map((wave, w) => ({ ...wave, shape: shapes[w]! })), trophy: { text: TROPHIES[i]![0], effect: TROPHIES[i]![1] } };
});

/** Every tenth stage is a big one, whatever world it lies in: its trophy, and a Prime chest. */
export const BIG_STAGE = 10;

/** The journey: ten worlds, always further out. Only names and pictures change with them. Rules belong to the number of a stage. */
export const CHAPTERS = [
  { name: 'The Slums', text: 'Hold the line at home', first: 1, last: 5 },
  { name: 'The Town', text: 'Warm windows, and more to lose', first: 6, last: 10 },
  { name: 'The High City', text: 'From here on every place has a rule of its own', first: 11, last: 15 },
  { name: 'Above the City', text: 'By cable up into the morning', first: 16, last: 20 },
  { name: 'The Clouds', text: 'No ground any more, and two rules at once', first: 21, last: 25 },
  { name: 'Orbit', text: 'The edge of the Earth, where they are made', first: 26, last: 30 },
  { name: 'The Moon', text: 'Dust, domes and a small railway', first: 31, last: 35 },
  { name: 'Deep Space', text: 'No planet near, and somebody lives here', first: 36, last: 40 },
  { name: 'The Planets', text: 'Red sand under a giant with rings', first: 41, last: 45 },
  { name: 'The Black Hole', text: 'Even the clocks run wrong', first: 46, last: 50 },
] as const;
